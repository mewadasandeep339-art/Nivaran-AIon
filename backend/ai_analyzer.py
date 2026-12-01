"""
Nivaran AI — Bilingual (Hindi + English) Complaint NLP Analyzer
----------------------------------------------------------------
Provides explainable complaint analysis:
  1. Language detection (Hindi / English / Mixed)
  2. Keyword extraction (Hindi + English stopword filtering)
  3. Department & Category classification using prototype similarity + lexical signals
  4. Similar complaint detection using cosine similarity over text embeddings:
       - Primary: sentence-transformers ('paraphrase-multilingual-MiniLM-L12-v2')
         when installed and cached/available.
       - Fallback: scikit-learn TF-IDF (word + char_wb n-grams) cosine similarity,
         or pure-Python token cosine similarity if scikit-learn is unavailable.
  5. Short extractive summary generation
  6. Explainable reasoning & low-confidence human review flagging

Honesty & Limitations Notice:
  This module does NOT claim to use a custom-trained government classifier.
  When neural embeddings are unavailable, it explicitly reports the TF-IDF /
  lexical cosine fallback engine and its limitations.
"""

from __future__ import annotations

import math
import re
from collections import Counter
from typing import Protocol, TypedDict

# Optional open-source NLP libraries (graceful fallback if not installed yet)
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity as sklearn_cosine_similarity

    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False

try:
    from sentence_transformers import SentenceTransformer

    HAS_SENTENCE_TRANSFORMERS = True
except ImportError:
    HAS_SENTENCE_TRANSFORMERS = False

class SentenceEmbedder(Protocol):
    """Minimal protocol for optional SentenceTransformer instances."""

    def encode(self, sentences: list[str], normalize_embeddings: bool = True) -> list[list[float]]: ...


class DepartmentProfile(TypedDict):
    terms: set[str]
    prototype: str
    categories: dict[str, set[str]]


MULTILINGUAL_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
_EMBEDDER_INSTANCE: SentenceEmbedder | None = None
_EMBEDDER_ATTEMPTED = False

LOW_CONFIDENCE_THRESHOLD = 0.55
AMBIGUOUS_MARGIN_THRESHOLD = 0.08

ENGLISH_STOPWORDS = {
    "the", "is", "are", "was", "were", "in", "on", "at", "to", "for", "of", "and",
    "or", "a", "an", "from", "with", "by", "this", "that", "these", "those", "it",
    "be", "been", "has", "have", "had", "not", "no", "but", "as", "demo", "data",
    "complaint", "issue", "problem", "area", "near", "ward", "since", "last", "days",
    "please", "very", "due", "into", "over", "after", "before", "there", "their",
}

HINDI_STOPWORDS = {
    "के", "का", "की", "में", "से", "को", "पर", "है", "हैं", "था", "थी", "थे",
    "और", "या", "एक", "यह", "वह", "इस", "उस", "लिए", "कर", "रहा", "रही", "रहे",
    "गया", "गई", "गए", "हो", "नहीं", "भी", "तक", "साथ", "बाद", "द्वारा", "वार्ड",
    "क्षेत्र", "समस्या", "शिकायत", "डेमो", "पिछले", "दिनों", "बहुत", "अत्यंत", "होने",
}

