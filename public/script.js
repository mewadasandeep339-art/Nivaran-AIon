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
 *   - js/directory.js    (window.NivaranDirectory)
 *   - js/complaints.js   (window.NivaranComplaints)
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
  const Directory = window.NivaranDirectory;
  const Complaints = window.NivaranComplaints;

  if (!CONFIG || !Utils || !DemoData || !Storage || !AI || !Charts || !Directory || !Complaints) {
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
    lastModalTriggerEl: null,
    deptHitboxes: [],
    districtHitboxes: []
  };

  state.complaints = Storage.loadComplaintsFromStorage(CONFIG, DISTRICT_MAP, () =>
    DemoData.buildComplete55DistrictSeed(CONFIG, normalizeComplaint)
  );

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
    regForm: document.getElementById("complaintRegistrationForm"),
    regPortalTitle: document.getElementById("regPortalTitle"),
    regPortalSubtitle: document.getElementById("regPortalSubtitle"),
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

  const escapeHtml = Utils.escapeHtml;
  const getTodayIsoDate = Utils.getTodayIsoDate;
  const maskMobileNumber = Utils.maskMobileNumber;
  const showToast = (msg) => Utils.showToast(dom.toastContainer, msg);
  const formatDistrictLabel = (name, mode = state.districtDisplayLang) =>
    Utils.formatDistrictLabel(name, mode, DISTRICT_MAP, state.districtDisplayLang);

  function renderDemoStorageBadge() {
    if (dom.backendStatusText) dom.backendStatusText.textContent = "LocalStorage Demo Mode";
    if (dom.backendStatusDot) dom.backendStatusDot.style.background = "#2563eb";
  }

  function getDistrictScopedComplaints() {
    return state.filters.district === "all"
      ? state.complaints
      : state.complaints.filter((c) => c.district === state.filters.district);
  }

  function getBaseScopedComplaints() {
    const q = state.filters.search.trim().toLowerCase();
    return getDistrictScopedComplaints().filter((item) => {
      if (state.filters.department !== "all" && item.department !== state.filters.department) return false;
      if (state.filters.category !== "all" && item.category !== state.filters.category) return false;
      if (state.filters.language !== "all" && item.language !== state.filters.language) return false;
      if (!q) return true;
      const hi = DISTRICT_MAP.get(item.district)?.nameHi || "";
      const hay = `${item.id} ${item.title} ${item.category} ${item.department} ${item.district} ${hi} ${item.citizenAlias} ${item.language} ${item.description}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function getFilteredComplaints() {
    const filtered = getBaseScopedComplaints().filter((item) => {
      if (state.filters.status === "open" && item.status === "Resolved") return false;
      if (state.filters.status !== "all" && state.filters.status !== "open" && item.status !== state.filters.status) {
        return false;
      }
      return !(state.filters.repeatOnly && !item.isRepeat);
    });

    const rank = { High: 3, Medium: 2, Low: 1 };
    return filtered.sort((a, b) => {
      if (state.sortBy === "priority") return (rank[b.priority] || 0) - (rank[a.priority] || 0);
      if (state.sortBy === "repeat") return b.repeatCount - a.repeatCount;
      return b.filedDate.localeCompare(a.filedDate) || b.id.localeCompare(a.id);
    });
  }

  function computeAllDistrictStats() {
    return Directory.computeAllDistrictStats(state.complaints, MP_DISTRICTS);
  }

  function renderFilterDistrictOptions(query = "") {
    Directory.renderFilterDistrictOptions({
      container: dom.filterDistrictOptions,
      searchInput: dom.filterDistrictSearch,
      query,
      allStats: computeAllDistrictStats(),
      state,
      formatDistrictLabel,
      escapeHtml
    });
  }

  function renderRegDistrictOptions(query = "") {
    Directory.renderRegDistrictOptions({
      container: dom.regDistrictOptions,
      searchInput: dom.regDistrictSearch,
      query,
      currentVal: dom.regDistrictValue.value,
      mpDistricts: MP_DISTRICTS,
      state,
      formatDistrictLabel,
      escapeHtml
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

  function updateScopedDepartmentAndCategorySelects() {
    const scoped = getDistrictScopedComplaints();
    const activeDepts = state.filters.district === "all" ? MP_DEPARTMENTS : Array.from(new Set(scoped.map((c) => c.department)));
    const depts = activeDepts.length > 0 ? activeDepts : MP_DEPARTMENTS;
    if (state.filters.department !== "all" && !depts.includes(state.filters.department)) state.filters.department = "all";

    dom.filterDepartment.innerHTML = '<option value="all">All Departments</option>';
    depts.forEach((d) => dom.filterDepartment.appendChild(new Option(d, d)));
    dom.filterDepartment.value = state.filters.department;

    const catSource = scoped.filter((c) => state.filters.department === "all" || c.department === state.filters.department);
    const cats =
      state.filters.district === "all" && state.filters.department === "all"
        ? Object.values(DEPARTMENT_CATEGORIES).flat()
        : Array.from(new Set(catSource.map((c) => c.category)));
    if (state.filters.category !== "all" && !cats.includes(state.filters.category)) state.filters.category = "all";

    dom.filterCategory.innerHTML = '<option value="all">All Categories</option>';
    cats.forEach((c) => dom.filterCategory.appendChild(new Option(c, c)));
    dom.filterCategory.value = state.filters.category;
  }

  function selectFilterDistrict(districtName) {
    state.filters.district = districtName;
    state.currentPage = 1;
    updateScopedDepartmentAndCategorySelects();
    dom.filterDistrictLabel.textContent = districtName === "all" ? "All Madhya Pradesh" : formatDistrictLabel(districtName);
    closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
    renderFilterDistrictOptions(dom.filterDistrictSearch.value);
    renderDashboard();
  }

  function populateRegCategoryOptions(selectedDept) {
    const cats =
      selectedDept && DEPARTMENT_CATEGORIES[selectedDept]
        ? DEPARTMENT_CATEGORIES[selectedDept]
        : Object.values(DEPARTMENT_CATEGORIES).flat();
    dom.regCategory.innerHTML = '<option value="">Select complaint category...</option>';
    cats.forEach((c) => dom.regCategory.appendChild(new Option(c, c)));
  }

  function populateRegistrationSelects() {
    dom.regDepartment.innerHTML = '<option value="">Select department...</option>';
    MP_DEPARTMENTS.forEach((d) => dom.regDepartment.appendChild(new Option(d, d)));
    populateRegCategoryOptions("");
    const today = getTodayIsoDate();
    dom.regDate.value = today;
    dom.regDate.max = today;
  }

  function renderScopeHeaders() {
    const isAllMP = state.filters.district === "all";
    const label = isAllMP ? "All Madhya Pradesh" : formatDistrictLabel(state.filters.district);
    dom.scopeBadge.textContent = isAllMP ? "All Madhya Pradesh (55 Districts)" : label;
    dom.filterDistrictLabel.textContent = label;
    dom.kpiTotalLabel.textContent = isAllMP ? "Total Complaints (MP)" : "District Complaints";
    dom.deptChartTitle.textContent = isAllMP ? "Department-wise Complaints across MP" : `Departments in ${label}`;
    dom.deptChartSubtitle.textContent = isAllMP ? "Total vs. Resolved vs. Repeat across Madhya Pradesh (click bar to filter)" : `Complaints by department strictly inside ${label}`;
    dom.districtChartTitle.textContent = isAllMP ? "District Comparison & Top 10 Recurring Issues" : `Category Breakdown in ${label}`;
    dom.districtChartSubtitle.textContent = isAllMP ? "Highest-load MP districts by volume & repeat density (click bar to select district)" : `Complaint categories & repeat concentration strictly inside ${label}`;
    dom.subpanelListTitle.textContent = isAllMP ? "Top 10 Districts with Recurring Issues" : `Categories in ${label}`;
    dom.aiSectionHeading.textContent = isAllMP ? "District-Wise Root Cause Analytics (Madhya Pradesh)" : `District Root Cause Analytics — ${label}`;
    dom.aiSectionDesc.textContent = isAllMP ? "Clustering recurring public service issues across all 55 Madhya Pradesh districts with supporting complaint evidence and officer review." : `Displaying recurring clusters, possible root-cause hypotheses, supporting evidence, and officer-reviewed preventive actions strictly for ${label}.`;
    dom.complaintsTableTitle.textContent = isAllMP ? "Recent Complaints Registry (Madhya Pradesh)" : `Complaints Registry — ${label}`;
  }

  function renderKPIs(scoped) {
    const total = scoped.length;
    const resolved = scoped.filter((c) => c.status === "Resolved").length;
    const pending = scoped.filter((c) => c.status !== "Resolved").length;
    const repeat = scoped.filter((c) => c.isRepeat).length;
    const escalated = scoped.filter((c) => c.status === "Escalated").length;

    dom.kpiTotalValue.textContent = total;
    dom.kpiTotalMeta.textContent = state.filters.district === "all" ? "Across 55 MP districts (DEMO DATA)" : `${formatDistrictLabel(state.filters.district, "en")} DEMO DATA`;
    dom.kpiResolvedValue.textContent = resolved;
    dom.kpiResolvedMeta.textContent = `${total ? Math.round((resolved / total) * 100) : 0}% demo resolution rate`;
    dom.kpiPendingValue.textContent = pending;
    dom.kpiPendingMeta.textContent = `${escalated} escalated · open SLA`;
    dom.kpiRepeatValue.textContent = repeat;
    dom.kpiRepeatMeta.textContent = `${total ? Math.round((repeat / total) * 100) : 0}% recurring flags`;
    dom.kpiCards.forEach((card) => card.classList.toggle("active-kpi", card.dataset.kpiFilter === state.filters.kpiMode && card.dataset.kpiFilter !== "all"));
  }

  function renderFilterSummary(count) {
    const parts = [];
    if (state.filters.district !== "all") parts.push(formatDistrictLabel(state.filters.district));
    if (state.filters.department !== "all") parts.push(state.filters.department);
    if (state.filters.category !== "all") parts.push(state.filters.category);
    if (state.filters.status !== "all") parts.push(state.filters.status === "open" ? "Pending / Open" : state.filters.status);
    if (state.filters.language !== "all") parts.push(state.filters.language);
    if (state.filters.repeatOnly) parts.push("Repeat Only");
    if (state.filters.search.trim()) parts.push(`Search: "${state.filters.search.trim()}"`);
    dom.activeFilterSummary.textContent = parts.length === 0 ? `Showing all ${count} Madhya Pradesh demo records` : `Showing ${count} demo records (${parts.join(" · ")})`;
  }

  const VIEW_META = {
    overview: { title: "Madhya Pradesh Overview", subtitle: "From Complaints to Solutions with AI — State & district-wise grievance analytics across MP (DEMO DATA)" },
    register: { title: "Register Complaint (MP)", subtitle: "Submit a demo grievance in Hindi or English for any of the 55 Madhya Pradesh districts" },
    districts: { title: "MP 55 Districts Dashboard", subtitle: "State-level matrix, district comparisons, and Top 10 recurring issue hotspots across Madhya Pradesh" },
    departments: { title: "Department Analytics (MP)", subtitle: "Department-wise complaint volume, resolution rates, and recurring tickets across active MP scope" },
    complaints: { title: "Complaints Registry", subtitle: "Search, filter, inspect, and update demo grievances across Madhya Pradesh districts" },
    insights: { title: "AI Insights & Root Causes", subtitle: "District-wise pattern analysis discovering repeated problems, similar complaints, and preventive steps" },
    notifications: { title: "Notifications & Alerts", subtitle: "Simulated Madhya Pradesh district escalation alerts and AI pattern scan notices" }
  };

  function applyActiveView() {
    const view = state.activeView;
    const meta = VIEW_META[view] || VIEW_META.overview;
    dom.pageTitle.textContent = meta.title;
    dom.pageSubtitle.textContent = meta.subtitle;
    dom.navItems.forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));

    const showDept = view === "overview" || view === "departments";
    const showDist = view === "overview" || view === "districts";
    const showComplaints = view === "overview" || view === "complaints" || view === "register";
    const showNotifs = view === "overview" || view === "notifications";
    const showAi = view === "overview" || view === "insights";

    dom.kpiSection.classList.toggle("hidden", !(view === "overview" || view === "complaints" || view === "districts"));
    dom.analyticsSection.classList.toggle("hidden", !(showDept || showDist));
    dom.deptChartCard.classList.toggle("hidden", !showDept);
    dom.districtChartCard.classList.toggle("hidden", !showDist);
    dom.analyticsSection.classList.toggle("single-focus", showDept !== showDist);
    dom.allDistrictsSection.classList.toggle("hidden", !(view === "overview" || view === "districts"));
    dom.aiSection.classList.toggle("hidden", !showAi);
    dom.registerSection.classList.toggle("hidden", !(view === "overview" || view === "register"));
    dom.operationsSection.classList.toggle("hidden", !(showComplaints || showNotifs));
    dom.complaintsSection.classList.toggle("hidden", !showComplaints);
    dom.notificationsSection.classList.toggle("hidden", !showNotifs);
    dom.operationsSection.classList.toggle("single-focus", showComplaints !== showNotifs);
    dom.filterBar.classList.toggle("hidden", view === "notifications");

    Directory.renderAll55DistrictsMatrix({ dom, state, allStats: computeAllDistrictStats(), totalDistricts: MP_DISTRICTS.length, escapeHtml });
    if (showDept || showDist) requestAnimationFrame(() => renderCharts(getBaseScopedComplaints()));
    if (showAi && state.activeRootCauseData) {
      requestAnimationFrame(() => {
        Charts.drawComplaintTrendChart(dom.rcTrendCanvas, dom.aiSection, state.activeRootCauseData.trend_series);
        Charts.drawInterventionTrendChart(dom.interventionTrendCanvas, dom.aiSection, state.activeRootCauseData.intervention_trend);
      });
    }
  }

  function renderCharts(scoped) {
    Charts.drawDepartmentChart({ deptChartCard: dom.deptChartCard, deptChartCanvas: dom.deptChartCanvas, deptSummaryList: dom.deptSummaryList, scoped, state, departments: MP_DEPARTMENTS, escapeHtml });
    Charts.drawComparisonChart({ districtChartCard: dom.districtChartCard, districtChartCanvas: dom.districtChartCanvas, top10RecurringGrid: dom.top10RecurringGrid, scoped, state, computeAllDistrictStats, formatDistrictLabel, escapeHtml });
  }

  function actionStatusBadgeClass(status) {
    if (status === "Completed") return "badge-resolved";
    if (status === "Accepted" || status === "In Implementation") return "badge-progress";
    return status === "Rejected" ? "badge-high" : "badge-medium";
  }

  function priorityClass(priority) {
    if (priority === "Critical" || priority === "High") return "badge-high";
    return priority === "Medium" ? "badge-medium" : "badge-low";
  }

  function renderClusterAndHypothesisLists(clusters) {
    dom.aiInsightsList.innerHTML = clusters.length === 0
      ? '<div class="empty-state"><p>No recurring complaint clusters detected in this scope.</p></div>'
      : clusters.map((cl) => `
          <div class="intel-item">
            <div class="intel-top"><h4 class="intel-title">${escapeHtml(cl.cluster_title)}</h4><span class="badge ${cl.repeat_threads > 0 ? "badge-high" : "badge-progress"}">${cl.cumulative_reports} reports</span></div>
            <p class="intel-desc">Service: <strong>${escapeHtml(cl.department)}</strong> (${escapeHtml(cl.category)}) · ${cl.complaint_count} thread(s), ${cl.unresolved_count} unresolved.</p>
            <div class="intel-meta"><span>District: ${escapeHtml(formatDistrictLabel(cl.district))}</span><span>DEMO Cluster</span></div>
          </div>`).join("");

    dom.rootCausesList.innerHTML = clusters.length === 0
      ? '<div class="empty-state"><p>Awaiting complaint evidence to form root cause hypotheses.</p></div>'
      : clusters.map((cl) => {
          const evHtml = cl.supporting_evidence.map((ev) => `<button class="evidence-id-btn" data-evidence-id="${escapeHtml(ev.id)}" type="button" title="${escapeHtml(ev.title)}">${escapeHtml(ev.id)} (×${ev.repeat_count})</button>`).join("");
          return `<div class="intel-item">
            <div class="intel-top"><h4 class="intel-title">${escapeHtml(cl.department)} — ${escapeHtml(cl.category)}</h4><span class="badge badge-medium">Hypothesis · Unverified</span></div>
            <p class="intel-desc">${escapeHtml(cl.hypothesis)}</p>
            <div class="evidence-box"><span class="evidence-label">Supporting Complaint Evidence (${escapeHtml(formatDistrictLabel(cl.district, "en"))})</span><div class="evidence-list">${evHtml}</div></div>
            <div class="intel-meta"><span>${escapeHtml(cl.disclaimer)}</span></div>
          </div>`;
        }).join("");
  }

  function renderRecommendationsList(clusters) {
    dom.recommendationsList.innerHTML = clusters.length === 0
      ? '<div class="empty-state"><p>No preventive recommendations pending for this scope.</p></div>'
      : clusters.map((cl) => {
          const reviewMeta = cl.officer_name ? `Reviewed by ${escapeHtml(cl.officer_name)}${cl.review_note ? ` — "${escapeHtml(cl.review_note)}"` : ""}` : "Awaiting authorized officer verification";
          const attrs = `data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}"`;
          return `<div class="intel-item">
            <div class="intel-top"><h4 class="intel-title">${escapeHtml(cl.cluster_title)}</h4><span class="badge ${priorityClass(cl.priority)}">${escapeHtml(cl.priority)}</span></div>
            <p class="intel-desc">${escapeHtml(cl.recommended_action)}</p>
            <div class="priority-explanation">${escapeHtml(cl.priority_explanation)}</div>
            <div class="intel-meta"><span class="badge ${actionStatusBadgeClass(cl.action_status)}">Status: ${escapeHtml(cl.action_status)}</span><span>${reviewMeta}</span></div>
            <div class="officer-review-bar">
              <input class="officer-note-input" type="text" maxlength="200" data-note-for="${escapeHtml(cl.action_id)}" value="${escapeHtml(cl.review_note || "")}" placeholder="Optional officer verification note..." />
              <div class="officer-action-buttons">
                <button class="btn btn-sm btn-primary" data-review-action="Accepted" ${attrs} type="button">Accept</button>
                <button class="btn btn-sm btn-outline" data-review-action="In Implementation" ${attrs} type="button">Implement</button>
                <button class="btn btn-sm btn-outline" data-review-action="Completed" ${attrs} type="button">Complete</button>
                <button class="btn btn-sm btn-ghost" data-review-action="Rejected" ${attrs} type="button">Reject</button>
              </div>
            </div>
          </div>`;
        }).join("");
  }

  function renderAISection(scoped) {
    const data = AI.computeLocalRootCauseAnalytics(scoped, state.filters.district, state.preventiveActions, formatDistrictLabel);
    state.activeRootCauseData = data;
    Charts.drawComplaintTrendChart(dom.rcTrendCanvas, dom.aiSection, data.trend_series);
    Charts.drawInterventionTrendChart(dom.interventionTrendCanvas, dom.aiSection, data.intervention_trend);

    dom.rcAffectedDeptsChips.innerHTML = data.affected_departments.length === 0
      ? '<span class="affected-chip">No affected departments in empty scope</span>'
      : data.affected_departments.slice(0, 5).map((d) => `<span class="affected-chip"><strong>${escapeHtml(d.department)}:</strong> ${d.total} total (${d.repeat} repeat) · Top: ${escapeHtml(d.top_service)}</span>`).join("");

    dom.actionStatusTracker.innerHTML = Object.entries(data.action_status_counts)
      .map(([st, cnt]) => `<span class="badge ${actionStatusBadgeClass(st)}">${escapeHtml(st)}: ${cnt}</span>`)
      .join("");

    renderClusterAndHypothesisLists(data.clusters);
    renderRecommendationsList(data.clusters);
  }

  function submitOfficerActionReview(actionId, newStatus, district, department, category, reviewNote) {
    const officerName = (dom.officerReviewerName?.value || "").trim() || "Authorized District Officer (Demo)";
    state.preventiveActions[actionId] = { status: newStatus, officer_name: officerName, review_note: reviewNote, reviewed_at: new Date().toISOString() };
    Storage.savePreventiveActions(state.preventiveActions);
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
    Complaints.renderNotifications(dom, state, escapeHtml);
    showToast(`Marked preventive action as "${newStatus}" (${officerName}).`);
  }

  function updateComplaintStatus(id, newStatus, closeModal = false) {
    const record = state.complaints.find((c) => c.id === id);
    if (!record) return;
    if (record.status === newStatus) {
      if (closeModal) closeComplaintDetail();
      return;
    }
    const oldStatus = record.status;
    const officer = (dom.officerReviewerName?.value || "").trim() || "Authorized District Officer (Demo)";
    record.status = newStatus;
    record.officerActions = Array.isArray(record.officerActions) ? record.officerActions : [];
    record.officerActions.unshift({
      action_type: "Status Updated",
      previous_status: oldStatus,
      new_status: newStatus,
      officer_role: officer,
      action_note: `Status updated from ${oldStatus} to ${newStatus} in browser demo storage.`,
      created_at: new Date().toISOString()
    });
    Storage.saveComplaintsToStorage(state.complaints);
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
    const [removed] = state.complaints.splice(idx, 1);
    Storage.saveComplaintsToStorage(state.complaints);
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
    if (closeModal || state.selectedComplaintId === id) closeComplaintDetail();
    updateScopedDepartmentAndCategorySelects();
    renderDashboard();
    showToast(`Deleted demo complaint ${removed.id}.`);
  }

  function renderDashboard() {
    const districtScoped = getDistrictScopedComplaints();
    const baseScoped = getBaseScopedComplaints();
    const filtered = getFilteredComplaints();

    renderScopeHeaders();
    renderKPIs(baseScoped);
    renderFilterSummary(filtered.length);
    renderCharts(baseScoped);
    Directory.renderAll55DistrictsMatrix({ dom, state, allStats: computeAllDistrictStats(), totalDistricts: MP_DISTRICTS.length, escapeHtml });
    renderAISection(districtScoped);
    Complaints.renderComplaintsTable({ dom, state, filtered, formatDistrictLabel, escapeHtml });
    Complaints.renderNotifications(dom, state, escapeHtml);
    renderFilterDistrictOptions(dom.filterDistrictSearch.value);
    renderRegDistrictOptions(dom.regDistrictSearch.value);
  }

  function openComplaintDetail(id) {
    const record = state.complaints.find((c) => c.id === id);
    if (!record) return;
    state.lastModalTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.selectedComplaintId = id;
    if (dom.deleteDetailComplaintBtn) {
      dom.deleteDetailComplaintBtn.dataset.armed = "false";
      dom.deleteDetailComplaintBtn.classList.remove("armed");
      dom.deleteDetailComplaintBtn.textContent = "Delete Ticket";
    }
    const aiAnalysis = AI.analyzeComplaintLocally(`${record.title}. ${record.description}`, state.complaints, record.district, record.id);
    const kb = ROOT_CAUSE_KNOWLEDGE[record.department] || ROOT_CAUSE_KNOWLEDGE["Public Works"];
    dom.detailModalId.textContent = record.id;
    dom.detailModalTitle.textContent = record.title;
    dom.detailStatusSelect.value = record.status;
    dom.detailModalBody.innerHTML = Complaints.buildComplaintDetailHtml(record, aiAnalysis, kb, formatDistrictLabel, escapeHtml);
    dom.complaintDetailModal.classList.remove("hidden");
    dom.complaintDetailModal.setAttribute("aria-hidden", "false");
    dom.closeDetailModalBtn.focus();
  }

  function closeComplaintDetail() {
    dom.complaintDetailModal.classList.add("hidden");
    dom.complaintDetailModal.setAttribute("aria-hidden", "true");
    state.selectedComplaintId = null;
    if (state.lastModalTriggerEl && state.lastModalTriggerEl.isConnected) {
      state.lastModalTriggerEl.focus();
    }
    state.lastModalTriggerEl = null;
  }

  function setFieldError(fieldEl, errorElId, message) {
    const errEl = document.getElementById(errorElId);
    const wrapper = fieldEl?.closest(".form-field");
    if (errEl) errEl.textContent = message || "";
    if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
    if (fieldEl?.setAttribute) fieldEl.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearRegistrationErrors() {
    [
      [dom.regState, "errRegState"],
      [dom.regDistrictBtn, "errRegDistrict"],
      [dom.regDepartment, "errRegDepartment"],
      [dom.regCategory, "errRegCategory"],
      [dom.regCitizenName, "errRegCitizenName"],
      [dom.regMobileNumber, "errRegMobileNumber"],
      [dom.regDate, "errRegDate"],
      [dom.regDescription, "errRegDescription"]
    ].forEach(([el, id]) => setFieldError(el, id, ""));
    const langErr = document.getElementById("errRegLanguage");
    if (langErr) langErr.textContent = "";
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
    Complaints.applyRegistrationLanguageUI(dom, "English");
    renderRegDistrictOptions("");
  }

  function resetAllFilters(shouldRender = true) {
    state.filters = { search: "", district: "all", department: "all", category: "all", status: "all", language: "all", repeatOnly: false, kpiMode: "all" };
    state.currentPage = 1;
    dom.globalSearchInput.value = "";
    dom.tableIdSearchInput.value = "";
    dom.filterStatus.value = "all";
    dom.filterLanguage.value = "all";
    dom.filterRepeatBtn.classList.remove("active");
    dom.filterRepeatBtn.setAttribute("aria-pressed", "false");
    updateScopedDepartmentAndCategorySelects();
    if (shouldRender) renderDashboard();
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

  function openMobileSidebar() {
    dom.sidebar.classList.add("open");
    dom.sidebarBackdrop.classList.add("open");
    dom.mobileMenuBtn.setAttribute("aria-expanded", "true");
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove("open");
    dom.sidebarBackdrop.classList.remove("open");
    dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function handleRegistrationSubmit(e) {
    e.preventDefault();
    const validated = Complaints.validateRegistrationForm({
      dom, mpState: MP_STATE, districtMap: DISTRICT_MAP, departments: MP_DEPARTMENTS,
      setFieldError, clearErrors: clearRegistrationErrors, getTodayIsoDate, maskMobileNumber
    });
    if (!validated) {
      showToast("Please fix the highlighted validation errors.");
      return;
    }

    const uniqueId = Utils.generateUniqueComplaintId(state.complaints);
    const headline = validated.description.length > 68 ? `${validated.description.slice(0, 65)}...` : validated.description;
    const initialStatus = validated.priority === "High" && validated.isRepeat ? "Escalated" : "Pending";
    const newRecord = normalizeComplaint({
      id: uniqueId, state: validated.stateVal, district: validated.districtVal, department: validated.department,
      category: validated.category, title: headline, description: validated.description, language: validated.language,
      status: initialStatus, priority: validated.priority, isRepeat: validated.isRepeat,
      repeatCount: validated.isRepeat ? 2 : 1, filedDate: validated.dateVal,
      citizenAlias: validated.citizenName || "Anonymous Citizen (Demo)", maskedContact: validated.maskedContact,
      officerActions: [{ action_type: "Ticket Registered", previous_status: "", new_status: initialStatus, officer_role: "Citizen Grievance Portal (Browser Demo)", action_note: "Registered locally in browser localStorage (DEMO DATA).", created_at: new Date().toISOString() }]
    });

    state.complaints.unshift(newRecord);
    state.lastCreatedComplaintId = newRecord.id;
    Storage.saveComplaintsToStorage(state.complaints);
    state.notifications.unshift({
      id: `NOTIF-${Date.now()}`, title: `New MP Complaint: ${newRecord.id}`,
      body: `${formatDistrictLabel(newRecord.district)} · ${newRecord.department} (${newRecord.language}) saved in browser demo storage.`,
      severity: newRecord.isRepeat ? "warning" : "info", time: "Just now", read: false,
      filterDept: newRecord.department, filterDistrict: newRecord.district
    });

    dom.regSuccessId.textContent = newRecord.id;
    const contactPart = newRecord.maskedContact ? ` · Contact: ${newRecord.maskedContact}` : "";
    dom.regSuccessMeta.textContent = `${newRecord.state} · ${formatDistrictLabel(newRecord.district)} · ${newRecord.department} (${newRecord.category}) · ${newRecord.language}${contactPart}`;
    dom.regSuccessBanner.classList.remove("hidden");
    resetRegistrationForm();
    resetAllFilters(false);
    updateScopedDepartmentAndCategorySelects();
    renderDashboard();
    showToast(`Registered ${newRecord.id} for ${formatDistrictLabel(newRecord.district, "en")} (localStorage).`);
  }

  function bindNavigationAndDrawerEvents() {
    dom.mobileMenuBtn.addEventListener("click", openMobileSidebar);
    dom.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    dom.navItems.forEach((btn) => btn.addEventListener("click", () => { state.activeView = btn.dataset.view; applyActiveView(); closeMobileSidebar(); }));
    dom.topbarNotifBtn.addEventListener("click", () => { state.activeView = "notifications"; applyActiveView(); });
    dom.openRegisterBtn.addEventListener("click", () => {
      state.activeView = "register";
      applyActiveView();
      dom.registerSection.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => dom.regDistrictBtn.focus(), 180);
    });
    dom.districtDisplayLang.addEventListener("change", (e) => {
      state.districtDisplayLang = e.target.value;
      if (dom.regDistrictValue.value) dom.regDistrictLabel.textContent = formatDistrictLabel(dom.regDistrictValue.value);
      renderDashboard();
    });
  }

  function bindDistrictComboboxEvents() {
    dom.filterDistrictBtn.addEventListener("click", () => {
      const isOpen = !dom.filterDistrictMenu.classList.contains("hidden");
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      isOpen ? closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn) : openCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn, dom.filterDistrictSearch);
    });
    dom.filterDistrictSearch.addEventListener("input", (e) => renderFilterDistrictOptions(e.target.value));
    dom.filterDistrictSearch.addEventListener("keydown", (e) => Directory.handleComboboxKeydown(e, { optionsContainer: dom.filterDistrictOptions, searchInput: dom.filterDistrictSearch, state, indexKey: "filterKbdIdx", onPick: (el) => selectFilterDistrict(el.dataset.filterDistrict) }));
    dom.filterDistrictOptions.addEventListener("click", (e) => { const opt = e.target.closest("[data-filter-district]"); if (opt) selectFilterDistrict(opt.dataset.filterDistrict); });

    const pickRegDistrict = (distName) => {
      dom.regDistrictValue.value = distName;
      dom.regDistrictLabel.textContent = formatDistrictLabel(distName);
      setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      renderRegDistrictOptions(dom.regDistrictSearch.value);
    };
    dom.regDistrictBtn.addEventListener("click", () => {
      const isOpen = !dom.regDistrictMenu.classList.contains("hidden");
      closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      isOpen ? closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn) : openCombobox(dom.regDistrictMenu, dom.regDistrictBtn, dom.regDistrictSearch);
    });
    dom.regDistrictSearch.addEventListener("input", (e) => renderRegDistrictOptions(e.target.value));
    dom.regDistrictSearch.addEventListener("keydown", (e) => Directory.handleComboboxKeydown(e, { optionsContainer: dom.regDistrictOptions, searchInput: dom.regDistrictSearch, state, indexKey: "regKbdIdx", onPick: (el) => pickRegDistrict(el.dataset.regDistrict) }));
    dom.regDistrictOptions.addEventListener("click", (e) => { const opt = e.target.closest("[data-reg-district]"); if (opt) pickRegDistrict(opt.dataset.regDistrict); });
    document.addEventListener("click", (e) => {
      if (!dom.filterDistrictCombobox.contains(e.target)) closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      if (!dom.regDistrictCombobox.contains(e.target)) closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
    });
  }

  function bindFilterAndDirectoryEvents() {
    const syncSearch = (val) => { state.filters.search = val; state.currentPage = 1; dom.globalSearchInput.value = val; dom.tableIdSearchInput.value = val; renderDashboard(); };
    dom.globalSearchInput.addEventListener("input", (e) => syncSearch(e.target.value));
    dom.tableIdSearchInput.addEventListener("input", (e) => syncSearch(e.target.value));
    dom.filterDepartment.addEventListener("change", (e) => { state.filters.department = e.target.value; state.currentPage = 1; updateScopedDepartmentAndCategorySelects(); renderDashboard(); });
    dom.filterCategory.addEventListener("change", (e) => { state.filters.category = e.target.value; state.currentPage = 1; renderDashboard(); });
    dom.filterStatus.addEventListener("change", (e) => { state.filters.status = e.target.value; state.currentPage = 1; state.filters.kpiMode = e.target.value === "open" ? "Pending" : e.target.value; renderDashboard(); });
    dom.filterLanguage.addEventListener("change", (e) => { state.filters.language = e.target.value; state.currentPage = 1; renderDashboard(); });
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
    dom.sortSelect.addEventListener("change", (e) => { state.sortBy = e.target.value; state.currentPage = 1; Complaints.renderComplaintsTable({ dom, state, filtered: getFilteredComplaints(), formatDistrictLabel, escapeHtml }); });
    dom.pageSizeSelect.addEventListener("change", (e) => { state.pageSize = e.target.value === "all" ? "all" : Number(e.target.value); state.currentPage = 1; Complaints.renderComplaintsTable({ dom, state, filtered: getFilteredComplaints(), formatDistrictLabel, escapeHtml }); });
    dom.paginationControls.addEventListener("click", (e) => { const btn = e.target.closest("[data-page]"); if (btn && !btn.disabled) { state.currentPage = Number(btn.dataset.page); Complaints.renderComplaintsTable({ dom, state, filtered: getFilteredComplaints(), formatDistrictLabel, escapeHtml }); } });

    const refreshMatrix = () => Directory.renderAll55DistrictsMatrix({ dom, state, allStats: computeAllDistrictStats(), totalDistricts: MP_DISTRICTS.length, escapeHtml });
    dom.directorySearchInput.addEventListener("input", (e) => { state.directorySearch = e.target.value; refreshMatrix(); });
    dom.directoryFilterMode.addEventListener("change", (e) => { state.directoryMode = e.target.value; refreshMatrix(); });
    dom.directorySortMode.addEventListener("change", (e) => { state.directorySort = e.target.value; refreshMatrix(); });
    dom.dirViewCardsBtn.addEventListener("click", () => { state.directoryView = "cards"; refreshMatrix(); });
    dom.dirViewTableBtn.addEventListener("click", () => { state.directoryView = "table"; refreshMatrix(); });
    const pickMatrix = (e) => { const el = e.target.closest("[data-matrix-district]"); if (el) selectFilterDistrict(state.filters.district === el.dataset.matrixDistrict ? "all" : el.dataset.matrixDistrict); };
    dom.all55DistrictsGrid.addEventListener("click", pickMatrix);
    dom.all55DistrictsTableBody.addEventListener("click", pickMatrix);
  }

  function bindDeptChartEvents() {
    dom.deptChartCanvas.addEventListener("mousemove", (e) => {
      const rect = dom.deptChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left; const y = e.clientY - rect.top;
      const hit = state.deptHitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) {
        const { dept, total, resolved, repeat } = hit.item;
        dom.deptChartTooltip.innerHTML = `<strong>${escapeHtml(dept)}</strong><br>Total: ${total} · Resolved: ${resolved} · Repeat: ${repeat}`;
        dom.deptChartTooltip.style.left = `${hit.cx}px`;
        dom.deptChartTooltip.style.top = `${Math.max(46, y)}px`;
      }
      dom.deptChartTooltip.classList.toggle("visible", Boolean(hit));
    });
    dom.deptChartCanvas.addEventListener("mouseleave", () => dom.deptChartTooltip.classList.remove("visible"));
    dom.deptChartCanvas.addEventListener("click", (e) => {
      const rect = dom.deptChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left; const y = e.clientY - rect.top;
      const hit = state.deptHitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) { state.filters.department = state.filters.department === hit.item.dept ? "all" : hit.item.dept; updateScopedDepartmentAndCategorySelects(); renderDashboard(); }
    });
  }

  function bindDistrictChartEvents() {
    dom.districtChartCanvas.addEventListener("mousemove", (e) => {
      const rect = dom.districtChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left; const y = e.clientY - rect.top;
      const hit = state.districtHitboxes.find((b) => y >= b.y && y <= b.y + b.h && x >= 10 && x <= rect.width);
      if (hit) {
        const { fullLabel, total, resolved, repeat } = hit.item;
        dom.districtChartTooltip.innerHTML = `<strong>${escapeHtml(fullLabel)}</strong><br>Total: ${total} · Repeat: ${repeat} · Resolved: ${resolved}`;
        dom.districtChartTooltip.style.left = `${Math.min(rect.width - 90, Math.max(95, x))}px`;
        dom.districtChartTooltip.style.top = `${Math.max(36, hit.cy - 10)}px`;
      }
      dom.districtChartTooltip.classList.toggle("visible", Boolean(hit));
    });
    dom.districtChartCanvas.addEventListener("mouseleave", () => dom.districtChartTooltip.classList.remove("visible"));
    dom.districtChartCanvas.addEventListener("click", (e) => {
      const y = e.clientY - dom.districtChartCanvas.getBoundingClientRect().top;
      const hit = state.districtHitboxes.find((b) => y >= b.y && y <= b.y + b.h);
      if (!hit) return;
      if (hit.item.kind === "district") selectFilterDistrict(hit.item.key);
      else if (hit.item.kind === "category") { state.filters.category = state.filters.category === hit.item.key ? "all" : hit.item.key; dom.filterCategory.value = state.filters.category; renderDashboard(); }
    });
  }

  function bindChartAndRootCauseEvents() {
    dom.kpiCards.forEach((card) => card.addEventListener("click", () => {
      const mode = card.dataset.kpiFilter;
      state.filters.kpiMode = mode === "all" || state.filters.kpiMode === mode ? "all" : mode;
      state.filters.status = state.filters.kpiMode === "Resolved" ? "Resolved" : state.filters.kpiMode === "Pending" ? "open" : "all";
      state.filters.repeatOnly = state.filters.kpiMode === "repeat";
      dom.filterStatus.value = state.filters.status;
      dom.filterRepeatBtn.classList.toggle("active", state.filters.repeatOnly);
      dom.filterRepeatBtn.setAttribute("aria-pressed", String(state.filters.repeatOnly));
      renderDashboard();
    }));

    bindDeptChartEvents();
    bindDistrictChartEvents();

    dom.top10RecurringGrid.addEventListener("click", (e) => {
      const distBtn = e.target.closest("[data-district-pick]");
      if (distBtn) { selectFilterDistrict(distBtn.dataset.districtPick); return; }
      const catBtn = e.target.closest("[data-category-pick]");
      if (catBtn) { state.filters.category = state.filters.category === catBtn.dataset.categoryPick ? "all" : catBtn.dataset.categoryPick; dom.filterCategory.value = state.filters.category; renderDashboard(); }
    });

    dom.reanalyzeBtn.addEventListener("click", () => { renderAISection(getDistrictScopedComplaints()); showToast("Madhya Pradesh root cause cluster scan refreshed."); });
    dom.rootCausesList.addEventListener("click", (e) => { const btn = e.target.closest("[data-evidence-id]"); if (btn) openComplaintDetail(btn.dataset.evidenceId); });
    dom.recommendationsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-review-action]");
      if (!btn) return;
      const noteEl = dom.recommendationsList.querySelector(`[data-note-for="${CSS.escape(btn.dataset.actionId)}"]`);
      submitOfficerActionReview(btn.dataset.actionId, btn.dataset.reviewAction, btn.dataset.actionDist, btn.dataset.actionDept, btn.dataset.actionCat, noteEl ? noteEl.value.trim() : "");
    });
  }

  function bindRegistrationEvents() {
    dom.regDepartment.addEventListener("change", (e) => { populateRegCategoryOptions(e.target.value); setFieldError(dom.regDepartment, "errRegDepartment", ""); setFieldError(dom.regCategory, "errRegCategory", ""); });
    dom.regCategory.addEventListener("change", () => setFieldError(dom.regCategory, "errRegCategory", ""));
    dom.regDate.addEventListener("change", () => setFieldError(dom.regDate, "errRegDate", ""));
    dom.regCitizenName.addEventListener("input", () => setFieldError(dom.regCitizenName, "errRegCitizenName", ""));
    dom.regMobileNumber.addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); if (!e.target.value || e.target.value.length === 10) setFieldError(dom.regMobileNumber, "errRegMobileNumber", ""); });
    dom.regForm.querySelectorAll('input[name="regLanguage"]').forEach((r) => r.addEventListener("change", (e) => Complaints.applyRegistrationLanguageUI(dom, e.target.value)));
    dom.regDescription.addEventListener("input", (e) => { dom.regCharCount.textContent = `${e.target.value.length} / 500`; if (e.target.value.trim().length >= 12) setFieldError(dom.regDescription, "errRegDescription", ""); });
    dom.regResetBtn.addEventListener("click", () => { resetRegistrationForm(); dom.regSuccessBanner.classList.add("hidden"); });

    dom.regAiAnalyzeBtn.addEventListener("click", () => {
      const desc = dom.regDescription.value.trim();
      if (desc.length < 6) { setFieldError(dom.regDescription, "errRegDescription", "Enter at least 6 characters (Hindi or English) to run AI analysis."); dom.regDescription.focus(); return; }
      setFieldError(dom.regDescription, "errRegDescription", "");
      const result = AI.analyzeComplaintLocally(desc, state.complaints, dom.regDistrictValue.value || null, null);
      state.lastAiSuggestion = result;
      dom.regAiEngineBadge.textContent = "Browser Demo NLP";
      dom.regAiReviewBadge.textContent = result.needs_human_review ? "Needs Human Review" : "Auto-Triage Ready";
      dom.regAiReviewBadge.className = `badge ${result.needs_human_review ? "badge-medium" : "badge-resolved"}`;
      dom.regAiPreviewBody.innerHTML = Complaints.renderAiAnalysisHtml(result, escapeHtml);
      dom.regAiPreviewCard.classList.remove("hidden");
    });

    dom.regApplyAiBtn.addEventListener("click", () => {
      const sug = state.lastAiSuggestion;
      if (!sug || !MP_DEPARTMENTS.includes(sug.suggested_department)) return;
      dom.regDepartment.value = sug.suggested_department;
      populateRegCategoryOptions(sug.suggested_department);
      dom.regCategory.value = sug.suggested_category;
      setFieldError(dom.regDepartment, "errRegDepartment", "");
      setFieldError(dom.regCategory, "errRegCategory", "");
      showToast(`Applied AI suggestion: ${sug.suggested_department} → ${sug.suggested_category}`);
    });

    dom.regDismissSuccessBtn.addEventListener("click", () => dom.regSuccessBanner.classList.add("hidden"));
    dom.regInspectCreatedBtn.addEventListener("click", () => { if (state.lastCreatedComplaintId) openComplaintDetail(state.lastCreatedComplaintId); });
    dom.regGoOverviewBtn.addEventListener("click", () => { state.activeView = "overview"; applyActiveView(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    dom.regForm.addEventListener("submit", handleRegistrationSubmit);
  }

  function armOrRunDelete(btn, defaultLabel, onConfirm) {
    if (btn.dataset.armed === "true") {
      onConfirm();
      return;
    }
    btn.dataset.armed = "true";
    btn.classList.add("armed");
    btn.textContent = defaultLabel === "Delete" ? "Confirm?" : "Confirm Delete?";
    setTimeout(() => {
      if (btn.isConnected && btn.dataset.armed === "true") {
        btn.dataset.armed = "false";
        btn.classList.remove("armed");
        btn.textContent = defaultLabel;
      }
    }, 4000);
  }

  function bindTableAndModalEvents() {
    dom.complaintsTableBody.addEventListener("click", (e) => {
      const inspectBtn = e.target.closest("[data-inspect-id]");
      if (inspectBtn) { openComplaintDetail(inspectBtn.dataset.inspectId); return; }
      const deleteBtn = e.target.closest("[data-delete-id]");
      if (deleteBtn) armOrRunDelete(deleteBtn, "Delete", () => deleteComplaint(deleteBtn.dataset.deleteId, false));
    });
    dom.complaintsTableBody.addEventListener("change", (e) => { const sel = e.target.closest("[data-inline-status-id]"); if (sel) updateComplaintStatus(sel.dataset.inlineStatusId, sel.value, false); });
    dom.closeDetailModalBtn.addEventListener("click", closeComplaintDetail);
    dom.complaintDetailModal.addEventListener("click", (e) => { if (e.target === dom.complaintDetailModal) closeComplaintDetail(); });
    dom.quickStatusButtons.forEach((btn) => btn.addEventListener("click", () => { if (state.selectedComplaintId) updateComplaintStatus(state.selectedComplaintId, btn.dataset.quickStatus, true); }));
    dom.saveDetailStatusBtn.addEventListener("click", () => { if (state.selectedComplaintId) updateComplaintStatus(state.selectedComplaintId, dom.detailStatusSelect.value, true); });
    dom.deleteDetailComplaintBtn?.addEventListener("click", () => { if (state.selectedComplaintId) armOrRunDelete(dom.deleteDetailComplaintBtn, "Delete Ticket", () => deleteComplaint(state.selectedComplaintId, true)); });
  }

  function bindNotificationEvents() {
    dom.markAllReadBtn.addEventListener("click", () => { state.notifications.forEach((n) => { n.read = true; }); Complaints.renderNotifications(dom, state, escapeHtml); showToast("All notifications marked as read."); });
    dom.notifFilterChips.forEach((chip) => chip.addEventListener("click", () => { state.notifFilter = chip.dataset.notifFilter; dom.notifFilterChips.forEach((c) => c.classList.toggle("active", c === chip)); Complaints.renderNotifications(dom, state, escapeHtml); }));
    dom.notificationsList.addEventListener("click", (e) => {
      const readBtn = e.target.closest("[data-notif-read]");
      if (readBtn) { const t = state.notifications.find((n) => n.id === readBtn.dataset.notifRead); if (t) t.read = true; Complaints.renderNotifications(dom, state, escapeHtml); return; }
      const jumpBtn = e.target.closest("[data-notif-jump]");
      if (jumpBtn) {
        const t = state.notifications.find((n) => n.id === jumpBtn.dataset.notifJump);
        if (!t) return;
        t.read = true;
        state.filters.district = t.filterDistrict || "all";
        state.filters.department = t.filterDept || "all";
        updateScopedDepartmentAndCategorySelects();
        state.activeView = "overview";
        applyActiveView();
        renderDashboard();
      }
    });
  }

  function bindTableModalAndGlobalEvents() {
    bindTableAndModalEvents();
    bindNotificationEvents();

    dom.exportCsvBtn.addEventListener("click", () => Utils.exportComplaintsCsv(getFilteredComplaints(), formatDistrictLabel, showToast));
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!dom.complaintDetailModal.classList.contains("hidden")) closeComplaintDetail();
      closeMobileSidebar();
      closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        renderCharts(getBaseScopedComplaints());
        if (state.activeRootCauseData) {
          Charts.drawComplaintTrendChart(dom.rcTrendCanvas, dom.aiSection, state.activeRootCauseData.trend_series);
          Charts.drawInterventionTrendChart(dom.interventionTrendCanvas, dom.aiSection, state.activeRootCauseData.intervention_trend);
        }
      }, 120);
    });
  }

  function init() {
    updateScopedDepartmentAndCategorySelects();
    populateRegistrationSelects();
    bindNavigationAndDrawerEvents();
    bindDistrictComboboxEvents();
    bindFilterAndDirectoryEvents();
    bindChartAndRootCauseEvents();
    bindRegistrationEvents();
    bindTableModalAndGlobalEvents();
    renderDemoStorageBadge();
    applyActiveView();
    renderDashboard();
  }

  init();
})();
