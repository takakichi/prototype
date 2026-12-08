// ==========================================
// 1. 異なる形式のWebAPIレスポンス（モックデータ）
// ==========================================
const MOCK_API_RESPONSES = {
  // パターンA: metaとrecordsを持つネスト構造（"YYYY-MM" 形式）
  sales: {
    status: "ok",
    unit: "万円",
    payload: {
      records: [
        { ym: "2024-04", sales: 120, profit: 30 }, { ym: "2024-05", sales: 135, profit: 35 },
        { ym: "2024-06", sales: 150, profit: 42 }, { ym: "2024-07", sales: 140, profit: 38 },
        { ym: "2024-08", sales: 160, profit: 45 }, { ym: "2024-09", sales: 190, profit: 60 },
        { ym: "2024-10", sales: 170, profit: 50 }, { ym: "2024-11", sales: 185, profit: 55 },
        { ym: "2024-12", sales: 220, profit: 75 }, { ym: "2025-01", sales: 165, profit: 48 },
        { ym: "2025-02", sales: 180, profit: 52 }, { ym: "2025-03", sales: 240, profit: 85 },

        { ym: "2025-04", sales: 140, profit: 40 }, { ym: "2025-05", sales: 155, profit: 45 },
        { ym: "2025-06", sales: 175, profit: 52 }, { ym: "2025-07", sales: 168, profit: 49 },
        { ym: "2025-08", sales: 190, profit: 58 }, { ym: "2025-09", sales: 215, profit: 70 },
        { ym: "2025-10", sales: 205, profit: 64 }, { ym: "2025-11", sales: 225, profit: 72 },
        { ym: "2025-12", sales: 260, profit: 90 }, { ym: "2026-01", sales: 195, profit: 60 },
        { ym: "2026-02", sales: 210, profit: 66 }, { ym: "2026-03", sales: 280, profit: 105 },

        // 2026年度（期中までのデータしか無いケースも想定：12月まで）
        { ym: "2026-04", sales: 165, profit: 50 }, { ym: "2026-05", sales: 180, profit: 56 },
        { ym: "2026-06", sales: 205, profit: 68 }, { ym: "2026-07", sales: 195, profit: 62 },
        { ym: "2026-08", sales: 220, profit: 74 }, { ym: "2026-09", sales: 250, profit: 88 },
        { ym: "2026-10", sales: 240, profit: 82 }, { ym: "2026-11", sales: 265, profit: 94 },
        { ym: "2026-12", sales: 310, profit: 115 }
      ]
    }
  },

  // パターンB: ルート直下が配列（"YYYY/MM/DD" 形式の日付文字列）
  users: [
    { date: "2024/04/01", new_contracts: 45 }, { date: "2024/05/01", new_contracts: 52 },
    { date: "2024/06/01", new_contracts: 48 }, { date: "2024/07/01", new_contracts: 60 },
    { date: "2024/08/01", new_contracts: 55 }, { date: "2024/09/01", new_contracts: 70 },
    { date: "2024/10/01", new_contracts: 65 }, { date: "2024/11/01", new_contracts: 72 },
    { date: "2024/12/01", new_contracts: 80 }, { date: "2025/01/01", new_contracts: 68 },
    { date: "2025/02/01", new_contracts: 75 }, { date: "2025/03/01", new_contracts: 95 },

    { date: "2025/04/01", new_contracts: 60 }, { date: "2025/05/01", new_contracts: 68 },
    { date: "2025/06/01", new_contracts: 74 }, { date: "2025/07/01", new_contracts: 82 },
    { date: "2025/08/01", new_contracts: 79 }, { date: "2025/09/01", new_contracts: 91 },
    { date: "2025/10/01", new_contracts: 88 }, { date: "2025/11/01", new_contracts: 96 },
    { date: "2025/12/01", new_contracts: 110 }, { date: "2026/01/01", new_contracts: 95 },
    { date: "2026/02/01", new_contracts: 105 }, { date: "2026/03/01", new_contracts: 130 },

    { date: "2026/04/01", new_contracts: 85 }, { date: "2026/05/01", new_contracts: 92 },
    { date: "2026/06/01", new_contracts: 104 }, { date: "2026/07/01", new_contracts: 112 },
    { date: "2026/08/01", new_contracts: 108 }, { date: "2026/09/01", new_contracts: 125 },
    { date: "2026/10/01", new_contracts: 118 }, { date: "2026/11/01", new_contracts: 132 },
    { date: "2026/12/01", new_contracts: 145 }
  ],

  // パターンC: year と month が数値で分離している構造
  tickets: {
    metrics: {
      items: [
        { year: 2024, month: 4, received: 320, resolved: 310 },
        { year: 2024, month: 5, received: 340, resolved: 335 },
        { year: 2024, month: 6, received: 310, resolved: 308 },
        { year: 2024, month: 7, received: 360, resolved: 350 },
        { year: 2024, month: 8, received: 390, resolved: 380 },
        { year: 2024, month: 9, received: 350, resolved: 348 },
        { year: 2024, month: 10, received: 330, resolved: 329 },
        { year: 2024, month: 11, received: 345, resolved: 340 },
        { year: 2024, month: 12, received: 410, resolved: 400 },
        { year: 2025, month: 1, received: 370, resolved: 365 },
        { year: 2025, month: 2, received: 355, resolved: 350 },
        { year: 2025, month: 3, received: 420, resolved: 415 },

        { year: 2025, month: 4, received: 300, resolved: 298 },
        { year: 2025, month: 5, received: 315, resolved: 314 },
        { year: 2025, month: 6, received: 295, resolved: 295 },
        { year: 2025, month: 7, received: 330, resolved: 328 },
        { year: 2025, month: 8, received: 350, resolved: 348 },
        { year: 2025, month: 9, received: 320, resolved: 319 },
        { year: 2025, month: 10, received: 310, resolved: 310 },
        { year: 2025, month: 11, received: 325, resolved: 324 },
        { year: 2025, month: 12, received: 380, resolved: 378 },
        { year: 2026, month: 1, received: 340, resolved: 339 },
        { year: 2026, month: 2, received: 330, resolved: 330 },
        { year: 2026, month: 3, received: 390, resolved: 389 },

        { year: 2026, month: 4, received: 280, resolved: 280 },
        { year: 2026, month: 5, received: 290, resolved: 289 },
        { year: 2026, month: 6, received: 275, resolved: 275 },
        { year: 2026, month: 7, received: 305, resolved: 304 },
        { year: 2026, month: 8, received: 320, resolved: 320 },
        { year: 2026, month: 9, received: 295, resolved: 295 },
        { year: 2026, month: 10, received: 285, resolved: 285 },
        { year: 2026, month: 11, received: 300, resolved: 300 },
        { year: 2026, month: 12, received: 340, resolved: 339 }
      ]
    }
  }
};