# Bilingual prototype descriptions + domain anchor terms for explainable matching
DEPARTMENT_PROFILES: dict[str, DepartmentProfile] = {
    "Water Supply": {
        "prototype": (
            "Water supply pipeline leakage low pressure drinking water borewell handpump "
            "water quality turbidity chlorine overhead tank valve "
            "पेयजल पानी आपूर्ति पाइपलाइन लीकेज दबाव हैंडपंप बोरवेल टंकी जल गुणवत्ता"
        ),
        "terms": {
            "water", "pipeline", "pressure", "leak", "leakage", "borewell", "handpump",
            "turbidity", "chlorine", "drinking", "valve", "tank", "supply",
            "पानी", "पेयजल", "जल", "पाइपलाइन", "लीकेज", "दबाव", "हैंडपंप", "बोरवेल", "टंकी", "रिसाव",
        },
        "categories": {
            "Pipeline & Supply": {"pipeline", "pressure", "supply", "tail-end", "alternating", "दबाव", "आपूर्ति", "पेयजल", "पाइपलाइन"},
            "Water Quality": {"quality", "turbidity", "chlorine", "odor", "dirty", "contaminated", "गुणवत्ता", "गंदा", "बदबू"},
            "Leakage Control": {"leak", "leakage", "valve", "joint", "gasket", "wastage", "लीकेज", "रिसाव", "वाल्व"},
            "Handpump & Borewell": {"handpump", "borewell", "cylinder", "riser", "pump", "हैंडपंप", "बोरवेल", "मोटर"},
        },
    },
    "Roads & Transport": {
        "prototype": (
            "Road pothole damaged street highway traffic signal congestion bridge culvert "
            "bus transport speed breaker road safety "
            "सड़क गड्ढे यातायात सिग्नल जाम परिवहन पुलिया बाईपास धंसना"
        ),
        "terms": {
            "road", "pothole", "potholes", "traffic", "signal", "junction", "bypass",
            "highway", "culvert", "transport", "bus", "rutting", "bridge", "crossing", "marking",
            "सड़क", "गड्ढे", "गड्ढा", "यातायात", "सिग्नल", "जाम", "परिवहन", "बाईपास", "पुलिया", "धंसने",
        },
        "categories": {
            "Road Surface Damage": {"pothole", "potholes", "surface", "rutting", "eroded", "patch", "गड्ढे", "सड़क", "धंसने"},
            "Signal Maintenance": {"signal", "traffic", "timer", "sync", "crossing", "सिग्नल", "यातायात"},
            "Road Safety": {"safety", "marking", "speed", "breaker", "pedestrian", "bollards", "सुरक्षा"},
            "Rural Connectivity": {"rural", "panchayat", "culvert", "village", "link", "ग्रामीण", "संपर्क"},
        },
    },
    "Electricity & Grid": {
        "prototype": (
            "Electricity power outage voltage fluctuation transformer feeder tripping "
            "streetlight pole blackout 11kv line electric grid "
            "बिजली विद्युत कटौती वोल्टेज ट्रांसफार्मर फीडर स्ट्रीटलाइट अंधेरा"
        ),
        "terms": {
            "electricity", "power", "voltage", "fluctuation", "transformer", "feeder",
            "tripping", "outage", "blackout", "streetlight", "streetlamp", "11kv", "grid", "pole", "insulator",
            "बिजली", "विद्युत", "कटौती", "वोल्टेज", "ट्रांसफार्मर", "फीडर", "स्ट्रीटलाइट", "ग्रिड", "खंभा",
        },
        "categories": {
            "Feeder Load": {"voltage", "fluctuation", "load", "overload", "capacitor", "वोल्टेज", "फीडर", "लोड"},
            "Grid Reliability": {"outage", "power", "tripping", "unscheduled", "insulator", "cut", "कटौती", "बिजली"},
            "Public Lighting": {"streetlight", "streetlamp", "led", "lighting", "blackout", "dark", "स्ट्रीटलाइट", "रोशनी"},
            "Transformer Fault": {"transformer", "sparking", "burn", "11kv", "fault", "ट्रांसफार्मर"},
        },
    },
    "Sanitation & Waste": {
        "prototype": (
            "Garbage solid waste pickup dustbin compactor sewer overflow drain cleaning "
            "sanitation sewage dumping burning foul smell "
            "कचरा स्वच्छता सीवर नाली गंदगी डस्टबिन ओवरफ्लो सफाई डंपिंग"
        ),
        "terms": {
            "garbage", "waste", "trash", "bin", "bins", "compactor", "sewer", "sewage",
            "drain", "cleaning", "sanitation", "overflow", "dumping", "burning", "desilting",
            "कचरा", "स्वच्छता", "सीवर", "नाली", "नाले", "गंदगी", "डस्टबिन", "ओवरफ्लो", "सफाई", "डंपिंग",
        },
        "categories": {
            "Solid Waste Pickup": {"garbage", "waste", "bin", "bins", "pickup", "collection", "compactor", "कचरा", "उठाव", "डस्टबिन"},
            "Sewer Maintenance": {"sewer", "sewage", "chamber", "manhole", "overflow", "सीवर", "चैंबर", "ओवरफ्लो"},
            "Drain Cleaning": {"drain", "silted", "desilting", "blockage", "channel", "नाली", "नाले", "सफाई"},
            "Waste Compliance": {"burning", "dumping", "open", "smoke", "डंपिंग", "गंदगी"},
        },
    },
    "Healthcare Services": {
        "prototype": (
            "Hospital clinic medicine pharmacy stockout ambulance emergency doctor "
            "diagnostic lab report OPD health center "
            "अस्पताल स्वास्थ्य दवा एंबुलेंस क्लीनिक लैब जांच डॉक्टर मरीज"
        ),
        "terms": {
            "health", "hospital", "clinic", "medicine", "pharmacy", "stockout", "ambulance",
            "emergency", "doctor", "opd", "diagnostic", "lab", "fever", "patient",
            "अस्पताल", "स्वास्थ्य", "दवा", "दवाई", "एंबुलेंस", "जननी", "क्लीनिक", "लैब", "रिपोर्ट", "मरीज", "रोगी",
        },
        "categories": {
            "Pharmacy Inventory": {"medicine", "pharmacy", "stockout", "drug", "inventory", "दवा", "दवाई"},
            "Emergency Response": {"ambulance", "emergency", "dispatch", "response", "एंबुलेंस", "जननी", "आपातकालीन"},
            "Clinic Operations": {"clinic", "opd", "queue", "token", "doctor", "dispensary", "क्लीनिक", "मरीज"},
            "Diagnostic Services": {"diagnostic", "lab", "report", "test", "sample", "लैब", "रिपोर्ट", "जांच"},
        },
    },
    "Public Works": {
        "prototype": (
            "Drainage slab cover footpath paving tiles community hall school building "
            "roof leakage civic infrastructure repair construction "
            "लोक निर्माण स्लैब फुटपाथ विद्यालय भवन छत रिसाव मरम्मत नाला"
        ),
        "terms": {
            "slab", "cover", "footpath", "paving", "tiles", "walkway", "building", "roof",
            "school", "community", "hall", "gutter", "infrastructure", "paver", "repair",
            "नाला", "नाले", "स्लैब", "फुटपाथ", "विद्यालय", "भवन", "छत", "मरम्मत", "निर्माण",
        },
        "categories": {
            "Drainage Safety": {"slab", "cover", "stormwater", "open", "स्लैब", "नाला", "नाले"},
            "Civic Infrastructure": {"hall", "community", "gutter", "waterproofing", "भवन", "निर्माण"},
            "Pedestrian Paths": {"footpath", "walkway", "paving", "tiles", "paver", "फुटपाथ"},
            "School & Building Repair": {"school", "roof", "classroom", "leak", "विद्यालय", "छत", "कक्षाओं"},
        },
    },
    "Revenue & Land Records": {
        "prototype": (
            "Land mutation khasra correction certificate issuance income residence "
            "boundary demarcation tehsil portal patwari revenue "
            "राजस्व खसरा नामांतरण सीमांकन प्रमाण पत्र तहसील अभिलेख भूमि"
        ),
        "terms": {
            "land", "mutation", "khasra", "certificate", "income", "residence", "boundary",
            "demarcation", "tehsil", "patwari", "revenue", "ets", "portal",
            "राजस्व", "खसरा", "नामांतरण", "सीमांकन", "प्रमाण", "तहसील", "अभिलेख", "भूमि", "किसान",
        },
        "categories": {
            "Land Mutation Delay": {"mutation", "hearing", "notice", "नामांतरण", "प्रकरण"},
            "Khasra Correction": {"khasra", "record", "signature", "खसरा", "अभिलेख", "त्रुटि"},
            "Certificate Issuance": {"certificate", "income", "residence", "caste", "प्रमाण", "पत्र"},
            "Boundary Demarcation": {"boundary", "demarcation", "ets", "survey", "सीमांकन"},
        },
    },
}


