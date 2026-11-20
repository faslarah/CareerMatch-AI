import re

from pypdf import PdfReader
from rest_framework.exceptions import ValidationError

from accounts.models import CandidateProfile
from matching.services import update_candidate_embedding

SKILLS = {
    "python", "django", "fastapi", "javascript", "typescript", "react", "node.js",
    "java", "spring", "sql", "postgresql", "mongodb", "aws", "docker", "kubernetes",
    "machine learning", "data analysis", "pandas", "numpy", "tensorflow", "pytorch",
    "rest api", "git", "html", "css", "redis", "linux", "c++", "go",
}


def analyze_pdf(uploaded_file):
    try:
        reader = PdfReader(uploaded_file)
        text = "\n".join(page.extract_text() or "" for page in reader.pages).strip()
    except Exception as exc:
        raise ValidationError({"file": "Could not read this PDF. Please upload a valid, unencrypted resume."}) from exc
    if not text:
        raise ValidationError({"file": "No readable text was found in the PDF. Try a text-based PDF."})
    uploaded_file.seek(0)
    normalized = text.lower()
    skills = sorted(skill for skill in SKILLS if re.search(r"(?<![\w.+#])" + re.escape(skill) + r"(?![\w.+#])", normalized))
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    education = [line for line in lines if re.search(r"\b(university|college|bachelor|master|ph\.?d|degree|education)\b", line, re.I)][:8]
    experience = [line for line in lines if re.search(r"\b(experience|engineer|developer|manager|intern|company|worked)\b", line, re.I)][:10]
    return text, skills, education, experience


def save_analysis(user, uploaded_file):
    from .models import Resume

    text, skills, education, experience = analyze_pdf(uploaded_file)
    resume = Resume.objects.create(
        user=user,
        file=uploaded_file,
        original_name=uploaded_file.name,
        extracted_text=text,
        extracted_skills=skills,
        education=education,
        experience=experience,
    )
    profile, _ = CandidateProfile.objects.get_or_create(user=user)
    profile.skills = list(dict.fromkeys([*profile.skills, *skills]))
    profile.education = education or profile.education
    profile.experience = experience or profile.experience
    profile.technologies = list(dict.fromkeys([*profile.technologies, *[s for s in skills if s not in {"python", "javascript", "java"}]]))
    profile.save()
    update_candidate_embedding(profile)
    return resume
