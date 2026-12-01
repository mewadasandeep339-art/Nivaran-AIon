/**
 * Nivaran AI — Schema-Validated localStorage Persistence
 * Validates all stored records and defends against malformed or tampered JSON.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "nivaran_ai_mp_demo_complaints_v4";
  const ACTIONS_STORAGE_KEY = "nivaran_ai_mp_preventive_actions_v1";

  const VALID_STATUSES = new Set(["Pending", "In Progress", "Escalated", "Resolved"]);
  const VALID_PRIORITIES = new Set(["High", "Medium", "Low"]);
  const VALID_LANGUAGES = new Set(["English", "Hindi"]);
  const VALID_ACTION_STATUSES = new Set([
    "Pending Review",
    "Accepted",
    "In Implementation",
    "Completed",
    "Rejected"
  ]);
  const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  function clampText(value, maxLen, fallback = "") {
    if (typeof value !== "string") return fallback;
    const trimmed = value.trim();
    return trimmed ? trimmed.slice(0, maxLen) : fallback;
  }

  function sanitizeIsoDate(rawDate, fallbackDate) {
    if (typeof rawDate !== "string") return fallbackDate;
    const cleaned = rawDate.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return fallbackDate;
    const parsed = new Date(`${cleaned}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== cleaned) {
      return fallbackDate;
    }
    return cleaned;
  }

  function sanitizeOfficerActions(actions) {
    if (!Array.isArray(actions)) return [];
    return actions
      .filter((entry) => entry && typeof entry === "object" && !Array.isArray(entry))
      .slice(0, 25)
      .map((entry) => ({
        action_type: clampText(entry.action_type, 60, "Action Logged"),
        previous_status: VALID_STATUSES.has(entry.previous_status) ? entry.previous_status : "",
        new_status: VALID_STATUSES.has(entry.new_status) ? entry.new_status : "",
        officer_role: clampText(entry.officer_role, 80, "District Officer (Demo)"),
        action_note: clampText(entry.action_note, 300, ""),
        created_at: clampText(entry.created_at, 40, "")
      }));
  }

  function normalizeComplaint(record, config, districtMap) {
    const safeObj = record && typeof record === "object" && !Array.isArray(record) ? record : {};
    const validDepts = new Set(config.departments.map((d) => d.name));
    const rawDistrict = safeObj.district === "Agar-Malwa" ? "Agar Malwa" : safeObj.district;
    const districtName = districtMap.has(rawDistrict) ? rawDistrict : "Bhopal";
    const department = validDepts.has(safeObj.department) ? safeObj.department : "Public Works";
    const deptCats = config.departmentCategories[department] || ["Civic Infrastructure"];
    const category =
      typeof safeObj.category === "string" && safeObj.category.trim()
        ? clampText(safeObj.category, 100, deptCats[0])
        : deptCats[0];

    const status = VALID_STATUSES.has(safeObj.status) ? safeObj.status : "Pending";
    const priority = VALID_PRIORITIES.has(safeObj.priority) ? safeObj.priority : "Medium";
    const language = VALID_LANGUAGES.has(safeObj.language) ? safeObj.language : "English";
    const isRepeat = Boolean(safeObj.isRepeat);
    const numRepeat = Number(safeObj.repeatCount);
    const repeatCount = Number.isFinite(numRepeat)
      ? Math.max(1, Math.min(9999, Math.round(numRepeat)))
      : isRepeat
      ? 2
      : 1;

    const rawContact = typeof safeObj.maskedContact === "string" ? safeObj.maskedContact.trim() : "";
    const maskedContact = /^\*{4,6}\d{0,4}$/.test(rawContact) ? rawContact : "";

    return {
      id: clampText(safeObj.id, 32, `NIV-MP-${Date.now().toString().slice(-6)}`),
      state: config.state.name,
      district: districtName,
      department,
      category,
      title: clampText(safeObj.title, 200, "Citizen Grievance (Demo)"),
      description: clampText(safeObj.description, 500, "DEMO DATA: Recorded grievance."),
      language,
      status,
      priority,
      isRepeat,
      repeatCount,
      filedDate: sanitizeIsoDate(safeObj.filedDate, "2026-11-30"),
      citizenAlias: clampText(safeObj.citizenAlias, 80, "Anonymous Citizen (Demo)"),
      maskedContact,
      officerActions: sanitizeOfficerActions(safeObj.officerActions)
    };
  }

  function isValidRawComplaint(raw) {
    return (
      raw &&
      typeof raw === "object" &&
      !Array.isArray(raw) &&
      typeof raw.id === "string" &&
      raw.id.trim().length >= 3 &&
      typeof raw.description === "string" &&
      raw.description.trim().length >= 3
    );
  }

  function loadComplaintsFromStorage(config, districtMap, buildSeedFn) {
    const seeded = buildSeedFn();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      if (parsed.length === 0) {
        return [];
      }
      const validated = parsed
        .filter(isValidRawComplaint)
        .slice(0, 1000)
        .map((item) => normalizeComplaint(item, config, districtMap));

      if (validated.length > 0) {
        return validated;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch (_err) {
      // Fall back safely to default seeded MP demo dataset
    }
    return seeded;
  }

  function saveComplaintsToStorage(complaints) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    } catch (_err) {
      // Ignore storage quota or restricted context errors
    }
  }

  function loadPreventiveActions() {
    try {
      const raw = localStorage.getItem(ACTIONS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return {};
      }
      const safeMap = {};
      Object.keys(parsed).forEach((key) => {
        if (FORBIDDEN_KEYS.has(key) || key.length > 160) return;
        const entry = parsed[key];
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
        safeMap[key] = {
          status: VALID_ACTION_STATUSES.has(entry.status) ? entry.status : "Pending Review",
          officer_name: clampText(entry.officer_name, 80, ""),
          review_note: clampText(entry.review_note, 200, ""),
          reviewed_at: clampText(entry.reviewed_at, 40, "")
        };
      });
      return safeMap;
    } catch (_err) {
      return {};
    }
  }

  function savePreventiveActions(actions) {
    try {
      localStorage.setItem(ACTIONS_STORAGE_KEY, JSON.stringify(actions));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function clearDemoStorage() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIONS_STORAGE_KEY);
    } catch (_err) {
      // Ignore storage error
    }
  }

  window.NivaranStorage = {
    STORAGE_KEY,
    ACTIONS_STORAGE_KEY,
    VALID_STATUSES,
    VALID_PRIORITIES,
    VALID_LANGUAGES,
    VALID_ACTION_STATUSES,
    normalizeComplaint,
    loadComplaintsFromStorage,
    saveComplaintsToStorage,
    loadPreventiveActions,
    savePreventiveActions,
    clearDemoStorage
  };
})();
