"""
Nivaran AI — SQLite Database Setup & Seed Data (Madhya Pradesh Demo)
--------------------------------------------------------------------
Beginner-friendly SQLite database module using Python's built-in sqlite3.
Creates 4 relational tables:
  1. districts       (All 55 districts of Madhya Pradesh, EN + HI)
  2. departments     (7 civic departments & categories)
  3. complaints      (Public grievance records)
  4. officer_actions (Audit log of status changes & preventive actions)

Note: All pre-loaded data is fictional DEMO DATA for hackathon testing.
      Not connected to CM Helpline 181 or any official government database.
"""

from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
import json
import os
import sqlite3
import tempfile
from datetime import datetime, timezone
from pathlib import Path

LOCAL_DB_PATH = Path(__file__).resolve().parent / "nivaran_ai.db"


def resolve_db_path() -> Path:
    """Resolve a writable SQLite path for both local dev and Vercel serverless (/tmp)."""
    env_path = os.environ.get("NIVARAN_DB_PATH", "").strip()
    if env_path:
        return Path(env_path)

    # Vercel & AWS Lambda mount the deployment bundle read-only; /tmp is writable
    is_serverless = bool(
        os.environ.get("VERCEL")
        or os.environ.get("VERCEL_ENV")
        or os.environ.get("AWS_LAMBDA_FUNCTION_NAME")
    )
    if is_serverless or not os.access(LOCAL_DB_PATH.parent, os.W_OK):
        return Path(tempfile.gettempdir()) / "nivaran_ai.db"

    return LOCAL_DB_PATH


DB_PATH = resolve_db_path()
_INITIALIZED_PATHS: set[str] = set()

