#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Adds the English content layer + the new landing-page data to data/db.json.
Arabic stays in the base fields; English lives under each record's "en" object."""
import json, pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "data" / "db.json"
db = json.loads(p.read_text(encoding="utf-8"))
site = db["site"]

# ---------------------------------------------------------------- site
site["brandNameAr"] = "حسام الورداني لخدمات الموارد البشرية"
site["brandNameEn"] = "Hossam Elwardany HR Services"
site["locale"] = "ar"
site["disciplinesAr"] = ["الموارد البشرية", "الاستشارات القانونية", "التدريب", "الذكاء الاصطناعي في HR"]
site["disciplinesEn"] = ["HR", "Legal Consulting", "Training", "AI in HR"]
site["whyChooseAr"] = [
    "خبرة موارد بشرية وقانونية",
    "حلول مصممة على مقاس مؤسستك",
    "تدريب مهني معتمد",
    "التزام بنتيجة العمل",
]
site["whyChooseEn"] = [
    "Deep HR & Legal Expertise",
    "Tailored Solutions for Your Business",
    "Certified Professional Training",
    "Commitment to Your Success",
]
site["whyQuoteAr"] = "شريكك الموثوق في الموارد البشرية ونمو الأعمال"
site["whyQuoteEn"] = "Your Trusted Partner in Human Resources and Business Growth"
site["clients"] = [
    {"id": "cl1", "name": "Medicat", "nameAr": "ميديكات", "url": "", "order": 1, "status": "published"},
    {"id": "cl2", "name": "Renzo", "nameAr": "رينزو", "url": "", "order": 2, "status": "published"},
    {"id": "cl3", "name": "Betlo", "nameAr": "بيتلو", "url": "", "order": 3, "status": "published"},
    {"id": "cl4", "name": "DAGA", "nameAr": "داجا", "url": "", "order": 4, "status": "published"},
    {"id": "cl5", "name": "Our Farm", "nameAr": "أور فارم", "url": "", "order": 5, "status": "published"},
]
# derived, factual stats keep working on the about page (English labels added)
_EN_LABELS = {
    "years": "Years since career start",
    "services": "Service areas",
    "certificates": "Certificates & accreditations",
    "books": "Books & research projects",
}
for _st in site["stats"]:
    _st["labelEn"] = _EN_LABELS.get(_st.get("key"), _st.get("label", ""))
# the three reference figures: empty until Hossam approves real values, hidden while empty
site["homeStats"] = [
    {"key": "years", "label": "سنوات الخبرة", "labelEn": "Years Experience", "value": "", "suffix": "+"},
    {"key": "clients", "label": "عميل سعيد", "labelEn": "Happy Clients", "value": "", "suffix": "+"},
    {"key": "satisfaction", "label": "رضا العملاء", "labelEn": "Client Satisfaction", "value": "", "suffix": "%"},
]

