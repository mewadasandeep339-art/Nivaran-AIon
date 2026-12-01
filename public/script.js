/**
 * ==========================================================================
 * Nivaran AI — Madhya Pradesh District-Wise Analytics Controller
 * State: Madhya Pradesh (55 Districts) | Country: India
 * Tagline: "From Complaints to Solutions with AI"
 *
 * Modular Vanilla JavaScript orchestrator consuming:
 *   - mp-config.js       (window.NIVARAN_MP_CONFIG)
 *   - js/utils.js        (window.NivaranUtils)
 *   - js/demo-data.js    (window.NivaranDemoData)
 *   - js/storage.js      (window.NivaranStorage)
 *   - js/ai-engine.js    (window.NivaranAI)
 *   - js/charts.js       (window.NivaranCharts)
 * ==========================================================================
 */

(function () {
  "use strict";

  const CONFIG = window.NIVARAN_MP_CONFIG;
  const Utils = window.NivaranUtils;
  const DemoData = window.NivaranDemoData;
  const Storage = window.NivaranStorage;
  const AI = window.NivaranAI;
  const Charts = window.NivaranCharts;

  if (!CONFIG || !Array.isArray(CONFIG.districts) || !Utils || !DemoData || !Storage || !AI || !Charts) {
    throw new Error("Required Nivaran AI modules must be loaded before script.js");
  }

  const MP_STATE = CONFIG.state;
  const MP_DISTRICTS = CONFIG.districts;
  const MP_DEPARTMENTS = CONFIG.departments.map((d) => d.name);
  const DEPARTMENT_CATEGORIES = CONFIG.departmentCategories;
  const DISTRICT_MAP = new Map(MP_DISTRICTS.map((d) => [d.name, d]));
  const ROOT_CAUSE_KNOWLEDGE = DemoData.ROOT_CAUSE_KNOWLEDGE;

  function normalizeComplaint(record) {
    return Storage.normalizeComplaint(record, CONFIG, DISTRICT_MAP);
  }

  function saveComplaintsToStorage() {
    Storage.saveComplaintsToStorage(state.complaints);
  }

  function savePreventiveActions() {
    Storage.savePreventiveActions(state.preventiveActions);
  }

  const state = {
    complaints: [],
    notifications: structuredClone(DemoData.INITIAL_NOTIFICATIONS),
    preventiveActions: Storage.loadPreventiveActions(),
    activeRootCauseData: null,
    activeView: "overview",
    districtDisplayLang: "bilingual",
    filters: {
      search: "",
      district: "all",
      department: "all",
      category: "all",
      status: "all",
      language: "all",
      repeatOnly: false,
      kpiMode: "all"
    },
    directorySearch: "",
    directoryMode: "all",
    directorySort: "name",
    directoryView: "cards",
    filterKbdIdx: -1,
    regKbdIdx: -1,
    currentPage: 1,
    pageSize: 10,
    sortBy: "newest",
    notifFilter: "all",
    selectedComplaintId: null,
    lastCreatedComplaintId: null,
    lastAiSuggestion: null,
    deptHitboxes: [],
    districtHitboxes: []
  };

  state.complaints = Storage.loadComplaintsFromStorage(CONFIG, DISTRICT_MAP, () =>
    DemoData.buildComplete55DistrictSeed(CONFIG, normalizeComplaint)
  );

  function renderDemoStorageBadge() {
    if (dom.backendStatusText) {
      dom.backendStatusText.textContent = "LocalStorage Demo Mode";
    }
    if (dom.backendStatusDot) {
      dom.backendStatusDot.style.background = "#2563eb";
    }
  }

  /* ------------------------------------------------------------------------
     3. DOM References
     ------------------------------------------------------------------------ */
  const dom = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    navItems: document.querySelectorAll(".nav-item"),
    navNotifBadge: document.getElementById("navNotifBadge"),
    topbarNotifBtn: document.getElementById("topbarNotifBtn"),
    topbarNotifBadge: document.getElementById("topbarNotifBadge"),

    pageTitle: document.getElementById("pageTitle"),
    pageSubtitle: document.getElementById("pageSubtitle"),
    scopeBadge: document.getElementById("scopeBadge"),
    districtDisplayLang: document.getElementById("districtDisplayLang"),

    globalSearchInput: document.getElementById("globalSearchInput"),
    openRegisterBtn: document.getElementById("openRegisterBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    backendStatusDot: document.getElementById("backendStatusDot"),
    backendStatusText: document.getElementById("backendStatusText"),

    // Filter Bar & Searchable District Combobox
    filterBar: document.getElementById("filterBar"),
    filterDistrictCombobox: document.getElementById("filterDistrictCombobox"),
    filterDistrictBtn: document.getElementById("filterDistrictBtn"),
    filterDistrictLabel: document.getElementById("filterDistrictLabel"),
    filterDistrictMenu: document.getElementById("filterDistrictMenu"),
    filterDistrictSearch: document.getElementById("filterDistrictSearch"),
    filterDistrictOptions: document.getElementById("filterDistrictOptions"),
    filterDepartment: document.getElementById("filterDepartment"),
    filterCategory: document.getElementById("filterCategory"),
    filterStatus: document.getElementById("filterStatus"),
    filterLanguage: document.getElementById("filterLanguage"),
    filterRepeatBtn: document.getElementById("filterRepeatBtn"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    activeFilterSummary: document.getElementById("activeFilterSummary"),

    // Sections
    kpiSection: document.getElementById("kpiSection"),
    analyticsSection: document.getElementById("analyticsSection"),
    deptChartCard: document.getElementById("deptChartCard"),
    districtChartCard: document.getElementById("districtChartCard"),
    allDistrictsSection: document.getElementById("allDistrictsSection"),
    aiSection: document.getElementById("aiSection"),
    registerSection: document.getElementById("registerSection"),
    operationsSection: document.getElementById("operationsSection"),
    complaintsSection: document.getElementById("complaintsSection"),
    notificationsSection: document.getElementById("notificationsSection"),

    // KPIs
    kpiCards: document.querySelectorAll(".kpi-card"),
    kpiTotalLabel: document.getElementById("kpiTotalLabel"),
    kpiTotalValue: document.getElementById("kpiTotalValue"),
    kpiTotalMeta: document.getElementById("kpiTotalMeta"),
    kpiResolvedValue: document.getElementById("kpiResolvedValue"),
    kpiResolvedMeta: document.getElementById("kpiResolvedMeta"),
    kpiPendingValue: document.getElementById("kpiPendingValue"),
    kpiPendingMeta: document.getElementById("kpiPendingMeta"),
    kpiRepeatValue: document.getElementById("kpiRepeatValue"),
    kpiRepeatMeta: document.getElementById("kpiRepeatMeta"),

    // Charts & Top 10 / 55-District Matrix
    deptChartTitle: document.getElementById("deptChartTitle"),
    deptChartSubtitle: document.getElementById("deptChartSubtitle"),
    deptChartCanvas: document.getElementById("deptChartCanvas"),
    deptChartTooltip: document.getElementById("deptChartTooltip"),
    deptSummaryList: document.getElementById("deptSummaryList"),

    districtChartTitle: document.getElementById("districtChartTitle"),
    districtChartSubtitle: document.getElementById("districtChartSubtitle"),
    districtChartCanvas: document.getElementById("districtChartCanvas"),
    districtChartTooltip: document.getElementById("districtChartTooltip"),
    subpanelListTitle: document.getElementById("subpanelListTitle"),
    top10RecurringGrid: document.getElementById("top10RecurringGrid"),

    districtDirectoryCount: document.getElementById("districtDirectoryCount"),
    directorySearchInput: document.getElementById("directorySearchInput"),
    directoryFilterMode: document.getElementById("directoryFilterMode"),
    directorySortMode: document.getElementById("directorySortMode"),
    dirViewCardsBtn: document.getElementById("dirViewCardsBtn"),
    dirViewTableBtn: document.getElementById("dirViewTableBtn"),
    all55DistrictsGrid: document.getElementById("all55DistrictsGrid"),
    all55DistrictsTableWrap: document.getElementById("all55DistrictsTableWrap"),
    all55DistrictsTableBody: document.getElementById("all55DistrictsTableBody"),

    // AI & Root Cause Analytics Section
    aiSectionHeading: document.getElementById("aiSectionHeading"),
    aiSectionDesc: document.getElementById("aiSectionDesc"),
    officerReviewerName: document.getElementById("officerReviewerName"),
    rcTrendCanvas: document.getElementById("rcTrendCanvas"),
    interventionTrendCanvas: document.getElementById("interventionTrendCanvas"),
    rcAffectedDeptsChips: document.getElementById("rcAffectedDeptsChips"),
    actionStatusTracker: document.getElementById("actionStatusTracker"),
    reanalyzeBtn: document.getElementById("reanalyzeBtn"),
    aiInsightsList: document.getElementById("aiInsightsList"),
    rootCausesList: document.getElementById("rootCausesList"),
    recommendationsList: document.getElementById("recommendationsList"),

    // Registration Form
    regForm: document.getElementById("complaintRegistrationForm"),
    regPortalTitle: document.getElementById("regPortalTitle"),
    regPortalSubtitle: document.getElementById("regPortalSubtitle"),
    regPrivacyText: document.getElementById("regPrivacyText"),
    regState: document.getElementById("regState"),
    regDistrictValue: document.getElementById("regDistrictValue"),
    regDistrictCombobox: document.getElementById("regDistrictCombobox"),
    regDistrictBtn: document.getElementById("regDistrictBtn"),
    regDistrictLabel: document.getElementById("regDistrictLabel"),
    regDistrictMenu: document.getElementById("regDistrictMenu"),
    regDistrictSearch: document.getElementById("regDistrictSearch"),
    regDistrictOptions: document.getElementById("regDistrictOptions"),
    regDepartment: document.getElementById("regDepartment"),
    regCategory: document.getElementById("regCategory"),
    regCitizenName: document.getElementById("regCitizenName"),
    regMobileNumber: document.getElementById("regMobileNumber"),
    regDate: document.getElementById("regDate"),
    regDescription: document.getElementById("regDescription"),
    regPriority: document.getElementById("regPriority"),
    regIsRepeat: document.getElementById("regIsRepeat"),
    regCharCount: document.getElementById("regCharCount"),
    regResetBtn: document.getElementById("regResetBtn"),
    regAiAnalyzeBtn: document.getElementById("regAiAnalyzeBtn"),
    regSubmitBtn: document.getElementById("regSubmitBtn"),
    regAiPreviewCard: document.getElementById("regAiPreviewCard"),
    regAiEngineBadge: document.getElementById("regAiEngineBadge"),
    regAiReviewBadge: document.getElementById("regAiReviewBadge"),
    regApplyAiBtn: document.getElementById("regApplyAiBtn"),
    regAiPreviewBody: document.getElementById("regAiPreviewBody"),
    regSuccessBanner: document.getElementById("regSuccessBanner"),
    regSuccessHeading: document.getElementById("regSuccessHeading"),
    regSuccessId: document.getElementById("regSuccessId"),
    regSuccessMeta: document.getElementById("regSuccessMeta"),
    regInspectCreatedBtn: document.getElementById("regInspectCreatedBtn"),
    regGoOverviewBtn: document.getElementById("regGoOverviewBtn"),
    regDismissSuccessBtn: document.getElementById("regDismissSuccessBtn"),

    lblRegState: document.getElementById("lblRegState"),
    lblRegDistrict: document.getElementById("lblRegDistrict"),
    lblRegDepartment: document.getElementById("lblRegDepartment"),
    lblRegCategory: document.getElementById("lblRegCategory"),
    lblRegCitizenName: document.getElementById("lblRegCitizenName"),
    lblRegMobileNumber: document.getElementById("lblRegMobileNumber"),
    lblRegDate: document.getElementById("lblRegDate"),
    lblRegLanguage: document.getElementById("lblRegLanguage"),
    lblRegPriority: document.getElementById("lblRegPriority"),
    lblRegRepeat: document.getElementById("lblRegRepeat"),
    lblRegDescription: document.getElementById("lblRegDescription"),

    // Table & Notifications
    complaintsTableTitle: document.getElementById("complaintsTableTitle"),
    tableCountBadge: document.getElementById("tableCountBadge"),
    tableIdSearchInput: document.getElementById("tableIdSearchInput"),
    sortSelect: document.getElementById("sortSelect"),
    pageSizeSelect: document.getElementById("pageSizeSelect"),
    complaintsTableBody: document.getElementById("complaintsTableBody"),
    tableEmptyState: document.getElementById("tableEmptyState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    tablePaginationBar: document.getElementById("tablePaginationBar"),
    paginationInfo: document.getElementById("paginationInfo"),
    paginationControls: document.getElementById("paginationControls"),
    quickStatusButtons: document.querySelectorAll("[data-quick-status]"),

    notifUnreadBadge: document.getElementById("notifUnreadBadge"),
    markAllReadBtn: document.getElementById("markAllReadBtn"),
    notifFilterChips: document.querySelectorAll(".notif-filters .chip"),
    notificationsList: document.getElementById("notificationsList"),

    // Detail Modal
    complaintDetailModal: document.getElementById("complaintDetailModal"),
    closeDetailModalBtn: document.getElementById("closeDetailModalBtn"),
    detailModalId: document.getElementById("detailModalId"),
    detailModalTitle: document.getElementById("detailModalTitle"),
    detailModalBody: document.getElementById("detailModalBody"),
    detailStatusSelect: document.getElementById("detailStatusSelect"),
    saveDetailStatusBtn: document.getElementById("saveDetailStatusBtn"),
    deleteDetailComplaintBtn: document.getElementById("deleteDetailComplaintBtn"),

    toastContainer: document.getElementById("toastContainer")
  };

  /* ------------------------------------------------------------------------
     4. Formatting, Bilingual District Helpers & Data Aggregation
     ------------------------------------------------------------------------ */
  const escapeHtml = Utils.escapeHtml;
  const getTodayIsoDate = Utils.getTodayIsoDate;
  const maskMobileNumber = Utils.maskMobileNumber;

  function showToast(message) {
    Utils.showToast(dom.toastContainer, message);
  }

  function formatDistrictLabel(districtName, mode = state.districtDisplayLang) {
    return Utils.formatDistrictLabel(districtName, mode, DISTRICT_MAP, state.districtDisplayLang);
  }

  // Complaints scoped by active District selection ("all" or specific MP district)
  function getDistrictScopedComplaints() {
    if (state.filters.district === "all") return state.complaints;
    return state.complaints.filter((c) => c.district === state.filters.district);
  }

  // Scope used for KPIs & charts (respects district + search + department + category + language)
  function getBaseScopedComplaints() {
    const q = state.filters.search.trim().toLowerCase();
    return getDistrictScopedComplaints().filter((item) => {
      if (state.filters.department !== "all" && item.department !== state.filters.department) {
        return false;
      }
      if (state.filters.category !== "all" && item.category !== state.filters.category) {
        return false;
      }
      if (state.filters.language !== "all" && item.language !== state.filters.language) {
        return false;
      }
      if (q) {
        const distObj = DISTRICT_MAP.get(item.district);
        const haystack = [
          item.id,
          item.title,
          item.category,
          item.department,
          item.district,
          distObj ? distObj.nameHi : "",
          item.citizenAlias,
          item.language,
          item.description
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  // Full filter for the Complaints Table
  function getFilteredComplaints() {
    const filtered = getBaseScopedComplaints().filter((item) => {
      if (state.filters.status !== "all") {
        if (state.filters.status === "open") {
          if (item.status === "Resolved") return false;
        } else if (item.status !== state.filters.status) {
          return false;
        }
      }
      if (state.filters.repeatOnly && !item.isRepeat) {
        return false;
      }
      return true;
    });

    const priorityRank = { High: 3, Medium: 2, Low: 1 };
    filtered.sort((a, b) => {
      if (state.sortBy === "priority") {
        return (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      }
      if (state.sortBy === "repeat") {
        return b.repeatCount - a.repeatCount;
      }
      return b.filedDate.localeCompare(a.filedDate) || b.id.localeCompare(a.id);
    });

    return filtered;
  }

  // Aggregate metrics for all 55 Madhya Pradesh districts
  function computeAllDistrictStats() {
    return MP_DISTRICTS.map((dist) => {
      const list = state.complaints.filter((c) => c.district === dist.name);
      const resolved = list.filter((c) => c.status === "Resolved").length;
      const pending = list.filter((c) => c.status !== "Resolved").length;
      const repeat = list.filter((c) => c.isRepeat).length;
      const repeatScore = list.reduce((sum, c) => sum + (c.isRepeat ? c.repeatCount : 0), 0);

      const deptCounts = {};
      list.forEach((c) => {
        deptCounts[c.department] = (deptCounts[c.department] || 0) + 1;
      });
      const topDeptEntry = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0];

      return {
        ...dist,
        total: list.length,
        resolved,
        pending,
        repeat,
        repeatScore,
        topDepartment: topDeptEntry ? topDeptEntry[0] : "—"
      };
    });
  }

  /* ------------------------------------------------------------------------
     5. Searchable District Comboboxes & Dropdown Population
     ------------------------------------------------------------------------ */
  function renderFilterDistrictOptions(query = "") {
    const q = query.trim().toLowerCase();
    const allStats = computeAllDistrictStats();

    const matches = allStats.filter((d) => {
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.nameHi.toLowerCase().includes(q) ||
        d.division.toLowerCase().includes(q)
      );
    });

    const items = [];
    if (!q || "all madhya pradesh".includes(q) || "मध्य प्रदेश".includes(q) || "mp".includes(q)) {
      items.push(`
        <button
          class="combobox-option ${state.filters.district === "all" ? "selected" : ""}"
          data-filter-district="all"
          type="button"
          role="option"
        >
          <span>All Madhya Pradesh</span>
          <span class="combobox-option-sub">55 Districts · ${state.complaints.length} total</span>
        </button>
      `);
    }

    matches.forEach((d) => {
      items.push(`
        <button
          class="combobox-option ${state.filters.district === d.name ? "selected" : ""}"
          data-filter-district="${escapeHtml(d.name)}"
          type="button"
          role="option"
        >
          <span>${escapeHtml(formatDistrictLabel(d.name))}</span>
          <span class="combobox-option-sub">${d.total} cases</span>
        </button>
      `);
    });

    state.filterKbdIdx = -1;
    dom.filterDistrictOptions.innerHTML =
      items.length > 0 ? items.join("") : '<div class="combobox-empty">No matching MP district found</div>';
  }

  function renderRegDistrictOptions(query = "") {
    const q = query.trim().toLowerCase();
    const currentVal = dom.regDistrictValue.value;

    const matches = MP_DISTRICTS.filter((d) => {
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.nameHi.toLowerCase().includes(q) ||
        d.division.toLowerCase().includes(q)
      );
    });

    state.regKbdIdx = -1;
    if (matches.length === 0) {
      dom.regDistrictOptions.innerHTML = '<div class="combobox-empty">No matching MP district</div>';
      return;
    }

    dom.regDistrictOptions.innerHTML = matches
      .map(
        (d) => `
        <button
          class="combobox-option ${currentVal === d.name ? "selected" : ""}"
          data-reg-district="${escapeHtml(d.name)}"
          type="button"
          role="option"
        >
          <span>${escapeHtml(formatDistrictLabel(d.name))}</span>
          <span class="combobox-option-sub">${escapeHtml(d.division)} Div.</span>
        </button>
      `
      )
      .join("");
  }

  function selectFilterDistrict(districtName) {
    state.filters.district = districtName;
    state.currentPage = 1;
    // Reset department/category if they don't exist in the newly chosen district
    updateScopedDepartmentAndCategorySelects();

    dom.filterDistrictLabel.textContent =
      districtName === "all"
        ? "All Madhya Pradesh"
        : formatDistrictLabel(districtName);

    closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
    renderFilterDistrictOptions(dom.filterDistrictSearch.value);
    renderDashboard();
  }

  function updateScopedDepartmentAndCategorySelects() {
    const districtScoped = getDistrictScopedComplaints();

    // When a specific district is selected, show only that district's departments (or all if 0 records)
    const activeDepts =
      state.filters.district === "all"
        ? MP_DEPARTMENTS
        : Array.from(new Set(districtScoped.map((c) => c.department)));
    const deptChoices = activeDepts.length > 0 ? activeDepts : MP_DEPARTMENTS;

    if (state.filters.department !== "all" && !deptChoices.includes(state.filters.department)) {
      state.filters.department = "all";
    }

    dom.filterDepartment.innerHTML = '<option value="all">All Departments</option>';
    deptChoices.forEach((dept) => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.textContent = dept;
      dom.filterDepartment.appendChild(opt);
    });
    dom.filterDepartment.value = state.filters.department;

    // Categories scoped strictly to active district (+ active department if chosen)
    const catSource = districtScoped.filter(
      (c) => state.filters.department === "all" || c.department === state.filters.department
    );
    const activeCats =
      state.filters.district === "all" && state.filters.department === "all"
        ? Object.values(DEPARTMENT_CATEGORIES).flat()
        : Array.from(new Set(catSource.map((c) => c.category)));

    if (state.filters.category !== "all" && !activeCats.includes(state.filters.category)) {
      state.filters.category = "all";
    }

    dom.filterCategory.innerHTML = '<option value="all">All Categories</option>';
    activeCats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      dom.filterCategory.appendChild(opt);
    });
    dom.filterCategory.value = state.filters.category;
  }

  function populateRegistrationSelects() {
    dom.regDepartment.innerHTML = '<option value="">Select department...</option>';
    MP_DEPARTMENTS.forEach((dept) => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.textContent = dept;
      dom.regDepartment.appendChild(opt);
    });

    populateRegCategoryOptions("");

    const today = getTodayIsoDate();
    dom.regDate.value = today;
    dom.regDate.max = today;
  }

  function populateRegCategoryOptions(selectedDept) {
    const categories =
      selectedDept && DEPARTMENT_CATEGORIES[selectedDept]
        ? DEPARTMENT_CATEGORIES[selectedDept]
        : Object.values(DEPARTMENT_CATEGORIES).flat();

    dom.regCategory.innerHTML = '<option value="">Select complaint category...</option>';
    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      dom.regCategory.appendChild(opt);
    });
  }

  function openCombobox(menuEl, btnEl, searchEl) {
    menuEl.classList.remove("hidden");
    btnEl.setAttribute("aria-expanded", "true");
    if (searchEl) {
      searchEl.value = "";
      if (searchEl === dom.filterDistrictSearch) renderFilterDistrictOptions("");
      if (searchEl === dom.regDistrictSearch) renderRegDistrictOptions("");
      setTimeout(() => searchEl.focus(), 20);
    }
  }

  function closeCombobox(menuEl, btnEl) {
    menuEl.classList.add("hidden");
    btnEl.setAttribute("aria-expanded", "false");
  }

  /* ------------------------------------------------------------------------
     6. Rendering: KPIs, Scope Header, Directory & View Switching
     ------------------------------------------------------------------------ */
  function renderScopeHeaders() {
    const isAllMP = state.filters.district === "all";
    const districtLabel = isAllMP
      ? "All Madhya Pradesh"
      : formatDistrictLabel(state.filters.district);

    dom.scopeBadge.textContent = isAllMP ? "All Madhya Pradesh (55 Districts)" : districtLabel;
    dom.filterDistrictLabel.textContent = districtLabel;
    dom.kpiTotalLabel.textContent = isAllMP ? "Total Complaints (MP)" : `District Complaints`;

    dom.deptChartTitle.textContent = isAllMP
      ? "Department-wise Complaints across MP"
      : `Departments in ${districtLabel}`;
    dom.deptChartSubtitle.textContent = isAllMP
      ? "Total vs. Resolved vs. Repeat across Madhya Pradesh (click bar to filter)"
      : `Complaints by department strictly inside ${districtLabel}`;

    dom.districtChartTitle.textContent = isAllMP
      ? "District Comparison & Top 10 Recurring Issues"
      : `Category Breakdown in ${districtLabel}`;
    dom.districtChartSubtitle.textContent = isAllMP
      ? "Highest-load MP districts by volume & repeat density (click bar to select district)"
      : `Complaint categories & repeat concentration strictly inside ${districtLabel}`;

    dom.subpanelListTitle.textContent = isAllMP
      ? "Top 10 Districts with Recurring Issues"
      : `Categories in ${districtLabel}`;

    dom.aiSectionHeading.textContent = isAllMP
      ? "District-Wise Root Cause Analytics (Madhya Pradesh)"
      : `District Root Cause Analytics — ${districtLabel}`;
    dom.aiSectionDesc.textContent = isAllMP
      ? "Clustering recurring public service issues across all 55 Madhya Pradesh districts with supporting complaint evidence and officer review."
      : `Displaying recurring clusters, possible root-cause hypotheses, supporting evidence, and officer-reviewed preventive actions strictly for ${districtLabel}.`;

    dom.complaintsTableTitle.textContent = isAllMP
      ? "Recent Complaints Registry (Madhya Pradesh)"
      : `Complaints Registry — ${districtLabel}`;
  }

  function renderKPIs(scoped) {
    const total = scoped.length;
    const resolved = scoped.filter((c) => c.status === "Resolved").length;
    const pending = scoped.filter((c) => c.status !== "Resolved").length;
    const repeat = scoped.filter((c) => c.isRepeat).length;
    const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;
    const repeatRate = total ? Math.round((repeat / total) * 100) : 0;

    dom.kpiTotalValue.textContent = total;
    dom.kpiTotalMeta.textContent =
      state.filters.district === "all" ? "Across 55 MP districts (DEMO DATA)" : `${formatDistrictLabel(state.filters.district, "en")} DEMO DATA`;

    dom.kpiResolvedValue.textContent = resolved;
    dom.kpiResolvedMeta.textContent = `${resolutionRate}% demo resolution rate`;

    dom.kpiPendingValue.textContent = pending;
    const escalatedCount = scoped.filter((c) => c.status === "Escalated").length;
    dom.kpiPendingMeta.textContent = `${escalatedCount} escalated · open SLA`;

    dom.kpiRepeatValue.textContent = repeat;
    dom.kpiRepeatMeta.textContent = `${repeatRate}% recurring flags`;

    dom.kpiCards.forEach((card) => {
      const mode = card.dataset.kpiFilter;
      card.classList.toggle("active-kpi", mode === state.filters.kpiMode && mode !== "all");
    });
  }

  function renderFilterSummary(filteredCount) {
    const parts = [];
    if (state.filters.district !== "all") parts.push(formatDistrictLabel(state.filters.district));
    if (state.filters.department !== "all") parts.push(state.filters.department);
    if (state.filters.category !== "all") parts.push(state.filters.category);
    if (state.filters.status !== "all") {
      parts.push(state.filters.status === "open" ? "Pending / Open" : state.filters.status);
    }
    if (state.filters.language !== "all") parts.push(state.filters.language);
    if (state.filters.repeatOnly) parts.push("Repeat Only");
    if (state.filters.search.trim()) parts.push(`Search: "${state.filters.search.trim()}"`);

    dom.activeFilterSummary.textContent =
      parts.length === 0
        ? `Showing all ${filteredCount} Madhya Pradesh demo records`
        : `Showing ${filteredCount} demo records (${parts.join(" · ")})`;
  }

  function renderAll55DistrictsMatrix() {
    if (dom.allDistrictsSection.classList.contains("hidden")) return;

    const q = state.directorySearch.trim().toLowerCase();
    const allStats = computeAllDistrictStats();

    const filteredStats = allStats.filter((d) => {
      if (state.directoryMode === "active" && d.total === 0) return false;
      if (state.directoryMode === "repeat" && d.repeat === 0) return false;
      if (q) {
        return (
          d.name.toLowerCase().includes(q) ||
          d.nameHi.toLowerCase().includes(q) ||
          d.division.toLowerCase().includes(q)
        );
      }
      return true;
    });

    filteredStats.sort((a, b) => {
      if (state.directorySort === "total") return b.total - a.total || a.name.localeCompare(b.name);
      if (state.directorySort === "repeat") return b.repeat - a.repeat || b.total - a.total;
      if (state.directorySort === "pending") return b.pending - a.pending || b.total - a.total;
      return a.name.localeCompare(b.name);
    });

    dom.districtDirectoryCount.textContent = `${filteredStats.length} of ${MP_DISTRICTS.length} Districts`;

    const isTable = state.directoryView === "table";
    dom.dirViewCardsBtn.classList.toggle("active", !isTable);
    dom.dirViewTableBtn.classList.toggle("active", isTable);
    dom.all55DistrictsGrid.classList.toggle("hidden", isTable);
    dom.all55DistrictsTableWrap.classList.toggle("hidden", !isTable);

    if (filteredStats.length === 0) {
      dom.all55DistrictsGrid.innerHTML =
        '<div class="empty-state"><p>No Madhya Pradesh districts match your directory filter.</p></div>';
      dom.all55DistrictsTableBody.innerHTML =
        '<tr><td colspan="10"><div class="empty-state"><p>No Madhya Pradesh districts match your filter.</p></div></td></tr>';
      return;
    }

    dom.all55DistrictsGrid.innerHTML = filteredStats
      .map((d) => {
        const isSelected = state.filters.district === d.name;
        const badgeClass =
          d.repeat >= 2 ? "badge-high" : d.total > 0 && d.pending > 0 ? "badge-medium" : d.total > 0 ? "badge-resolved" : "badge-low";
        const badgeLabel =
          d.repeat >= 2 ? "Hotspot" : d.total > 0 && d.pending > 0 ? "Active" : d.total > 0 ? "Resolved" : "0 Demo";
        const primaryName =
          state.districtDisplayLang === "hi" ? d.nameHi : d.name;
        const secondaryName =
          state.districtDisplayLang === "bilingual" ? d.nameHi : `${d.division} Div.`;

        return `
          <button class="mp-dist-card ${isSelected ? "active" : ""}" data-matrix-district="${escapeHtml(d.name)}" type="button">
            <div class="mp-dist-top">
              <div>
                <div class="mp-dist-name">${d.id}. ${escapeHtml(primaryName)}</div>
                <div class="mp-dist-hi">${escapeHtml(secondaryName)}</div>
              </div>
              <span class="badge ${badgeClass}">${badgeLabel}</span>
            </div>
            <div class="mp-dist-metrics">
              <span><strong>${d.total}</strong> total</span>
              <span><strong>${d.resolved}</strong> res.</span>
              <span><strong>${d.pending}</strong> pend.</span>
              <span><strong>${d.repeat}</strong> rep.</span>
            </div>
          </button>
        `;
      })
      .join("");

    dom.all55DistrictsTableBody.innerHTML = filteredStats
      .map((d) => {
        const isSelected = state.filters.district === d.name;
        const resPct = d.total ? Math.round((d.resolved / d.total) * 100) : 0;
        const badgeClass =
          d.repeat >= 2 ? "badge-high" : d.total > 0 && d.pending > 0 ? "badge-medium" : d.total > 0 ? "badge-resolved" : "badge-low";
        const badgeLabel =
          d.repeat >= 2 ? "Hotspot" : d.total > 0 && d.pending > 0 ? "Active" : d.total > 0 ? "Resolved" : "0 Demo";

        return `
          <tr class="${isSelected ? "district-stats-row-active" : ""}">
            <td class="complaint-id-cell">${d.id}</td>
            <td>
              <div class="complaint-summary-title">${escapeHtml(d.name)}</div>
              <div class="complaint-summary-tags">${escapeHtml(d.nameHi)}</div>
            </td>
            <td>${escapeHtml(d.division)}</td>
            <td><strong>${d.total}</strong></td>
            <td>${d.resolved}</td>
            <td>${d.pending}</td>
            <td>${d.repeat}</td>
            <td>${resPct}%</td>
            <td><span class="badge ${badgeClass}">${badgeLabel}</span></td>
            <td>
              <button class="btn btn-sm ${isSelected ? "btn-primary" : "btn-outline"}" data-matrix-district="${escapeHtml(d.name)}" type="button">
                ${isSelected ? "Selected" : "Filter"}
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  const VIEW_META = {
    overview: {
      title: "Madhya Pradesh Overview",
      subtitle: "From Complaints to Solutions with AI — State & district-wise grievance analytics across MP (DEMO DATA)"
    },
    register: {
      title: "Register Complaint (MP)",
      subtitle: "Submit a demo grievance in Hindi or English for any of the 55 Madhya Pradesh districts"
    },
    districts: {
      title: "MP 55 Districts Dashboard",
      subtitle: "State-level matrix, district comparisons, and Top 10 recurring issue hotspots across Madhya Pradesh"
    },
    departments: {
      title: "Department Analytics (MP)",
      subtitle: "Department-wise complaint volume, resolution rates, and recurring tickets across active MP scope"
    },
    complaints: {
      title: "Complaints Registry",
      subtitle: "Search, filter, inspect, and update demo grievances across Madhya Pradesh districts"
    },
    insights: {
      title: "AI Insights & Root Causes",
      subtitle: "District-wise pattern analysis discovering repeated problems, similar complaints, and preventive steps"
    },
    notifications: {
      title: "Notifications & Alerts",
      subtitle: "Simulated Madhya Pradesh district escalation alerts and AI pattern scan notices"
    }
  };

  function applyActiveView() {
    const view = state.activeView;
    const meta = VIEW_META[view] || VIEW_META.overview;
    dom.pageTitle.textContent = meta.title;
    dom.pageSubtitle.textContent = meta.subtitle;

    dom.navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });

    const showKpi = view === "overview" || view === "complaints" || view === "districts";
    const showDept = view === "overview" || view === "departments";
    const showDistrict = view === "overview" || view === "districts";
    const showAnalytics = showDept || showDistrict;
    const showDirectory = view === "overview" || view === "districts";
    const showAi = view === "overview" || view === "insights";
    const showRegister = view === "overview" || view === "register";
    const showComplaints = view === "overview" || view === "complaints" || view === "register";
    const showNotifications = view === "overview" || view === "notifications";
    const showOperations = showComplaints || showNotifications;

    dom.kpiSection.classList.toggle("hidden", !showKpi);
    dom.analyticsSection.classList.toggle("hidden", !showAnalytics);
    dom.deptChartCard.classList.toggle("hidden", !showDept);
    dom.districtChartCard.classList.toggle("hidden", !showDistrict);
    dom.analyticsSection.classList.toggle("single-focus", showDept !== showDistrict);

    dom.allDistrictsSection.classList.toggle("hidden", !showDirectory);
    dom.aiSection.classList.toggle("hidden", !showAi);
    dom.registerSection.classList.toggle("hidden", !showRegister);

    dom.operationsSection.classList.toggle("hidden", !showOperations);
    dom.complaintsSection.classList.toggle("hidden", !showComplaints);
    dom.notificationsSection.classList.toggle("hidden", !showNotifications);
    dom.operationsSection.classList.toggle("single-focus", showComplaints !== showNotifications);

    dom.filterBar.classList.toggle("hidden", view === "notifications");

    renderAll55DistrictsMatrix();
    if (showAnalytics) {
      requestAnimationFrame(() => {
        renderCharts(getBaseScopedComplaints());
      });
    }
    if (showAi && state.activeRootCauseData) {
      requestAnimationFrame(() => {
        drawComplaintTrendChart(state.activeRootCauseData.trend_series);
        drawInterventionTrendChart(state.activeRootCauseData.intervention_trend);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Custom Pure HTML5 Canvas Charts
  /* ------------------------------------------------------------------------
     7. Custom Pure HTML5 Canvas Charts (delegated to js/charts.js)
     ------------------------------------------------------------------------ */
  function renderCharts(scopedComplaints) {
    Charts.drawDepartmentChart({
      deptChartCard: dom.deptChartCard,
      deptChartCanvas: dom.deptChartCanvas,
      deptSummaryList: dom.deptSummaryList,
      scoped: scopedComplaints,
      state,
      departments: MP_DEPARTMENTS,
      escapeHtml
    });
    Charts.drawComparisonChart({
      districtChartCard: dom.districtChartCard,
      districtChartCanvas: dom.districtChartCanvas,
      top10RecurringGrid: dom.top10RecurringGrid,
      scoped: scopedComplaints,
      state,
      computeAllDistrictStats,
      formatDistrictLabel,
      escapeHtml
    });
  }

  /* ------------------------------------------------------------------------
     8. District-Wise Root Cause & Intervention Analytics (delegated to js/ai-engine.js)
     ------------------------------------------------------------------------ */
  function computeLocalRootCauseAnalytics(scoped) {
    return AI.computeLocalRootCauseAnalytics(
      scoped,
      state.filters.district,
      state.preventiveActions,
      formatDistrictLabel
    );
  }

  function drawComplaintTrendChart(trendSeries) {
    Charts.drawComplaintTrendChart(dom.rcTrendCanvas, dom.aiSection, trendSeries);
  }

  function drawInterventionTrendChart(interventionTrend) {
    Charts.drawInterventionTrendChart(dom.interventionTrendCanvas, dom.aiSection, interventionTrend);
  }

  function actionStatusBadgeClass(status) {
    if (status === "Completed") return "badge-resolved";
    if (status === "Accepted" || status === "In Implementation") return "badge-progress";
    if (status === "Rejected") return "badge-high";
    return "badge-medium";
  }

  function priorityClass(priority) {
    if (priority === "Critical" || priority === "High") return "badge-high";
    if (priority === "Medium") return "badge-medium";
    return "badge-low";
  }

  function renderAISection(scoped) {
    const data = computeLocalRootCauseAnalytics(scoped);
    state.activeRootCauseData = data;

    drawComplaintTrendChart(data.trend_series);
    drawInterventionTrendChart(data.intervention_trend);

    dom.rcAffectedDeptsChips.innerHTML =
      data.affected_departments.length === 0
        ? '<span class="affected-chip">No affected departments in empty scope</span>'
        : data.affected_departments
            .slice(0, 5)
            .map(
              (d) =>
                `<span class="affected-chip"><strong>${escapeHtml(d.department)}:</strong> ${d.total} total (${d.repeat} repeat) · Top: ${escapeHtml(d.top_service)}</span>`
            )
            .join("");

    dom.actionStatusTracker.innerHTML = Object.entries(data.action_status_counts)
      .map(
        ([st, cnt]) =>
          `<span class="badge ${actionStatusBadgeClass(st)}">${escapeHtml(st)}: ${cnt}</span>`
      )
      .join("");

    // 1. Recurring Complaint Clusters
    dom.aiInsightsList.innerHTML =
      data.clusters.length === 0
        ? '<div class="empty-state"><p>No recurring complaint clusters detected in this scope.</p></div>'
        : data.clusters
            .map(
              (cl) => `
              <div class="intel-item">
                <div class="intel-top">
                  <h4 class="intel-title">${escapeHtml(cl.cluster_title)}</h4>
                  <span class="badge ${cl.repeat_threads > 0 ? "badge-high" : "badge-progress"}">${cl.cumulative_reports} reports</span>
                </div>
                <p class="intel-desc">
                  Service: <strong>${escapeHtml(cl.department)}</strong> (${escapeHtml(cl.category)}) ·
                  ${cl.complaint_count} thread(s), ${cl.unresolved_count} unresolved.
                </p>
                <div class="intel-meta">
                  <span>District: ${escapeHtml(formatDistrictLabel(cl.district))}</span>
                  <span>DEMO Cluster</span>
                </div>
              </div>
            `
            )
            .join("");

    // 2. Possible Root Cause Hypotheses + Supporting Evidence
    dom.rootCausesList.innerHTML =
      data.clusters.length === 0
        ? '<div class="empty-state"><p>Awaiting complaint evidence to form root cause hypotheses.</p></div>'
        : data.clusters
            .map((cl) => {
              const evHtml = cl.supporting_evidence
                .map(
                  (ev) =>
                    `<button class="evidence-id-btn" data-evidence-id="${escapeHtml(ev.id)}" type="button" title="${escapeHtml(ev.title)}">${escapeHtml(ev.id)} (×${ev.repeat_count})</button>`
                )
                .join("");
              return `
                <div class="intel-item">
                  <div class="intel-top">
                    <h4 class="intel-title">${escapeHtml(cl.department)} — ${escapeHtml(cl.category)}</h4>
                    <span class="badge badge-medium">Hypothesis · Unverified</span>
                  </div>
                  <p class="intel-desc">${escapeHtml(cl.hypothesis)}</p>
                  <div class="evidence-box">
                    <span class="evidence-label">Supporting Complaint Evidence (${escapeHtml(formatDistrictLabel(cl.district, "en"))})</span>
                    <div class="evidence-list">${evHtml}</div>
                  </div>
                  <div class="intel-meta">
                    <span>${escapeHtml(cl.disclaimer)}</span>
                  </div>
                </div>
              `;
            })
            .join("");

    // 3. Preventive Recommendations + Officer Review Controls
    dom.recommendationsList.innerHTML =
      data.clusters.length === 0
        ? '<div class="empty-state"><p>No preventive recommendations pending for this scope.</p></div>'
        : data.clusters
            .map((cl) => {
              const reviewMeta = cl.officer_name
                ? `Reviewed by ${escapeHtml(cl.officer_name)}${cl.review_note ? ` — "${escapeHtml(cl.review_note)}"` : ""}`
                : "Awaiting authorized officer verification";
              return `
                <div class="intel-item">
                  <div class="intel-top">
                    <h4 class="intel-title">${escapeHtml(cl.cluster_title)}</h4>
                    <span class="badge ${priorityClass(cl.priority)}">${escapeHtml(cl.priority)}</span>
                  </div>
                  <p class="intel-desc">${escapeHtml(cl.recommended_action)}</p>
                  <div class="priority-explanation">${escapeHtml(cl.priority_explanation)}</div>
                  <div class="intel-meta">
                    <span class="badge ${actionStatusBadgeClass(cl.action_status)}">Status: ${escapeHtml(cl.action_status)}</span>
                    <span>${reviewMeta}</span>
                  </div>
                  <div class="officer-review-bar">
                    <input
                      class="officer-note-input"
                      type="text"
                      maxlength="200"
                      data-note-for="${escapeHtml(cl.action_id)}"
                      value="${escapeHtml(cl.review_note || "")}"
                      placeholder="Optional officer verification note..."
                    />
                    <div class="officer-action-buttons">
                      <button class="btn btn-sm btn-primary" data-review-action="Accepted" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Accept</button>
                      <button class="btn btn-sm btn-outline" data-review-action="In Implementation" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Implement</button>
                      <button class="btn btn-sm btn-outline" data-review-action="Completed" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Complete</button>
                      <button class="btn btn-sm btn-ghost" data-review-action="Rejected" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Reject</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("");
  }

  function submitOfficerActionReview(actionId, newStatus, district, department, category, reviewNote) {
    const officerName = (dom.officerReviewerName?.value || "").trim() || "Authorized District Officer (Demo)";
    const nowIso = new Date().toISOString();

    state.preventiveActions[actionId] = {
      status: newStatus,
      officer_name: officerName,
      review_note: reviewNote,
      reviewed_at: nowIso
    };
    savePreventiveActions();

    state.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      title: `Officer Review (${newStatus}): ${department}`,
      body: `${officerName} marked "${category}" in ${formatDistrictLabel(district, "en")} as ${newStatus} (DEMO).`,
      severity: newStatus === "Rejected" ? "warning" : "info",
      time: "Just now",
      read: false,
      filterDept: department,
      filterDistrict: district
    });

    renderAISection(getDistrictScopedComplaints());
    renderNotifications();
    showToast(`Marked preventive action as "${newStatus}" (${officerName}).`);
  }

  /* ------------------------------------------------------------------------
     9. Complaints Table & Notifications
     ------------------------------------------------------------------------ */
  function statusBadgeClass(status) {
    switch (status) {
      case "Resolved":
        return "badge-resolved";
      case "Pending":
        return "badge-pending";
      case "In Progress":
        return "badge-progress";
      case "Escalated":
        return "badge-escalated";
      default:
        return "badge-low";
    }
  }

  function priorityBadgeClass(priority) {
    if (priority === "High") return "badge-high";
    if (priority === "Medium") return "badge-medium";
    return "badge-low";
  }

  function statusSelectClass(status) {
    switch (status) {
      case "Resolved":
        return "status-resolved";
      case "Pending":
        return "status-pending";
      case "In Progress":
        return "status-progress";
      case "Escalated":
        return "status-escalated";
      default:
        return "status-pending";
    }
  }

  function updateComplaintStatus(id, newStatus, closeModal = false) {
    const record = state.complaints.find((c) => c.id === id);
    if (!record) return;
    if (record.status === newStatus) {
      if (closeModal) closeComplaintDetail();
      return;
    }

    const oldStatus = record.status;
    const officerName = (dom.officerReviewerName?.value || "").trim() || "Authorized District Officer (Demo)";
    record.status = newStatus;
    if (!Array.isArray(record.officerActions)) record.officerActions = [];
    record.officerActions.unshift({
      action_type: "Status Updated",
      previous_status: oldStatus,
      new_status: newStatus,
      officer_role: officerName,
      action_note: `Status updated from ${oldStatus} to ${newStatus} in browser demo storage.`,
      created_at: new Date().toISOString()
    });

    saveComplaintsToStorage();

    state.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      title: `Status Updated: ${record.id}`,
      body: `${formatDistrictLabel(record.district, "en")} · ${record.department} changed from ${oldStatus} to ${newStatus} (DEMO).`,
      severity: newStatus === "Escalated" ? "critical" : "info",
      time: "Just now",
      read: false,
      filterDept: record.department,
      filterDistrict: record.district
    });

    if (closeModal) closeComplaintDetail();
    renderDashboard();
    showToast(`Updated ${record.id} status to "${newStatus}".`);
  }

  function deleteComplaint(id, closeModal = false) {
    const idx = state.complaints.findIndex((c) => c.id === id);
    if (idx === -1) return;
    const removed = state.complaints[idx];
    state.complaints.splice(idx, 1);
    saveComplaintsToStorage();

    state.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      title: `Ticket Removed: ${removed.id}`,
      body: `Removed demo complaint for ${formatDistrictLabel(removed.district, "en")} (${removed.department}) from localStorage.`,
      severity: "warning",
      time: "Just now",
      read: false,
      filterDept: removed.department,
      filterDistrict: removed.district
    });

    if (closeModal || state.selectedComplaintId === id) {
      closeComplaintDetail();
    }
    updateScopedDepartmentAndCategorySelects();
    renderDashboard();
    showToast(`Deleted demo complaint ${removed.id}.`);
  }

  function renderPagination(totalCount, totalPages, startIdx, endIdx) {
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

    const buttons = [];
    buttons.push(
      `<button class="page-btn" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? "disabled" : ""} type="button">&laquo; Prev</button>`
    );

    const maxButtons = 5;
    let startPage = Math.max(1, state.currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let p = startPage; p <= endPage; p += 1) {
      buttons.push(
        `<button class="page-btn ${p === state.currentPage ? "active" : ""}" data-page="${p}" type="button">${p}</button>`
      );
    }

    buttons.push(
      `<button class="page-btn" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? "disabled" : ""} type="button">Next &raquo;</button>`
    );

    dom.paginationControls.innerHTML = buttons.join("");
  }

  function renderComplaintsTable(filtered) {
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
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = isAll ? 0 : (state.currentPage - 1) * size;
    const endIdx = Math.min(filtered.length, startIdx + size);
    const pageRows = filtered.slice(startIdx, endIdx);

    dom.tableEmptyState.classList.add("hidden");
    dom.complaintsTableBody.innerHTML = pageRows
      .map((item) => {
        const statuses = ["Pending", "In Progress", "Escalated", "Resolved"];
        const statusOptions = statuses
          .map(
            (st) =>
              `<option value="${st}" ${item.status === st ? "selected" : ""}>${st}</option>`
          )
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
                  : `<span class="badge badge-low">First Report</span>`
              }
            </div>
          </td>
          <td>${escapeHtml(item.department)}</td>
          <td>${escapeHtml(formatDistrictLabel(item.district))}</td>
          <td><span class="badge badge-lang">${escapeHtml(item.language)}</span></td>
          <td>
            <select
              class="inline-status-select ${statusSelectClass(item.status)}"
              data-inline-status-id="${escapeHtml(item.id)}"
              aria-label="Update status for ${escapeHtml(item.id)}"
            >
              ${statusOptions}
            </select>
          </td>
          <td><span class="badge ${priorityBadgeClass(item.priority)}">${escapeHtml(item.priority)}</span></td>
          <td>${escapeHtml(item.filedDate)}</td>
          <td>
            <div class="table-action-group">
              <button class="btn btn-outline btn-sm" data-inspect-id="${escapeHtml(item.id)}" type="button">
                Inspect
              </button>
              <button class="btn btn-danger-outline btn-sm" data-delete-id="${escapeHtml(item.id)}" type="button" title="Delete demo ticket">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");

    renderPagination(filtered.length, totalPages, startIdx, endIdx);
  }

  function renderNotifications() {
    const unreadCount = state.notifications.filter((n) => !n.read).length;
    dom.navNotifBadge.textContent = unreadCount;
    dom.topbarNotifBadge.textContent = unreadCount;
    dom.navNotifBadge.classList.toggle("hidden", unreadCount === 0);
    dom.topbarNotifBadge.classList.toggle("hidden", unreadCount === 0);
    dom.notifUnreadBadge.textContent = `${unreadCount} unread`;

    const visibleNotifs = state.notifications.filter((n) => {
      if (state.notifFilter === "unread") return !n.read;
      if (state.notifFilter === "critical") return n.severity === "critical";
      return true;
    });

    if (visibleNotifs.length === 0) {
      dom.notificationsList.innerHTML = '<div class="empty-state"><p>No notifications in this filter.</p></div>';
      return;
    }

    dom.notificationsList.innerHTML = visibleNotifs
      .map((n) => {
        const sevClass =
          n.severity === "critical" ? "badge-high" : n.severity === "warning" ? "badge-medium" : "badge-progress";
        const sevLabel = n.severity === "critical" ? "Critical" : n.severity === "warning" ? "Advisory" : "AI Sync";
        return `
          <div class="notif-item ${n.read ? "" : "unread"}">
            <div class="notif-item-top">
              <span class="notif-item-title">${escapeHtml(n.title)}</span>
              <span class="badge ${sevClass}">${sevLabel}</span>
            </div>
            <p class="notif-item-body">${escapeHtml(n.body)}</p>
            <div class="notif-item-footer">
              <span>${escapeHtml(n.time)}</span>
              <div>
                ${
                  n.filterDept !== "all" || n.filterDistrict !== "all"
                    ? `<button class="btn btn-ghost btn-sm" data-notif-jump="${escapeHtml(n.id)}" type="button">Filter District</button>`
                    : ""
                }
                ${
                  !n.read
                    ? `<button class="btn btn-ghost btn-sm" data-notif-read="${escapeHtml(n.id)}" type="button">Mark Read</button>`
                    : `<span>Read</span>`
                }
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     10. Master Render Pipeline
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    const districtScoped = getDistrictScopedComplaints();
    const baseScoped = getBaseScopedComplaints();
    const filtered = getFilteredComplaints();

    renderScopeHeaders();
    renderKPIs(baseScoped);
    renderFilterSummary(filtered.length);
    renderCharts(baseScoped);
    renderAll55DistrictsMatrix();
    renderAISection(districtScoped);
    renderComplaintsTable(filtered);
    renderNotifications();
    renderFilterDistrictOptions(dom.filterDistrictSearch.value);
    renderRegDistrictOptions(dom.regDistrictSearch.value);
  }

  /* ------------------------------------------------------------------------
     11. Inspection Modal, Bilingual AI Analysis & Form Validation
     ------------------------------------------------------------------------ */
  function runComplaintAiAnalysis(description, district = null, excludeId = null) {
    return AI.analyzeComplaintLocally(description, state.complaints, district, excludeId);
  }

  function renderAiAnalysisHtml(analysis) {
    const deptPct = Math.round((analysis.department_confidence || 0) * 100);
    const catPct = Math.round((analysis.category_confidence || 0) * 100);
    const kwHtml =
      analysis.keywords && analysis.keywords.length > 0
        ? analysis.keywords.map((k) => `<span class="keyword-chip">${escapeHtml(k)}</span>`).join("")
        : '<span class="keyword-chip">No salient keywords</span>';

    const simHtml =
      analysis.similar_complaints && analysis.similar_complaints.length > 0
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

    const explainHtml = (analysis.explainability || [])
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join("");

    return `
      ${reviewBanner}
      <div><strong>Detected Language:</strong> ${escapeHtml(analysis.detected_language)}</div>
      <div>
        <strong>Suggested Department &amp; Category:</strong>
        ${escapeHtml(analysis.suggested_department)} (${deptPct}% conf.) &rarr; ${escapeHtml(analysis.suggested_category)} (${catPct}% conf.)
      </div>
      <div><strong>Short Summary:</strong> ${escapeHtml(analysis.summary)}</div>
      <div>
        <strong>Extracted Keywords:</strong>
        <div class="keyword-chips ai-chips-mt">${kwHtml}</div>
      </div>
      <div>
        <strong>Similar Complaints Detected:</strong>
        <div class="similarity-list ai-chips-mt">${simHtml}</div>
      </div>
      <div>
        <strong>Why This Prediction (Explainability):</strong>
        <ul class="explain-list">${explainHtml}</ul>
      </div>
      <div class="ai-limit-note">
        <strong>Engine:</strong> ${escapeHtml(analysis.model_info?.engine || "Demo NLP")} — ${escapeHtml(analysis.model_info?.limitations || "")}
      </div>
    `;
  }

  function openComplaintDetail(id) {
    const record = state.complaints.find((c) => c.id === id);
    if (!record) return;
    state.selectedComplaintId = id;

    if (dom.deleteDetailComplaintBtn) {
      dom.deleteDetailComplaintBtn.dataset.armed = "false";
      dom.deleteDetailComplaintBtn.classList.remove("armed");
      dom.deleteDetailComplaintBtn.textContent = "Delete Ticket";
    }

    const aiAnalysis = runComplaintAiAnalysis(`${record.title}. ${record.description}`, record.district, record.id);
    const kb = ROOT_CAUSE_KNOWLEDGE[record.department] || ROOT_CAUSE_KNOWLEDGE["Public Works"];
    dom.detailModalId.textContent = record.id;
    dom.detailModalTitle.textContent = record.title;
    dom.detailStatusSelect.value = record.status;

    const actionsHtml =
      record.officerActions && record.officerActions.length > 0
        ? `<div class="detail-box">
             <h4>Officer Actions Audit Log (Browser Demo)</h4>
             ${record.officerActions
               .map(
                 (a) =>
                   `<p class="ai-detail-action"><strong>${escapeHtml(a.action_type)}</strong> (${escapeHtml(a.officer_role)}): ${escapeHtml(a.action_note)}</p>`
               )
               .join("")}
           </div>`
        : "";

    dom.detailModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-item">
          <label>State &amp; District</label>
          <span>${escapeHtml(record.state)} · ${escapeHtml(formatDistrictLabel(record.district))}</span>
        </div>
        <div class="detail-item">
          <label>Department &amp; Category</label>
          <span>${escapeHtml(record.department)} · ${escapeHtml(record.category)}</span>
        </div>
        <div class="detail-item">
          <label>Citizen Name / Alias</label>
          <span>${escapeHtml(record.citizenAlias)}</span>
        </div>
        <div class="detail-item">
          <label>Contact (Privacy Masked)</label>
          <span>${escapeHtml(record.maskedContact || "Not Provided (Optional)")}</span>
        </div>
        <div class="detail-item">
          <label>Preferred Language</label>
          <span>${escapeHtml(record.language)}</span>
        </div>
        <div class="detail-item">
          <label>Filed Date</label>
          <span>${escapeHtml(record.filedDate)}</span>
        </div>
        <div class="detail-item">
          <label>Priority &amp; Recurrence</label>
          <span>${escapeHtml(record.priority)} · ${record.isRepeat ? `Repeat (×${record.repeatCount})` : "First Report"}</span>
        </div>
      </div>

      <div class="detail-box">
        <h4>Complaint Description</h4>
        <p>${escapeHtml(record.description)}</p>
      </div>

      <div class="detail-box">
        <div class="title-row ai-modal-row">
          <h4 class="ai-note-zero">Explainable AI NLP Analysis</h4>
          <span class="badge ${aiAnalysis.needs_human_review ? "badge-medium" : "badge-resolved"}">
            ${aiAnalysis.needs_human_review ? "Needs Human Review" : "Auto-Triage Ready"}
          </span>
        </div>
        <div class="ai-preview-body">${renderAiAnalysisHtml(aiAnalysis)}</div>
      </div>

      <div class="detail-box">
        <h4>Simulated Domain Root-Cause Context (${escapeHtml(record.department)})</h4>
        <p><strong>${escapeHtml(kb.title)}:</strong> ${escapeHtml(kb.summary)}</p>
      </div>

      ${actionsHtml}
    `;

    dom.complaintDetailModal.classList.remove("hidden");
  }

  function closeComplaintDetail() {
    dom.complaintDetailModal.classList.add("hidden");
    state.selectedComplaintId = null;
  }

  function generateUniqueComplaintId() {
    return Utils.generateUniqueComplaintId(state.complaints);
  }

  function setFieldError(fieldEl, errorElId, message) {
    const errEl = document.getElementById(errorElId);
    const wrapper = fieldEl.closest(".form-field");
    if (errEl) errEl.textContent = message || "";
    if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
    if (fieldEl && fieldEl.setAttribute) {
      fieldEl.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function applyRegistrationLanguageUI(lang) {
    const isHi = lang === "Hindi";
    dom.regPortalTitle.textContent = isHi
      ? "जन शिकायत पंजीकरण पोर्टल (मध्य प्रदेश)"
      : "Public Grievance Registration Portal (Madhya Pradesh)";
    dom.regPortalSubtitle.textContent = isHi
      ? "मध्य प्रदेश के किसी भी जिले के लिए हिन्दी या अंग्रेज़ी में काल्पनिक डेमो शिकायत दर्ज करें।"
      : "Submit a fictional demo grievance in Hindi or English for any Madhya Pradesh district. Generates a unique ID and updates analytics live.";
    dom.lblRegState.innerHTML = isHi
      ? 'राज्य <span class="label-required">*</span>'
      : 'State <span class="label-required">*</span>';
    dom.lblRegDistrict.innerHTML = isHi
      ? 'मध्य प्रदेश जिला (55 जिले) <span class="label-required">*</span>'
      : 'Madhya Pradesh District (55 Districts) <span class="label-required">*</span>';
    dom.lblRegDepartment.innerHTML = isHi
      ? 'विभाग <span class="label-required">*</span>'
      : 'Department <span class="label-required">*</span>';
    dom.lblRegCategory.innerHTML = isHi
      ? 'शिकायत श्रेणी <span class="label-required">*</span>'
      : 'Complaint Category <span class="label-required">*</span>';
    dom.lblRegCitizenName.innerHTML = isHi
      ? 'नागरिक का नाम <span class="label-optional">(वैकल्पिक)</span>'
      : 'Citizen Name <span class="label-optional">(Optional)</span>';
    dom.lblRegMobileNumber.innerHTML = isHi
      ? 'मोबाइल नंबर <span class="label-optional">(वैकल्पिक · गोपनीय)</span>'
      : 'Mobile Number <span class="label-optional">(Optional · Masked)</span>';
    dom.lblRegDate.innerHTML = isHi
      ? 'शिकायत की तारीख <span class="label-required">*</span>'
      : 'Complaint Date <span class="label-required">*</span>';
    dom.lblRegLanguage.innerHTML = isHi
      ? 'फ़ॉर्म एवं पसंदीदा भाषा <span class="label-required">*</span>'
      : 'Form &amp; Preferred Language <span class="label-required">*</span>';
    dom.lblRegPriority.textContent = isHi ? "प्राथमिकता स्तर" : "Severity / Priority";
    dom.lblRegRepeat.textContent = isHi
      ? "इसे इस जिले की बार-बार आने वाली समस्या के रूप में चिह्नित करें"
      : "Flag as a recurring issue in this district";
    dom.lblRegDescription.innerHTML = isHi
      ? 'शिकायत का विवरण (हिन्दी या अंग्रेज़ी) <span class="label-required">*</span>'
      : 'Complaint Description (Hindi or English) <span class="label-required">*</span>';
    dom.regSubmitBtn.textContent = isHi ? "डेमो शिकायत दर्ज करें" : "Submit Demo Complaint";
    dom.regResetBtn.textContent = isHi ? "फ़ॉर्म साफ़ करें" : "Clear Form";
    dom.regSuccessHeading.textContent = isHi
      ? "शिकायत सफलतापूर्वक दर्ज — यूनिक आईडी:"
      : "Grievance Registered Successfully — Unique ID:";
  }

  function clearRegistrationErrors() {
    setFieldError(dom.regState, "errRegState", "");
    setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
    setFieldError(dom.regDepartment, "errRegDepartment", "");
    setFieldError(dom.regCategory, "errRegCategory", "");
    setFieldError(dom.regCitizenName, "errRegCitizenName", "");
    setFieldError(dom.regMobileNumber, "errRegMobileNumber", "");
    setFieldError(dom.regDate, "errRegDate", "");
    setFieldError(dom.regDescription, "errRegDescription", "");
    const langErr = document.getElementById("errRegLanguage");
    const langGroup = document.querySelector(".language-toggle-group");
    if (langErr) langErr.textContent = "";
    if (langGroup && langGroup.closest(".form-field")) {
      langGroup.closest(".form-field").classList.remove("has-error");
    }
  }

  function validateRegistrationForm() {
    clearRegistrationErrors();
    let firstInvalid = null;

    const stateVal = dom.regState.value;
    const districtVal = dom.regDistrictValue.value;
    const department = dom.regDepartment.value;
    const category = dom.regCategory.value;
    const citizenName = dom.regCitizenName.value.trim();
    const rawMobile = dom.regMobileNumber.value.trim();
    const mobileDigits = rawMobile.replace(/\D/g, "");
    const dateVal = dom.regDate.value;
    const description = dom.regDescription.value.trim();
    const langInput = dom.regForm.querySelector('input[name="regLanguage"]:checked');
    const language = langInput ? langInput.value : "";

    if (stateVal !== MP_STATE.name) {
      setFieldError(dom.regState, "errRegState", "Please select Madhya Pradesh.");
      firstInvalid = firstInvalid || dom.regState;
    }

    if (!DISTRICT_MAP.has(districtVal)) {
      setFieldError(dom.regDistrictBtn, "errRegDistrict", "Please select one of the 55 Madhya Pradesh districts.");
      firstInvalid = firstInvalid || dom.regDistrictBtn;
    }

    if (!MP_DEPARTMENTS.includes(department)) {
      setFieldError(dom.regDepartment, "errRegDepartment", "Please select a department.");
      firstInvalid = firstInvalid || dom.regDepartment;
    }

    if (!category) {
      setFieldError(dom.regCategory, "errRegCategory", "Please choose a complaint category.");
      firstInvalid = firstInvalid || dom.regCategory;
    }

    if (citizenName && citizenName.length < 2) {
      setFieldError(dom.regCitizenName, "errRegCitizenName", "Enter at least 2 characters or leave blank.");
      firstInvalid = firstInvalid || dom.regCitizenName;
    }

    if (rawMobile && !/^\d{10}$/.test(mobileDigits)) {
      setFieldError(
        dom.regMobileNumber,
        "errRegMobileNumber",
        "Enter a valid 10-digit demo mobile number or leave blank."
      );
      firstInvalid = firstInvalid || dom.regMobileNumber;
    }

    const today = getTodayIsoDate();
    if (!dateVal) {
      setFieldError(dom.regDate, "errRegDate", "Please select a complaint date.");
      firstInvalid = firstInvalid || dom.regDate;
    } else if (dateVal > today) {
      setFieldError(dom.regDate, "errRegDate", "Complaint date cannot be in the future.");
      firstInvalid = firstInvalid || dom.regDate;
    }

    if (!language || (language !== "English" && language !== "Hindi")) {
      const langErr = document.getElementById("errRegLanguage");
      const langGroup = document.querySelector(".language-toggle-group");
      if (langErr) langErr.textContent = "Please choose English or Hindi.";
      if (langGroup && langGroup.closest(".form-field")) {
        langGroup.closest(".form-field").classList.add("has-error");
      }
      firstInvalid = firstInvalid || document.getElementById("langEnglish");
    }

    if (!description || description.length < 12) {
      setFieldError(
        dom.regDescription,
        "errRegDescription",
        "Please enter at least 12 characters (Hindi or English)."
      );
      firstInvalid = firstInvalid || dom.regDescription;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return {
      stateVal,
      districtVal,
      department,
      category,
      citizenName,
      maskedContact: maskMobileNumber(mobileDigits),
      dateVal,
      language,
      description,
      priority: dom.regPriority.value || "Medium",
      isRepeat: dom.regIsRepeat.checked
    };
  }

  function resetRegistrationForm() {
    dom.regForm.reset();
    clearRegistrationErrors();
    dom.regState.value = MP_STATE.name;
    dom.regDistrictValue.value = "";
    dom.regDistrictLabel.textContent = "Select a Madhya Pradesh district...";
    populateRegCategoryOptions("");
    const today = getTodayIsoDate();
    dom.regDate.value = today;
    dom.regDate.max = today;
    dom.regCharCount.textContent = "0 / 500";
    dom.regAiPreviewCard.classList.add("hidden");
    state.lastAiSuggestion = null;
    applyRegistrationLanguageUI("English");
    renderRegDistrictOptions("");
  }

  /* ------------------------------------------------------------------------
  /* ------------------------------------------------------------------------
     12. CSV Export & Reset (delegated to js/utils.js & js/storage.js)
     ------------------------------------------------------------------------ */
  function exportFilteredCsv() {
    Utils.exportComplaintsCsv(getFilteredComplaints(), formatDistrictLabel, showToast);
  }

  function resetAllFilters(shouldRender = true) {
    state.filters = {
      search: "",
      district: "all",
      department: "all",
      category: "all",
      status: "all",
      language: "all",
      repeatOnly: false,
      kpiMode: "all"
    };
    state.currentPage = 1;
    dom.globalSearchInput.value = "";
    dom.tableIdSearchInput.value = "";
    dom.filterStatus.value = "all";
    dom.filterLanguage.value = "all";
    dom.filterRepeatBtn.classList.remove("active");
    dom.filterRepeatBtn.setAttribute("aria-pressed", "false");
    updateScopedDepartmentAndCategorySelects();
    if (shouldRender) {
      renderDashboard();
    }
  }

  function resetDemoDataset() {
    Storage.clearDemoStorage();
    state.complaints = Storage.loadComplaintsFromStorage(CONFIG, DISTRICT_MAP, () =>
      DemoData.buildComplete55DistrictSeed(CONFIG, normalizeComplaint)
    );
    state.notifications = structuredClone(DemoData.INITIAL_NOTIFICATIONS);
    state.preventiveActions = {};
    dom.regSuccessBanner.classList.add("hidden");
    resetRegistrationForm();
    resetAllFilters();
    showToast("Madhya Pradesh demo dataset restored.");
  }
  /* ------------------------------------------------------------------------
     13. Event Listeners
     ------------------------------------------------------------------------ */
  function closeMobileSidebar() {
    dom.sidebar.classList.remove("open");
    dom.sidebarBackdrop.classList.remove("open");
  }

  function bindEvents() {
    // Mobile sidebar drawer
    dom.mobileMenuBtn.addEventListener("click", () => {
      dom.sidebar.classList.add("open");
      dom.sidebarBackdrop.classList.add("open");
    });
    dom.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    // Sidebar view navigation
    dom.navItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeView = btn.dataset.view;
        applyActiveView();
        closeMobileSidebar();
      });
    });

    dom.topbarNotifBtn.addEventListener("click", () => {
      state.activeView = "notifications";
      applyActiveView();
    });

    dom.openRegisterBtn.addEventListener("click", () => {
      state.activeView = "register";
      applyActiveView();
      dom.registerSection.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => dom.regDistrictBtn.focus(), 180);
    });

    // District name display language toggle (Bilingual / EN / HI)
    dom.districtDisplayLang.addEventListener("change", (e) => {
      state.districtDisplayLang = e.target.value;
      if (dom.regDistrictValue.value) {
        dom.regDistrictLabel.textContent = formatDistrictLabel(dom.regDistrictValue.value);
      }
      renderDashboard();
    });

    // Filter District Searchable Combobox
    dom.filterDistrictBtn.addEventListener("click", () => {
      const isOpen = !dom.filterDistrictMenu.classList.contains("hidden");
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      if (isOpen) {
        closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      } else {
        openCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn, dom.filterDistrictSearch);
      }
    });

    dom.filterDistrictSearch.addEventListener("input", (e) => {
      renderFilterDistrictOptions(e.target.value);
    });

    dom.filterDistrictSearch.addEventListener("keydown", (e) => {
      const opts = Array.from(dom.filterDistrictOptions.querySelectorAll(".combobox-option"));
      if (opts.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.filterKbdIdx = (state.filterKbdIdx + 1) % opts.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.filterKbdIdx = state.filterKbdIdx <= 0 ? opts.length - 1 : state.filterKbdIdx - 1;
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = opts[state.filterKbdIdx >= 0 ? state.filterKbdIdx : 0];
        if (target) selectFilterDistrict(target.dataset.filterDistrict);
        return;
      } else {
        return;
      }
      opts.forEach((el, idx) => el.classList.toggle("kbd-active", idx === state.filterKbdIdx));
      opts[state.filterKbdIdx]?.scrollIntoView({ block: "nearest" });
    });

    dom.filterDistrictOptions.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-filter-district]");
      if (!opt) return;
      selectFilterDistrict(opt.dataset.filterDistrict);
    });

    // Registration District Searchable Combobox
    dom.regDistrictBtn.addEventListener("click", () => {
      const isOpen = !dom.regDistrictMenu.classList.contains("hidden");
      closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      if (isOpen) {
        closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      } else {
        openCombobox(dom.regDistrictMenu, dom.regDistrictBtn, dom.regDistrictSearch);
      }
    });

    dom.regDistrictSearch.addEventListener("input", (e) => {
      renderRegDistrictOptions(e.target.value);
    });

    dom.regDistrictSearch.addEventListener("keydown", (e) => {
      const opts = Array.from(dom.regDistrictOptions.querySelectorAll(".combobox-option"));
      if (opts.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.regKbdIdx = (state.regKbdIdx + 1) % opts.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.regKbdIdx = state.regKbdIdx <= 0 ? opts.length - 1 : state.regKbdIdx - 1;
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = opts[state.regKbdIdx >= 0 ? state.regKbdIdx : 0];
        if (target) {
          const distName = target.dataset.regDistrict;
          dom.regDistrictValue.value = distName;
          dom.regDistrictLabel.textContent = formatDistrictLabel(distName);
          setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
          closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
          renderRegDistrictOptions(dom.regDistrictSearch.value);
        }
        return;
      } else {
        return;
      }
      opts.forEach((el, idx) => el.classList.toggle("kbd-active", idx === state.regKbdIdx));
      opts[state.regKbdIdx]?.scrollIntoView({ block: "nearest" });
    });

    dom.regDistrictOptions.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-reg-district]");
      if (!opt) return;
      const distName = opt.dataset.regDistrict;
      dom.regDistrictValue.value = distName;
      dom.regDistrictLabel.textContent = formatDistrictLabel(distName);
      setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      renderRegDistrictOptions(dom.regDistrictSearch.value);
    });

    // Close comboboxes when clicking outside
    document.addEventListener("click", (e) => {
      if (!dom.filterDistrictCombobox.contains(e.target)) {
        closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      }
      if (!dom.regDistrictCombobox.contains(e.target)) {
        closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      }
    });

    // Global Search & Table ID Search (Synced)
    dom.globalSearchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      state.currentPage = 1;
      dom.tableIdSearchInput.value = e.target.value;
      renderDashboard();
    });

    dom.tableIdSearchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      state.currentPage = 1;
      dom.globalSearchInput.value = e.target.value;
      renderDashboard();
    });

    dom.filterDepartment.addEventListener("change", (e) => {
      state.filters.department = e.target.value;
      state.currentPage = 1;
      updateScopedDepartmentAndCategorySelects();
      renderDashboard();
    });

    dom.filterCategory.addEventListener("change", (e) => {
      state.filters.category = e.target.value;
      state.currentPage = 1;
      renderDashboard();
    });

    dom.filterStatus.addEventListener("change", (e) => {
      state.filters.status = e.target.value;
      state.currentPage = 1;
      state.filters.kpiMode = e.target.value === "open" ? "Pending" : e.target.value;
      renderDashboard();
    });

    dom.filterLanguage.addEventListener("change", (e) => {
      state.filters.language = e.target.value;
      state.currentPage = 1;
      renderDashboard();
    });

    dom.filterRepeatBtn.addEventListener("click", () => {
      state.filters.repeatOnly = !state.filters.repeatOnly;
      state.currentPage = 1;
      dom.filterRepeatBtn.classList.toggle("active", state.filters.repeatOnly);
      dom.filterRepeatBtn.setAttribute("aria-pressed", String(state.filters.repeatOnly));
      state.filters.kpiMode = state.filters.repeatOnly ? "repeat" : "all";
      renderDashboard();
    });

    dom.resetFiltersBtn.addEventListener("click", () => resetAllFilters(true));
    dom.emptyResetBtn.addEventListener("click", () => resetAllFilters(true));
    dom.resetDemoBtn.addEventListener("click", resetDemoDataset);

    dom.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      state.currentPage = 1;
      renderComplaintsTable(getFilteredComplaints());
    });

    dom.pageSizeSelect.addEventListener("change", (e) => {
      state.pageSize = e.target.value === "all" ? "all" : Number(e.target.value);
      state.currentPage = 1;
      renderComplaintsTable(getFilteredComplaints());
    });

    dom.paginationControls.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      state.currentPage = Number(btn.dataset.page);
      renderComplaintsTable(getFilteredComplaints());
    });

    // 55-District Matrix Search, Sort, View Toggle & Click-to-Select
    dom.directorySearchInput.addEventListener("input", (e) => {
      state.directorySearch = e.target.value;
      renderAll55DistrictsMatrix();
    });

    dom.directoryFilterMode.addEventListener("change", (e) => {
      state.directoryMode = e.target.value;
      renderAll55DistrictsMatrix();
    });

    dom.directorySortMode.addEventListener("change", (e) => {
      state.directorySort = e.target.value;
      renderAll55DistrictsMatrix();
    });

    dom.dirViewCardsBtn.addEventListener("click", () => {
      state.directoryView = "cards";
      renderAll55DistrictsMatrix();
    });

    dom.dirViewTableBtn.addEventListener("click", () => {
      state.directoryView = "table";
      renderAll55DistrictsMatrix();
    });

    dom.all55DistrictsGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-matrix-district]");
      if (!card) return;
      const picked = card.dataset.matrixDistrict;
      selectFilterDistrict(state.filters.district === picked ? "all" : picked);
    });

    dom.all55DistrictsTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-matrix-district]");
      if (!btn) return;
      const picked = btn.dataset.matrixDistrict;
      selectFilterDistrict(state.filters.district === picked ? "all" : picked);
    });

    // Interactive KPI Cards
    dom.kpiCards.forEach((card) => {
      card.addEventListener("click", () => {
        const targetMode = card.dataset.kpiFilter;
        if (targetMode === "all" || state.filters.kpiMode === targetMode) {
          state.filters.kpiMode = "all";
          state.filters.status = "all";
          state.filters.repeatOnly = false;
        } else if (targetMode === "Resolved") {
          state.filters.kpiMode = "Resolved";
          state.filters.status = "Resolved";
          state.filters.repeatOnly = false;
        } else if (targetMode === "Pending") {
          state.filters.kpiMode = "Pending";
          state.filters.status = "open";
          state.filters.repeatOnly = false;
        } else if (targetMode === "repeat") {
          state.filters.kpiMode = "repeat";
          state.filters.status = "all";
          state.filters.repeatOnly = true;
        }

        dom.filterStatus.value = state.filters.status;
        dom.filterRepeatBtn.classList.toggle("active", state.filters.repeatOnly);
        dom.filterRepeatBtn.setAttribute("aria-pressed", String(state.filters.repeatOnly));
        renderDashboard();
      });
    });

    // Department Canvas Chart interactions
    dom.deptChartCanvas.addEventListener("mousemove", (e) => {
      const rect = dom.deptChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = state.deptHitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) {
        const { dept, total, resolved, repeat } = hit.item;
        dom.deptChartTooltip.innerHTML = `<strong>${escapeHtml(dept)}</strong><br>Total: ${total} · Resolved: ${resolved} · Repeat: ${repeat}`;
        dom.deptChartTooltip.style.left = `${hit.cx}px`;
        dom.deptChartTooltip.style.top = `${Math.max(46, y)}px`;
        dom.deptChartTooltip.classList.add("visible");
      } else {
        dom.deptChartTooltip.classList.remove("visible");
      }
    });

    dom.deptChartCanvas.addEventListener("mouseleave", () => {
      dom.deptChartTooltip.classList.remove("visible");
    });

    dom.deptChartCanvas.addEventListener("click", (e) => {
      const rect = dom.deptChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = state.deptHitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) {
        const nextDept = state.filters.department === hit.item.dept ? "all" : hit.item.dept;
        state.filters.department = nextDept;
        updateScopedDepartmentAndCategorySelects();
        renderDashboard();
      }
    });

    // District/Category Comparison Canvas Chart interactions
    dom.districtChartCanvas.addEventListener("mousemove", (e) => {
      const rect = dom.districtChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = state.districtHitboxes.find((b) => y >= b.y && y <= b.y + b.h && x >= 10 && x <= rect.width);
      if (hit) {
        const { fullLabel, total, resolved, repeat } = hit.item;
        dom.districtChartTooltip.innerHTML = `<strong>${escapeHtml(fullLabel)}</strong><br>Total: ${total} · Repeat: ${repeat} · Resolved: ${resolved}`;
        dom.districtChartTooltip.style.left = `${Math.min(rect.width - 90, Math.max(95, x))}px`;
        dom.districtChartTooltip.style.top = `${Math.max(36, hit.cy - 10)}px`;
        dom.districtChartTooltip.classList.add("visible");
      } else {
        dom.districtChartTooltip.classList.remove("visible");
      }
    });

    dom.districtChartCanvas.addEventListener("mouseleave", () => {
      dom.districtChartTooltip.classList.remove("visible");
    });

    dom.districtChartCanvas.addEventListener("click", (e) => {
      const rect = dom.districtChartCanvas.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const hit = state.districtHitboxes.find((b) => y >= b.y && y <= b.y + b.h);
      if (!hit) return;
      if (hit.item.kind === "district") {
        selectFilterDistrict(hit.item.key);
      } else if (hit.item.kind === "category") {
        const nextCat = state.filters.category === hit.item.key ? "all" : hit.item.key;
        state.filters.category = nextCat;
        dom.filterCategory.value = nextCat;
        renderDashboard();
      }
    });

    // Top 10 Recurring Grid / Category Pill clicks
    dom.top10RecurringGrid.addEventListener("click", (e) => {
      const distBtn = e.target.closest("[data-district-pick]");
      if (distBtn) {
        selectFilterDistrict(distBtn.dataset.districtPick);
        return;
      }
      const catBtn = e.target.closest("[data-category-pick]");
      if (catBtn) {
        const cat = catBtn.dataset.categoryPick;
        const nextCat = state.filters.category === cat ? "all" : cat;
        state.filters.category = nextCat;
        dom.filterCategory.value = nextCat;
        renderDashboard();
      }
    });

    // AI Pattern Scan, Evidence Inspection & Officer Review
    dom.reanalyzeBtn.addEventListener("click", () => {
      renderAISection(getDistrictScopedComplaints());
      showToast("Madhya Pradesh root cause cluster scan refreshed.");
    });

    dom.rootCausesList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-evidence-id]");
      if (!btn) return;
      openComplaintDetail(btn.dataset.evidenceId);
    });

    dom.recommendationsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-review-action]");
      if (!btn) return;
      const actionId = btn.dataset.actionId;
      const noteInput = dom.recommendationsList.querySelector(`[data-note-for="${CSS.escape(actionId)}"]`);
      const reviewNote = noteInput ? noteInput.value.trim() : "";
      submitOfficerActionReview(
        actionId,
        btn.dataset.reviewAction,
        btn.dataset.actionDist,
        btn.dataset.actionDept,
        btn.dataset.actionCat,
        reviewNote
      );
    });

    // Registration Form Events
    dom.regDepartment.addEventListener("change", (e) => {
      populateRegCategoryOptions(e.target.value);
      setFieldError(dom.regDepartment, "errRegDepartment", "");
      setFieldError(dom.regCategory, "errRegCategory", "");
    });

    dom.regCategory.addEventListener("change", () => setFieldError(dom.regCategory, "errRegCategory", ""));
    dom.regDate.addEventListener("change", () => setFieldError(dom.regDate, "errRegDate", ""));
    dom.regCitizenName.addEventListener("input", () => setFieldError(dom.regCitizenName, "errRegCitizenName", ""));

    dom.regMobileNumber.addEventListener("input", (e) => {
      const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
      e.target.value = cleaned;
      if (!cleaned || cleaned.length === 10) {
        setFieldError(dom.regMobileNumber, "errRegMobileNumber", "");
      }
    });

    dom.regForm.querySelectorAll('input[name="regLanguage"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        applyRegistrationLanguageUI(e.target.value);
      });
    });

    dom.regDescription.addEventListener("input", (e) => {
      dom.regCharCount.textContent = `${e.target.value.length} / 500`;
      if (e.target.value.trim().length >= 12) {
        setFieldError(dom.regDescription, "errRegDescription", "");
      }
    });

    dom.regResetBtn.addEventListener("click", () => {
      resetRegistrationForm();
      dom.regSuccessBanner.classList.add("hidden");
    });

    dom.regAiAnalyzeBtn.addEventListener("click", () => {
      const desc = dom.regDescription.value.trim();
      if (desc.length < 6) {
        setFieldError(
          dom.regDescription,
          "errRegDescription",
          "Enter at least 6 characters (Hindi or English) to run AI analysis."
        );
        dom.regDescription.focus();
        return;
      }
      setFieldError(dom.regDescription, "errRegDescription", "");

      const dist = dom.regDistrictValue.value || null;
      const result = runComplaintAiAnalysis(desc, dist, null);
      state.lastAiSuggestion = result;

      dom.regAiEngineBadge.textContent = "Browser Demo NLP";
      dom.regAiReviewBadge.textContent = result.needs_human_review ? "Needs Human Review" : "Auto-Triage Ready";
      dom.regAiReviewBadge.className = `badge ${result.needs_human_review ? "badge-medium" : "badge-resolved"}`;
      dom.regAiPreviewBody.innerHTML = renderAiAnalysisHtml(result);
      dom.regAiPreviewCard.classList.remove("hidden");
    });

    dom.regApplyAiBtn.addEventListener("click", () => {
      const sug = state.lastAiSuggestion;
      if (!sug) return;
      if (MP_DEPARTMENTS.includes(sug.suggested_department)) {
        dom.regDepartment.value = sug.suggested_department;
        populateRegCategoryOptions(sug.suggested_department);
        dom.regCategory.value = sug.suggested_category;
        setFieldError(dom.regDepartment, "errRegDepartment", "");
        setFieldError(dom.regCategory, "errRegCategory", "");
        showToast(`Applied AI suggestion: ${sug.suggested_department} → ${sug.suggested_category}`);
      }
    });

    dom.regDismissSuccessBtn.addEventListener("click", () => {
      dom.regSuccessBanner.classList.add("hidden");
    });

    dom.regInspectCreatedBtn.addEventListener("click", () => {
      if (state.lastCreatedComplaintId) {
        openComplaintDetail(state.lastCreatedComplaintId);
      }
    });

    dom.regGoOverviewBtn.addEventListener("click", () => {
      state.activeView = "overview";
      applyActiveView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dom.regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const validated = validateRegistrationForm();
      if (!validated) {
        showToast("Please fix the highlighted validation errors.");
        return;
      }

      const uniqueId = generateUniqueComplaintId();
      const headline =
        validated.description.length > 68
          ? `${validated.description.slice(0, 65)}...`
          : validated.description;
      const initialStatus = validated.priority === "High" && validated.isRepeat ? "Escalated" : "Pending";

      const newRecord = normalizeComplaint({
        id: uniqueId,
        state: validated.stateVal,
        district: validated.districtVal,
        department: validated.department,
        category: validated.category,
        title: headline,
        description: validated.description,
        language: validated.language,
        status: initialStatus,
        priority: validated.priority,
        isRepeat: validated.isRepeat,
        repeatCount: validated.isRepeat ? 2 : 1,
        filedDate: validated.dateVal,
        citizenAlias: validated.citizenName || "Anonymous Citizen (Demo)",
        maskedContact: validated.maskedContact,
        officerActions: [
          {
            action_type: "Ticket Registered",
            previous_status: "",
            new_status: initialStatus,
            officer_role: "Citizen Grievance Portal (Browser Demo)",
            action_note: "Registered locally in browser localStorage (DEMO DATA).",
            created_at: new Date().toISOString()
          }
        ]
      });

      state.complaints.unshift(newRecord);
      state.lastCreatedComplaintId = newRecord.id;
      saveComplaintsToStorage();

      state.notifications.unshift({
        id: `NOTIF-${Date.now()}`,
        title: `New MP Complaint: ${newRecord.id}`,
        body: `${formatDistrictLabel(newRecord.district)} · ${newRecord.department} (${newRecord.language}) saved in browser demo storage.`,
        severity: newRecord.isRepeat ? "warning" : "info",
        time: "Just now",
        read: false,
        filterDept: newRecord.department,
        filterDistrict: newRecord.district
      });

      dom.regSuccessId.textContent = newRecord.id;
      const contactPart = newRecord.maskedContact ? ` · Contact: ${newRecord.maskedContact}` : "";
      dom.regSuccessMeta.textContent = `${newRecord.state} · ${formatDistrictLabel(newRecord.district)} · ${newRecord.department} (${newRecord.category}) · ${newRecord.language}${contactPart}`;
      dom.regSuccessBanner.classList.remove("hidden");

      resetRegistrationForm();
      resetAllFilters(false);
      updateScopedDepartmentAndCategorySelects();
      renderDashboard();
      showToast(
        `Registered ${newRecord.id} for ${formatDistrictLabel(newRecord.district, "en")} (localStorage).`
      );
    });

    // Table Inspect, Delete, Inline Status Update & Detail Modal
    dom.complaintsTableBody.addEventListener("click", (e) => {
      const inspectBtn = e.target.closest("[data-inspect-id]");
      if (inspectBtn) {
        openComplaintDetail(inspectBtn.dataset.inspectId);
        return;
      }

      const deleteBtn = e.target.closest("[data-delete-id]");
      if (deleteBtn) {
        if (deleteBtn.dataset.armed === "true") {
          deleteComplaint(deleteBtn.dataset.deleteId, false);
        } else {
          deleteBtn.dataset.armed = "true";
          deleteBtn.classList.add("armed");
          deleteBtn.textContent = "Confirm?";
          setTimeout(() => {
            if (deleteBtn.isConnected) {
              deleteBtn.dataset.armed = "false";
              deleteBtn.classList.remove("armed");
              deleteBtn.textContent = "Delete";
            }
          }, 4000);
        }
      }
    });

    dom.complaintsTableBody.addEventListener("change", (e) => {
      const sel = e.target.closest("[data-inline-status-id]");
      if (!sel) return;
      updateComplaintStatus(sel.dataset.inlineStatusId, sel.value, false);
    });

    dom.closeDetailModalBtn.addEventListener("click", closeComplaintDetail);
    dom.complaintDetailModal.addEventListener("click", (e) => {
      if (e.target === dom.complaintDetailModal) closeComplaintDetail();
    });

    dom.quickStatusButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.selectedComplaintId) return;
        updateComplaintStatus(state.selectedComplaintId, btn.dataset.quickStatus, true);
      });
    });

    dom.saveDetailStatusBtn.addEventListener("click", () => {
      if (!state.selectedComplaintId) return;
      updateComplaintStatus(state.selectedComplaintId, dom.detailStatusSelect.value, true);
    });

    if (dom.deleteDetailComplaintBtn) {
      dom.deleteDetailComplaintBtn.addEventListener("click", () => {
        if (!state.selectedComplaintId) return;
        const btn = dom.deleteDetailComplaintBtn;
        if (btn.dataset.armed === "true") {
          deleteComplaint(state.selectedComplaintId, true);
        } else {
          btn.dataset.armed = "true";
          btn.classList.add("armed");
          btn.textContent = "Confirm Delete?";
          setTimeout(() => {
            if (btn.isConnected && btn.dataset.armed === "true") {
              btn.dataset.armed = "false";
              btn.classList.remove("armed");
              btn.textContent = "Delete Ticket";
            }
          }, 4000);
        }
      });
    }

    // Notifications Controls
    dom.markAllReadBtn.addEventListener("click", () => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
      renderNotifications();
      showToast("All notifications marked as read.");
    });

    dom.notifFilterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.notifFilter = chip.dataset.notifFilter;
        dom.notifFilterChips.forEach((c) => c.classList.toggle("active", c === chip));
        renderNotifications();
      });
    });

    dom.notificationsList.addEventListener("click", (e) => {
      const readBtn = e.target.closest("[data-notif-read]");
      if (readBtn) {
        const target = state.notifications.find((n) => n.id === readBtn.dataset.notifRead);
        if (target) target.read = true;
        renderNotifications();
        return;
      }

      const jumpBtn = e.target.closest("[data-notif-jump]");
      if (jumpBtn) {
        const target = state.notifications.find((n) => n.id === jumpBtn.dataset.notifJump);
        if (!target) return;
        target.read = true;
        state.filters.district = target.filterDistrict || "all";
        state.filters.department = target.filterDept || "all";
        updateScopedDepartmentAndCategorySelects();
        state.activeView = "overview";
        applyActiveView();
        renderDashboard();
      }
    });

    dom.exportCsvBtn.addEventListener("click", exportFilteredCsv);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeComplaintDetail();
        closeMobileSidebar();
        closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
        closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      }
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        renderCharts(getBaseScopedComplaints());
        if (state.activeRootCauseData) {
          drawComplaintTrendChart(state.activeRootCauseData.trend_series);
          drawInterventionTrendChart(state.activeRootCauseData.intervention_trend);
        }
      }, 120);
    });
  }

  /* ------------------------------------------------------------------------
     14. Initialize Application
     ------------------------------------------------------------------------ */
  function init() {
    updateScopedDepartmentAndCategorySelects();
    populateRegistrationSelects();
    bindEvents();
    renderDemoStorageBadge();
    applyActiveView();
    renderDashboard();
  }

  init();
})();