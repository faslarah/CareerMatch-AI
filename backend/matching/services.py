import hashlib
import logging
import re
from functools import lru_cache

from django.db import connection

logger = logging.getLogger(__name__)
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
DIMENSIONS = 384


@lru_cache(maxsize=1)
def _sentence_model():
    try:
        from sentence_transformers import SentenceTransformer

        return SentenceTransformer(MODEL_NAME)
    except Exception as exc:
        logger.warning("Sentence-transformer unavailable; using local lexical embedding: %s", exc)
        return None


def embed_text(text):
    return embed_text_with_mode(text)[0]


def embed_text_with_mode(text):
    normalized = (text or "").strip()
    if not normalized:
        return [0.0] * DIMENSIONS, "lexical-fallback"
    model = _sentence_model()
    if model is None:
        return _lexical_embedding(normalized), "lexical-fallback"
    try:
        vector = model.encode(normalized, normalize_embeddings=True)
        return vector.tolist(), "sentence-transformer"
    except Exception as exc:
        logger.warning("Sentence-transformer unavailable; using local lexical embedding: %s", exc)
        return _lexical_embedding(normalized), "lexical-fallback"


def _lexical_embedding(text):
    tokens = re.findall(r"[a-z0-9+#.]+", text.lower())
    vector = [0.0] * DIMENSIONS
    for token in tokens:
        digest = hashlib.blake2b(token.encode("utf-8"), digest_size=8).digest()
        index = int.from_bytes(digest[:4], "big") % DIMENSIONS
        vector[index] += 1.0 if digest[4] % 2 else -1.0
    magnitude = sum(value * value for value in vector) ** 0.5
    return [value / magnitude for value in vector] if magnitude else vector


def profile_text(profile):
    return " ".join(
        [
            profile.headline,
            profile.bio,
            profile.location,
            " ".join(profile.skills or []),
            " ".join(profile.technologies or []),
            " ".join(profile.education or []),
            " ".join(profile.experience or []),
        ]
    )


def job_text(job):
    return " ".join(
        [job.title, job.company, job.description, job.location, " ".join(job.required_skills or []), job.experience_level]
    )


def update_candidate_embedding(profile):
    profile.embedding = embed_text(profile_text(profile))
    profile.save(update_fields=["embedding", "updated_at"])


def update_job_embedding(job):
    job.embedding = embed_text(job_text(job))
    job.save(update_fields=["embedding"])


def cosine_similarity(left, right):
    dot = sum(a * b for a, b in zip(left, right))
    left_norm = sum(a * a for a in left) ** 0.5
    right_norm = sum(b * b for b in right) ** 0.5
    return dot / (left_norm * right_norm) if left_norm and right_norm else 0.0


def match_job(profile, job):
    query_text = profile_text(profile)
    if query_text.strip():
        vector, mode = embed_text_with_mode(query_text)
        similarity = cosine_similarity(vector, job.embedding) if job.embedding is not None else 0.0
    else:
        mode = "lexical-fallback"
        similarity = 0.0

    candidate_skills = {skill.casefold() for skill in profile.skills}
    matched = sorted(skill for skill in job.required_skills if skill.casefold() in candidate_skills)
    missing = sorted(skill for skill in job.required_skills if skill.casefold() not in candidate_skills)
    skill_score = len(matched) / len(job.required_skills) if job.required_skills else 0.0
    score = max(0.0, min(100.0, round((similarity * 0.65 + skill_score * 0.35) * 100)))
    return {
        "job": job,
        "score": score,
        "semantic_similarity": round(similarity, 4),
        "matched_skills": matched,
        "missing_skills": missing,
        "explanation": (
            f"Your profile aligns with this role and matches {len(matched)} of "
            f"{len(job.required_skills)} listed skills. This score is a relevance estimate, not a hiring probability."
        ),
        "search_mode": mode,
    }


def semantic_search(query, filters=None, limit=30, offset=0):
    from jobs.models import Job
    from jobs.views import filtered_jobs

    filters = filters or {}
    candidates = filtered_jobs(filters).filter(embedding__isnull=False)
    vector, mode = embed_text_with_mode(query)
    if connection.vendor == "postgresql":
        from pgvector.django import CosineDistance

        rows = list(
            candidates.annotate(distance=CosineDistance("embedding", vector))
            .order_by("distance")[offset : offset + limit]
        )
        return [(job, max(0.0, 1.0 - float(job.distance))) for job in rows], mode
    rows = []
    for job in candidates[:500]:
        rows.append((job, cosine_similarity(vector, job.embedding)))
    rows.sort(key=lambda result: result[1], reverse=True)
    return rows[offset : offset + limit], mode


def rank_jobs(profile, limit=12):
    from jobs.models import Job

    query_text = profile_text(profile)
    if not query_text.strip():
        return []
    semantic, mode = semantic_search(query_text, limit=limit)
    candidate_skills = {skill.casefold() for skill in profile.skills}
    ranked = []
    for job, similarity in semantic:
        required = {skill.casefold() for skill in job.required_skills}
        matched = sorted(skill for skill in job.required_skills if skill.casefold() in candidate_skills)
        missing = sorted(skill for skill in job.required_skills if skill.casefold() not in candidate_skills)
        skill_score = len(matched) / len(required) if required else 0.0
        score = max(0.0, min(100.0, round((similarity * 0.65 + skill_score * 0.35) * 100)))
        ranked.append(
            {
                "job": job,
                "score": score,
                "semantic_similarity": round(similarity, 4),
                "matched_skills": matched,
                "missing_skills": missing,
                "explanation": (
                    f"Your profile aligns with this role and matches {len(matched)} of "
                    f"{len(required)} listed skills. This score is a relevance estimate, not a hiring probability."
                ),
                "search_mode": mode,
            }
        )
    return sorted(ranked, key=lambda row: row["score"], reverse=True)
