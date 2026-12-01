/**
 * Nivaran AI — Complaints Table, Detail Modal, Notifications & Registration Helpers
 * Keeps rendering and form validation modular and concise.
 */
(function () {
  "use strict";

  function statusBadgeClass(status) {
    if (status === "Resolved") return "badge-resolved";
    if (status === "Pending") return "badge-pending";
    if (status === "In Progress") return "badge-progress";
    if (status === "Escalated") return "badge-escalated";
    return "badge-low";
  }

  function priorityBadgeClass(priority) {
    if (priority === "High") return "badge-high";
    if (priority === "Medium") return "badge-medium";
    return "badge-low";
  }

  function statusSelectClass(status) {
    if (status === "Resolved") return "status-resolved";
    if (status === "Pending") return "status-pending";
    if (status === "In Progress") return "status-progress";
    if (status === "Escalated") return "status-escalated";
    return "status-pending";
  }

  function renderPagination(dom, state, totalCount, totalPages, startIdx, endIdx) {
    if (totalCount === 0) {
      dom.tablePaginationBar.classList.add("hidden");
      return;
    }
    dom.tablePaginationBar.classList.remove("hidden");
    dom.paginationInfo.textContent = `Showing ${startIdx + 1}–${endIdx} of ${totalCount} complaints`;

    if (totalPages <= 1) {
      dom.paginationControls.innerHTML = "";
      return;
    }

    const buttons = [
      `<button class="page-btn" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? "disabled" : ""} type="button">&laquo; Prev</button>`
    ];
    let startPage = Math.max(1, state.currentPage - 2);
    const endPage = Math.min(totalPages, startPage + 4);
    startPage = Math.max(1, endPage - 4);

    for (let p = startPage; p <= endPage; p += 1) {
      buttons.push(`<button class="page-btn ${p === state.currentPage ? "active" : ""}" data-page="${p}" type="button">${p}</button>`);
    }
    buttons.push(
      `<button class="page-btn" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? "disabled" : ""} type="button">Next &raquo;</button>`
    );
    dom.paginationControls.innerHTML = buttons.join("");
  }

  function renderComplaintRowHtml(item, formatDistrictLabel, escapeHtml) {
    const statuses = ["Pending", "In Progress", "Escalated", "Resolved"];
    const statusOptions = statuses
      .map((st) => `<option value="${st}" ${item.status === st ? "selected" : ""}>${st}</option>`)
      .join("");

    return `
      <tr class="${item.isRepeat ? "row-repeat" : ""}">
        <td class="complaint-id-cell">${escapeHtml(item.id)}</td>
        <td>
          <div class="complaint-summary-title">${escapeHtml(item.title)}</div>
          <div class="complaint-summary-tags">
            <span>${escapeHtml(item.category)}</span>
            <span>· ${escapeHtml(item.citizenAlias)}</span>
            ${item.maskedContact ? `<span>· ${escapeHtml(item.maskedContact)}</span>` : ""}
            ${
              item.isRepeat
                ? `<span class="badge badge-repeat">Repeat ×${item.repeatCount}</span>`
                : '<span class="badge badge-low">First Report</span>'
            }
          </div>
        </td>
        <td>${escapeHtml(item.department)}</td>
        <td>${escapeHtml(formatDistrictLabel(item.district))}</td>
        <td><span class="badge badge-lang">${escapeHtml(item.language)}</span></td>
        <td>
          <select class="inline-status-select ${statusSelectClass(item.status)}"
            data-inline-status-id="${escapeHtml(item.id)}" aria-label="Update status for ${escapeHtml(item.id)}">
            ${statusOptions}
          </select>
        </td>
        <td><span class="badge ${priorityBadgeClass(item.priority)}">${escapeHtml(item.priority)}</span></td>
        <td>${escapeHtml(item.filedDate)}</td>
        <td>
          <div class="table-action-group">
            <button class="btn btn-outline btn-sm" data-inspect-id="${escapeHtml(item.id)}" type="button">Inspect</button>
            <button class="btn btn-danger-outline btn-sm" data-delete-id="${escapeHtml(item.id)}" type="button" title="Delete demo ticket">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }

  function renderComplaintsTable(opts) {
    const { dom, state, filtered, formatDistrictLabel, escapeHtml } = opts;
    dom.tableCountBadge.textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;

    if (filtered.length === 0) {
      dom.complaintsTableBody.innerHTML = "";
      dom.tableEmptyState.classList.remove("hidden");
      dom.tablePaginationBar.classList.add("hidden");
      return;
    }

    const isAll = state.pageSize === "all";
    const size = isAll ? filtered.length : Number(state.pageSize) || 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / size));
    state.currentPage = Math.max(1, Math.min(totalPages, state.currentPage));

    const startIdx = isAll ? 0 : (state.currentPage - 1) * size;
    const endIdx = Math.min(filtered.length, startIdx + size);
    const pageRows = filtered.slice(startIdx, endIdx);

    dom.tableEmptyState.classList.add("hidden");
    dom.complaintsTableBody.innerHTML = pageRows
      .map((item) => renderComplaintRowHtml(item, formatDistrictLabel, escapeHtml))
      .join("");
    renderPagination(dom, state, filtered.length, totalPages, startIdx, endIdx);
  }

  function renderNotifications(dom, state, escapeHtml) {
    const unreadCount = state.notifications.filter((n) => !n.read).length;
    dom.navNotifBadge.textContent = unreadCount;
    dom.topbarNotifBadge.textContent = unreadCount;
    dom.navNotifBadge.classList.toggle("hidden", unreadCount === 0);
    dom.topbarNotifBadge.classList.toggle("hidden", unreadCount === 0);
    dom.notifUnreadBadge.textContent = `${unreadCount} unread`;

    const visible = state.notifications.filter((n) => {
      if (state.notifFilter === "unread") return !n.read;
      if (state.notifFilter === "critical") return n.severity === "critical";
      return true;
    });

    if (visible.length === 0) {
      dom.notificationsList.innerHTML = '<div class="empty-state"><p>No notifications in this filter.</p></div>';
      return;
    }

    dom.notificationsList.innerHTML = visible
      .map((n) => {
        const sevClass = n.severity === "critical" ? "badge-high" : n.severity === "warning" ? "badge-medium" : "badge-progress";
        const sevLabel = n.severity === "critical" ? "Critical" : n.severity === "warning" ? "Advisory" : "AI Sync";
        const jumpBtn =
          n.filterDept !== "all" || n.filterDistrict !== "all"
            ? `<button class="btn btn-ghost btn-sm" data-notif-jump="${escapeHtml(n.id)}" type="button">Filter District</button>`
            : "";
        const readCtrl = !n.read
          ? `<button class="btn btn-ghost btn-sm" data-notif-read="${escapeHtml(n.id)}" type="button">Mark Read</button>`
          : "<span>Read</span>";
        return `
          <div class="notif-item ${n.read ? "" : "unread"}">
            <div class="notif-item-top">
              <span class="notif-item-title">${escapeHtml(n.title)}</span>
              <span class="badge ${sevClass}">${sevLabel}</span>
            </div>
            <p class="notif-item-body">${escapeHtml(n.body)}</p>
            <div class="notif-item-footer"><span>${escapeHtml(n.time)}</span><div>${jumpBtn}${readCtrl}</div></div>
          </div>
        `;
      })
      .join("");
  }

  function renderAiAnalysisHtml(analysis, escapeHtml) {
    const deptPct = Math.round((analysis.department_confidence || 0) * 100);
    const catPct = Math.round((analysis.category_confidence || 0) * 100);
    const kwHtml = analysis.keywords?.length
      ? analysis.keywords.map((k) => `<span class="keyword-chip">${escapeHtml(k)}</span>`).join("")
      : '<span class="keyword-chip">No salient keywords</span>';

    const simHtml = analysis.similar_complaints?.length
      ? analysis.similar_complaints
          .map(
            (s) => `
              <div class="similarity-row">
                <div>
                  <strong>${escapeHtml(s.id)}</strong> · ${escapeHtml(s.district)} (${escapeHtml(s.department)})
                  <div class="ai-sim-title">${escapeHtml(s.title)}</div>
                </div>
                <span class="pill-tag pill-blue">${Math.round((s.similarity_score || 0) * 100)}% similar</span>
              </div>
            `
          )
          .join("")
      : '<p class="ai-note-zero">No closely matching similar complaints found in current demo records.</p>';

    const reviewBanner = analysis.needs_human_review
      ? `<div class="review-warning-box"><strong>Needs Human Review:</strong> ${escapeHtml(analysis.review_reason)}</div>`
      : "";
    const explainHtml = (analysis.explainability || []).map((line) => `<li>${escapeHtml(line)}</li>`).join("");

    return `
      ${reviewBanner}
      <div><strong>Detected Language:</strong> ${escapeHtml(analysis.detected_language)}</div>
      <div><strong>Suggested Department &amp; Category:</strong> ${escapeHtml(analysis.suggested_department)} (${deptPct}% conf.) &rarr; ${escapeHtml(analysis.suggested_category)} (${catPct}% conf.)</div>
      <div><strong>Short Summary:</strong> ${escapeHtml(analysis.summary)}</div>
      <div><strong>Extracted Keywords:</strong><div class="keyword-chips ai-chips-mt">${kwHtml}</div></div>
      <div><strong>Similar Complaints Detected:</strong><div class="similarity-list ai-chips-mt">${simHtml}</div></div>
      <div><strong>Why This Prediction (Explainability):</strong><ul class="explain-list">${explainHtml}</ul></div>
      <div class="ai-limit-note"><strong>Engine:</strong> ${escapeHtml(analysis.model_info?.engine || "Demo NLP")} — ${escapeHtml(analysis.model_info?.limitations || "")}</div>
    `;
  }

  function buildComplaintDetailHtml(record, aiAnalysis, kb, formatDistrictLabel, escapeHtml) {
    const actionsHtml = record.officerActions?.length
      ? `<div class="detail-box"><h4>Officer Actions Audit Log (Browser Demo)</h4>${record.officerActions
          .map((a) => `<p class="ai-detail-action"><strong>${escapeHtml(a.action_type)}</strong> (${escapeHtml(a.officer_role)}): ${escapeHtml(a.action_note)}</p>`)
          .join("")}</div>`
      : "";

    return `
      <div class="detail-grid">
        <div class="detail-item"><label>State &amp; District</label><span>${escapeHtml(record.state)} · ${escapeHtml(formatDistrictLabel(record.district))}</span></div>
        <div class="detail-item"><label>Department &amp; Category</label><span>${escapeHtml(record.department)} · ${escapeHtml(record.category)}</span></div>
        <div class="detail-item"><label>Citizen Name / Alias</label><span>${escapeHtml(record.citizenAlias)}</span></div>
        <div class="detail-item"><label>Contact (Privacy Masked)</label><span>${escapeHtml(record.maskedContact || "Not Provided (Optional)")}</span></div>
        <div class="detail-item"><label>Preferred Language</label><span>${escapeHtml(record.language)}</span></div>
        <div class="detail-item"><label>Filed Date</label><span>${escapeHtml(record.filedDate)}</span></div>
        <div class="detail-item"><label>Priority &amp; Recurrence</label><span>${escapeHtml(record.priority)} · ${record.isRepeat ? `Repeat (×${record.repeatCount})` : "First Report"}</span></div>
      </div>
      <div class="detail-box"><h4>Complaint Description</h4><p>${escapeHtml(record.description)}</p></div>
      <div class="detail-box">
        <div class="title-row ai-modal-row">
          <h4 class="ai-note-zero">Explainable AI NLP Analysis</h4>
          <span class="badge ${aiAnalysis.needs_human_review ? "badge-medium" : "badge-resolved"}">${aiAnalysis.needs_human_review ? "Needs Human Review" : "Auto-Triage Ready"}</span>
        </div>
        <div class="ai-preview-body">${renderAiAnalysisHtml(aiAnalysis, escapeHtml)}</div>
      </div>
      <div class="detail-box"><h4>Simulated Domain Root-Cause Context (${escapeHtml(record.department)})</h4><p><strong>${escapeHtml(kb.title)}:</strong> ${escapeHtml(kb.summary)}</p></div>
      ${actionsHtml}
    `;
  }

  function applyRegistrationLanguageUI(dom, lang) {
    const isHi = lang === "Hindi";
    dom.regPortalTitle.textContent = isHi ? "जन शिकायत पंजीकरण पोर्टल (मध्य प्रदेश)" : "Public Grievance Registration Portal (Madhya Pradesh)";
    dom.regPortalSubtitle.textContent = isHi
      ? "मध्य प्रदेश के किसी भी जिले के लिए हिन्दी या अंग्रेज़ी में काल्पनिक डेमो शिकायत दर्ज करें।"
      : "Submit a fictional demo grievance in Hindi or English for any Madhya Pradesh district. Generates a unique ID and updates analytics live.";
    dom.lblRegState.innerHTML = isHi ? 'राज्य <span class="label-required">*</span>' : 'State <span class="label-required">*</span>';
    dom.lblRegDistrict.innerHTML = isHi ? 'मध्य प्रदेश जिला (55 जिले) <span class="label-required">*</span>' : 'Madhya Pradesh District (55 Districts) <span class="label-required">*</span>';
    dom.lblRegDepartment.innerHTML = isHi ? 'विभाग <span class="label-required">*</span>' : 'Department <span class="label-required">*</span>';
    dom.lblRegCategory.innerHTML = isHi ? 'शिकायत श्रेणी <span class="label-required">*</span>' : 'Complaint Category <span class="label-required">*</span>';
    dom.lblRegCitizenName.innerHTML = isHi ? 'नागरिक का नाम <span class="label-optional">(वैकल्पिक)</span>' : 'Citizen Name <span class="label-optional">(Optional)</span>';
    dom.lblRegMobileNumber.innerHTML = isHi ? 'मोबाइल नंबर <span class="label-optional">(वैकल्पिक · गोपनीय)</span>' : 'Mobile Number <span class="label-optional">(Optional · Masked)</span>';
    dom.lblRegDate.innerHTML = isHi ? 'शिकायत की तारीख <span class="label-required">*</span>' : 'Complaint Date <span class="label-required">*</span>';
    dom.lblRegLanguage.innerHTML = isHi ? 'फ़ॉर्म एवं पसंदीदा भाषा <span class="label-required">*</span>' : 'Form &amp; Preferred Language <span class="label-required">*</span>';
    dom.lblRegPriority.textContent = isHi ? "प्राथमिकता स्तर" : "Severity / Priority";
    dom.lblRegRepeat.textContent = isHi ? "इसे इस जिले की बार-बार आने वाली समस्या के रूप में चिह्नित करें" : "Flag as a recurring issue in this district";
    dom.lblRegDescription.innerHTML = isHi ? 'शिकायत का विवरण (हिन्दी या अंग्रेज़ी) <span class="label-required">*</span>' : 'Complaint Description (Hindi or English) <span class="label-required">*</span>';
    dom.regSubmitBtn.textContent = isHi ? "डेमो शिकायत दर्ज करें" : "Submit Demo Complaint";
    dom.regResetBtn.textContent = isHi ? "फ़ॉर्म साफ़ करें" : "Clear Form";
    dom.regSuccessHeading.textContent = isHi ? "शिकायत सफलतापूर्वक दर्ज — यूनिक आईडी:" : "Grievance Registered Successfully — Unique ID:";
  }

  function validateRegistrationDropdowns(ctx) {
    const { dom, mpState, districtMap, departments, setFieldError, markInvalid } = ctx;
    const stateVal = dom.regState.value;
    const districtVal = dom.regDistrictValue.value;
    const department = dom.regDepartment.value;
    const category = dom.regCategory.value;

    if (stateVal !== mpState.name) {
      setFieldError(dom.regState, "errRegState", "Please select Madhya Pradesh.");
      markInvalid(dom.regState);
    }
    if (!districtMap.has(districtVal)) {
      setFieldError(dom.regDistrictBtn, "errRegDistrict", "Please select one of the 55 Madhya Pradesh districts.");
      markInvalid(dom.regDistrictBtn);
    }
    if (!departments.includes(department)) {
      setFieldError(dom.regDepartment, "errRegDepartment", "Please select a department.");
      markInvalid(dom.regDepartment);
    }
    if (!category) {
      setFieldError(dom.regCategory, "errRegCategory", "Please choose a complaint category.");
      markInvalid(dom.regCategory);
    }
    return { stateVal, districtVal, department, category };
  }

  function validateRegistrationDetails(ctx) {
    const { dom, setFieldError, getTodayIsoDate, markInvalid } = ctx;
    const citizenName = dom.regCitizenName.value.trim();
    const rawMobile = dom.regMobileNumber.value.trim();
    const mobileDigits = rawMobile.replace(/\D/g, "");
    const dateVal = dom.regDate.value;
    const description = dom.regDescription.value.trim();
    const langInput = dom.regForm.querySelector('input[name="regLanguage"]:checked');
    const language = langInput ? langInput.value : "";

    if (citizenName && citizenName.length < 2) {
      setFieldError(dom.regCitizenName, "errRegCitizenName", "Enter at least 2 characters or leave blank.");
      markInvalid(dom.regCitizenName);
    }
    if (rawMobile && !/^\d{10}$/.test(mobileDigits)) {
      setFieldError(dom.regMobileNumber, "errRegMobileNumber", "Enter a valid 10-digit demo mobile number or leave blank.");
      markInvalid(dom.regMobileNumber);
    }
    const today = getTodayIsoDate();
    if (!dateVal) {
      setFieldError(dom.regDate, "errRegDate", "Please select a complaint date.");
      markInvalid(dom.regDate);
    } else if (dateVal > today) {
      setFieldError(dom.regDate, "errRegDate", "Complaint date cannot be in the future.");
      markInvalid(dom.regDate);
    }
    if (!language || (language !== "English" && language !== "Hindi")) {
      const langErr = document.getElementById("errRegLanguage");
      if (langErr) langErr.textContent = "Please choose English or Hindi.";
      markInvalid(document.getElementById("langEnglish"));
    }
    if (!description || description.length < 12) {
      setFieldError(dom.regDescription, "errRegDescription", "Please enter at least 12 characters (Hindi or English).");
      markInvalid(dom.regDescription);
    }
    return { citizenName, mobileDigits, dateVal, description, language };
  }

  function validateRegistrationForm(opts) {
    const { dom, clearErrors, maskMobileNumber } = opts;
    clearErrors();
    let firstInvalid = null;
    const markInvalid = (el) => {
      if (!firstInvalid) firstInvalid = el;
    };
    const ctx = { ...opts, markInvalid };
    const selections = validateRegistrationDropdowns(ctx);
    const details = validateRegistrationDetails(ctx);

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }
    return {
      ...selections,
      citizenName: details.citizenName,
      maskedContact: maskMobileNumber(details.mobileDigits),
      dateVal: details.dateVal,
      language: details.language,
      description: details.description,
      priority: dom.regPriority.value || "Medium",
      isRepeat: dom.regIsRepeat.checked
    };
  }

  window.NivaranComplaints = {
    statusBadgeClass,
    priorityBadgeClass,
    renderComplaintsTable,
    renderNotifications,
    renderAiAnalysisHtml,
    buildComplaintDetailHtml,
    applyRegistrationLanguageUI,
    validateRegistrationForm
  };
})();