def _get_sentence_embedder() -> SentenceEmbedder | None:
    """Lazy-load SentenceTransformer only if already installed and locally loadable."""
    global _EMBEDDER_INSTANCE, _EMBEDDER_ATTEMPTED
    if _EMBEDDER_ATTEMPTED:
        return _EMBEDDER_INSTANCE
    _EMBEDDER_ATTEMPTED = True
    if not HAS_SENTENCE_TRANSFORMERS:
        return None
    try:
        _EMBEDDER_INSTANCE = SentenceTransformer(MULTILINGUAL_MODEL_NAME, local_files_only=True)
    except Exception:
        _EMBEDDER_INSTANCE = None
    return _EMBEDDER_INSTANCE


def detect_text_language(text: str) -> str:
    """Detect English, Hindi, or Mixed Hindi-English script from Unicode ranges."""
    devanagari = len(re.findall(r"[\u0900-\u097F]", text))
    latin = len(re.findall(r"[A-Za-z]", text))
    if devanagari > 0 and latin > 5:
        return "Hindi + English (Mixed)"
    if devanagari > 0:
        return "Hindi"
    return "English"


def tokenize_bilingual(text: str) -> list[str]:
    """Tokenize English and Devanagari Hindi words while stripping punctuation."""
    cleaned = re.sub(r"DEMO\s*DATA\s*:?", " ", text, flags=re.IGNORECASE)
    raw_tokens = re.findall(r"[\u0900-\u097F]+|[A-Za-z0-9]+", cleaned.lower())
    tokens: list[str] = []
    for tok in raw_tokens:
        if len(tok) < 2:
            continue
        if tok in ENGLISH_STOPWORDS or tok in HINDI_STOPWORDS:
            continue
        tokens.append(tok)
    return tokens


