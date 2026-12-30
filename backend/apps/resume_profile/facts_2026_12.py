"""Owner-supplied profile facts (December 2026), mirrored from Portfolio/src/data/portfolio.ts.

Shared by ``seed_portfolio`` (new databases) and migration 0003 (existing databases).
The ``OLD_*`` values are what earlier seeds wrote: the migration replaces a record only
while it still matches, so edits made in Django Admin are kept. Once 0003 has run in
production, put later changes in a new module and migration instead of editing this one.
"""

# field -> (previously seeded value, current value)
PROFILE_TEXT = {
    "about_supporting": (
        "I’m Pritam Chaurasiya, a Forward Deployment Engineer. I work directly with you to "
        "understand how you handle enquiries, bookings or orders. Then I build the website, "
        "connect it to your tools and test the whole journey with you before launch.",
        "I’m Pritam Chaurasiya, a Full Stack Developer in Varanasi, India. I build production "
        "web applications for small teams and growing businesses, and work with you from first "
        "requirement to deployment.",
    ),
    "professional_summary": (
        "I turn day-to-day workflows into websites and web apps. I work directly with users, "
        "build accessible interfaces with React and Next.js, connect Django APIs to PostgreSQL "
        "and test the complete experience before deployment.",
        "Full Stack Developer in Varanasi, working as a Software Developer at Shubham Infotech "
        "since July 2025. I build and deploy web applications with Laravel, MySQL, Python and "
        "PostgreSQL, work directly with clients and turn business needs into features people use.",
    ),
    "experience_summary_note": (
        "Verified project work and self-directed engineering practice — no invented employment, "
        "client contracts, or inflated timelines.",
        "Client work at Shubham Infotech, alongside independent projects you can inspect on "
        "GitHub.",
    ),
    "education_notice": (
        "Editable education section — add confirmed institution, program, and academic dates in "
        "Django Admin or config.",
        "Add your institution, program, and academic dates in Django Admin.",
    ),
    "certifications_note": (
        "No unverified certifications listed. Add confirmed certificates when available.",
        "NIELIT O-Level (Grade C)",
    ),
    # A reminder to the owner does not belong in a résumé sent to a recruiter.
    "achievements_note": (
        "No fabricated awards or metrics listed. Add confirmed milestones when available.",
        "",
    ),
}

OLD_LOCATION = "To be confirmed (editable)"
LOCATION = {
    "location_value": "Varanasi, UP, India",
    "location_confirmed": True,
    "location_note": "Update in Django Admin if you move.",
}

OLD_AVAILABILITY = "Open to student collaborations & entry-level learning opportunities (editable)"
AVAILABILITY = {
    "availability_value": "Open to opportunities",
    "availability_confirmed": True,
    "availability_note": "Update in Django Admin when your availability changes.",
}

OLD_EDUCATION = {
    "institution": "[Institution name — editable]",
    "program": "[Degree / academic program — editable]",
    "period": "[Session dates — editable]",
}
EDUCATION = {
    "institution": "",
    "program": "BCA",
    "period": "2025–26",
    "status": "Pursuing",
    "notes": "",
    "confirmed": True,
}

EMPLOYER = "Shubham Infotech"
EMPLOYMENT = {
    "role": f"Software Developer — {EMPLOYER}",
    "context": "Client web applications",
    "period": "July 2025 – Present",
    "entry_type": "employment",
    "points": [
        "Led the development and deployment of 7+ dynamic web applications: MLM platforms, "
        "e-commerce stores, NGO portals and student management systems.",
        "Built with Laravel, MySQL, Python, PostgreSQL and modern frontend stacks.",
        "Work directly with clients, turn business needs into technical features and deploy to "
        "production on cPanel or Vercel.",
    ],
}