# All 55 Madhya Pradesh Districts (English + Hindi + Administrative Division)
MP_DISTRICTS: list[dict[str, int | str]] = [
    {"id": 1, "name": "Agar Malwa", "name_hi": "आगर मालवा", "division": "Ujjain"},
    {"id": 2, "name": "Alirajpur", "name_hi": "अलीराजपुर", "division": "Indore"},
    {"id": 3, "name": "Anuppur", "name_hi": "अनूपपुर", "division": "Shahdol"},
    {"id": 4, "name": "Ashoknagar", "name_hi": "अशोकनगर", "division": "Gwalior"},
    {"id": 5, "name": "Balaghat", "name_hi": "बालाघाट", "division": "Jabalpur"},
    {"id": 6, "name": "Barwani", "name_hi": "बड़वानी", "division": "Indore"},
    {"id": 7, "name": "Betul", "name_hi": "बैतूल", "division": "Narmadapuram"},
    {"id": 8, "name": "Bhind", "name_hi": "भिंड", "division": "Chambal"},
    {"id": 9, "name": "Bhopal", "name_hi": "भोपाल", "division": "Bhopal"},
    {"id": 10, "name": "Burhanpur", "name_hi": "बुरहानपुर", "division": "Indore"},
    {"id": 11, "name": "Chhatarpur", "name_hi": "छतरपुर", "division": "Sagar"},
    {"id": 12, "name": "Chhindwara", "name_hi": "छिंदवाड़ा", "division": "Jabalpur"},
    {"id": 13, "name": "Damoh", "name_hi": "दमोह", "division": "Sagar"},
    {"id": 14, "name": "Datia", "name_hi": "दतिया", "division": "Gwalior"},
    {"id": 15, "name": "Dewas", "name_hi": "देवास", "division": "Ujjain"},
    {"id": 16, "name": "Dhar", "name_hi": "धार", "division": "Indore"},
    {"id": 17, "name": "Dindori", "name_hi": "डिंडोरी", "division": "Jabalpur"},
    {"id": 18, "name": "Guna", "name_hi": "गुना", "division": "Gwalior"},
    {"id": 19, "name": "Gwalior", "name_hi": "ग्वालियर", "division": "Gwalior"},
    {"id": 20, "name": "Harda", "name_hi": "हरदा", "division": "Narmadapuram"},
    {"id": 21, "name": "Indore", "name_hi": "इंदौर", "division": "Indore"},
    {"id": 22, "name": "Jabalpur", "name_hi": "जबलपुर", "division": "Jabalpur"},
    {"id": 23, "name": "Jhabua", "name_hi": "झाबुआ", "division": "Indore"},
    {"id": 24, "name": "Katni", "name_hi": "कटनी", "division": "Jabalpur"},
    {"id": 25, "name": "Khandwa", "name_hi": "खंडवा", "division": "Indore"},
    {"id": 26, "name": "Khargone", "name_hi": "खरगोन", "division": "Indore"},
    {"id": 27, "name": "Maihar", "name_hi": "मैहर", "division": "Rewa"},
    {"id": 28, "name": "Mandla", "name_hi": "मंडला", "division": "Jabalpur"},
    {"id": 29, "name": "Mandsaur", "name_hi": "मंदसौर", "division": "Ujjain"},
    {"id": 30, "name": "Mauganj", "name_hi": "मऊगंज", "division": "Rewa"},
    {"id": 31, "name": "Morena", "name_hi": "मुरैना", "division": "Chambal"},
    {"id": 32, "name": "Narmadapuram", "name_hi": "नर्मदापुरम", "division": "Narmadapuram"},
    {"id": 33, "name": "Narsinghpur", "name_hi": "नरसिंहपुर", "division": "Jabalpur"},
    {"id": 34, "name": "Neemuch", "name_hi": "नीमच", "division": "Ujjain"},
    {"id": 35, "name": "Niwari", "name_hi": "निवाड़ी", "division": "Sagar"},
    {"id": 36, "name": "Pandhurna", "name_hi": "पांढुर्णा", "division": "Jabalpur"},
    {"id": 37, "name": "Panna", "name_hi": "पन्ना", "division": "Sagar"},
    {"id": 38, "name": "Raisen", "name_hi": "रायसेन", "division": "Bhopal"},
    {"id": 39, "name": "Rajgarh", "name_hi": "राजगढ़", "division": "Bhopal"},
    {"id": 40, "name": "Ratlam", "name_hi": "रतलाम", "division": "Ujjain"},
    {"id": 41, "name": "Rewa", "name_hi": "रीवा", "division": "Rewa"},
    {"id": 42, "name": "Sagar", "name_hi": "सागर", "division": "Sagar"},
    {"id": 43, "name": "Satna", "name_hi": "सतना", "division": "Rewa"},
    {"id": 44, "name": "Sehore", "name_hi": "सीहोर", "division": "Bhopal"},
    {"id": 45, "name": "Seoni", "name_hi": "सिवनी", "division": "Jabalpur"},
    {"id": 46, "name": "Shahdol", "name_hi": "शहडोल", "division": "Shahdol"},
    {"id": 47, "name": "Shajapur", "name_hi": "शाजापुर", "division": "Ujjain"},
    {"id": 48, "name": "Sheopur", "name_hi": "श्योपुर", "division": "Chambal"},
    {"id": 49, "name": "Shivpuri", "name_hi": "शिवपुरी", "division": "Gwalior"},
    {"id": 50, "name": "Sidhi", "name_hi": "सीधी", "division": "Rewa"},
    {"id": 51, "name": "Singrauli", "name_hi": "सिंगरौली", "division": "Rewa"},
    {"id": 52, "name": "Tikamgarh", "name_hi": "टीकमगढ़", "division": "Sagar"},
    {"id": 53, "name": "Ujjain", "name_hi": "उज्जैन", "division": "Ujjain"},
    {"id": 54, "name": "Umaria", "name_hi": "उमरिया", "division": "Shahdol"},
    {"id": 55, "name": "Vidisha", "name_hi": "विदिशा", "division": "Bhopal"},
]