def extract_keywords(text: str, top_k: int = 6) -> list[str]:
    """Extract salient bilingual keywords prioritizing domain terms and frequency."""
    tokens = tokenize_bilingual(text)
    if not tokens:
        return []

    domain_vocab = set()
    for prof in DEPARTMENT_PROFILES.values():
        domain_vocab.update(prof["terms"])

    counts = Counter(tokens)
    scored = sorted(
        counts.items(),
        key=lambda kv: (1 if kv[0] in domain_vocab else 0, kv[1], len(kv[0])),
        reverse=True,
    )
    return [word for word, _ in scored[:top_k]]


def generate_short_summary(text: str, department: str, category: str, district: str | None = None) -> str:
    """Create a concise extractive summary from the complaint description."""
    cleaned = re.sub(r"^\s*DEMO\s*DATA\s*:?\s*", "", text.strip(), flags=re.IGNORECASE)
    # Split on sentence boundaries (English '.' or Hindi danda '।' or newline)
    parts = [p.strip() for p in re.split(r"[।\.\n]+", cleaned) if p.strip()]
    lead = parts[0] if parts else cleaned
    if len(lead) > 110:
        lead = f"{lead[:107].rstrip()}..."
    loc_tag = f" in {district}" if district and district != "all" else ""
    return f"[{department} · {category}{loc_tag}] {lead}"


def _compute_cosine_similarities(query_text: str, corpus_texts: list[str]) -> tuple[list[float], str]:
    """
    Compute semantic/lexical cosine similarity between query_text and corpus_texts.
    Returns (scores_list, engine_label).
    """
    if not corpus_texts:
        return [], "none"

    embedder = _get_sentence_embedder()
    if embedder is not None:
        all_vecs = embedder.encode([query_text, *corpus_texts], normalize_embeddings=True)
        q_vec = all_vecs[0]
        scores = [float(max(0.0, min(1.0, sum(a * b for a, b in zip(q_vec, doc_vec))))) for doc_vec in all_vecs[1:]]
        return scores, f"sentence-transformers ({MULTILINGUAL_MODEL_NAME})"

    if HAS_SKLEARN:
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), analyzer="char_wb", min_df=1)
        matrix = vectorizer.fit_transform([query_text, *corpus_texts])
        sims = sklearn_cosine_similarity(matrix[0:1], matrix[1:]).flatten()
        return [float(max(0.0, min(1.0, s))) for s in sims], "scikit-learn TF-IDF (char_wb 1-2 n-gram cosine)"

    # Pure-Python token + character trigram cosine fallback
    def _ngrams(s: str) -> Counter:
        toks = tokenize_bilingual(s)
        grams = Counter(toks)
        compact = re.sub(r"\s+", " ", s.lower())
        for i in range(max(0, len(compact) - 2)):
            grams[compact[i : i + 3]] += 0.35
        return grams

    q_vec = _ngrams(query_text)
    q_norm = math.sqrt(sum(v * v for v in q_vec.values())) or 1.0
    scores = []
    for doc in corpus_texts:
        d_vec = _ngrams(doc)
        d_norm = math.sqrt(sum(v * v for v in d_vec.values())) or 1.0
        dot = sum(q_vec[k] * d_vec[k] for k in q_vec if k in d_vec)
        scores.append(float(max(0.0, min(1.0, dot / (q_norm * d_norm)))))
    return scores, "pure-python bilingual token + char-trigram cosine fallback"


