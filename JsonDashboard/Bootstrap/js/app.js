(() => {
  "use strict";

  // 4月始まりの月順定義
  const FISCAL_MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  const MONTH_LABELS = ["4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月", "1月", "2月", "3月"];

  let currentDatasetKey = "sales";
  let currentFiscalYear = null;
  let chartInstance = null;

  // DOM要素参照
  const menuListEl = document.getElementById("menuList");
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
   * "YYYY-MM" 文字列から年度（4月始まり）を算出する
   * 例: "2025-03" -> 2024年度, "2025-04" -> 2025年度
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
   * 指定年度の4月〜翌3月累計配列および明細データを構築
   */
  function buildFiscalYearSeries(records, targetFy) {
    // 対象年度のレコードのみ抽出し、4月〜翌3月順にソート
    const fyRecords = records
      .filter((rec) => getFiscalYearFromYm(rec.ym) === targetFy)
      .sort((a, b) => {
        const idxA = FISCAL_MONTHS.indexOf(getMonthFromYm(a.ym));
        const idxB = FISCAL_MONTHS.indexOf(getMonthFromYm(b.ym));
        return idxA - idxB;
      });

    // 月ごとの単月値マップ作成
    const monthAmountMap = new Map();
    fyRecords.forEach((rec) => {
      monthAmountMap.set(getMonthFromYm(rec.ym), rec.amount);
    });

    // 4月〜翌3月の累計配列（データが存在しない未来月は null にして線を途切れさせる）
    let runningTotal = 0;
    const cumulativeArray = FISCAL_MONTHS.map((month) => {
      if (!monthAmountMap.has(month)) {
        return null;
      }
      runningTotal = Math.round((runningTotal + monthAmountMap.get(month)) * 100) / 100;
      return runningTotal;
    });

    // テーブル表示用に累計値を付与したレコード配列を作成
    let tableRunningTotal = 0;
    const enrichedRecords = fyRecords.map((rec) => {
      tableRunningTotal = Math.round((tableRunningTotal + rec.amount) * 100) / 100;
      return {
        ...rec,
        cumulative: tableRunningTotal
      };
    });

    return {
      cumulativeArray,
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
   */
  function renderChart(currentFy, currentSeries, prevSeries, unit) {
    const ctx = document.getElementById("cumulativeChart").getContext("2d");

    if (chartInstance) {
      chartInstance.destroy();
    }

    const datasets = [
      {
        label: `${currentFy}年度（累計）`,
        data: currentSeries,
        borderColor: "#0d6efd",
        backgroundColor: "rgba(13, 110, 253, 0.1)",
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.15,
        fill: true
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
        borderDash: [5, 5],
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
    // ヘッダ生成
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

    // ボディ生成
    dataTableBodyEl.innerHTML = "";
    enrichedRecords.forEach((rec) => {
      const tr = document.createElement("tr");
      columns.forEach((col) => {
        const td = document.createElement("td");
        const val = rec[col.key];
        if (col.isNumeric) {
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
    renderChart(currentFiscalYear, currentData.cumulativeArray, prevData.cumulativeArray, meta.unit);
    renderTable(meta.columns, currentData.enrichedRecords);
  }

  // イベントリスナー登録：メニュー切替
  menuListEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-dataset]");
    if (!btn) return;

    menuListEl.querySelectorAll("button").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");

    currentDatasetKey = btn.dataset.dataset;
    updateDashboard();
  });

  // イベントリスナー登録：年度切替
  fiscalYearSelectEl.addEventListener("change", (e) => {
    currentFiscalYear = parseInt(e.target.value, 10);
    updateDashboard();
  });

  // 初期表示
  updateDashboard();
})();