site["en"] = {
    "name": "Hossam Elwardany",
    "brandName": "Hossam Elwardany HR Services",
    "title": "HR Consultant | Legal Consultant | Internationally Certified Trainer",
    "tagline": "Build People ... Develop Organizations",
    "shortBio": "HR and legal consultant and internationally certified trainer, helping individuals and organizations build clearer, more efficient and more sustainable ways of working.",
    "longBio": "I combine a legal background with hands-on HR practice to build working systems that are clear and actually usable inside organizations. I started my career in 2017 between legal consulting and human resources, and have worked with organizations in healthcare, pharmaceuticals, training, retail and services — on day-to-day operations as well as policies, procedures, performance management and organizational development.\n\nI believe HR is not an administrative paperwork function, but a strategic one that works at three levels at once: people, process and business results. That is why I always start from understanding the reality of the organization before proposing any solution, and treat policies and procedures as tools for organizing work rather than as administrative burden.\n\nI provide HR consulting and legal consulting related to employment relations, design practical training programs in HR, management, leadership and AI, and write about AI applications in human resources.",
    "positioning": "Combining legal understanding with HR, management, training and organizational development.",
    "address": "Tanta, Gharbia, Egypt",
    "roles": ["HR Consultant", "Legal Consultant", "Internationally Certified Trainer"],
    "disciplines": ["HR", "Legal Consulting", "Training", "AI in HR"],
    "whyChoose": [
        "Deep HR & Legal Expertise",
        "Tailored Solutions for Your Business",
        "Certified Professional Training",
        "Commitment to Your Success",
    ],
    "whyQuote": "Your Trusted Partner in Human Resources and Business Growth",
    "competencies": [
        "HR strategy & operations",
        "Recruitment & talent acquisition",
        "Employee relations, files & contracts",
        "Performance management & KPIs",
        "Workforce planning & organization design",
        "HR reporting & analytics",
        "Labour law awareness & compliance",
        "Digital transformation in HR",
        "Training & facilitation",
        "AI in human resources",
        "Document management & confidentiality",
    ],
    "languages": ["Arabic — native", "English — basic, currently developing"],
    "experience": [
        {"title": "HRCO / HR Operations & People Management", "org": "Multi-business group (healthcare, food & beverage, restaurants, marketing, general administration)", "points": [
            "Coordinate day-to-day HR across multiple business units.",
            "Support recruitment, interviews, selection, onboarding and employee documentation.",
            "Monitor attendance, leave, overtime, employee files and employee movement with line managers.",
            "Prepare operational HR reports, workforce data and follow-up records for management decisions.",
            "Build practical HR forms and workflows: attendance, penalties, investigations, KPIs, PIP, custody, leave, resignations.",
            "Support organizational restructuring and staffing reviews.",
        ]},
        {"title": "Human Resources Manager", "org": "Zewail Academy for Training and Courses", "points": [
            "Managed core HR operations: recruitment, contracts, attendance, payroll coordination, leave and employee files.",
            "Developed organizational structures, job descriptions, HR policies and procedures.",
            "Supported senior management with workforce planning, employee relations and HR reporting.",
            "Coordinated performance and incentive practices and maintained employee records.",
        ]},
        {"title": "Human Resources Specialist", "org": "Falcon Pharmaceuticals", "points": [
            "Coordinated recruitment, onboarding and hiring documentation.",
            "Maintained personnel files and supported employee relations and HR administration.",
            "Followed up employee documentation and HR processes in a regulated environment.",
        ]},
        {"title": "Human Resources Specialist", "org": "Al-Fayez External Books", "points": [
            "Supported HR policies, procedures and day-to-day employee administration.",
            "Followed up labour-law compliance, employee documentation and personnel records.",
            "Supported recruitment, internal communication and HR administrative processes.",
        ]},
        {"title": "Advertising & Marketing Manager", "org": "Al-Fayez External Books", "points": [
            "Managed advertising and marketing activities and coordinated operational tasks.",
            "Supported campaign execution, communication and operational coordination.",
        ]},
        {"title": "Human Resources Officer", "org": "Ekad Contracting Company", "points": [
            "Supported HR administration, employee records and personnel activities in a contracting environment.",
            "Followed up employee documentation and day-to-day HR requirements.",
        ]},
        {"title": "Freelance Lawyer / Legal Consultant", "org": "Independent practice", "points": [
            "Provided legal support, contract review and document analysis, focused on employment and business matters.",
            "Applied legal analysis, documentation and compliance to support HR decisions.",
        ]},
        {"title": "Founder", "org": "Hossam Elwardany HR Services", "points": [
            "HR consulting and practical support covering systems, recruitment, performance, policies and organizational development.",
            "Developed training content in HR, AI, digital transformation and career development.",
            "Supported organizations with practical HR forms, workflows and management-oriented reporting.",
        ]},
    ],
    "education": [
        {"title": "Bachelor of Laws (LL.B), Public Law", "org": "Tanta University"},
        {"title": "Human Resources Management Diploma", "org": ""},
        {"title": "Business Administration Diploma", "org": ""},
        {"title": "Data Analysis Diploma", "org": ""},
    ],
    "seo": {
        "metaTitle": "Hossam Elwardany | HR Consultant | Legal Consultant | Certified Trainer",
        "metaDescription": "Hossam Elwardany: HR consultant, legal consultant and internationally certified trainer in Egypt. HR consulting, organizational development, training and AI in HR.",
        "keywords": "HR consulting, legal consultant, training, HR, Egypt, Hossam Elwardany",
        "ogTitle": "Hossam Elwardany | HR Consultant | Legal Consultant",
        "ogDescription": "Build People ... Develop Organizations. HR consulting, legal consulting and corporate training.",
    },
}
# keep the English experience in step with the Arabic dates
for ar_item, en_item in zip(site["experience"], site["en"]["experience"]):
    en_item["from"] = ar_item.get("from", "")
    en_item["to"] = ar_item.get("to", "")
for ar_item, en_item in zip(site["education"], site["en"]["education"]):
    en_item["from"] = ar_item.get("from", "")
    en_item["to"] = ar_item.get("to", "")