// ==========================================
// 2. JSONスキーマごとのアダプター定義
// ==========================================
const SCHEMA_ADAPTERS = {
  sales: {
    title: "売上・粗利API（ネスト構造 JSON）",
    description: "payload.records 配列内の 'YYYY-MM' キーを解析し、4月〜翌3月の累積売上・粗利を算出します。",
    unit: "万円",
    series: [
      { key: "sales", label: "累積売上高", color: "#4f46e5" },
      { key: "profit", label: "累積粗利益", color: "#10b981" }
    ],
    // 生JSONを統一フォーマット [{ year, month, values: { ... }, raw }] に変換
    normalize(rawJson) {
      return rawJson.payload.records.map(r => {
        const [y, m] = r.ym.split("-").map(Number);
        return {
          year: y,
          month: m,
          values: { sales: r.sales, profit: r.profit },
          raw: r
        };
      });
    }
  },
  users: {
    title: "新規契約数API（ルート配列 JSON）",
    description: "ルート直下の配列から 'YYYY/MM/DD' をパースし、年度内の新規契約数の積み上げを可視化します。",
    unit: "件",
    series: [
      { key: "contracts", label: "累積新規契約数", color: "#0284c7" }
    ],
    normalize(rawJson) {
      return rawJson.map(r => {
        const [y, m] = r.date.split("/").map(Number);
        return {
          year: y,
          month: m,
          values: { contracts: r.new_contracts },
          raw: r
        };
      });
    }
  },
  tickets: {
    title: "問い合わせ対応API（年月分離キー JSON）",
    description: "metrics.items 内の数値型 year / month を結合し、受付数と完了数の累積推移を比較します。",
    unit: "件",
    series: [
      { key: "received", label: "累積受付数", color: "#f59e0b" },
      { key: "resolved", label: "累積完了数", color: "#6366f1" }
    ],
    normalize(rawJson) {
      return rawJson.metrics.items.map(r => ({
        year: r.year,
        month: r.month,
        values: { received: r.received, resolved: r.resolved },
        raw: r
      }));
    }
  }
};