# skill group key -> (previously seeded items, current items)
SKILLS = {
    "languages": (
        ["TypeScript", "JavaScript", "Python", "Dart", "HTML5 & CSS3", "SQL"],
        ["TypeScript", "JavaScript ES6+", "Python", "Dart", "HTML5 & CSS3", "SQL"],
    ),
    "frontend": (
        ["Next.js (App Router)", "React", "Tailwind CSS", "Flutter", "Responsive & Accessible UI"],
        [
            "Next.js (App Router)", "React", "Tailwind CSS", "Bootstrap", "GSAP", "AOS",
            "Flutter", "Responsive & Accessible UI",
        ],
    ),
    "backendAndData": (
        [
            "Django & Django REST Framework (project stack)",
            "Django Channels (project stack)",
            "PostgreSQL & SQLite WAL (project stack)",
            "Redis & Celery (project stack)",
        ],
        [
            "Django & Django REST Framework", "Laravel", "Flask", "PostgreSQL", "MySQL",
            "Django Channels", "Redis & Celery", "REST APIs", "MVC architecture",
        ],
    ),
    "toolingAndDevops": (
        ["Git & GitHub", "Docker (project config)", "GitHub Actions (CI config)", "Cloudflare Pages"],
        [
            "Git & GitHub", "GitHub Actions", "Docker", "Cloudflare", "Vercel", "Render", "Neon",
            "AWS S3", "cPanel", "Postman", "XAMPP", "HeidiSQL",
        ],
    ),
    "currentlyDeepening": (
        [
            "Strict TypeScript & Python typing",
            "WCAG 2.2 AA accessibility",
            "Automated testing & Core Web Vitals",
        ],
        [
            "Strict TypeScript patterns",
            "WCAG 2.2 AA accessibility",
            "Automated testing & Core Web Vitals",
        ],
    ),
}

# capability number -> (previously seeded title and stack, current fields)
CAPABILITIES = {
    "01": (
        (
            "Backend & Data",
            ["Python", "Django REST Framework", "PostgreSQL", "Redis", "Celery", "Django Channels"],
        ),
        {
            "title": "Backend & Database",
            "summary": "Production-grade server logic with clean architecture, optimized queries, "
            "and rock-solid data integrity. Built for real user load, not just demos.",
            "project_stack": [
                "Python", "Django", "Laravel", "Flask", "PostgreSQL", "MySQL", "Redis", "Celery",
                "Django Channels", "REST APIs", "MVC Architecture",
            ],
            "personal_focus": ["REST API design", "Auth & session modeling", "Data validation"],
        },
    ),
    "02": (
        ("Frontend & Interface", ["React", "Next.js", "TypeScript", "Tailwind CSS", "Flutter / Dart"]),
        {
            "title": "Frontend & UI",
            "summary": "Responsive, accessible interfaces with calm typography and considered "
            "motion. Tailwind-first workflows with hand-tuned CSS where it matters.",
            "project_stack": [
                "HTML5", "CSS3", "JavaScript ES6+", "TypeScript", "React", "Next.js",
                "Tailwind CSS", "Bootstrap", "GSAP", "AOS Animation", "Flutter",
            ],
            "personal_focus": ["Semantic HTML", "Accessible components", "Responsive CSS"],
        },
    ),
    "03": (
        ("Development & Deployment", ["Docker", "GitHub Actions", "Cloudflare Pages"]),
        {
            "title": "DevOps & Deployment",
            "summary": "Version control, hosting, and shipping pipelines that don’t get in the "
            "way. From local development to production, every step is reproducible.",
            "project_stack": [
                "Git & GitHub", "GitHub Actions", "Docker", "Vercel", "Cloudflare", "Render",
                "Neon", "cPanel", "AWS S3", "XAMPP", "HeidiSQL", "Postman",
            ],
            "personal_focus": ["Version control", "Browser DevTools", "Automated checks"],
        },
    ),
}

OLD_OPEN_TO_TITLE = "Internships & thoughtful collaborations"
OPEN_TO = {
    "title": "New opportunities & collaborations",
    "detail": "Website projects, workflow tools, open-source contributions and engineering "
    "collaborations.",
}

OLD_FAQ_ANSWER = (
    "Student developer internships, learning-oriented software engineering collaborations, web "
    "application prototypes, and constructive feedback."
)
FAQ_ANSWER = "Website builds, redesigns, booking and enquiry tools, and feedback on LearningHub."