# ---------------------------------------------------------------- services
EN_SERVICES = {
    "hr-management": dict(
        title="HR Consulting", short="Building an organized HR function that serves the day-to-day and strategic goals of the business.",
        full="I help the organization build a clear HR function: from defining roles and responsibilities, to organizing the employee lifecycle, standardizing forms and procedures, and producing reports managers actually use. The result is a system that works every day, not a set of papers in a drawer.",
        problem="No single reference point for HR means every manager acts differently, and files and decisions pile up undocumented.",
        solution="Analyse the current state, then design the workflow, forms and responsibilities, train the team to run them, and measure adherence.",
        deliverables=["Employee lifecycle workflow from hire to exit", "Forms and approval paths pack", "Roles and responsibilities matrix", "Diagnostic report with improvement priorities"],
        faq=[("Does implementation need a big in-house team?", "No. The solution is sized to your current team and built in steps you can apply gradually.")],
        category="HR Consulting"),
    "recruitment": dict(
        title="Recruitment & Talent Management", short="Analysing the real hiring need, selecting the right people and managing onboarding.",
        full="I start from the need itself: is this a new role or a redistribution of work? Then I build an accurate job description, selection tools that measure what we actually need, an organized interview path, and follow-up through the probation period.",
        problem="Fast hiring without clear selection criteria produces high turnover and repeated training cost.",
        solution="Define selection criteria, build a unified interview assessment, organize the interview path and follow up performance in the first 90 days.",
        deliverables=["Job description and selection criteria", "Standard interview scorecard", "Documented hiring workflow", "Onboarding and probation review plan"],
        faq=[("Does this include writing the job advert?", "Yes, as part of the recruitment pack, sized to the channels you already use.")],
        category="Recruitment"),
    "performance-kpis": dict(
        title="Performance Management & KPIs", short="Designing performance indicators and review cycles that connect individual work to business results.",
        full="I design a practical performance system: a limited set of measurable indicators, clear review cycles, a link to incentives where appropriate, and an improvement plan for underperformance instead of only penalties or transfers.",
        problem="Reviews without clear indicators turn into personal impressions, and employees never learn what is expected of them.",
        solution="Build indicators at role and department level, train managers to review and follow up, and prepare forms and a performance improvement plan.",
        deliverables=["KPI cards per role", "Review form and cycle", "Performance improvement plan (PIP)", "Results report and improvement points"],
        faq=[("Are the indicators linked to incentives?", "If the organization runs an incentive scheme, indicators are linked after confirming they are measurable and fair.")],
        category="Performance"),
    "organizational-development": dict(
        title="Organizational Development", short="Designing structure, roles and reporting lines to serve faster decisions.",
        full="A review of the current structure, identifying overlap and gaps in responsibility, then designing a target structure, clear roles and reporting lines, with job descriptions that reflect the actual work and not just the title.",
        problem="Legacy or personality-based structures create conflicting authority and slow decisions.",
        solution="Analyse units and responsibilities, design the target structure, document roles, and prepare a gradual transition plan.",
        deliverables=["Target organizational chart", "Roles and responsibilities guide", "Updated job descriptions", "Transition and internal communication plan"],
        faq=[("Does this mean reducing headcount?", "No. The goal is organizing work and distributing responsibility. Any headcount decision belongs to management and is not an automatic part of the design.")],
        category="Organizational Development"),
    "hr-restructuring": dict(
        title="HR Restructuring", short="Rebuilding the HR function itself: roles, tools and reporting.",
        full="Many HR departments work hard with little result because roles overlap and tools do not fit. I redistribute the work inside the function, decide what should stay in-house and what can be automated or outsourced, and rebuild the reporting.",
        problem="A team under constant pressure without clear priorities, and reports that never reach management on time.",
        solution="Diagnose time and effort, redistribute roles, simplify the tools and build a periodic reporting dashboard.",
        deliverables=["HR work map and priorities", "New role allocation", "Periodic reporting pack", "Tooling improvement plan"],
        faq=[("Is this done on site or remotely?", "Agreed based on the work: diagnosis and design can start remotely, implementation needs presence as required.")],
        category="HR Consulting"),
    "policies-procedures": dict(
        title="Policies & Procedures", short="Writing clear, balanced and workable policies, bylaws and procedures.",
        full="I write policies in language both employee and manager understand, connect them to procedures and forms, review labour-law alignment before approval, and set a path for periodic updates.",
        problem="Policies copied from other companies do not fit your size or your work, so they are ignored or applied selectively.",
        solution="Draft policies built on the reality of the organization, with procedures, forms, approval paths and employee communication.",
        deliverables=["Internal bylaws and core policies", "Procedures and implementation forms", "Employee summary", "Announcement and rollout plan"],
        faq=[("Is the wording legally reviewed?", "It is reviewed from a labour-law perspective before approval, with the final text approved by the responsible party inside the organization.")],
        category="Legal Consulting"),
    "labor-relations-legal": dict(
        title="Legal Consulting", short="Practical legal reading of employment matters and the management decisions connected to them.",
        full="I give a legal opinion based on the facts of the case and the documents available, in matters such as contracts, penalties, investigations, end of service and claims, clarifying risks and alternatives before a decision is executed.",
        problem="A management decision taken before reviewing its legal effect turns into a costly dispute.",
        solution="Review documents and facts, set out the legal options and risks, and draft the lowest-risk course of action.",
        deliverables=["Written legal opinion", "Contract and form review", "Documented procedural steps", "Notes to avoid recurring risks"],
        faq=[("Is this court representation?", "The service is advisory: opinions, document review and procedures. Court representation is agreed separately if needed.")],
        category="Legal Consulting"),
    "training-development": dict(
        title="Training & Development", short="Practical training programs in HR, management, leadership and professional skills.",
        full="I design training around a specific need, with applied content and exercises from real work, outputs participants can use after the session, and pre/post assessment where needed.",
        problem="Generic training leaves no impact because the content is not connected to participants' reality or their tasks.",
        solution="Analyse the need, design content and exercises, deliver interactively, then assess impact and follow up.",
        deliverables=["Customized training content", "Participant material and exercises", "Pre and post assessment", "Results report and recommendations"],
        faq=[("Can the program run remotely?", "Yes, through live or recorded sessions depending on the objective and the number of participants.")],
        category="Training"),
    "ai-in-hr": dict(
        title="AI in HR", short="Practical AI applications in analysis, reporting and automation inside HR.",
        full="I identify the repetitive tasks that AI tools can support, build realistic use cases with privacy and human-review guardrails, and train the team to use them safely and consistently.",
        problem="Random tool use without policy or review, with real risk to employee data confidentiality.",
        solution="Select suitable use cases, prepare templates and procedures, train the team, and set a clear usage policy.",
        deliverables=["Use cases ranked by impact", "Templates and workflows", "Safe usage policy", "Team training session"],
        faq=[("Is real employee data used?", "Sensitive data is not used without explicit guardrails; experiments run on anonymized or sample data first.")],
        category="AI in HR"),
    "digital-transformation": dict(
        title="Digital Transformation in HR", short="Simplifying HR operations with digital tools and data.",
        full="I review current processes, decide what can become a system or digital form, choose tools based on size and budget, and build reports that can be followed instead of scattered files.",
        problem="Paper forms and multiple spreadsheets consume time and produce unreliable data.",
        solution="Digital process map, appropriate tool selection, forms and reports setup, and team training.",
        deliverables=["Phased digital transformation map", "Tools and forms setup", "Reporting dashboard", "Team usage guide"],
        faq=[("Do you recommend a specific tool?", "Selection is based on size, budget and available skills, and presented as compared options rather than a preset recommendation.")],
        category="AI in HR"),
    "career-development": dict(
        title="Career Development", short="Supporting individuals in building a realistic career path in HR and management.",
        full="Career review sessions: assessing experience and skills, identifying gaps, building a practical development plan, and preparing the professional profile, CV and interviews.",
        problem="A career built on random opportunities without a plan, or a CV that does not reflect real experience.",
        solution="Analyse experience, define the target role, build a timed development plan, and prepare the application profile.",
        deliverables=["Skills assessment and development plan", "CV and profile review", "Interview preparation", "Short-term follow-up plan"],
        faq=[("Who is this for?", "HR and management professionals moving roles or aiming for a more senior position.")],
        category="Career"),
    "hr-strategy": dict(
        title="HR Strategy", short="Connecting the HR plan to business goals and indicators.",
        full="I work with management to translate business goals into HR priorities: which capabilities are needed, what must be developed, what must be organized, and how progress is measured periodically.",
        problem="An HR plan disconnected from the business plan delivers activities whose results are never measured.",
        solution="Workshop with management, build priorities and indicators, a phased execution plan, and periodic review.",
        deliverables=["HR plan linked to business goals", "Follow-up indicators", "Timed execution plan", "Periodic review template"],
        faq=[("Does this need a large team?", "No, but it needs senior management participation when setting priorities.")],
        category="HR Consulting"),
}