MP_DEPARTMENTS: list[dict[str, str | list[str]]] = [
    {
        "name": "Water Supply",
        "name_hi": "जल प्रदाय",
        "categories": ["Pipeline & Supply", "Water Quality", "Leakage Control", "Handpump & Borewell"],
    },
    {
        "name": "Roads & Transport",
        "name_hi": "सड़क एवं परिवहन",
        "categories": ["Road Surface Damage", "Signal Maintenance", "Road Safety", "Rural Connectivity"],
    },
    {
        "name": "Electricity & Grid",
        "name_hi": "विद्युत एवं ग्रिड",
        "categories": ["Feeder Load", "Grid Reliability", "Public Lighting", "Transformer Fault"],
    },
    {
        "name": "Sanitation & Waste",
        "name_hi": "स्वच्छता एवं कचरा प्रबंधन",
        "categories": ["Solid Waste Pickup", "Sewer Maintenance", "Drain Cleaning", "Waste Compliance"],
    },
    {
        "name": "Healthcare Services",
        "name_hi": "स्वास्थ्य सेवाएँ",
        "categories": ["Pharmacy Inventory", "Emergency Response", "Clinic Operations", "Diagnostic Services"],
    },
    {
        "name": "Public Works",
        "name_hi": "लोक निर्माण",
        "categories": ["Drainage Safety", "Civic Infrastructure", "Pedestrian Paths", "School & Building Repair"],
    },
    {
        "name": "Revenue & Land Records",
        "name_hi": "राजस्व एवं भू-अभिलेख",
        "categories": ["Land Mutation Delay", "Khasra Correction", "Certificate Issuance", "Boundary Demarcation"],
    },
]


def utc_now_iso() -> str:
    """Return current UTC ISO timestamp string."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _open_raw_connection(db_path: Path | str = DB_PATH) -> sqlite3.Connection:
    """Open a raw SQLite connection without triggering lazy initialization."""
    target = Path(db_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(target), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def get_connection(db_path: Path | str = DB_PATH) -> Iterator[sqlite3.Connection]:
    """Open and cleanly close a SQLite connection with lazy serverless initialization."""
    target = Path(db_path)
    key = str(target.resolve()) if target.exists() else str(target)
    if key not in _INITIALIZED_PATHS or not target.exists():
        init_db(target)
    conn = _open_raw_connection(target)
    try:
        yield conn
    finally:
        conn.close()


def create_tables(conn: sqlite3.Connection) -> None:
    """Create the 4 core SQLite tables if they do not exist."""
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS districts (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            name_hi TEXT NOT NULL,
            division TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS departments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            name_hi TEXT NOT NULL,
            categories_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS complaints (
            id TEXT PRIMARY KEY,
            state TEXT NOT NULL DEFAULT 'Madhya Pradesh',
            district_id INTEGER NOT NULL,
            department_id INTEGER NOT NULL,
            category TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            language TEXT NOT NULL DEFAULT 'English',
            status TEXT NOT NULL DEFAULT 'Pending',
            priority TEXT NOT NULL DEFAULT 'Medium',
            is_repeat INTEGER NOT NULL DEFAULT 0,
            repeat_count INTEGER NOT NULL DEFAULT 1,
            filed_date TEXT NOT NULL,
            citizen_alias TEXT NOT NULL DEFAULT 'Anonymous Citizen (Demo)',
            masked_contact TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (district_id) REFERENCES districts(id),
            FOREIGN KEY (department_id) REFERENCES departments(id)
        );

        CREATE TABLE IF NOT EXISTS officer_actions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_id TEXT NOT NULL,
            action_type TEXT NOT NULL,
            previous_status TEXT NOT NULL DEFAULT '',
            new_status TEXT NOT NULL DEFAULT '',
            action_note TEXT NOT NULL,
            officer_role TEXT NOT NULL DEFAULT 'District Nodal Officer (Demo)',
            created_at TEXT NOT NULL,
            FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS preventive_actions (
            action_id TEXT PRIMARY KEY,
            district TEXT NOT NULL,
            department TEXT NOT NULL,
            category TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending Review',
            officer_name TEXT NOT NULL DEFAULT '',
            review_note TEXT NOT NULL DEFAULT '',
            reviewed_at TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL
        );
        """
    )


