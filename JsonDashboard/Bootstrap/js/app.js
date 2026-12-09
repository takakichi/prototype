(() => {
  "use strict";

  // 4月始まりの月順定義
  const FISCAL_MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  const MONTH_LABELS = ["4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月", "1月", "2月", "3月"];

  // グラフ色定数
  const COLOR_ACTUAL = "#0d6efd"; // 実績（青）
  const COLOR_FUTURE = "#fd7e14"; // 未来（オレンジ）

  let currentDatasetKey = MENU_CONFIG.defaultDatasetKey || "sales";
  let currentFiscalYear = null;
  let chartInstance = null;

  // DOM要素参照
  const sidebarAccordionEl = document.getElementById("sidebarAccordion");
  const fiscalYearSelectEl = document.getElementById("fiscalYearSelect");
  const pageTitleEl = document.getElementById("pageTitle");
  const pageDescriptionEl = document.getElementById("pageDescription");
  const apiEndpointBadgeEl = document.getElementById("apiEndpointBadge");
  const unitLabelEl = document.getElementById("unitLabel");
  const summaryCumulativeEl = document.getElementById("summaryCumulative");
  const summaryPrevCumulativeEl = document.getElementById("summaryPrevCumulative");
  const summaryYoYEl = document.getElementById("summaryYoY");
  const recordCountBadgeEl = document.getElementById("recordCountBadge");
  const dataTableHeadEl = document.getElementById("dataTableHead");
  const dataTableBodyEl = document.getElementById("dataTableBody");

  /**
   * MENU_CONFIG（JSON設定）からサイドバーのアコーディオンメニューを動的生成する
   */
  function renderSidebarMenu(config) {
    sidebarAccordionEl.innerHTML = "";

    config.categories.forEach((category, idx) => {
      const collapseId = `collapse_${category.id || idx}`;
      // デフォルト選択項目を含むカテゴリ、または defaultOpen が true のカテゴリを開く
      const containsDefaultItem = category.items.some(
        (item) => item.datasetKey === currentDatasetKey
      );
      const isOpen = Boolean(category.defaultOpen || containsDefaultItem);

      const wrapper = document.createElement("div");
      wrapper.className = "mb-2";

      // 親カテゴリボタン
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = `btn btn-toggle d-flex justify-content-between align-items-center w-100 text-start fw-semibold py-2 px-2 rounded${isOpen ? "" : " collapsed"}`;
      toggleBtn.setAttribute("data-bs-toggle", "collapse");
      toggleBtn.setAttribute("data-bs-target", `#${collapseId}`);
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.setAttribute("aria-controls", collapseId);

      const labelSpan = document.createElement("span");
      labelSpan.textContent = category.label;

      const iconSpan = document.createElement("span");
      iconSpan.className = "toggle-icon";
      iconSpan.textContent = "▼";

      toggleBtn.appendChild(labelSpan);
      toggleBtn.appendChild(iconSpan);

      // サブメニュー折りたたみコンテナ
      const collapseDiv = document.createElement("div");
      collapseDiv.className = `collapse mt-1${isOpen ? " show" : ""}`;
      collapseDiv.id = collapseId;
      if (config.exclusiveAccordion) {
        collapseDiv.setAttribute("data-bs-parent", "#sidebarAccordion");
      }

      const listGroup = document.createElement("div");
      listGroup.className = "list-group list-group-flush ps-2 border-start ms-2";

      category.items.forEach((item) => {
        const subBtn = document.createElement("button");
        subBtn.type = "button";
        const isActive = item.datasetKey === currentDatasetKey;
        subBtn.className = `list-group-item list-group-item-action rounded mb-1 py-2 small${isActive ? " active" : ""}`;
        subBtn.dataset.dataset = item.datasetKey;
        subBtn.textContent = item.label;
        listGroup.appendChild(subBtn);
      });

      collapseDiv.appendChild(listGroup);
      wrapper.appendChild(toggleBtn);
      wrapper.appendChild(collapseDiv);
      sidebarAccordionEl.appendChild(wrapper);
    });
  }

  /**
   * "YYYY-MM" 文字列から年度（4月始まり）を算出する
   */
  function getFiscalYearFromYm(ym) {
    const [yearStr, monthStr] = ym.split("-");
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    return month >= 4 ? year : year - 1;
  }

  /**
   * "YYYY-MM" から月（数値 1〜12）を取得
   */
  function getMonthFromYm(ym) {
    return parseInt(ym.split("-")[1], 10);
  }

  /**
   * データセットに含まれる利用可能な年度一覧（降順）を取得
   */
  function getAvailableFiscalYears(records) {
    const fySet = new Set();
    records.forEach((rec) => {
      fySet.add(getFiscalYearFromYm(rec.ym));
    });
    return Array.from(fySet).sort((a, b) => b - a);
  }

  /**
   * 指定年度の4月〜翌3月累計配列・実績フラグ配列および明細データを構築
   */
  function buildFiscalYearSeries(records, targetFy) {
    const fyRecords = records
      .filter((rec) => getFiscalYearFromYm(rec.ym) === targetFy)
      .sort((a, b) => {
        const idxA = FISCAL_MONTHS.indexOf(getMonthFromYm(a.ym));
        const idxB = FISCAL_MONTHS.indexOf(getMonthFromYm(b.ym));
        return idxA - idxB;
      });

    // 月ごとのレコードマップ作成
    const monthRecordMap = new Map();
    fyRecords.forEach((rec) => {
      monthRecordMap.set(getMonthFromYm(rec.ym), rec);
    });

    // 4月〜翌3月の累計配列と isActual フラグ配列
    let runningTotal = 0;
    const cumulativeArray = [];
    const actualFlags = [];

    FISCAL_MONTHS.forEach((month) => {
      if (!monthRecordMap.has(month)) {
        cumulativeArray.push(null);
        actualFlags.push(null);
        return;
      }
      const rec = monthRecordMap.get(month);
      runningTotal = Math.round((runningTotal + rec.amount) * 100) / 100;
      cumulativeArray.push(runningTotal);
      // isActual が未指定の場合は true（実績）として扱う
      actualFlags.push(rec.isActual !== false);
    });

    // テーブル表示用に累計値を付与したレコード配列を作成
    let tableRunningTotal = 0;
    const enrichedRecords = fyRecords.map((rec) => {
      tableRunningTotal = Math.round((tableRunningTotal + rec.amount) * 100) / 100;
      return {
        ...rec,
        isActual: rec.isActual !== false,
        cumulative: tableRunningTotal
      };
    });

    return {
      cumulativeArray,
      actualFlags,
      total: runningTotal,
      enrichedRecords
    };
  }

  /**
   * 数値フォーマット（3桁カンマ区切り）
   */
  function formatNumber(val) {
    if (val === null || val === undefined) return "-";
    return val.toLocaleString("ja-JP");
  }

  /**
   * 年度セレクトボックスの更新
   */
  function populateFiscalYearSelect(years) {
    fiscalYearSelectEl.innerHTML = "";
    years.forEach((fy) => {
      const option = document.createElement("option");
      option.value = fy;
      option.textContent = `${fy}年度`;
      fiscalYearSelectEl.appendChild(option);
    });

    if (!years.includes(currentFiscalYear)) {
      currentFiscalYear = years[0];
    }
    fiscalYearSelectEl.value = currentFiscalYear;
  }

  /**
   * サマリーカードの更新
   */
  function updateSummaryCards(currentTotal, prevTotal, unit) {
    summaryCumulativeEl.textContent = `${formatNumber(currentTotal)} ${unit}`;

    if (prevTotal > 0) {
      summaryPrevCumulativeEl.textContent = `${formatNumber(prevTotal)} ${unit}`;
      const ratio = ((currentTotal / prevTotal) * 100).toFixed(1);
      const diff = currentTotal - prevTotal;
      const sign = diff >= 0 ? "+" : "";
      summaryYoYEl.textContent = `${ratio}% (${sign}${formatNumber(Math.round(diff * 100) / 100)} ${unit})`;
      summaryYoYEl.className = `fs-4 fw-bold mt-1 ${diff >= 0 ? "text-success" : "text-danger"}`;
    } else {
      summaryPrevCumulativeEl.textContent = "データなし";
      summaryYoYEl.textContent = "-";
      summaryYoYEl.className = "fs-4 fw-bold mt-1 text-muted";
    }
  }

  /**
   * Chart.js による累計折れ線グラフの描画・更新
   * isActual === false（未来）の区間・ポイントは色と線種を変更
   */
  function renderChart(currentFy, currentSeries, currentActualFlags, prevSeries, unit) {
    const ctx = document.getElementById("cumulativeChart").getContext("2d");

    if (chartInstance) {
      chartInstance.destroy();
    }

    // ポイントごとの色配列（true: 青, false: オレンジ）
    const pointColors = currentActualFlags.map((flag) =>
      flag === false ? COLOR_FUTURE : COLOR_ACTUAL
    );

    const datasets = [
      {
        label: `${currentFy}年度（累計）`,
        data: currentSeries,
        borderColor: COLOR_ACTUAL,
        backgroundColor: "rgba(13, 110, 253, 0.08)",
        borderWidth: 3,
        pointBackgroundColor: pointColors,
        pointBorderColor: pointColors,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.15,
        fill: true,
        // 区間（セグメント）ごとに未来データかどうかを判定して色・線種を変更
        segment: {
          borderColor: (ctx) => {
            const p1Index = ctx.p1DataIndex;
            return currentActualFlags[p1Index] === false ? COLOR_FUTURE : COLOR_ACTUAL;
          },
          borderDash: (ctx) => {
            const p1Index = ctx.p1DataIndex;
            return currentActualFlags[p1Index] === false ? [6, 4] : undefined;
          }
        }
      }
    ];

    // 前年度データが存在する場合は比較線として重ねる
    if (prevSeries.some((v) => v !== null)) {
      datasets.push({
        label: `${currentFy - 1}年度（累計）`,
        data: prevSeries,
        borderColor: "#adb5bd",
        backgroundColor: "transparent",
        borderWidth: 2,
        borderDash: [4, 4],
        pointRadius: 3,
        tension: 0.15,
        fill: false
      });
    }

    chartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: MONTH_LABELS,
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: {
          legend: {
            position: "top"
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const val = context.parsed.y;
                if (val === null) return `${context.dataset.label}: データなし`;

                if (context.datasetIndex === 0) {
                  const isActual = currentActualFlags[context.dataIndex];
                  const tag = isActual === false ? " [見込み・未来]" : " [実績]";
                  return `${context.dataset.label}: ${formatNumber(val)} ${unit}${tag}`;
                }
                return `${context.dataset.label}: ${formatNumber(val)} ${unit}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: `累計 (${unit})`
            },
            ticks: {
              callback: (value) => formatNumber(value)
            }
          }
        }
      }
    });
  }

  /**
   * 明細テーブルの動的レンダリング
   */
  function renderTable(columns, enrichedRecords) {
    const trHead = document.createElement("tr");
    columns.forEach((col) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = col.label;
      if (col.isNumeric) {
        th.classList.add("text-end");
      }
      trHead.appendChild(th);
    });
    dataTableHeadEl.innerHTML = "";
    dataTableHeadEl.appendChild(trHead);

    dataTableBodyEl.innerHTML = "";
    enrichedRecords.forEach((rec) => {
      const tr = document.createElement("tr");
      if (rec.isActual === false) {
        tr.classList.add("table-warning");
      }

      columns.forEach((col) => {
        const td = document.createElement("td");
        const val = rec[col.key];

        if (col.isActualBadge) {
          const badge = document.createElement("span");
          if (val === false) {
            badge.className = "badge text-bg-warning";
            badge.textContent = "見込み（未来）";
          } else {
            badge.className = "badge text-bg-primary";
            badge.textContent = "実績";
          }
          td.appendChild(badge);
        } else if (col.isNumeric) {
          td.classList.add("text-end", "font-monospace");
          td.textContent = formatNumber(val);
        } else {
          td.textContent = val ?? "";
        }
        tr.appendChild(td);
      });
      dataTableBodyEl.appendChild(tr);
    });

    recordCountBadgeEl.textContent = `${enrichedRecords.length} 件`;
  }

  /**
   * 画面全体の再描画
   */
  function updateDashboard() {
    const dataset = MOCK_API_RESPONSES[currentDatasetKey];
    if (!dataset) return;

    const { meta, records } = dataset;

    // ヘッダ情報更新
    pageTitleEl.textContent = meta.title;
    pageDescriptionEl.textContent = meta.description;
    apiEndpointBadgeEl.textContent = meta.endpoint;
    unitLabelEl.textContent = `単位: ${meta.unit}`;

    // 年度選択肢更新
    const availableYears = getAvailableFiscalYears(records);
    populateFiscalYearSelect(availableYears);

    // 選択年度および前年度の集計
    const currentData = buildFiscalYearSeries(records, currentFiscalYear);
    const prevData = buildFiscalYearSeries(records, currentFiscalYear - 1);

    // 各コンポーネント描画
    updateSummaryCards(currentData.total, prevData.total, meta.unit);
    renderChart(
      currentFiscalYear,
      currentData.cumulativeArray,
      currentData.actualFlags,
      prevData.cumulativeArray,
      meta.unit
    );
    renderTable(meta.columns, currentData.enrichedRecords);
  }

  // イベントリスナー登録：アコーディオン内サブメニュー切替
  sidebarAccordionEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-dataset]");
    if (!btn) return;

    sidebarAccordionEl
      .querySelectorAll("button[data-dataset]")
      .forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");

    currentDatasetKey = btn.dataset.dataset;
    updateDashboard();
  });

  // イベントリスナー登録：年度切替
  fiscalYearSelectEl.addEventListener("change", (e) => {
    currentFiscalYear = parseInt(e.target.value, 10);
    updateDashboard();
  });

  // 初期化実行
  renderSidebarMenu(MENU_CONFIG);
  updateDashboard();
})();
