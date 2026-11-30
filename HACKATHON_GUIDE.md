# Nivaran AI — Hackathon Presentation & Demo Walkthrough

> **Project:** Nivaran AI  
> **Tagline:** *"From Complaints to Solutions with AI"*  
> **Scope:** Madhya Pradesh (All 55 Districts), India — Hackathon Prototype (`DEMO DATA`)

---

## 1. Hackathon Presentation Content (Slide-by-Slide Outline)

### Slide 1 — Title & Vision
- **Nivaran AI**: *From Complaints to Solutions with AI*
- **Mission:** Shift public grievance systems from reactive ticket closure to proactive, district-level root-cause prevention across Madhya Pradesh.
- **Note:** Prototype uses fictional DEMO DATA; not affiliated with CM Helpline 181 or official govt databases.

### Slide 2 — The Problem
- Citizens frequently file **repeat complaints** for the same chronic local issue (low water pressure, broken road junctions, feeder tripping, sewer overflow).
- Individual tickets are closed temporarily, while underlying **systemic root causes** remain unaddressed across districts.
- Bilingual (**Hindi + English**) grievance descriptions require explainable triage without black-box automation.

### Slide 3 — Our Solution: Nivaran AI
1. **55-District Madhya Pradesh Intelligence:** Centralized bilingual (`EN + हिन्दी`) state & district management covering all 55 MP districts.
2. **Bilingual NLP Triage & Similarity:** Analyzes Hindi & English complaints, extracts keywords, suggests department/category, detects similar past tickets with cosine similarity scores, and flags low-confidence cases for **Human Review**.
3. **Explainable Root-Cause & Intervention Tracking:** Clusters recurring complaints, attaches clickable supporting complaint evidence, proposes neutral systemic hypotheses, and lets authorized officers **Accept / Implement / Complete / Reject** preventive actions with **Before vs. After Intervention** tracking.

### Slide 4 — Architecture & Tech Stack
- **Frontend:** Responsive Blue & White GovTech UI (`HTML5`, `CSS3`, `Vanilla JS`, `<canvas>` charts, zero paid APIs).
- **Backend:** `Python FastAPI` + `SQLite` (`districts`, `departments`, `complaints`, `officer_actions`, `preventive_actions`).
- **NLP:** `scikit-learn` TF-IDF cosine / optional `sentence-transformers` multilingual embeddings (`paraphrase-multilingual-MiniLM-L12-v2`).
- **Privacy by Design:** Optional citizen name & masked mobile (`******XXXX`), parameterized SQL, XSS escaping, Human-in-the-Loop guardrails.

### Slide 5 — Social & Governance Impact
- Reduces repeat citizen grievances by turning clusters into targeted preventive maintenance.
- Supports Hindi & English citizen accessibility across urban and rural MP districts.
- Preserves human accountability: AI assists officers with evidence, never blames citizens/staff, and never auto-enforces unverified causes.

---

## 2. Step-by-Step Live Demo Walkthrough (3–4 Minutes)

1. **State-Wide Overview (`All Madhya Pradesh`)**
   - Open the dashboard and point out the prominent `DEMO DATA` and non-affiliation notice.
   - Show the **4 KPI Cards** (Total, Resolved, Pending, Repeat), **Department-wise MP Chart**, **Top 10 Districts with Recurring Issues**, and the **55-District Matrix** (switch between `Cards`, `Stats Table`, and `EN + हिन्दी` / `हिन्दी Only`).

2. **District Isolation Filtering**
   - Open the **Searchable District Dropdown**, type `Bhopal` or `भोपाल`, and select **Bhopal**.
   - Show how KPIs, Department charts, Category breakdown, Root-Cause clusters, and the Complaints table isolate strictly to Bhopal.
   - Click **All Madhya Pradesh** to restore the state-wide view.

3. **Bilingual Grievance Registration + AI Analysis**
   - Click **Register Complaint** in the top header.
   - Switch Preferred Language to **Hindi (हिन्दी)** to demonstrate live Hindi form labels, then enter a sample Hindi or English grievance (e.g., `"वार्ड 12 में पिछले 4 दिनों से पेयजल दबाव बहुत कम है और पाइपलाइन से पानी लीक हो रहा है।"`).
   - Click **Analyze with AI**: show detected language, suggested Department & Category, extracted keywords, short summary, similar complaint match %, explainability bullets, and click **Apply Suggested Dept & Category**.
   - Enter an optional fictional mobile (`9876543210`), pick a district from the 55-district dropdown, and click **Submit**. Highlight the generated unique ID (`NIV-MP-YY-XXXX`) and automatic privacy masking (`******3210`).

4. **Complaint Management & Inspection**
   - Search by the newly created Complaint ID in **Complaints Registry**.
   - Click **Inspect** to view full details, masked contact, explainable AI analysis, and SQLite officer actions audit trail.
   - Update status from `Pending` to `In Progress` or `Resolved` and show KPIs updating live.

5. **Root Cause Hypotheses & Officer Review**
   - Scroll to **District-Wise Root Cause Analytics**.
   - Show a **Possible Root Cause Hypothesis** (neutral systemic cause) and click one of its **Supporting Complaint Evidence** IDs.
   - Under **Preventive Actions & Officer Review**, enter an optional review note and click **Accept** or **Complete** — show the **Action Status Tracker** and **Before vs. After Intervention Trend** chart update live!