def seed_reference_tables(conn: sqlite3.Connection) -> None:
    """Insert or update all 55 Madhya Pradesh districts and 7 departments."""
    for dist in MP_DISTRICTS:
        conn.execute(
            """
            INSERT INTO districts (id, name, name_hi, division)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(name) DO UPDATE SET
                name_hi = excluded.name_hi,
                division = excluded.division;
            """,
            (dist["id"], dist["name"], dist["name_hi"], dist["division"]),
        )

    for dept in MP_DEPARTMENTS:
        conn.execute(
            """
            INSERT INTO departments (name, name_hi, categories_json)
            VALUES (?, ?, ?)
            ON CONFLICT(name) DO UPDATE SET
                name_hi = excluded.name_hi,
                categories_json = excluded.categories_json;
            """,
            (dept["name"], dept["name_hi"], json.dumps(dept["categories"])),
        )


def _build_demo_complaints() -> list[dict[str, str | int | bool]]:
    """Generate fictional DEMO DATA records covering all 55 Madhya Pradesh districts."""
    featured = [
        {
            "id": "NIV-MP-2601",
            "district": "Bhopal",
            "department": "Water Supply",
            "category": "Pipeline & Supply",
            "title": "Recurring low water pressure in Kolar Road Ward 82",
            "description": "DEMO DATA: Households across Sector C report low morning supply pressure for 3 consecutive weeks.",
            "language": "English",
            "status": "Escalated",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 14,
            "filed_date": "2026-11-30",
            "citizen_alias": "Resident Welfare K-82 (Demo)",
        },
        {
            "id": "NIV-MP-2602",
            "district": "Bhopal",
            "department": "Water Supply",
            "category": "Pipeline & Supply",
            "title": "कोलार रोड सेक्टर बी में सुबह पेयजल दबाव अत्यंत कम",
            "description": "DEMO DATA: पिछले दो सप्ताह से मुख्य वितरण लाइन में लीकेज के कारण पर्याप्त पानी नहीं मिल रहा है।",
            "language": "Hindi",
            "status": "Pending",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 9,
            "filed_date": "2026-11-29",
            "citizen_alias": "अमित वर्मा (Demo)",
        },
        {
            "id": "NIV-MP-2603",
            "district": "Indore",
            "department": "Roads & Transport",
            "category": "Signal Maintenance",
            "title": "Repeated traffic signal sync fault at Vijay Nagar Square",
            "description": "DEMO DATA: Peak-hour signal timer drift causing recurring evening congestion across Ring Road.",
            "language": "English",
            "status": "Pending",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 12,
            "filed_date": "2026-11-30",
            "citizen_alias": "Indore Transit Watch (Demo)",
        },
        {
            "id": "NIV-MP-2604",
            "district": "Indore",
            "department": "Sanitation & Waste",
            "category": "Sewer Maintenance",
            "title": "भंवरकुआं क्षेत्र में सीवर चैंबर बार-बार ओवरफ्लो होने की समस्या",
            "description": "DEMO DATA: मुख्य जंक्शन पर गाद जमा होने से सप्ताह में तीसरी बार सीवर लाइन जाम हुई।",
            "language": "Hindi",
            "status": "Escalated",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 10,
            "filed_date": "2026-11-29",
            "citizen_alias": "प्रिया जोशी (Demo)",
        },
        {
            "id": "NIV-MP-2605",
            "district": "Jabalpur",
            "department": "Electricity & Grid",
            "category": "Feeder Load",
            "title": "Evening voltage fluctuation in Garha Feeder Zone 3",
            "description": "DEMO DATA: Transformer load imbalance between 19:00-22:00 triggering repeated feeder tripping.",
            "language": "English",
            "status": "In Progress",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 11,
            "filed_date": "2026-11-29",
            "citizen_alias": "Garha Colony (Demo)",
        },
        {
            "id": "NIV-MP-2606",
            "district": "Gwalior",
            "department": "Water Supply",
            "category": "Water Quality",
            "title": "Turbidity spike reported in Morar overhead tank distribution",
            "description": "DEMO DATA: Repeat water clarity complaints logged across three adjoining wards after maintenance.",
            "language": "English",
            "status": "Escalated",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 9,
            "filed_date": "2026-11-28",
            "citizen_alias": "Morar Civic Group (Demo)",
        },
        {
            "id": "NIV-MP-2607",
            "district": "Ujjain",
            "department": "Sanitation & Waste",
            "category": "Solid Waste Pickup",
            "title": "फ्रीगंज मार्केट क्षेत्र में रात्रिकालीन कचरा उठाव अनियमित",
            "description": "DEMO DATA: सप्ताहांत भीड़ के बाद सुबह कचरा डिब्बे ओवरफ्लो हो रहे हैं।",
            "language": "Hindi",
            "status": "Pending",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 8,
            "filed_date": "2026-11-28",
            "citizen_alias": "महेश पाटीदार (Demo)",
        },
        {
            "id": "NIV-MP-2608",
            "district": "Rewa",
            "department": "Electricity & Grid",
            "category": "Transformer Fault",
            "title": "Frequent 11kV rural feeder tripping in Sirmour Road belt",
            "description": "DEMO DATA: Insulator breakdown and overload causing recurring evening outages.",
            "language": "English",
            "status": "Pending",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 10,
            "filed_date": "2026-11-28",
            "citizen_alias": "Rewa Farmers Forum (Demo)",
        },
        {
            "id": "NIV-MP-2609",
            "district": "Satna",
            "department": "Roads & Transport",
            "category": "Road Surface Damage",
            "title": "सतना-मैहर बाईपास जंक्शन पर बार-बार सड़क धंसने की शिकायत",
            "description": "DEMO DATA: भारी मालवाहक वाहनों और जल निकासी न होने से सड़क पर गड्ढे।",
            "language": "Hindi",
            "status": "Escalated",
            "priority": "High",
            "is_repeat": 1,
            "repeat_count": 8,
            "filed_date": "2026-11-29",
            "citizen_alias": "ट्रांसपोर्ट यूनियन (Demo)",
        },
        {
            "id": "NIV-MP-2610",
            "district": "Sagar",
            "department": "Water Supply",
            "category": "Handpump & Borewell",
            "title": "Recurring handpump cylinder failure in Makronia Ward 6",
            "description": "DEMO DATA: Four repeated repair requests logged in 30 days due to worn riser pipes.",
            "language": "English",
            "status": "Resolved",
            "priority": "Medium",
            "is_repeat": 1,
            "repeat_count": 7,
            "filed_date": "2026-11-25",
            "citizen_alias": "Makronia Block (Demo)",
        },
    ]

    covered = {item["district"] for item in featured}
    statuses = ["Pending", "In Progress", "Resolved", "Escalated"]
    priorities = ["High", "Medium", "Low"]
    seq = 2611

    for idx, dist in enumerate(MP_DISTRICTS):
        if dist["name"] in covered:
            continue
        dept = MP_DEPARTMENTS[idx % len(MP_DEPARTMENTS)]
        cats = dept["categories"]
        cat = cats[idx % len(cats)]
        is_hi = idx % 2 == 1
        is_repeat = 1 if idx % 3 != 2 else 0
        day = f"{18 + (idx % 12):02d}"

        featured.append(
            {
                "id": f"NIV-MP-{seq}",
                "district": dist["name"],
                "department": dept["name"],
                "category": cat,
                "title": (
                    f"{dist['name_hi']} वार्ड {(idx % 12) + 1} में {cat} से संबंधित डेमो शिकायत"
                    if is_hi
                    else f"{cat} service delivery complaint in {dist['name']} Ward {(idx % 12) + 1}"
                ),
                "description": (
                    f"DEMO DATA: {dist['name_hi']} ({dist['name']}) के नागरिकों द्वारा {dept['name']} के अंतर्गत {cat} हेतु काल्पनिक परीक्षण शिकायत।"
                    if is_hi
                    else f"DEMO DATA: Simulated fictional grievance for {dist['name']} under {dept['name']} ({cat})."
                ),
                "language": "Hindi" if is_hi else "English",
                "status": statuses[idx % len(statuses)],
                "priority": priorities[idx % len(priorities)],
                "is_repeat": is_repeat,
                "repeat_count": 2 + (idx % 5) if is_repeat else 1,
                "filed_date": f"2026-11-{day}",
                "citizen_alias": f"नागरिक {dist['name_hi']} (Demo)" if is_hi else f"Citizen #{dist['id']} (Demo)",
            }
        )
        seq += 1

        if idx % 2 == 0:
            dept2 = MP_DEPARTMENTS[(idx + 2) % len(MP_DEPARTMENTS)]
            cat2 = dept2["categories"][0]
            featured.append(
                {
                    "id": f"NIV-MP-{seq}",
                    "district": dist["name"],
                    "department": dept2["name"],
                    "category": cat2,
                    "title": f"{cat2} follow-up resolution log in {dist['name']}",
                    "description": f"DEMO DATA: Secondary fictional record showing resolved status under {dept2['name']} in {dist['name']}.",
                    "language": "English",
                    "status": "Resolved",
                    "priority": "Low",
                    "is_repeat": 0,
                    "repeat_count": 1,
                    "filed_date": f"2026-11-{12 + (idx % 10):02d}",
                    "citizen_alias": f"Civic Forum {dist['name']} (Demo)",
                }
            )
            seq += 1

    return featured