for s in db["services"]:
    en = EN_SERVICES.get(s["slug"])
    if not en:
        continue
    s["en"] = {
        "title": en["title"],
        "short": en["short"],
        "full": en["full"],
        "problem": en["problem"],
        "solution": en["solution"],
        "category": en["category"],
        "deliverables": en["deliverables"],
        "faq": [{"q": q, "a": a} for q, a in en["faq"]],
    }
    # the five headline services on the landing page
    s["featured"] = s["slug"] in {
        "ai-in-hr", "recruitment", "labor-relations-legal", "training-development", "hr-management"
    }

# ---------------------------------------------------------------- books / certificates
for b in db["books"]:
    if b["id"] == "b1":
        b["en"] = {
            "title": "The Organization Code",
            "subtitle": "What management does not see... creates everything that happens inside the company",
            "description": "A book project about the hidden patterns that govern work inside organizations: how decisions are really made, how culture forms, and why some systems succeed while others fail despite similar procedures.",
        }
    if b["id"] == "b2":
        b["en"] = {
            "title": "The Practical Guide to Human Resources Management and AI",
            "subtitle": "A practitioner's guide",
            "description": "An Arabic book published on Amazon Kindle covering HR practices and their AI applications in a practical style for practitioners.",
        }

EN_CERTS = {
    "c1": ("Scrum Fundamentals Certified (SFC)", "SCRUMstudy"),
    "c2": ("Scrum with AI Certified", "SCRUMstudy"),
    "c3": ("Certified International Trainer", "Arab Institute for Accreditation"),
    "c7": ("How to Sell Anything — training course", "Unihance / Masar Academy"),
    "c8": ("Project Management Skills Professional (PMSP)", "Udemy"),
    "c10": ("Google Digital Marketing Fundamentals", "Google"),
    "c11": ("Introduction to Artificial Intelligence", ""),
    "c12": ("Microsoft Excel Certificate", ""),
    "c13": ("Legal Skills Certificate", ""),
}
for c in db["certificates"]:
    if c["id"] in EN_CERTS:
        t, i = EN_CERTS[c["id"]]
        c["en"] = {"title": t, "issuer": i}