// ==========================================
// 3. 年度（4月〜翌3月）フィルタ＆累積計算ロジック
// ==========================================
function buildFiscalYearCumulative(normalizedItems, fiscalYear, seriesDefs) {
  // 4月〜12月は fiscalYear、1月〜3月は fiscalYear + 1
  const monthsOrder = [
    { y: fiscalYear, m: 4 }, { y: fiscalYear, m: 5 }, { y: fiscalYear, m: 6 },
    { y: fiscalYear, m: 7 }, { y: fiscalYear, m: 8 }, { y: fiscalYear, m: 9 },
    { y: fiscalYear, m: 10 }, { y: fiscalYear, m: 11 }, { y: fiscalYear, m: 12 },
    { y: fiscalYear + 1, m: 1 }, { y: fiscalYear + 1, m: 2 }, { y: fiscalYear + 1, m: 3 }
  ];

  // 累積値の保持用オブジェクト初期化
  const runningTotals = {};
  seriesDefs.forEach(s => { runningTotals[s.key] = 0; });

  const filteredRaw = [];
  const rows = monthsOrder.map(({ y, m }) => {
    const found = normalizedItems.find(item => item.year === y && item.month === m);
    if (found) filteredRaw.push(found.raw);

    const monthlyValues = {};
    const cumulativeValues = {};

    seriesDefs.forEach(s => {
      if (found && found.values[s.key] !== undefined) {
        const val = found.values[s.key];
        runningTotals[s.key] += val;
        monthlyValues[s.key] = val;
        cumulativeValues[s.key] = runningTotals[s.key];
      } else {
        // 未来月（未発生データ）はグラフの線が0に落ちないよう null にする
        monthlyValues[s.key] = null;
        cumulativeValues[s.key] = null;
      }
    });

    return {
      label: `${y}年${m}月`,
      shortLabel: `${m}月`,
      monthly: monthlyValues,
      cumulative: cumulativeValues
    };
  });

  return { rows, filteredRaw };
}

// ==========================================
// 4. 画面描画（Chart.js 折れ線グラフ & テーブル）
// ==========================================
let currentSchemaKey = "sales";
let currentFiscalYear = 2026;
let chartInstance = null;

function renderDashboard() {
  const adapter = SCHEMA_ADAPTERS[currentSchemaKey];
  const rawJson = MOCK_API_RESPONSES[currentSchemaKey];

  // ヘッダー情報更新
  document.getElementById("view-title").textContent = adapter.title;
  document.getElementById("view-desc").textContent = adapter.description;
  document.getElementById("unit-badge").textContent = `単位: ${adapter.unit}`;

  // 正規化と4〜3月累積計算
  const normalized = adapter.normalize(rawJson);
  const { rows, filteredRaw } = buildFiscalYearCumulative(normalized, currentFiscalYear, adapter.series);

  // 1) 折れ線グラフ描画
  const ctx = document.getElementById("cumulativeChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: rows.map(r => r.shortLabel),
      datasets: adapter.series.map(s => ({
        label: `${s.label} (${adapter.unit})`,
        data: rows.map(r => r.cumulative[s.key]),
        borderColor: s.color,
        backgroundColor: s.color + "20",
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.2,
        spanGaps: false // データが存在しない未来月は線を途切れさせる
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: {
            title: (items) => rows[items[0].dataIndex].label
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `${value.toLocaleString()} ${adapter.unit}`
          }
        }
      }
    }
  });

  // 2) テーブル描画（単月値と累積値を並記）
  const thead = document.getElementById("table-head");
  const tbody = document.getElementById("table-body");

  let headHtml = `<tr><th class="px-4 py-3">年月</th>`;
  adapter.series.forEach(s => {
    headHtml += `<th class="px-4 py-3 text-right">${s.label.replace("累積", "単月")}</th>`;
    headHtml += `<th class="px-4 py-3 text-right text-indigo-700">${s.label}</th>`;
  });
  headHtml += `</tr>`;
  thead.innerHTML = headHtml;

  tbody.innerHTML = rows.map(r => {
    let rowHtml = `<tr class="hover:bg-slate-50"><td class="px-4 py-2.5 font-medium text-slate-700">${r.label}</td>`;
    adapter.series.forEach(s => {
      const mVal = r.monthly[s.key];
      const cVal = r.cumulative[s.key];
      rowHtml += `<td class="px-4 py-2.5 text-right text-slate-500">${mVal !== null ? mVal.toLocaleString() : "-"}</td>`;
      rowHtml += `<td class="px-4 py-2.5 text-right font-bold text-slate-900">${cVal !== null ? cVal.toLocaleString() : "-"}</td>`;
    });
    rowHtml += `</tr>`;
    return rowHtml;
  }).join("");

  // 3) 該当年度のJSONプレビュー出力
  document.getElementById("json-preview").textContent = JSON.stringify(filteredRaw, null, 2);
}

// ==========================================
// 5. イベントリスナー設定
// ==========================================
document.querySelectorAll(".menu-btn").forEach(btn => {
  btn.addEventListener("click", (e) => {
    document.querySelectorAll(".menu-btn").forEach(b => {
      b.classList.remove("bg-indigo-600", "text-white");
      b.classList.add("text-slate-300", "hover:bg-slate-800");
    });
    e.currentTarget.classList.remove("text-slate-300", "hover:bg-slate-800");
    e.currentTarget.classList.add("bg-indigo-600", "text-white");

    currentSchemaKey = e.currentTarget.dataset.schema;
    renderDashboard();
  });
});

document.getElementById("fiscal-year").addEventListener("change", (e) => {
  currentFiscalYear = Number(e.target.value);
  renderDashboard();
});

// 初期描画
renderDashboard();