def seed_demo_complaints(conn: sqlite3.Connection, force_reset: bool = False) -> None:
    """Populate fictional DEMO DATA complaints and sample officer actions if empty or reset."""
    if force_reset:
        conn.execute("DELETE FROM preventive_actions;")
        conn.execute("DELETE FROM officer_actions;")
        conn.execute("DELETE FROM complaints;")
    else:
        existing = conn.execute("SELECT COUNT(*) AS cnt FROM complaints;").fetchone()["cnt"]
        if existing > 0:
            return

    dist_ids = {
        row["name"]: row["id"]
        for row in conn.execute("SELECT id, name FROM districts;").fetchall()
    }
    dept_ids = {
        row["name"]: row["id"]
        for row in conn.execute("SELECT id, name FROM departments;").fetchall()
    }

    now = utc_now_iso()
    for item in _build_demo_complaints():
        conn.execute(
            """
            INSERT INTO complaints (
                id, state, district_id, department_id, category, title, description,
                language, status, priority, is_repeat, repeat_count, filed_date,
                citizen_alias, masked_contact, created_at, updated_at
            ) VALUES (?, 'Madhya Pradesh', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?);
            """,
            (
                item["id"],
                dist_ids[item["district"]],
                dept_ids[item["department"]],
                item["category"],
                item["title"],
                item["description"],
                item["language"],
                item["status"],
                item["priority"],
                item["is_repeat"],
                item["repeat_count"],
                item["filed_date"],
                item["citizen_alias"],
                now,
                now,
            ),
        )

    # Seed sample officer actions for audit visibility
    sample_actions = [
        (
            "NIV-MP-2601",
            "Escalation Flagged",
            "Pending",
            "Escalated",
            "Flagged for zonal valve pressure inspection in Kolar Road (DEMO).",
            "District Nodal Officer — Bhopal (Demo)",
        ),
        (
            "NIV-MP-2605",
            "Field Inspection Assigned",
            "Pending",
            "In Progress",
            "Transformer phase balancing team dispatched to Garha Zone 3 (DEMO).",
            "Electrical Safety Officer — Jabalpur (Demo)",
        ),
        (
            "NIV-MP-2610",
            "Ticket Resolved",
            "In Progress",
            "Resolved",
            "Riser pipe & cylinder assembly replaced in Makronia Ward 6 (DEMO).",
            "PHE Block Engineer — Sagar (Demo)",
        ),
    ]
    for cid, act_type, prev_s, new_s, note, role in sample_actions:
        conn.execute(
            """
            INSERT INTO officer_actions (
                complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?);
            """,
            (cid, act_type, prev_s, new_s, note, role, now),
        )


def init_db(db_path: Path | str = DB_PATH, force_reset: bool = False) -> None:
    """Initialize SQLite schema and seed reference + demo tables."""
    target = Path(db_path)
    conn = _open_raw_connection(target)
    try:
        with conn:
            create_tables(conn)
            seed_reference_tables(conn)
            seed_demo_complaints(conn, force_reset=force_reset)
    finally:
        conn.close()
    key = str(target.resolve()) if target.exists() else str(target)
    _INITIALIZED_PATHS.add(key)