# ---------------------------------------------------------------- ui copy
db["ui"] = {
    "ar": {
        "nav_home": "الرئيسية", "nav_services": "الخدمات", "nav_about": "من أنا",
        "nav_training": "التدريب", "nav_clients": "العملاء", "nav_contact": "تواصل",
        "nav_books": "المؤلفات", "nav_certificates": "الشهادات", "nav_articles": "المقالات",
        "cta_contact": "تواصل معنا", "cta_consult": "اطلب استشارة", "cta_more": "اعرف المزيد",
        "services_title": "خدماتنا", "services_sub": "خمسة مجالات أساسية تغطي ما تحتاجه المؤسسة من الموارد البشرية حتى الالتزام القانوني.",
        "why_title": "لماذا نحن؟", "about_title": "عن حسام الورداني",
        "clients_title": "عملاؤنا", "clients_more": "والمزيد...",
        "testimonials_title": "ماذا يقول العملاء", "cta_title": "لننمو معًا",
        "cta_sub": "تواصل معنا اليوم لحل موارد بشرية مصمم لمؤسستك",
        "footer_slogan": "نبني الأشخاص... لنطور المؤسسات",
    },
    "en": {
        "nav_home": "Home", "nav_services": "Services", "nav_about": "About",
        "nav_training": "Training", "nav_clients": "Clients", "nav_contact": "Contact",
        "nav_books": "Books", "nav_certificates": "Certificates", "nav_articles": "Articles",
        "cta_contact": "Contact Us", "cta_consult": "Request a Consultation", "cta_more": "Learn More",
        "services_title": "Our Services", "services_sub": "Five core areas covering what an organization needs, from HR to legal compliance.",
        "why_title": "Why Choose Us?", "about_title": "About Hossam Elwardany",
        "clients_title": "Our Trusted Clients", "clients_more": "And More...",
        "testimonials_title": "What Our Clients Say", "cta_title": "Let's Grow Together",
        "cta_sub": "Contact us today for a tailored HR solution",
        "footer_slogan": "Build People ... Develop Organizations",
    },
}

db["testimonials"] = []
p.write_text(json.dumps(db, ensure_ascii=False, indent=2), encoding="utf-8")
print("i18n layer added:", len(db["services"]), "services,", len(db["site"]["clients"]), "clients")
