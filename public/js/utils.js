/**
 * Nivaran AI — Security, Formatting & CSV Utilities
 * Pure browser ES6 module attaching to window.NivaranUtils.
 */
(function () {
  "use strict";

  const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  /**
   * Escape HTML special characters safely for both element bodies and quoted attributes.
   */
  function escapeHtml(text) {
    return String(text ?? "").replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
  }

  /**
   * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) before CSV quoting.
   */
  function sanitizeCsvCell(val) {
    const raw = String(val ?? "");
    const normalized = raw.replace(/\r\n?/g, "\n");
    if (/^[\s]*[=+\-@\t\r]/.test(normalized)) {
      return `'${normalized}`;
    }
    return normalized;
  }

  function csvEscape(val) {
    const safe = sanitizeCsvCell(val);
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function getTodayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function maskMobileNumber(rawMobile) {
    const digits = String(rawMobile || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length < 4) return "******";
    return `******${digits.slice(-4)}`;
  }

  function formatDistrictLabel(districtName, mode, districtMap, defaultDisplayLang = "bilingual") {
    if (!districtName || districtName === "all") return "All Madhya Pradesh";
    const info = districtMap.get(districtName);
    if (!info) return districtName;

    const effectiveMode = mode || defaultDisplayLang;
    if (effectiveMode === "en") return info.name;
    if (effectiveMode === "hi") return info.nameHi;
    return `${info.name} (${info.nameHi})`;
  }

  function generateUniqueComplaintId(complaints) {
    const existingIds = new Set(complaints.map((c) => c.id));
    const yearSuffix = String(new Date().getFullYear()).slice(-2);
    let candidate = "";
    let guard = 0;

    do {
      const rand = Math.floor(1000 + Math.random() * 9000);
      candidate = `NIV-MP-${yearSuffix}-${rand}`;
      guard += 1;
    } while (existingIds.has(candidate) && guard < 120);

    if (existingIds.has(candidate)) {
      candidate = `NIV-MP-${Date.now().toString().slice(-6)}`;
    }
    return candidate;
  }

  function exportComplaintsCsv(rows, formatDistrictFn, showToastFn) {
    const headers = [
      "Complaint ID",
      "State",
      "District (MP)",
      "Department",
      "Category",
      "Citizen Name / Alias",
      "Contact (Masked)",
      "Language",
      "Status",
      "Priority",
      "Repeat Flag",
      "Repeat Count",
      "Filed Date",
      "Description (DEMO DATA)"
    ];

    const lines = [headers.map(csvEscape).join(",")];

    rows.forEach((r) => {
      lines.push(
        [
          r.id,
          r.state,
          formatDistrictFn(r.district),
          r.department,
          r.category,
          r.citizenAlias,
          r.maskedContact || "Not Provided",
          r.language,
          r.status,
          r.priority,
          r.isRepeat ? "Repeat" : "First Report",
          r.repeatCount,
          r.filedDate,
          r.description
        ]
          .map(csvEscape)
          .join(",")
      );
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nivaran-ai-mp-demo-complaints.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToastFn(`Exported ${rows.length} MP demo records to CSV.`);
  }

  function showToast(containerEl, message) {
    if (!containerEl) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    containerEl.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  window.NivaranUtils = {
    escapeHtml,
    sanitizeCsvCell,
    csvEscape,
    getTodayIsoDate,
    maskMobileNumber,
    formatDistrictLabel,
    generateUniqueComplaintId,
    exportComplaintsCsv,
    showToast
  };
})();
