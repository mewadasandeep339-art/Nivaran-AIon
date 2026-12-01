/**
 * Nivaran AI — 55-District Matrix & Searchable Combobox Module
 * Handles district statistics aggregation, searchable EN/HI comboboxes,
 * accessible keyboard navigation, and the 55-district cards/table view.
 */
(function () {
  "use strict";

  /**
   * Compute total, resolved, pending, repeat, and top-department stats per MP district.
   */
  function computeAllDistrictStats(complaints, mpDistricts) {
    return mpDistricts.map((dist) => {
      const list = complaints.filter((c) => c.district === dist.name);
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

  function matchesDistrictQuery(dist, query) {
    if (!query) return true;
    return (
      dist.name.toLowerCase().includes(query) ||
      dist.nameHi.toLowerCase().includes(query) ||
      dist.division.toLowerCase().includes(query)
    );
  }

  /**
   * Render accessible filter combobox options (All MP + matching districts).
   */
  function renderFilterDistrictOptions(opts) {
    const { container, searchInput, query, allStats, state, formatDistrictLabel, escapeHtml } = opts;
    const q = (query || "").trim().toLowerCase();
    const matches = allStats.filter((d) => matchesDistrictQuery(d, q));
    const items = [];

    if (!q || "all madhya pradesh".includes(q) || "मध्य प्रदेश".includes(q) || "mp".includes(q)) {
      const selected = state.filters.district === "all";
      items.push(`
        <button id="filter-dist-opt-all" class="combobox-option ${selected ? "selected" : ""}"
          data-filter-district="all" type="button" role="option" aria-selected="${selected}">
          <span>All Madhya Pradesh</span>
          <span class="combobox-option-sub">55 Districts · ${state.complaints.length} total</span>
        </button>
      `);
    }

    matches.forEach((d) => {
      const selected = state.filters.district === d.name;
      items.push(`
        <button id="filter-dist-opt-${d.id}" class="combobox-option ${selected ? "selected" : ""}"
          data-filter-district="${escapeHtml(d.name)}" type="button" role="option" aria-selected="${selected}">
          <span>${escapeHtml(formatDistrictLabel(d.name))}</span>
          <span class="combobox-option-sub">${d.total} cases</span>
        </button>
      `);
    });

    state.filterKbdIdx = -1;
    if (searchInput) searchInput.removeAttribute("aria-activedescendant");
    container.innerHTML =
      items.length > 0 ? items.join("") : '<div class="combobox-empty">No matching MP district found</div>';
  }

  /**
   * Render accessible registration district combobox options.
   */
  function renderRegDistrictOptions(opts) {
    const { container, searchInput, query, currentVal, mpDistricts, state, formatDistrictLabel, escapeHtml } = opts;
    const q = (query || "").trim().toLowerCase();
    const matches = mpDistricts.filter((d) => matchesDistrictQuery(d, q));

    state.regKbdIdx = -1;
    if (searchInput) searchInput.removeAttribute("aria-activedescendant");
    if (matches.length === 0) {
      container.innerHTML = '<div class="combobox-empty">No matching MP district</div>';
      return;
    }

    container.innerHTML = matches
      .map((d) => {
        const selected = currentVal === d.name;
        return `
          <button id="reg-dist-opt-${d.id}" class="combobox-option ${selected ? "selected" : ""}"
            data-reg-district="${escapeHtml(d.name)}" type="button" role="option" aria-selected="${selected}">
            <span>${escapeHtml(formatDistrictLabel(d.name))}</span>
            <span class="combobox-option-sub">${escapeHtml(d.division)} Div.</span>
          </button>
        `;
      })
      .join("");
  }

  /**
   * Handle ArrowUp/ArrowDown/Enter keyboard navigation inside a district combobox.
   */
  function handleComboboxKeydown(e, opts) {
    const { optionsContainer, searchInput, state, indexKey, onPick } = opts;
    const items = Array.from(optionsContainer.querySelectorAll(".combobox-option"));
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      state[indexKey] = (state[indexKey] + 1) % items.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      state[indexKey] = state[indexKey] <= 0 ? items.length - 1 : state[indexKey] - 1;
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = items[state[indexKey] >= 0 ? state[indexKey] : 0];
      if (target) onPick(target);
      return;
    } else {
      return;
    }

    items.forEach((el, idx) => el.classList.toggle("kbd-active", idx === state[indexKey]));
    const activeEl = items[state[indexKey]];
    if (activeEl) {
      if (searchInput && activeEl.id) searchInput.setAttribute("aria-activedescendant", activeEl.id);
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }

  function districtBadgeMeta(d) {
    if (d.repeat >= 2) return { badgeClass: "badge-high", badgeLabel: "Hotspot" };
    if (d.total > 0 && d.pending > 0) return { badgeClass: "badge-medium", badgeLabel: "Active" };
    if (d.total > 0) return { badgeClass: "badge-resolved", badgeLabel: "Resolved" };
    return { badgeClass: "badge-low", badgeLabel: "0 Demo" };
  }

  function renderDistrictCardHtml(d, state, escapeHtml) {
    const isSelected = state.filters.district === d.name;
    const { badgeClass, badgeLabel } = districtBadgeMeta(d);
    const primaryName = state.districtDisplayLang === "hi" ? d.nameHi : d.name;
    const secondaryName = state.districtDisplayLang === "bilingual" ? d.nameHi : `${d.division} Div.`;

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
  }

  function renderDistrictTableRowHtml(d, state, escapeHtml) {
    const isSelected = state.filters.district === d.name;
    const resPct = d.total ? Math.round((d.resolved / d.total) * 100) : 0;
    const { badgeClass, badgeLabel } = districtBadgeMeta(d);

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
  }

  /**
   * Filter, sort, and render the 55-district cards and stats table views.
   */
  function renderAll55DistrictsMatrix(opts) {
    const { dom, state, allStats, totalDistricts, escapeHtml } = opts;
    if (dom.allDistrictsSection.classList.contains("hidden")) return;

    const q = state.directorySearch.trim().toLowerCase();
    const filtered = allStats.filter((d) => {
      if (state.directoryMode === "active" && d.total === 0) return false;
      if (state.directoryMode === "repeat" && d.repeat === 0) return false;
      return matchesDistrictQuery(d, q);
    });

    filtered.sort((a, b) => {
      if (state.directorySort === "total") return b.total - a.total || a.name.localeCompare(b.name);
      if (state.directorySort === "repeat") return b.repeat - a.repeat || b.total - a.total;
      if (state.directorySort === "pending") return b.pending - a.pending || b.total - a.total;
      return a.name.localeCompare(b.name);
    });

    dom.districtDirectoryCount.textContent = `${filtered.length} of ${totalDistricts} Districts`;
    const isTable = state.directoryView === "table";
    dom.dirViewCardsBtn.classList.toggle("active", !isTable);
    dom.dirViewTableBtn.classList.toggle("active", isTable);
    dom.all55DistrictsGrid.classList.toggle("hidden", isTable);
    dom.all55DistrictsTableWrap.classList.toggle("hidden", !isTable);

    if (filtered.length === 0) {
      dom.all55DistrictsGrid.innerHTML =
        '<div class="empty-state"><p>No Madhya Pradesh districts match your directory filter.</p></div>';
      dom.all55DistrictsTableBody.innerHTML =
        '<tr><td colspan="10"><div class="empty-state"><p>No Madhya Pradesh districts match your filter.</p></div></td></tr>';
      return;
    }

    dom.all55DistrictsGrid.innerHTML = filtered.map((d) => renderDistrictCardHtml(d, state, escapeHtml)).join("");
    dom.all55DistrictsTableBody.innerHTML = filtered.map((d) => renderDistrictTableRowHtml(d, state, escapeHtml)).join("");
  }

  window.NivaranDirectory = {
    computeAllDistrictStats,
    renderFilterDistrictOptions,
    renderRegDistrictOptions,
    handleComboboxKeydown,
    renderAll55DistrictsMatrix
  };
})();