def _score_departments(text: str, tokens_set: set[str], lower_text: str) -> tuple[list[dict[str, object]], str]:
    """Score candidate departments using lexical anchor signals and cosine similarity."""
    dept_names = list(DEPARTMENT_PROFILES.keys())
    prototype_texts = [str(DEPARTMENT_PROFILES[name]["prototype"]) for name in dept_names]
    proto_sims, similarity_engine = _compute_cosine_similarities(text, prototype_texts)

    candidates: list[dict[str, object]] = []
    for idx, dept_name in enumerate(dept_names):
        terms = DEPARTMENT_PROFILES[dept_name]["terms"]
        matched_terms = sorted(t for t in terms if t in tokens_set or t in lower_text)
        lexical_score = min(1.0, len(matched_terms) / 3.0)
        semantic_score = proto_sims[idx] if idx < len(proto_sims) else 0.0
        combined = round(min(0.98, 0.58 * lexical_score + 0.42 * min(1.0, semantic_score * 1.9)), 2)
        candidates.append(
            {
                "department": dept_name,
                "confidence": combined,
                "matched_terms": matched_terms[:6],
                "prototype_similarity": round(semantic_score, 3),
            }
        )
    candidates.sort(key=lambda d: float(d["confidence"]), reverse=True)
    return candidates, similarity_engine


def _predict_category(top_dept: dict[str, object], tokens_set: set[str], lower_text: str) -> tuple[str, list[str], float]:
    """Predict best-fitting category inside the winning department."""
    cat_map: dict[str, list[str]] = DEPARTMENT_PROFILES[str(top_dept["department"])]["categories"]  # type: ignore[assignment]
    best_category = next(iter(cat_map.keys()))
    best_hits: list[str] = []
    best_score = -1

    for cat_name, cat_terms in cat_map.items():
        hits = sorted(t for t in cat_terms if t in tokens_set or t in lower_text)
        if len(hits) > best_score:
            best_score = len(hits)
            best_category = cat_name
            best_hits = hits

    confidence = round(min(0.96, max(0.32, float(top_dept["confidence"]) * 0.8 + (0.15 if best_hits else 0.0))), 2)
    return best_category, best_hits, confidence


def _find_similar_complaints(
    text: str,
    tokens_set: set[str],
    existing_complaints: list[dict[str, object]],
    district: str | None,
    exclude_complaint_id: str | None,
) -> list[dict[str, object]]:
    """Rank similar existing complaints by cosine similarity and token overlap."""
    candidates = [c for c in existing_complaints if not (exclude_complaint_id and c.get("id") == exclude_complaint_id)]
    corpus_texts = [
        f"{c.get('title', '')} {c.get('description', '')} {c.get('category', '')} {c.get('department', '')}"
        for c in candidates
    ]
    corpus_sims, _ = _compute_cosine_similarities(text, corpus_texts)

    similar: list[dict[str, object]] = []
    for idx, item in enumerate(candidates):
        sim = corpus_sims[idx] if idx < len(corpus_sims) else 0.0
        same_district = bool(district and district != "all" and item.get("district") == district)
        item_tokens = set(tokenize_bilingual(f"{item.get('title', '')} {item.get('description', '')}"))
        overlap = sorted(tokens_set.intersection(item_tokens))[:5]
        if sim >= 0.16 or len(overlap) >= 2:
            similar.append(
                {
                    "id": item["id"],
                    "title": item["title"],
                    "district": item["district"],
                    "department": item["department"],
                    "category": item["category"],
                    "status": item["status"],
                    "similarity_score": round(sim, 3),
                    "same_district": same_district,
                    "overlapping_keywords": overlap,
                }
            )
    similar.sort(key=lambda s: (float(s["similarity_score"]), 1 if s["same_district"] else 0), reverse=True)
    return similar[:4]


