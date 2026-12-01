/**
 * Nivaran AI — Client-Side Bilingual Demo NLP & Root-Cause Engine
 * Transparent client-side keyword/cosine demo analysis and district clustering.
 */
(function () {
  "use strict";

  const LOCAL_AI_PROFILES = {
    "Water Supply": {
      terms: [
        "water", "pipeline", "pressure", "leak", "leakage", "borewell", "handpump", "turbidity", "valve",
        "पानी", "पेयजल", "जल", "पाइपलाइन", "लीकेज", "दबाव", "हैंडपंप", "बोरवेल"
      ],
      categories: {
        "Pipeline & Supply": ["pipeline", "pressure", "supply", "पाइपलाइन", "दबाव", "आपूर्ति", "पेयजल"],
        "Water Quality": ["quality", "turbidity", "chlorine", "odor", "गुणवत्ता", "गंदा"],
        "Leakage Control": ["leak", "leakage", "valve", "joint", "लीकेज", "रिसाव", "वाल्व"],
        "Handpump & Borewell": ["handpump", "borewell", "cylinder", "हैंडपंप", "बोरवेल"]
      }
    },
    "Roads & Transport": {
      terms: [
        "road", "pothole", "traffic", "signal", "junction", "bypass", "highway", "culvert",
        "सड़क", "गड्ढे", "यातायात", "सिग्नल", "जाम", "बाईपास", "धंसने"
      ],
      categories: {
        "Road Surface Damage": ["pothole", "surface", "rutting", "गड्ढे", "सड़क", "धंसने"],
        "Signal Maintenance": ["signal", "traffic", "timer", "सिग्नल", "यातायात"],
        "Road Safety": ["safety", "marking", "breaker", "सुरक्षा"],
        "Rural Connectivity": ["rural", "panchayat", "culvert", "ग्रामीण"]
      }
    },
    "Electricity & Grid": {
      terms: [
        "electricity", "power", "voltage", "fluctuation", "transformer", "feeder", "tripping", "outage",
        "streetlight", "11kv", "बिजली", "विद्युत", "कटौती", "वोल्टेज", "ट्रांसफार्मर", "फीडर", "स्ट्रीटलाइट"
      ],
      categories: {
        "Feeder Load": ["voltage", "fluctuation", "load", "वोल्टेज", "फीडर"],
        "Grid Reliability": ["outage", "tripping", "power", "कटौती", "बिजली"],
        "Public Lighting": ["streetlight", "led", "dark", "स्ट्रीटलाइट"],
        "Transformer Fault": ["transformer", "11kv", "ट्रांसफार्मर"]
      }
    },
    "Sanitation & Waste": {
      terms: [
        "garbage", "waste", "bin", "compactor", "sewer", "sewage", "drain", "cleaning", "overflow",
        "dumping", "कचरा", "स्वच्छता", "सीवर", "नाली", "नाले", "गंदगी", "डस्टबिन", "ओवरफ्लो", "सफाई"
      ],
      categories: {
        "Solid Waste Pickup": ["garbage", "waste", "bin", "pickup", "कचरा", "उठाव", "डस्टबिन"],
        "Sewer Maintenance": ["sewer", "sewage", "chamber", "overflow", "सीवर", "चैंबर", "ओवरफ्लो"],
        "Drain Cleaning": ["drain", "silted", "desilting", "नाली", "नाले", "सफाई"],
        "Waste Compliance": ["dumping", "burning", "डंपिंग", "गंदगी"]
      }
    },
    "Healthcare Services": {
      terms: [
        "hospital", "clinic", "medicine", "pharmacy", "stockout", "ambulance", "emergency", "lab",
        "diagnostic", "opd", "अस्पताल", "स्वास्थ्य", "दवा", "एंबुलेंस", "जननी", "लैब", "रिपोर्ट"
      ],
      categories: {
        "Pharmacy Inventory": ["medicine", "pharmacy", "stockout", "दवा"],
        "Emergency Response": ["ambulance", "emergency", "एंबुलेंस", "जननी"],
        "Clinic Operations": ["clinic", "opd", "queue", "क्लीनिक"],
        "Diagnostic Services": ["lab", "diagnostic", "report", "लैब", "रिपोर्ट"]
      }
    },
    "Public Works": {
      terms: [
        "slab", "cover", "footpath", "paving", "tiles", "building", "roof", "school", "repair",
        "नाला", "स्लैब", "फुटपाथ", "विद्यालय", "भवन", "छत", "मरम्मत"
      ],
      categories: {
        "Drainage Safety": ["slab", "cover", "स्लैब", "नाला"],
        "Civic Infrastructure": ["building", "hall", "भवन"],
        "Pedestrian Paths": ["footpath", "tiles", "paver", "फुटपाथ"],
        "School & Building Repair": ["school", "roof", "विद्यालय", "छत"]
      }
    },
    "Revenue & Land Records": {
      terms: [
        "land", "mutation", "khasra", "certificate", "boundary", "demarcation", "tehsil", "portal",
        "राजस्व", "खसरा", "नामांतरण", "सीमांकन", "प्रमाण", "तहसील"
      ],
      categories: {
        "Land Mutation Delay": ["mutation", "नामांतरण"],
        "Khasra Correction": ["khasra", "खसरा", "अभिलेख"],
        "Certificate Issuance": ["certificate", "प्रमाण", "पत्र"],
        "Boundary Demarcation": ["boundary", "demarcation", "सीमांकन"]
      }
    }
  };

  const NEUTRAL_HYPOTHESIS_MAP = {
    "Water Supply": {
      hypothesis:
        "Possible aging valve seals, air-lock pockets, or pressure drop along tail-end distribution pipelines during peak morning draw.",
      action:
        "Conduct zonal pressure audit, inspect high-leakage sluice joints, and install pressure telemetry at tail-end junctions."
    },
    "Roads & Transport": {
      hypothesis:
        "Possible sub-base moisture accumulation, shoulder drainage blockage, or cold-mix patch fatigue under heavy freight axle loads.",
      action:
        "Clear roadside stormwater outlets and schedule durable hot-mix resurfacing on recurring high-load junction segments."
    },
    "Electricity & Grid": {
      hypothesis:
        "Possible evening peak load imbalance across 11kV feeder phases or weathered line insulators causing recurring voltage dips.",
      action:
        "Rebalance transformer phase distribution, inspect insulator strings, and schedule thermal preventive checks before peak hours."
    },
    "Sanitation & Waste": {
      hypothesis:
        "Possible collection route scheduling overlap, reserve vehicle shortage, or silt buildup in high-density market sewer chambers.",
      action:
        "Deploy standby compactor coverage for peak market beats, enable GPS checkpoint verification, and schedule periodic desilting."
    },
    "Healthcare Services": {
      hypothesis:
        "Possible static inventory reorder thresholds, seasonal demand spikes, or shift-change handover lag in emergency dispatch.",
      action:
        "Configure automated min-max pharmacy buffer alerts and introduce 15-minute shift overlap protocols for emergency coordination."
    },
    "Public Works": {
      hypothesis:
        "Possible maintenance tender cycle lag causing minor civil hazards (drain slabs, roofs, walkways) to remain open across inspections.",
      action:
        "Establish rapid-repair zonal rate contracts for minor civic safety assets within a 72-hour turnaround target."
    },
    "Revenue & Land Records": {
      hypothesis:
        "Possible verification queue bottlenecks between portal steps or limited shared survey equipment scheduling across tehsil circles.",
      action:
        "Enable automated 15-day SLA milestone reminders and publish weekly pooled ETS survey schedules per circle."
    }
  };

  const STOPWORDS = new Set([
    "the", "and", "for", "with", "from", "this", "that", "in", "on", "of", "to", "is", "are",
    "demo", "data", "में", "के", "का", "की", "से", "को", "पर", "है", "हैं", "और", "यह", "समस्या", "शिकायत"
  ]);

  function extractTokens(text) {
    return (String(text || "").toLowerCase().match(/[\u0900-\u097F]+|[a-z0-9]+/g) || []).filter(
      (t) => t.length >= 2 && !STOPWORDS.has(t)
    );
  }

  function scoreDepartmentCandidates(cleanedLower, tokenSet) {
    const candidates = Object.entries(LOCAL_AI_PROFILES).map(([dept, prof]) => {
      const matched = prof.terms.filter((t) => tokenSet.has(t) || cleanedLower.includes(t));
      const conf = Number(Math.min(0.92, matched.length * 0.24).toFixed(2));
      return { department: dept, confidence: conf, matched_terms: matched.slice(0, 5) };
    });
    candidates.sort((a, b) => b.confidence - a.confidence);
    return candidates;
  }

  function selectBestCategory(department, cleanedLower, tokenSet) {
    const catMap = LOCAL_AI_PROFILES[department].categories;
    let bestCat = Object.keys(catMap)[0];
    let bestCatHits = [];
    Object.entries(catMap).forEach(([cat, terms]) => {
      const hits = terms.filter((t) => tokenSet.has(t) || cleanedLower.includes(t));
      if (hits.length > bestCatHits.length) {
        bestCatHits = hits;
        bestCat = cat;
      }
    });
    return { bestCat, bestCatHits };
  }

  function findSimilarComplaints(complaints, keywords, tokenSetSize, district, excludeId) {
    return complaints
      .filter((c) => !(excludeId && c.id === excludeId))
      .map((c) => {
        const docTokens = new Set(extractTokens(`${c.title} ${c.description}`));
        const overlap = keywords.filter((k) => docTokens.has(k));
        const denom = Math.sqrt((tokenSetSize || 1) * (docTokens.size || 1));
        const score = Number(Math.min(1, overlap.length / denom).toFixed(3));
        return {
          id: c.id,
          title: c.title,
          district: c.district,
          department: c.department,
          category: c.category,
          status: c.status,
          similarity_score: score,
          same_district: Boolean(district && district !== "all" && c.district === district),
          overlapping_keywords: overlap
        };
      })
      .filter((s) => s.similarity_score >= 0.14 || s.overlapping_keywords.length >= 2)
      .sort((a, b) => b.similarity_score - a.similarity_score)
      .slice(0, 3);
  }

  function buildExplainabilityNotes(top, bestCat, bestCatHits, similar) {
    return [
      top.matched_terms.length > 0
        ? `Matched domain keywords for ${top.department}: ${top.matched_terms.join(", ")}.`
        : "No strong domain keywords matched; low-confidence fallback guess.",
      bestCatHits.length > 0
        ? `Category '${bestCat}' matched terms: ${bestCatHits.join(", ")}.`
        : `Defaulted to primary category '${bestCat}'.`,
      similar.length > 0
        ? `Found ${similar.length} similar demo complaint(s) (top score: ${Math.round(similar[0].similarity_score * 100)}%).`
        : "No closely matching complaints exceeded the similarity threshold."
    ];
  }

  function analyzeComplaintLocally(text, complaints, district = null, excludeId = null) {
    const cleaned = String(text || "").trim();
    const hasHi = /[\u0900-\u097F]/.test(cleaned);
    const hasEn = /[A-Za-z]/.test(cleaned);
    const detectedLang = hasHi && hasEn ? "Hindi + English (Mixed)" : hasHi ? "Hindi" : "English";

    const tokenSet = new Set(extractTokens(cleaned));
    const keywords = Array.from(tokenSet).slice(0, 6);
    const candidates = scoreDepartmentCandidates(cleaned.toLowerCase(), tokenSet);
    const top = candidates[0];
    const second = candidates[1] || { confidence: 0 };
    const { bestCat, bestCatHits } = selectBestCategory(top.department, cleaned.toLowerCase(), tokenSet);
    const similar = findSimilarComplaints(complaints, keywords, tokenSet.size, district, excludeId);

    const lowConf =
      top.confidence < 0.55 || (top.confidence - second.confidence < 0.08 && second.confidence > 0.2);
    const leadSentence = cleaned.replace(/^DEMO\s*DATA\s*:?\s*/i, "").split(/[।\.\n]+/)[0].trim();
    const shortLead = leadSentence.length > 105 ? `${leadSentence.slice(0, 102)}...` : leadSentence;

    return {
      detected_language: detectedLang, suggested_department: top.department, department_confidence: top.confidence,
      suggested_category: bestCat,
      category_confidence: Number(Math.min(0.9, Math.max(0.32, top.confidence * 0.85)).toFixed(2)),
      keywords,
      summary: `[${top.department} · ${bestCat}${district && district !== "all" ? ` in ${district}` : ""}] ${shortLead}`,
      similar_complaints: similar, department_candidates: candidates.slice(0, 3),
      explainability: buildExplainabilityNotes(top, bestCat, bestCatHits, similar),
      needs_human_review: lowConf,
      review_reason: lowConf
        ? "Low confidence or ambiguous domain match — human officer review recommended."
        : "Confidence meets demo triage threshold.",
      model_info: {
        engine: "Browser Lexical Cosine Demo Engine (Client-Side Only)",
        is_demo_prototype: true,
        limitations:
          "Runs 100% client-side in your browser using bilingual keyword + cosine similarity matching (DEMO DATA only, not a trained ML model or external API)."
      }
    };
  }

  function computePriorityWithExplanation(totalReports, unresolvedCount, repeatThreads) {
    if (totalReports >= 15 || (unresolvedCount >= 2 && repeatThreads >= 2)) {
      return {
        priority: "Critical",
        explanation: `Critical Priority: ${totalReports} cumulative repeat reports across ${unresolvedCount} unresolved thread(s); high recurring public disruption risk (DEMO).`
      };
    }
    if (totalReports >= 7 || unresolvedCount >= 1) {
      return {
        priority: "High",
        explanation: `High Priority: ${totalReports} repeat reports with ${unresolvedCount} open case(s) requiring proactive preventive verification (DEMO).`
      };
    }
    if (totalReports >= 3) {
      return {
        priority: "Medium",
        explanation: `Medium Priority: ${totalReports} recurring filings detected; preventive scheduling advised before escalation (DEMO).`
      };
    }
    return {
      priority: "Low",
      explanation: `Low Priority: ${totalReports} isolated/low-volume signal; routine monitoring advised (DEMO).`
    };
  }

  function createClusterRecord(bucket, scopedCount, preventiveActions, formatDistrictFn) {
    const items = bucket.items;
    const repeatItems = items.filter((c) => c.isRepeat);
    if (repeatItems.length === 0 && items.length < 2 && scopedCount > 4) return null;

    const cumulativeReports = items.reduce((sum, c) => sum + Number(c.repeatCount || 1), 0);
    const unresolved = items.filter((c) => c.status !== "Resolved");
    const actionId = `PA::${bucket.district}::${bucket.department}::${bucket.category}`.replace(/\s+/g, "_");
    const kb = NEUTRAL_HYPOTHESIS_MAP[bucket.department] || NEUTRAL_HYPOTHESIS_MAP["Public Works"];
    const prio = computePriorityWithExplanation(cumulativeReports, unresolved.length, repeatItems.length);
    const saved = preventiveActions[actionId] || {};
    const evidence = items
      .slice()
      .sort((a, b) => Number(b.repeatCount || 1) - Number(a.repeatCount || 1))
      .slice(0, 4)
      .map((c) => ({
        id: c.id, title: c.title, district: c.district,
        status: c.status, filed_date: c.filedDate, repeat_count: Number(c.repeatCount || 1)
      }));

    return {
      action_id: actionId, district: bucket.district, department: bucket.department, category: bucket.category,
      cluster_title: `${bucket.category} Cluster — ${formatDistrictFn(bucket.district, "en")}`,
      complaint_count: items.length, repeat_threads: repeatItems.length, cumulative_reports: cumulativeReports,
      unresolved_count: unresolved.length, hypothesis: kb.hypothesis, verification_required: true,
      disclaimer: "Possible hypothesis only — human officer verification required.",
      supporting_evidence: evidence, recommended_action: kb.action, priority: prio.priority,
      priority_explanation: prio.explanation, action_status: saved.status || "Pending Review",
      officer_name: saved.officer_name || "", review_note: saved.review_note || "", reviewed_at: saved.reviewed_at || ""
    };
  }

  function buildLocalClusterList(scoped, preventiveActions, formatDistrictFn) {
    const clusterBuckets = new Map();
    scoped.forEach((item) => {
      const key = `${item.district}|||${item.department}|||${item.category}`;
      if (!clusterBuckets.has(key)) {
        clusterBuckets.set(key, { district: item.district, department: item.department, category: item.category, items: [] });
      }
      clusterBuckets.get(key).items.push(item);
    });

    const clusters = [];
    clusterBuckets.forEach((bucket) => {
      const record = createClusterRecord(bucket, scoped.length, preventiveActions, formatDistrictFn);
      if (record) clusters.push(record);
    });
    clusters.sort(
      (a, b) =>
        b.cumulative_reports - a.cumulative_reports ||
        b.unresolved_count - a.unresolved_count ||
        b.complaint_count - a.complaint_count
    );
    return clusters.slice(0, 12);
  }

  function buildAffectedDepartments(scoped) {
    const deptRollup = new Map();
    scoped.forEach((c) => {
      if (!deptRollup.has(c.department)) {
        deptRollup.set(c.department, { total: 0, repeat: 0, services: {} });
      }
      const d = deptRollup.get(c.department);
      d.total += 1;
      if (c.isRepeat) d.repeat += 1;
      d.services[c.category] = (d.services[c.category] || 0) + 1;
    });
    return Array.from(deptRollup.entries())
      .map(([dept, stats]) => {
        const topService = Object.entries(stats.services).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
        return { department: dept, total: stats.total, repeat: stats.repeat, top_service: topService };
      })
      .sort((a, b) => b.repeat - a.repeat || b.total - a.total);
  }

  function buildTrendAndIntervention(scoped, topClusters) {
    const buckets = [
      ["Nov 12–17", "2026-11-12", "2026-11-17"],
      ["Nov 18–22", "2026-11-18", "2026-11-22"],
      ["Nov 23–26", "2026-11-23", "2026-11-26"],
      ["Nov 27+", "2026-11-27", "9999-12-31"]
    ];
    const trendSeries = buckets.map(([label, startD, endD]) => {
      const win = scoped.filter((c) => c.filedDate >= startD && c.filedDate <= endD);
      return {
        label,
        total: win.length,
        repeat: win.filter((c) => c.isRepeat).length,
        resolved: win.filter((c) => c.status === "Resolved").length
      };
    });
    const baseline = topClusters.reduce((s, cl) => s + cl.cumulative_reports, 0) || 10;
    const acceptedOrActive = topClusters.filter((cl) =>
      ["Accepted", "In Implementation", "Completed"].includes(cl.action_status)
    ).length;
    const completedCount = topClusters.filter((cl) => cl.action_status === "Completed").length;
    const reduction = Math.min(0.45, acceptedOrActive * 0.06 + completedCount * 0.08);
    const interventionTrend = [
      { stage: "Pre-Intervention", before_count: baseline, after_count: baseline },
      { stage: "Early Action (+15d)", before_count: baseline, after_count: Math.max(1, Math.round(baseline * (1 - reduction * 0.55))) },
      { stage: "Post-Intervention (+30d)", before_count: baseline, after_count: Math.max(1, Math.round(baseline * (1 - reduction))) }
    ];
    return { trendSeries, interventionTrend };
  }

  function computeLocalRootCauseAnalytics(scoped, activeDistrict, preventiveActions, formatDistrictFn) {
    const isAllMP = activeDistrict === "all";
    const topClusters = buildLocalClusterList(scoped, preventiveActions, formatDistrictFn);
    const affectedDepartments = buildAffectedDepartments(scoped);
    const { trendSeries, interventionTrend } = buildTrendAndIntervention(scoped, topClusters);
    const statuses = ["Pending Review", "Accepted", "In Implementation", "Completed", "Rejected"];
    const actionStatusCounts = {};
    statuses.forEach((st) => {
      actionStatusCounts[st] = topClusters.filter((cl) => cl.action_status === st).length;
    });

    return {
      scope: isAllMP ? "All Madhya Pradesh (55 Districts)" : activeDistrict,
      is_demo_data: true,
      clusters: topClusters,
      affected_departments: affectedDepartments,
      trend_series: trendSeries,
      intervention_trend: interventionTrend,
      action_status_counts: actionStatusCounts
    };
  }

  window.NivaranAI = {
    LOCAL_AI_PROFILES,
    NEUTRAL_HYPOTHESIS_MAP,
    analyzeComplaintLocally,
    computeLocalRootCauseAnalytics
  };
})();
