import json
import logging
import os

logger = logging.getLogger(__name__)

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_jobs",
            "description": "Search active job listings by natural-language query and optional filters.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string"},
                    "filters": {
                        "type": "object",
                        "properties": {
                            "location": {"type": "string"},
                            "experience_level": {"type": "string"},
                            "employment_type": {"type": "string"},
                        },
                    },
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_job_details",
            "description": "Get the detail of a job listing by its numeric ID.",
            "parameters": {"type": "object", "properties": {"job_id": {"type": "integer"}}, "required": ["job_id"]},
        },
    },
    {
        "type": "function",
        "function": {"name": "get_candidate_profile", "description": "Get this user's career profile and skills.", "parameters": {"type": "object", "properties": {}}},
    },
    {
        "type": "function",
        "function": {"name": "recommend_jobs", "description": "Recommend ranked jobs based on the user's profile.", "parameters": {"type": "object", "properties": {}}},
    },
]


def _job_data(job):
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "experience_level": job.experience_level,
        "employment_type": job.employment_type,
        "required_skills": job.required_skills,
    }


def run_tool(name, arguments, user):
    from accounts.models import CandidateProfile
    from jobs.models import Job
    from matching.services import rank_jobs, semantic_search

    if name == "search_jobs":
        filters = arguments.get("filters") or {}
        rows, mode = semantic_search(arguments.get("query", ""), filters, limit=8)
        return {"search_mode": mode, "jobs": [_job_data(job) | {"relevance": round(score, 4)} for job, score in rows]}
    if name == "get_job_details":
        try:
            job = Job.objects.get(pk=arguments.get("job_id"), is_active=True)
        except (Job.DoesNotExist, TypeError, ValueError):
            return {"error": "Job not found."}
        return _job_data(job) | {"description": job.description}
    if name == "get_candidate_profile":
        profile, _ = CandidateProfile.objects.get_or_create(user=user)
        return {
            "headline": profile.headline,
            "location": profile.location,
            "skills": profile.skills,
            "technologies": profile.technologies,
            "education": profile.education,
            "experience": profile.experience,
        }
    if name == "recommend_jobs":
        profile, _ = CandidateProfile.objects.get_or_create(user=user)
        return {
            "recommendations": [
                {
                    **_job_data(row["job"]),
                    "match_score": row["score"],
                    "matched_skills": row["matched_skills"],
                    "missing_skills": row["missing_skills"],
                }
                for row in rank_jobs(profile, limit=8)
            ]
        }
    return {"error": "Unsupported assistant tool."}


def _fallback(message, user):
    from accounts.models import CandidateProfile
    from matching.services import rank_jobs, semantic_search

    lower = message.lower()
    profile, _ = CandidateProfile.objects.get_or_create(user=user)
    if any(term in lower for term in ("recommend", "match", "my skills", "my profile")):
        rows = rank_jobs(profile, limit=5)
        return {
            "text": (
                "Here are the strongest profile-based matches I found. Scores indicate relevance, "
                "not a probability of being hired."
                if rows
                else "Add skills to your profile or upload a resume, and I can rank jobs against your experience."
            ),
            "data": {
                "recommendations": [
                    {
                        **_job_data(row["job"]),
                        "match_score": row["score"],
                        "matched_skills": row["matched_skills"],
                        "missing_skills": row["missing_skills"],
                    }
                    for row in rows
                ]
            },
        }
    rows, mode = semantic_search(message, limit=5)
    return {
        "text": (
            "I’m in job-search fallback mode because no LLM API key is configured. "
            "I searched the listings for you; ask about a job title, skill, or location."
        ),
        "data": {
            "search_mode": mode,
            "jobs": [_job_data(job) | {"relevance": round(score, 4)} for job, score in rows],
        },
    }


def _merge_tool_result(previous, result):
    if previous is None:
        return result
    if isinstance(previous, dict) and isinstance(result, dict):
        if "error" in previous and "error" not in result:
            merged = dict(result)
            merged["additional_results"] = [previous, *result.get("additional_results", [])]
            return merged

        merged = dict(previous)
        for key in ("jobs", "recommendations"):
            if isinstance(previous.get(key), list) and isinstance(result.get(key), list):
                merged[key] = previous[key] + result[key]
                return merged

        additional = list(merged.get("additional_results", []))
        additional.append(result)
        merged["additional_results"] = additional
        return merged
    return {"results": [previous, result]}


def answer(message, conversation, user):
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        return _fallback(message, user)

    try:
        from openai import OpenAI

        client = OpenAI(api_key=api_key, base_url=os.getenv("LLM_BASE_URL") or None)
        history_items = list(conversation.messages.order_by("-created_at", "-pk")[:13])[::-1]
        if history_items and history_items[-1].role == "user" and history_items[-1].content == message:
            history_items.pop()
        history = [{"role": item.role, "content": item.content} for item in history_items[-12:]]
        messages = [
            {
                "role": "system",
                "content": (
                    "You are CareerMatch AI, a practical and encouraging career assistant. "
                    "Use the supplied tools for job and candidate facts; do not invent listings. "
                    "Be clear that relevance scores are not hiring probabilities. "
                    "Return useful concise advice, and when recommending roles include job IDs."
                ),
            },
            *history,
            {"role": "user", "content": message},
        ]
        data = {}
        for _ in range(3):
            response = client.chat.completions.create(
                model=os.getenv("LLM_MODEL", "gpt-4o-mini"),
                messages=messages,
                tools=TOOLS,
                tool_choice="auto",
                temperature=0.3,
            )
            reply = response.choices[0].message
            messages.append(reply.model_dump(exclude_none=True))
            if not reply.tool_calls:
                return {"text": reply.content or "I couldn't form a response. Please try asking another way.", "data": data}
            for call in reply.tool_calls:
                try:
                    arguments = json.loads(call.function.arguments or "{}")
                except (json.JSONDecodeError, TypeError):
                    arguments = None
                if not isinstance(arguments, dict):
                    logger.warning("Invalid arguments returned for assistant tool %s", call.function.name)
                    result = {"error": "The assistant returned invalid arguments for this tool."}
                else:
                    result = run_tool(call.function.name, arguments, user)
                data[call.function.name] = _merge_tool_result(data.get(call.function.name), result)
                messages.append(
                    {
                        "role": "tool",
                        "tool_call_id": call.id,
                        "content": json.dumps(result),
                    }
                )
        return {"text": "I found relevant information but couldn't finish the response. Please ask a more focused question.", "data": data}
    except Exception as exc:
        logger.exception("Career assistant request failed")
        raise RuntimeError("The AI assistant is temporarily unavailable. Please try again.") from exc
