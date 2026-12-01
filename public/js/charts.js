/**
 * Nivaran AI — Pure HTML5 Canvas Charts Module
 * Renders HiDPI bar and trend charts with interactive hitboxes.
 */
(function () {
  "use strict";

  function setupHiDPICanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(rect.width, 280);
    const height = Math.max(rect.height, 240);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function drawRoundedBar(ctx, x, y, w, h, radius) {
    if (h <= 0 || w <= 0) return;
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  function drawDepartmentChart(opts) {
    const { deptChartCard, deptChartCanvas, deptSummaryList, scoped, state, departments, escapeHtml } = opts;
    if (!deptChartCard || deptChartCard.classList.contains("hidden")) return;

    const deptList =
      state.filters.district === "all"
        ? departments
        : Array.from(new Set(scoped.map((c) => c.department)));
    const activeDepts = deptList.length > 0 ? deptList : departments;

    const stats = activeDepts.map((dept) => {
      const list = scoped.filter((c) => c.department === dept);
      return {
        dept,
        shortLabel: dept.split(" ")[0],
        total: list.length,
        resolved: list.filter((c) => c.status === "Resolved").length,
        repeat: list.filter((c) => c.isRepeat).length
      };
    });

    const { ctx, width, height } = setupHiDPICanvas(deptChartCanvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 18, right: 16, bottom: 44, left: 34 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(4, ...stats.map((s) => s.total));

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxVal / 4) * i);
      const y = pad.top + plotH - (i / 4) * plotH;
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const groupWidth = plotW / stats.length;
    const barW = Math.min(18, Math.max(7, (groupWidth - 18) / 3));
    const gap = 3;
    state.deptHitboxes = [];

    stats.forEach((item, idx) => {
      const cx = pad.left + idx * groupWidth + groupWidth / 2;
      const startX = cx - (barW * 3 + gap * 2) / 2;

      const vals = [
        { val: item.total, color: "#2563eb" },
        { val: item.resolved, color: "#0d9488" },
        { val: item.repeat, color: "#ef4444" }
      ];

      if (state.filters.department === item.dept) {
        ctx.fillStyle = "rgba(37, 99, 235, 0.08)";
        ctx.fillRect(pad.left + idx * groupWidth + 3, pad.top, groupWidth - 6, plotH);
      }

      vals.forEach((bar, bIdx) => {
        const barH = (bar.val / maxVal) * plotH;
        const bx = startX + bIdx * (barW + gap);
        const by = pad.top + plotH - barH;
        ctx.fillStyle = bar.color;
        drawRoundedBar(ctx, bx, by, barW, barH, 4);
      });

      ctx.fillStyle = state.filters.department === item.dept ? "#1d4ed8" : "#475569";
      ctx.font = state.filters.department === item.dept ? "bold 11px Inter, sans-serif" : "11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(item.shortLabel, cx, pad.top + plotH + 10);

      state.deptHitboxes.push({
        x: pad.left + idx * groupWidth,
        y: pad.top,
        w: groupWidth,
        h: plotH + 30,
        cx,
        item
      });
    });

    deptSummaryList.innerHTML =
      scoped.length === 0
        ? '<div class="mini-stat-box"><strong>No Demo Complaints</strong><span>Register a complaint to populate department metrics.</span></div>'
        : stats
            .map((s) => {
              const rate = s.total ? Math.round((s.resolved / s.total) * 100) : 0;
              return `
                <div class="mini-stat-box">
                  <strong>${escapeHtml(s.dept)}</strong>
                  <span>${s.total} total · ${rate}% resolved · ${s.repeat} repeat</span>
                </div>
              `;
            })
            .join("");
  }

  function drawComparisonChart(opts) {
    const {
      districtChartCard,
      districtChartCanvas,
      top10RecurringGrid,
      scoped,
      state,
      computeAllDistrictStats,
      formatDistrictLabel,
      escapeHtml
    } = opts;
    if (!districtChartCard || districtChartCard.classList.contains("hidden")) return;

    const isAllMP = state.filters.district === "all";
    let bars = [];

    if (isAllMP) {
      const allStats = computeAllDistrictStats();
      bars = allStats
        .filter((d) => d.total > 0)
        .sort((a, b) => b.total - a.total || b.repeat - a.repeat)
        .slice(0, 8)
        .map((d) => ({
          key: d.name,
          kind: "district",
          label: formatDistrictLabel(d.name, state.districtDisplayLang === "hi" ? "hi" : "en"),
          fullLabel: formatDistrictLabel(d.name),
          total: d.total,
          repeat: d.repeat,
          resolved: d.resolved
        }));
    } else {
      const catNames = Array.from(new Set(scoped.map((c) => c.category)));
      bars = catNames.slice(0, 8).map((cat) => {
        const list = scoped.filter((c) => c.category === cat);
        return {
          key: cat,
          kind: "category",
          label: cat.length > 18 ? `${cat.slice(0, 16)}..` : cat,
          fullLabel: cat,
          total: list.length,
          repeat: list.filter((c) => c.isRepeat).length,
          resolved: list.filter((c) => c.status === "Resolved").length
        };
      });
    }

    const { ctx, width, height } = setupHiDPICanvas(districtChartCanvas);
    ctx.clearRect(0, 0, width, height);
    state.districtHitboxes = [];

    if (bars.length === 0) {
      ctx.fillStyle = "#64748b";
      ctx.font = "13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("No demo complaints recorded for this district yet.", width / 2, height / 2);
    } else {
      const pad = { top: 12, right: 32, bottom: 26, left: 130 };
      const plotW = Math.max(90, width - pad.left - pad.right);
      const plotH = height - pad.top - pad.bottom;
      const maxVal = Math.max(3, ...bars.map((b) => b.total));
      const rowH = plotH / bars.length;
      const barH = Math.min(20, rowH * 0.56);

      ctx.font = "11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= 4; i++) {
        const val = Math.round((maxVal / 4) * i);
        const x = pad.left + (i / 4) * plotW;
        ctx.strokeStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();

        ctx.fillStyle = "#64748b";
        ctx.fillText(String(val), x, pad.top + plotH + 6);
      }

      bars.forEach((item, idx) => {
        const cy = pad.top + idx * rowH + rowH / 2;
        const y = cy - barH / 2;

        ctx.fillStyle = "#334155";
        ctx.font = "11.5px Inter, sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(item.label, pad.left - 10, cy);

        const totalW = (item.total / maxVal) * plotW;
        ctx.fillStyle = "#0f294a";
        if (totalW > 0) {
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(pad.left, y, totalW, barH, 5) : ctx.rect(pad.left, y, totalW, barH);
          ctx.fill();
        }

        const repeatW = (item.repeat / maxVal) * plotW;
        ctx.fillStyle = "#f59e0b";
        if (repeatW > 0) {
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(pad.left, y, repeatW, barH, 5) : ctx.rect(pad.left, y, repeatW, barH);
          ctx.fill();
        }

        ctx.fillStyle = "#475569";
        ctx.font = "600 11px Inter, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(String(item.total), pad.left + totalW + 7, cy);

        state.districtHitboxes.push({
          x: pad.left,
          y: pad.top + idx * rowH,
          w: plotW + 24,
          h: rowH,
          cy,
          item
        });
      });
    }

    if (isAllMP) {
      const top10 = computeAllDistrictStats()
        .filter((d) => d.repeat > 0)
        .sort((a, b) => b.repeat - a.repeat || b.repeatScore - a.repeatScore || b.total - a.total)
        .slice(0, 10);

      top10RecurringGrid.innerHTML = top10
        .map((d, idx) => {
          const share = d.total ? Math.round((d.repeat / d.total) * 100) : 0;
          return `
            <button class="district-pill-card" data-district-pick="${escapeHtml(d.name)}" type="button">
              <div class="district-pill-top">
                <span>#${idx + 1} ${escapeHtml(formatDistrictLabel(d.name))}</span>
                <span class="badge badge-high">${d.repeat} repeat</span>
              </div>
              <div class="district-pill-sub">${d.total} total · ${share}% repeat · ${escapeHtml(d.topDepartment)}</div>
            </button>
          `;
        })
        .join("");
    } else {
      top10RecurringGrid.innerHTML =
        bars.length === 0
          ? '<div class="mini-stat-box"><strong>No Categories Recorded</strong><span>This district has 0 demo complaints so far.</span></div>'
          : bars
              .map(
                (cat) => `
                <button class="district-pill-card" data-category-pick="${escapeHtml(cat.key)}" type="button">
                  <div class="district-pill-top">
                    <span>${escapeHtml(cat.fullLabel)}</span>
                    <span class="badge ${cat.repeat > 0 ? "badge-medium" : "badge-resolved"}">${cat.total} cases</span>
                  </div>
                  <div class="district-pill-sub">${cat.repeat} repeat · ${cat.resolved} resolved</div>
                </button>
              `
              )
              .join("");
    }
  }

  function drawComplaintTrendChart(canvas, aiSection, trendSeries) {
    if (!canvas || !aiSection || aiSection.classList.contains("hidden")) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 16, right: 18, bottom: 32, left: 32 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(4, ...trendSeries.map((d) => d.total));

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxVal / 4) * i);
      const y = pad.top + plotH - (i / 4) * plotH;
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const stepX = trendSeries.length > 1 ? plotW / (trendSeries.length - 1) : plotW / 2;
    const seriesList = [
      { key: "total", color: "#2563eb" },
      { key: "repeat", color: "#ef4444" },
      { key: "resolved", color: "#0d9488" }
    ];

    seriesList.forEach((s) => {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      trendSeries.forEach((pt, idx) => {
        const x = trendSeries.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
        const y = pad.top + plotH - (pt[s.key] / maxVal) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      trendSeries.forEach((pt, idx) => {
        const x = trendSeries.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
        const y = pad.top + plotH - (pt[s.key] / maxVal) * plotH;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    ctx.fillStyle = "#475569";
    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    trendSeries.forEach((pt, idx) => {
      const x = trendSeries.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
      ctx.fillText(pt.label, x, pad.top + plotH + 9);
    });
  }

  function drawInterventionTrendChart(canvas, aiSection, interventionTrend) {
    if (!canvas || !aiSection || aiSection.classList.contains("hidden")) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 18, right: 18, bottom: 34, left: 36 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(5, ...interventionTrend.map((d) => Math.max(d.before_count, d.after_count)));

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxVal / 4) * i);
      const y = pad.top + plotH - (i / 4) * plotH;
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const groupW = plotW / interventionTrend.length;
    const barW = Math.min(26, Math.max(12, (groupW - 24) / 2));
    const gap = 6;

    interventionTrend.forEach((pt, idx) => {
      const cx = pad.left + idx * groupW + groupW / 2;
      const startX = cx - (barW * 2 + gap) / 2;

      const beforeH = (pt.before_count / maxVal) * plotH;
      ctx.fillStyle = "#0f294a";
      drawRoundedBar(ctx, startX, pad.top + plotH - beforeH, barW, beforeH, 4);

      const afterH = (pt.after_count / maxVal) * plotH;
      ctx.fillStyle = "#0d9488";
      drawRoundedBar(ctx, startX + barW + gap, pad.top + plotH - afterH, barW, afterH, 4);

      ctx.fillStyle = "#334155";
      ctx.font = "600 10.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(pt.before_count), startX + barW / 2, pad.top + plotH - beforeH - 2);
      ctx.fillText(String(pt.after_count), startX + barW + gap + barW / 2, pad.top + plotH - afterH - 2);

      ctx.fillStyle = "#475569";
      ctx.font = "11px Inter, sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(pt.stage, cx, pad.top + plotH + 9);
    });
  }

  window.NivaranCharts = {
    drawDepartmentChart,
    drawComparisonChart,
    drawComplaintTrendChart,
    drawInterventionTrendChart
  };
})();
