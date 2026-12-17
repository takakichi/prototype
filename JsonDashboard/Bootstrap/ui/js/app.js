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

  // WebAPIレスポンスキャッシュ（年度変更時の不要な再通信を防止）
  const datasetCache = new Map();

  // DOM要素参照
  const sidebarAccordionEl = document.getElementById("sidebarAccordion");
  const fiscalYearSelectEl = document.getElementById("fiscalYearSelect");
  const reloadBtnEl = document.getElementById("reloadBtn");
  const pageTitleEl = document.getElementById("pageTitle");
  const pageDescriptionEl = document.getElementById("pageDescription");
  const apiEndpointBadgeEl = document.getElementById("apiEndpointBadge");
  const dataModeBadgeEl = document.getElementById("dataModeBadge");
  const unitLabelEl = document.getElementById("unitLabel");
  const summaryCumulativeEl = document.getElementById("summaryCumulative");
  const summaryPrevCumulativeEl = document.getElementById("summaryPrevCumulative");
  const summaryYoYEl = document.getElementById("summaryYoY");
  const recordCountBadgeEl = document.getElementById("recordCountBadge");
  const dataTableHeadEl = document.getElementById("dataTableHead");
  const dataTableBodyEl = document.getElementById("dataTableBody");
  const loadingSpinnerEl = document.getElementById("loadingSpinner");
  const errorAlertEl = document.getElementById("errorAlert");
  const errorAlertMessageEl = document.getElementById("errorAlertMessage");

  /**
   * MENU_CONFIG から datasetKey に該当するメニュー項目を検索
   */
  function findMenuItem(datasetKey) {
    for (const category of MENU_CONFIG.categories) {
      const found = category.items.find((item) => item.datasetKey === datasetKey);
      if (found) return found;
    }
    return null;
  }

  /**
   * ローディング表示切替
   */
  function setLoading(isLoading) {
    loadingSpinnerEl.classList.toggle("d-none", !isLoading);
    reloadBtnEl.disabled = isLoading;
  }

  /**
   * エラーバナー表示制御
   */
  function showError(message) {
    if (!message) {
      errorAlertEl.classList.add("d-none");
      errorAlertMessageEl.textContent = "";
      return;
    }
    errorAlertMessageEl.textContent = message;
    errorAlertEl.classList.remove("d-none");
  }

  /**
   * WebAPI（またはモックフォールバック）からJSONデータを取得する
   */
  async function fetchDataset(datasetKey, forceReload = false) {
    if (!forceReload && datasetCache.has(datasetKey)) {
      return datasetCache.get(datasetKey);
    }

    // モックモードが有効な場合
    if (MENU_CONFIG.useMockFallback) {
      const menuItem = findMenuItem(datasetKey);
      const mockKey = menuItem?.baseDatasetKey || datasetKey;
      const mock = typeof MOCK_API_RESPONSES !== "undefined" ? MOCK_API_RESPONSES[mockKey] : null;
      if (!mock) {
        throw new Error(`モックデータが見つかりません: ${datasetKey}`);
      }
      datasetCache.set(datasetKey, mock);
      return mock;
    }

    const menuItem = findMenuItem(datasetKey);
    if (!menuItem || !menuItem.apiPath) {
      throw new Error(`MENU_CONFIG に apiPath が定義されていません: ${datasetKey}`);
    }

    const baseUrl = (MENU_CONFIG.apiBaseUrl || "").replace(/\/+$/, "");
    const url = `${baseUrl}${menuItem.apiPath}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      },
      // 同一オリジン時は自動送信、クロスオリジン時はCORS資格情報を含める
      credentials: baseUrl ? "include" : "same-origin"
    });

    if (!response.ok) {
      throw new Error(`WebAPIエラー (${url}) : HTTP ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    if (!json || !json.meta || !Array.isArray(json.records)) {
      throw new Error(`WebAPIのJSON形式が不正です（meta および records 配列が必要です）`);
    }

    datasetCache.set(datasetKey, json);
    return json;
  }

  /**
   * MENU_CONFIG（JSON設定）からサイドバーのアコーディオンメニューを動的生成する
   */
  function renderSidebarMenu(config) {
    sidebarAccordionEl.innerHTML = "";

    config.categories.forEach((category, idx) => {
      const collapseId = `collapse_${category.id || idx}`;
      const containsDefaultItem = category.items.some(
        (item) => item.datasetKey === currentDatasetKey
      );
      const isOpen = Boolean(category.defaultOpen || containsDefaultItem);

      const wrapper = document.createElement("div");
      wrapper.className = "mb-2";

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

    const monthRecordMap = new Map();
    fyRecords.forEach((rec) => {
      const month = getMonthFromYm(rec.ym);
      if (!monthRecordMap.has(month)) {
        monthRecordMap.set(month, {
          amount: 0,
          isActual: true,
          departments: new Set(),
          notes: [],
          ym: rec.ym
        });
      }
      const monthRecord = monthRecordMap.get(month);
      monthRecord.amount = Math.round((monthRecord.amount + rec.amount) * 100) / 100;
      monthRecord.isActual = monthRecord.isActual && rec.isActual !== false;
      if (rec.department) monthRecord.departments.add(rec.department);
      if (rec.note) monthRecord.notes.push(rec.note);
    });

    let runningTotal = 0;
    const cumulativeArray = [];
    const actualFlags = [];

    FISCAL_MONTHS.forEach((month) => {
      if (!monthRecordMap.has(month)) {
        cumulativeArray.push(null);
        actualFlags.push(null);
        return;
      }
      const monthRecord = monthRecordMap.get(month);
      runningTotal = Math.round((runningTotal + monthRecord.amount) * 100) / 100;
      cumulativeArray.push(runningTotal);
      actualFlags.push(monthRecord.isActual);
    });

    let tableRunningTotal = 0;
    const enrichedRecords = Array.from(monthRecordMap.entries())
      .sort((a, b) => FISCAL_MONTHS.indexOf(a[0]) - FISCAL_MONTHS.indexOf(b[0]))
      .map(([month, monthRecord]) => {
      tableRunningTotal = Math.round((tableRunningTotal + monthRecord.amount) * 100) / 100;
      const departments = Array.from(monthRecord.departments);
      return {
        ym: monthRecord.ym,
        isActual: monthRecord.isActual,
        department: departments.length > 0 ? departments.join("・") : "",
        amount: monthRecord.amount,
        note: monthRecord.notes.join(" / "),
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

    if (years.length === 0) {
      currentFiscalYear = null;
      return;
    }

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
   */
  function renderChart(currentFy, currentSeries, currentActualFlags, prevSeries, unit) {
    const ctx = document.getElementById("cumulativeChart").getContext("2d");

    if (chartInstance) {
      chartInstance.destroy();
    }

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
   * 画面全体の再描画（WebAPI非同期取得対応）
   */
  async function updateDashboard(forceReload = false) {
    showError(null);
    setLoading(true);

    try {
      const dataset = await fetchDataset(currentDatasetKey, forceReload);
      const { meta, records } = dataset;
      const menuItem = findMenuItem(currentDatasetKey);
      const department = menuItem?.department;
      const visibleRecords = department
        ? records.filter((record) => record.department === department)
        : records;

      // ヘッダ情報更新
      pageTitleEl.textContent = department
        ? `${meta.title}（${department}）`
        : meta.title;
      pageDescriptionEl.textContent = meta.description || "";
      apiEndpointBadgeEl.textContent = meta.endpoint || "";
      unitLabelEl.textContent = `単位: ${meta.unit || ""}`;

      // 年度選択肢更新
      const availableYears = getAvailableFiscalYears(visibleRecords);
      populateFiscalYearSelect(availableYears);

      if (currentFiscalYear === null) {
        throw new Error("表示可能な年度データが存在しません。");
      }

      // 選択年度および前年度の集計
      const currentData = buildFiscalYearSeries(visibleRecords, currentFiscalYear);
      const prevData = buildFiscalYearSeries(visibleRecords, currentFiscalYear - 1);

      // 各コンポーネント描画
      updateSummaryCards(currentData.total, prevData.total, meta.unit || "");
      renderChart(
        currentFiscalYear,
        currentData.cumulativeArray,
        currentData.actualFlags,
        prevData.cumulativeArray,
        meta.unit || ""
      );
      renderTable(meta.columns, currentData.enrichedRecords);
    } catch (err) {
      console.error(err);
      showError(err.message);
      pageTitleEl.textContent = "データ取得エラー";
    } finally {
      setLoading(false);
    }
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
    updateDashboard(false);
  });

  // イベントリスナー登録：年度切替（キャッシュ済みデータを即座に再集計）
  fiscalYearSelectEl.addEventListener("change", (e) => {
    currentFiscalYear = parseInt(e.target.value, 10);
    updateDashboard(false);
  });

  // イベントリスナー登録：再読込ボタン（キャッシュ破棄してWebAPI再実行）
  reloadBtnEl.addEventListener("click", () => {
    updateDashboard(true);
  });

  // 初期化実行
  if (MENU_CONFIG.useMockFallback) {
    dataModeBadgeEl.classList.remove("d-none");
  }
  renderSidebarMenu(MENU_CONFIG);
  updateDashboard(false);
})();
