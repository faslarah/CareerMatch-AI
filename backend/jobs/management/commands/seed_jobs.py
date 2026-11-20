from django.core.management.base import BaseCommand

from jobs.models import Job

SAMPLE_JOBS = [
    {
        "title": "Junior Python Developer",
        "company": "Northstar Labs",
        "description": "Build and maintain Django REST APIs, write tests, and collaborate with product engineers. Great for an early-career developer.",
        "required_skills": ["Python", "Django", "REST API", "SQL", "Git"],
        "experience_level": "entry",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Frontend Engineer",
        "company": "Brightside",
        "description": "Create accessible web experiences with React, JavaScript, CSS, and TypeScript. Partner with design and API teams.",
        "required_skills": ["React", "JavaScript", "CSS", "HTML", "TypeScript"],
        "experience_level": "mid",
        "location": "New York, NY",
        "employment_type": "full_time",
    },
    {
        "title": "Machine Learning Engineer",
        "company": "Aster Analytics",
        "description": "Develop and deploy machine learning systems using Python, PyTorch, NLP, and cloud infrastructure.",
        "required_skills": ["Python", "Machine Learning", "PyTorch", "AWS", "Docker"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Data Analyst Intern",
        "company": "Civic Signal",
        "description": "Explore datasets, build clear reports, and help teams make evidence-based decisions with SQL and Python.",
        "required_skills": ["SQL", "Python", "Data Analysis", "Pandas"],
        "experience_level": "internship",
        "location": "Chicago, IL",
        "employment_type": "internship",
    },
    {
        "title": "Backend Software Engineer",
        "company": "Harbor Technologies",
        "description": "Design reliable backend services in Python and FastAPI, work with PostgreSQL and Redis, and ship on AWS.",
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "Redis", "AWS"],
        "experience_level": "senior",
        "location": "San Francisco, CA",
        "employment_type": "full_time",
    },
]


class Command(BaseCommand):
    help = "Create a small development dataset of sample job listings."

    def handle(self, *args, **options):
        created = 0
        for data in SAMPLE_JOBS:
            job, was_created = Job.objects.get_or_create(
                title=data["title"], company=data["company"], defaults=data
            )
            if was_created:
                from matching.services import update_job_embedding

                update_job_embedding(job)
                created += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {created} new job(s)."))