def _evaluate_human_review(
    top_dept: dict[str, object],
    runner_up: dict[str, object],
) -> tuple[bool, list[str]]:
    """Flag low-confidence or ambiguous triage predictions for human officer review."""
    reasons: list[str] = []
    top_conf = float(top_dept["confidence"])
    runner_conf = float(runner_up["confidence"])

    if top_conf < LOW_CONFIDENCE_THRESHOLD:
        reasons.append(f"Top department confidence ({int(top_conf * 100)}%) is below the {int(LOW_CONFIDENCE_THRESHOLD * 100)}% threshold.")
    if round(top_conf - runner_conf, 2) < AMBIGUOUS_MARGIN_THRESHOLD and runner_conf > 0.25:
        reasons.append(
            f"Close ambiguity between {top_dept['department']} ({int(top_conf * 100)}%) and {runner_up['department']} ({int(runner_conf * 100)}%)."
        )
    if not top_dept["matched_terms"]:
        reasons.append("No clear domain anchor keywords matched; manual department triage recommended.")
    return bool(reasons), reasons


def _build_explainability_lines(
    top_dept: dict[str, object],
    best_category: str,
    best_cat_hits: list[str],
    top_similar: list[dict[str, object]],
) -> list[str]:
    """Generate concise human-readable reasoning bullets for AI triage results."""
    matched_terms: list[str] = top_dept["matched_terms"]  # type: ignore[assignment]
    top_dept_name = str(top_dept["department"])
    return [
        (
            f"Matched domain signals for {top_dept_name}: {', '.join(matched_terms)}."
            if matched_terms
            else f"No direct lexical anchor matched; relied on text similarity ({top_dept['prototype_similarity']})."
        ),
        (
            f"Category '{best_category}' selected via terms: {', '.join(best_cat_hits)}."
            if best_cat_hits
            else f"Defaulted to primary category '{best_category}' inside {top_dept_name}."
        ),
        (
            f"Found {len(top_similar)} similar demo complaint(s) (top cosine similarity: {int(float(top_similar[0]['similarity_score']) * 100)}%)."
            if top_similar
            else "No closely matching complaints met the similarity threshold in current demo records."
        ),
    ]


def analyze_complaint_text(
    description: str,
    existing_complaints: list[dict[str, object]],
    district: str | None = None,
    exclude_complaint_id: str | None = None,
) -> dict[str, object]:
    """Orchestrate bilingual complaint triage, similarity search, explainability, and review flagging."""
    text = description.strip()
    tokens_set = set(tokenize_bilingual(text))
    lower_text = text.lower()
    dept_candidates, similarity_engine = _score_departments(text, tokens_set, lower_text)
    top_dept = dept_candidates[0]
    runner_up = dept_candidates[1] if len(dept_candidates) > 1 else {"confidence": 0.0, "department": ""}
    best_category, best_cat_hits, category_confidence = _predict_category(top_dept, tokens_set, lower_text)
    top_similar = _find_similar_complaints(text, tokens_set, existing_complaints, district, exclude_complaint_id)
    needs_human_review, review_reasons = _evaluate_human_review(top_dept, runner_up)
    top_dept_name = str(top_dept["department"])

    return {
        "detected_language": detect_text_language(text),
        "suggested_department": top_dept_name,
        "department_confidence": top_dept["confidence"],
        "suggested_category": best_category,
        "category_confidence": category_confidence,
        "keywords": extract_keywords(text, top_k=6),
        "summary": generate_short_summary(text, top_dept_name, best_category, district),
        "similar_complaints": top_similar,
        "department_candidates": dept_candidates[:3],
        "explainability": _build_explainability_lines(top_dept, best_category, best_cat_hits, top_similar),
        "needs_human_review": needs_human_review,
        "review_reason": " ".join(review_reasons) if review_reasons else "Confidence meets automated triage threshold (demo).",
        "model_info": {
            "engine": similarity_engine,
            "is_demo_prototype": True,
            "limitations": (
                "Prototype NLP analyzer using multilingual embeddings (when cached) or TF-IDF/lexical cosine similarity "
                "with bilingual domain profiles. Not a fine-tuned government AI model; low-confidence outputs require human review."
            ),
        },
    }
