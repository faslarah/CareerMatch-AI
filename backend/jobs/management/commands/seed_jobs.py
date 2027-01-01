from django.core.management.base import BaseCommand

from jobs.models import Job

SAMPLE_JOBS = [
    # ── Python / Django / Backend ──────────────────────────────────────────
    {
        "title": "Junior Python Developer",
        "company": "Northstar Labs",
        "description": "Build and maintain Django REST APIs, write tests, and collaborate with product engineers. Great for an early-career developer looking to grow quickly in a supportive environment.",
        "required_skills": ["Python", "Django", "REST API", "SQL", "Git"],
        "experience_level": "entry",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Backend Software Engineer",
        "company": "Harbor Technologies",
        "description": "Design reliable backend services in Python and FastAPI, work with PostgreSQL and Redis, and ship on AWS. You'll own features end-to-end and mentor junior developers.",
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "Redis", "AWS"],
        "experience_level": "senior",
        "location": "San Francisco, CA",
        "employment_type": "full_time",
    },
    {
        "title": "Python API Developer",
        "company": "GridCore Systems",
        "description": "Develop RESTful APIs using Django REST Framework. Work closely with the frontend team and help design scalable microservices architecture.",
        "required_skills": ["Python", "Django", "REST API", "Docker", "PostgreSQL"],
        "experience_level": "mid",
        "location": "Austin, TX",
        "employment_type": "full_time",
    },
    {
        "title": "Backend Engineer (Go)",
        "company": "Orbital Cloud",
        "description": "Design high-throughput backend systems in Go. Work with Kafka for event streaming and deploy microservices on Kubernetes.",
        "required_skills": ["Go", "Kafka", "Kubernetes", "Docker", "PostgreSQL"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── Frontend / React / Vue ──────────────────────────────────────────────
    {
        "title": "Frontend Engineer",
        "company": "Brightside",
        "description": "Create accessible web experiences with React, JavaScript, CSS, and TypeScript. Partner with design and API teams to ship polished user interfaces.",
        "required_skills": ["React", "JavaScript", "CSS", "HTML", "TypeScript"],
        "experience_level": "mid",
        "location": "New York, NY",
        "employment_type": "full_time",
    },
    {
        "title": "React Developer",
        "company": "Pinewave Digital",
        "description": "Build modern single-page applications with React and Redux. Work in an agile team and contribute to design system components.",
        "required_skills": ["React", "JavaScript", "Redux", "HTML", "CSS"],
        "experience_level": "entry",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Vue.js Frontend Developer",
        "company": "Clearpath Studio",
        "description": "Develop feature-rich web apps using Vue 3 and Pinia. Collaborate with UX designers and backend engineers in a cross-functional product squad.",
        "required_skills": ["Vue", "JavaScript", "TypeScript", "CSS", "REST API"],
        "experience_level": "mid",
        "location": "London, UK",
        "employment_type": "full_time",
    },
    {
        "title": "Next.js Full-Stack Developer",
        "company": "Versa Digital",
        "description": "Build server-rendered applications using Next.js and React. Work on both API routes and UI. Strong TypeScript skills required.",
        "required_skills": ["Next.js", "React", "TypeScript", "Node.js", "SQL"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Angular Developer",
        "company": "Enterprise Logic",
        "description": "Develop and maintain enterprise Angular applications. Focus on performance, testing (Jasmine/Karma), and accessibility compliance.",
        "required_skills": ["Angular", "TypeScript", "HTML", "CSS", "REST API"],
        "experience_level": "mid",
        "location": "Chicago, IL",
        "employment_type": "full_time",
    },
    # ── Full-Stack ──────────────────────────────────────────────────────────
    {
        "title": "Full-Stack Developer",
        "company": "Momentum Works",
        "description": "Build features across the stack using React on the frontend and Node.js or Python on the backend. Comfortable with cloud deployments on AWS.",
        "required_skills": ["React", "Node.js", "Python", "SQL", "AWS"],
        "experience_level": "mid",
        "location": "Boston, MA",
        "employment_type": "full_time",
    },
    {
        "title": "Full-Stack Engineer (Django + React)",
        "company": "ClearView SaaS",
        "description": "Own features from database to UI. We use Django on the backend and React on the frontend. Strong SQL skills and understanding of REST APIs essential.",
        "required_skills": ["Django", "React", "Python", "PostgreSQL", "JavaScript"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── Data / Analytics ───────────────────────────────────────────────────
    {
        "title": "Data Analyst Intern",
        "company": "Civic Signal",
        "description": "Explore datasets, build clear reports, and help teams make evidence-based decisions with SQL and Python. Excellent mentorship provided.",
        "required_skills": ["SQL", "Python", "Data Analysis", "Pandas"],
        "experience_level": "internship",
        "location": "Chicago, IL",
        "employment_type": "internship",
    },
    {
        "title": "Data Analyst",
        "company": "Meridian Analytics",
        "description": "Query large datasets, build dashboards in Tableau, and present insights to stakeholders. Strong SQL and Excel skills are a must.",
        "required_skills": ["SQL", "Python", "Pandas", "Data Analysis", "Excel"],
        "experience_level": "entry",
        "location": "Atlanta, GA",
        "employment_type": "full_time",
    },
    {
        "title": "Senior Data Analyst",
        "company": "Foresight Capital",
        "description": "Lead analytics projects, build predictive models, and manage junior analysts. Experience with Python, SQL, and BI tools required.",
        "required_skills": ["SQL", "Python", "Data Analysis", "Tableau", "Excel"],
        "experience_level": "senior",
        "location": "New York, NY",
        "employment_type": "full_time",
    },
    # ── Machine Learning / AI ──────────────────────────────────────────────
    {
        "title": "Machine Learning Engineer",
        "company": "Aster Analytics",
        "description": "Develop and deploy machine learning systems using Python, PyTorch, NLP, and cloud infrastructure. Work on recommendation and ranking systems.",
        "required_skills": ["Python", "Machine Learning", "PyTorch", "AWS", "Docker"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "NLP Research Engineer",
        "company": "Linguatech AI",
        "description": "Research and productionize NLP models for text classification, entity recognition, and generation. TensorFlow and HuggingFace experience preferred.",
        "required_skills": ["Python", "Machine Learning", "TensorFlow", "NLP", "Research"],
        "experience_level": "senior",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "AI/ML Intern",
        "company": "Pulsar Labs",
        "description": "Support the ML team by preparing datasets, running experiments, and reporting results. Great starting point for a machine learning career.",
        "required_skills": ["Python", "Machine Learning", "NumPy", "Pandas"],
        "experience_level": "internship",
        "location": "Seattle, WA",
        "employment_type": "internship",
    },
    # ── Data Engineering ───────────────────────────────────────────────────
    {
        "title": "Data Engineer",
        "company": "Streamline Data",
        "description": "Design and maintain data pipelines using Apache Spark, Kafka, and AWS Glue. Manage large-scale ETL workflows and ensure data quality.",
        "required_skills": ["Python", "SQL", "Kafka", "AWS", "Docker"],
        "experience_level": "mid",
        "location": "Denver, CO",
        "employment_type": "full_time",
    },
    # ── DevOps / Cloud / SRE ───────────────────────────────────────────────
    {
        "title": "DevOps Engineer",
        "company": "ScaleStack",
        "description": "Manage CI/CD pipelines, Kubernetes clusters, and infrastructure-as-code with Terraform. Partner with engineering teams to improve reliability.",
        "required_skills": ["Docker", "Kubernetes", "AWS", "Terraform", "Linux"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Site Reliability Engineer",
        "company": "Uptime Systems",
        "description": "Own reliability and observability for production services. Set SLOs, build alerting, and reduce toil with automation.",
        "required_skills": ["Kubernetes", "Linux", "Docker", "AWS", "Python"],
        "experience_level": "senior",
        "location": "San Jose, CA",
        "employment_type": "full_time",
    },
    {
        "title": "Cloud Infrastructure Engineer",
        "company": "Nimbix Cloud",
        "description": "Architect scalable, secure cloud environments on AWS and GCP. Work with Terraform and Ansible to automate infrastructure provisioning.",
        "required_skills": ["AWS", "GCP", "Terraform", "Linux", "Docker"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "contract",
    },
    # ── Mobile ─────────────────────────────────────────────────────────────
    {
        "title": "iOS Developer",
        "company": "Polaris Mobile",
        "description": "Build user-focused iOS applications using Swift and SwiftUI. Work closely with product and design teams to deliver polished native experiences.",
        "required_skills": ["Swift", "iOS", "SwiftUI", "Git", "REST API"],
        "experience_level": "mid",
        "location": "Austin, TX",
        "employment_type": "full_time",
    },
    {
        "title": "Android Developer",
        "company": "Kinetic Apps",
        "description": "Develop and maintain Android apps using Kotlin and Jetpack Compose. Write clean, testable code and collaborate with designers.",
        "required_skills": ["Kotlin", "Android", "Java", "REST API", "Git"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "React Native Mobile Developer",
        "company": "CrossPlatform Co.",
        "description": "Build cross-platform mobile apps with React Native. Experience with both iOS and Android deployments and native module bridging preferred.",
        "required_skills": ["React Native", "JavaScript", "React", "iOS", "Android"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── QA / Testing ───────────────────────────────────────────────────────
    {
        "title": "QA Engineer",
        "company": "Precision Software",
        "description": "Design and implement automated test suites using Selenium and Pytest. Collaborate with engineers to maintain high quality across releases.",
        "required_skills": ["Python", "Selenium", "SQL", "Git", "Linux"],
        "experience_level": "entry",
        "location": "Remote",
        "employment_type": "full_time",
    },
    {
        "title": "Senior QA Automation Engineer",
        "company": "TrustBuild Tech",
        "description": "Lead quality strategy, build frameworks in Python and Playwright, and define testing standards across engineering teams.",
        "required_skills": ["Python", "Selenium", "SQL", "Docker", "Linux"],
        "experience_level": "senior",
        "location": "Toronto, Canada",
        "employment_type": "full_time",
    },
    # ── Security ───────────────────────────────────────────────────────────
    {
        "title": "Application Security Engineer",
        "company": "SecureAxis",
        "description": "Perform security reviews, threat modelling, and penetration testing. Help engineering teams build secure-by-default systems.",
        "required_skills": ["Python", "Linux", "SQL", "Git", "Docker"],
        "experience_level": "mid",
        "location": "Washington, DC",
        "employment_type": "full_time",
    },
    # ── Product & Design ───────────────────────────────────────────────────
    {
        "title": "Product Designer",
        "company": "Craft Studio",
        "description": "Design end-to-end product experiences from wireframe to high-fidelity prototype. Collaborate closely with product managers and engineers.",
        "required_skills": ["Figma", "UX Design", "Prototyping", "User Research", "Design Systems"],
        "experience_level": "mid",
        "location": "New York, NY",
        "employment_type": "full_time",
    },
    {
        "title": "UX Researcher",
        "company": "Human Signal",
        "description": "Plan and conduct user research including usability tests, interviews, and surveys. Translate findings into actionable product improvements.",
        "required_skills": ["User Research", "Figma", "Data Analysis", "UX Design"],
        "experience_level": "entry",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── Project / Agile ────────────────────────────────────────────────────
    {
        "title": "Scrum Master",
        "company": "Agile Foundry",
        "description": "Facilitate agile ceremonies, remove blockers for engineering teams, and coach squads on Scrum best practices. Jira administration experience helpful.",
        "required_skills": ["Agile", "Scrum", "Jira", "Project Management"],
        "experience_level": "mid",
        "location": "Chicago, IL",
        "employment_type": "full_time",
    },
    {
        "title": "Technical Project Manager",
        "company": "Meridian Group",
        "description": "Lead cross-functional projects from inception to delivery. Manage timelines, risks, and stakeholder communication with technical fluency.",
        "required_skills": ["Project Management", "Agile", "Jira", "SQL"],
        "experience_level": "senior",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── Internships ────────────────────────────────────────────────────────
    {
        "title": "Software Engineering Intern",
        "company": "Launchpad Tech",
        "description": "Join our summer program to build real features, receive mentorship, and learn what a career in software engineering looks like from the inside.",
        "required_skills": ["Python", "Git", "HTML", "CSS", "SQL"],
        "experience_level": "internship",
        "location": "Remote",
        "employment_type": "internship",
    },
    {
        "title": "Frontend Development Intern",
        "company": "Sparkle UI",
        "description": "Work alongside senior engineers building React components and improving accessibility. Great for students passionate about great UI.",
        "required_skills": ["JavaScript", "React", "HTML", "CSS", "Git"],
        "experience_level": "internship",
        "location": "San Francisco, CA",
        "employment_type": "internship",
    },
    # ── Lead / Architect ───────────────────────────────────────────────────
    {
        "title": "Lead Software Engineer",
        "company": "Keystone Platform",
        "description": "Lead a team of 5–8 engineers building core platform services. Balance hands-on coding with technical strategy and team mentorship.",
        "required_skills": ["Python", "Django", "PostgreSQL", "Docker", "AWS"],
        "experience_level": "lead",
        "location": "Boston, MA",
        "employment_type": "full_time",
    },
    {
        "title": "Solutions Architect",
        "company": "Summit Cloud",
        "description": "Design technical solutions for enterprise clients, working across cloud, data, and application layers. Strong communication skills required.",
        "required_skills": ["AWS", "GCP", "Docker", "Kubernetes", "SQL"],
        "experience_level": "lead",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── Node.js / JS Backend ───────────────────────────────────────────────
    {
        "title": "Node.js Backend Developer",
        "company": "StreamEdge",
        "description": "Build real-time APIs with Node.js and Express, backed by MongoDB and Redis. Experience with GraphQL is a strong plus.",
        "required_skills": ["Node.js", "JavaScript", "MongoDB", "Redis", "REST API"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── Java / Spring ─────────────────────────────────────────────────────
    {
        "title": "Java Backend Engineer",
        "company": "CoreWave Financial",
        "description": "Build robust, high-performance backend systems using Java 21 and Spring Boot. Work with Oracle and PostgreSQL databases in a regulated environment.",
        "required_skills": ["Java", "Spring", "SQL", "PostgreSQL", "Docker"],
        "experience_level": "mid",
        "location": "New York, NY",
        "employment_type": "full_time",
    },
    # ── Rust ───────────────────────────────────────────────────────────────
    {
        "title": "Systems Engineer (Rust)",
        "company": "Ironclad Systems",
        "description": "Build low-latency systems software in Rust. Work on networking, storage, and distributed systems for our cloud-native infrastructure.",
        "required_skills": ["Rust", "Linux", "Docker", "Kubernetes", "Git"],
        "experience_level": "senior",
        "location": "Remote",
        "employment_type": "full_time",
    },
    # ── C++ ────────────────────────────────────────────────────────────────
    {
        "title": "C++ Software Engineer",
        "company": "Optima Robotics",
        "description": "Develop performance-critical software for robotics systems using C++ and Linux. Real-time programming and ROS experience preferred.",
        "required_skills": ["C++", "Linux", "Git", "Docker"],
        "experience_level": "senior",
        "location": "Boston, MA",
        "employment_type": "full_time",
    },
    # ── Part-time / Contract ───────────────────────────────────────────────
    {
        "title": "Freelance React Developer",
        "company": "OpenWork Collective",
        "description": "Take on project-based work building React web apps for various clients. Flexible hours, fully remote, and paid per milestone.",
        "required_skills": ["React", "JavaScript", "CSS", "REST API", "Git"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "contract",
    },
    {
        "title": "Part-Time Data Entry & Python Analyst",
        "company": "DataBridge",
        "description": "Process and validate datasets using Python scripts. Ideal for a student or career-switcher looking for flexible part-time tech work.",
        "required_skills": ["Python", "SQL", "Excel", "Data Analysis"],
        "experience_level": "entry",
        "location": "Remote",
        "employment_type": "part_time",
    },
    # ── GraphQL / Modern API ───────────────────────────────────────────────
    {
        "title": "GraphQL API Engineer",
        "company": "Nexus Graph",
        "description": "Design and maintain a GraphQL API layer for our data platform. Work with Apollo Server, Node.js, and PostgreSQL.",
        "required_skills": ["GraphQL", "Node.js", "JavaScript", "PostgreSQL", "Docker"],
        "experience_level": "mid",
        "location": "Remote",
        "employment_type": "full_time",
    },
]


class Command(BaseCommand):
    help = "Create a diverse development dataset of sample job listings (40+ roles)."

    def handle(self, *args, **options):
        from matching.services import update_job_embedding

        created = 0
        for data in SAMPLE_JOBS:
            job, was_created = Job.objects.get_or_create(
                title=data["title"], company=data["company"], defaults=data
            )
            if was_created:
                update_job_embedding(job)
                created += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {created} new job(s). Total in DB: {Job.objects.count()}."))
