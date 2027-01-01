import re

from pypdf import PdfReader
from rest_framework.exceptions import ValidationError

from accounts.models import CandidateProfile
from matching.services import update_candidate_embedding

# Comprehensive skills list covering web, data, ML, mobile, cloud, devops, design, and soft skills
SKILLS = {
    # Python ecosystem
    "python", "django", "fastapi", "flask", "celery", "sqlalchemy",
    # JavaScript / TypeScript ecosystem
    "javascript", "typescript", "node.js", "express", "next.js", "nuxt.js",
    "react", "vue", "vue.js", "angular", "svelte", "react native", "redux",
    "graphql", "apollo",
    # HTML / CSS / UI
    "html", "css", "tailwind", "tailwindcss", "sass", "less", "bootstrap",
    "figma", "sketch", "adobe xd", "prototyping",
    # Design / UX
    "ux design", "ui design", "user research", "design systems", "wireframing",
    # Java / JVM
    "java", "spring", "spring boot", "kotlin", "scala", "gradle", "maven",
    # C / C++ / Rust / Go
    "c++", "c", "rust", "go", "golang",
    # Swift / iOS / Android
    "swift", "swiftui", "ios", "android", "kotlin", "react native",
    # Data & Analytics
    "sql", "postgresql", "mysql", "sqlite", "oracle", "nosql", "mongodb",
    "redis", "elasticsearch", "data analysis", "pandas", "numpy", "excel",
    "tableau", "power bi", "looker", "dbt",
    # Machine Learning / AI
    "machine learning", "deep learning", "tensorflow", "pytorch", "keras",
    "scikit-learn", "nlp", "computer vision", "huggingface", "llm",
    "data science", "statistics", "r",
    # Cloud / Infrastructure
    "aws", "gcp", "azure", "terraform", "ansible", "pulumi",
    "docker", "kubernetes", "helm", "linux", "bash", "shell scripting",
    "kafka", "rabbitmq", "nginx", "apache",
    # DevOps / CI/CD
    "git", "github actions", "gitlab ci", "jenkins", "ci/cd",
    "devops", "sre", "monitoring", "prometheus", "grafana",
    # APIs
    "rest api", "graphql", "grpc", "websockets",
    # Project / Process
    "agile", "scrum", "kanban", "jira", "confluence", "project management",
    # Testing
    "selenium", "pytest", "jest", "cypress", "playwright",
    # Security
    "cybersecurity", "oauth", "jwt", "ssl/tls",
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
    skills = sorted(
        skill for skill in SKILLS
        if re.search(r"(?<![\\w.+#])" + re.escape(skill) + r"(?![\\w.+#])", normalized)
    )
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    education = [
        line for line in lines
        if re.search(r"\b(university|college|bachelor|master|ph\.?d|degree|education|b\.?sc|m\.?sc|b\.?tech|m\.?tech)\b", line, re.I)
    ][:8]
    experience = [
        line for line in lines
        if re.search(r"\b(experience|engineer|developer|manager|intern|company|worked|analyst|architect|lead|senior|junior)\b", line, re.I)
    ][:10]
    return text, skills, education, experience


def save_analysis(user, uploaded_file, merge=True):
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

    if merge:
        # Merge: add extracted data to existing profile (original behaviour)
        profile.skills = list(dict.fromkeys([*profile.skills, *skills]))
        profile.education = education or profile.education
        profile.experience = experience or profile.experience
        profile.technologies = list(
            dict.fromkeys([*profile.technologies, *[s for s in skills if s not in {"python", "javascript", "java"}]])
        )
    else:
        # Replace: overwrite profile with freshly extracted data
        profile.skills = skills
        profile.education = education
        profile.experience = experience
        profile.technologies = [s for s in skills if s not in {"python", "javascript", "java"}]

    profile.save()
    update_candidate_embedding(profile)
    return resume
