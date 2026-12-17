/**
 * 単体UI確認用モックデータ（MENU_CONFIG.useMockFallback = true の場合に使用）
 */
const MOCK_API_RESPONSES = {
  sales: {
    meta: {
      title: "売上実績データ",
      description: "基幹販売管理API（/api/v1/sales）から取得した月次売上実績および見込み",
      endpoint: "API: /api/v1/sales",
      unit: "万円",
      columns: [
        { key: "ym", label: "対象年月" },
        { key: "isActual", label: "データ区分", isActualBadge: true },
        { key: "department", label: "部門" },
        { key: "amount", label: "単月売上（万円）", isNumeric: true },
        { key: "cumulative", label: "年度累計（万円）", isNumeric: true },
        { key: "note", label: "備考" }
      ]
    },
    records: [
      { ym: "2024-04", isActual: true,  department: "第一営業部", amount: 1200, note: "期初受注分" },
      { ym: "2024-05", isActual: true,  department: "第一営業部", amount: 1350, note: "" },
      { ym: "2024-06", isActual: true,  department: "第一営業部", amount: 1500, note: "第1四半期締め" },
      { ym: "2024-07", isActual: true,  department: "第一営業部", amount: 1100, note: "" },
      { ym: "2024-08", isActual: true,  department: "第一営業部", amount: 980,  note: "夏季休業影響" },
      { ym: "2024-09", isActual: true,  department: "第一営業部", amount: 1850, note: "上期決算セール" },
      { ym: "2024-10", isActual: true,  department: "第一営業部", amount: 1400, note: "" },
      { ym: "2024-11", isActual: true,  department: "第一営業部", amount: 1420, note: "" },
      { ym: "2024-12", isActual: true,  department: "第一営業部", amount: 1900, note: "年末納品集中" },
      { ym: "2025-01", isActual: true,  department: "第一営業部", amount: 1150, note: "" },
      { ym: "2025-02", isActual: true,  department: "第一営業部", amount: 1300, note: "" },
      { ym: "2025-03", isActual: true,  department: "第一営業部", amount: 2400, note: "年度末検収完了" },
      { ym: "2025-04", isActual: true,  department: "第一営業部", amount: 1320, note: "新年度スタート" },
      { ym: "2025-05", isActual: true,  department: "第一営業部", amount: 1480, note: "" },
      { ym: "2025-06", isActual: true,  department: "第一営業部", amount: 1620, note: "大型案件計上" },
      { ym: "2025-07", isActual: true,  department: "第一営業部", amount: 1290, note: "" },
      { ym: "2025-08", isActual: true,  department: "第一営業部", amount: 1100, note: "" },
      { ym: "2025-09", isActual: true,  department: "第一営業部", amount: 2050, note: "上期目標達成" },
      { ym: "2025-10", isActual: true,  department: "第一営業部", amount: 1550, note: "" },
      { ym: "2025-11", isActual: false, department: "第一営業部", amount: 1600, note: "見込み値" },
      { ym: "2025-12", isActual: false, department: "第一営業部", amount: 2100, note: "見込み値" },
      { ym: "2026-01", isActual: false, department: "第一営業部", amount: 1280, note: "見込み値" },
      { ym: "2026-02", isActual: false, department: "第一営業部", amount: 1490, note: "見込み値" },
      { ym: "2026-03", isActual: false, department: "第一営業部", amount: 2650, note: "年度末見込み" },
      { ym: "2024-04", isActual: true,  department: "第二営業部", amount: 820,  note: "期初受注分" },
      { ym: "2024-05", isActual: true,  department: "第二営業部", amount: 910,  note: "" },
      { ym: "2024-06", isActual: true,  department: "第二営業部", amount: 980,  note: "第1四半期締め" },
      { ym: "2024-07", isActual: true,  department: "第二営業部", amount: 760,  note: "" },
      { ym: "2024-08", isActual: true,  department: "第二営業部", amount: 720,  note: "夏季休業影響" },
      { ym: "2024-09", isActual: true,  department: "第二営業部", amount: 1250, note: "上期決算セール" },
      { ym: "2024-10", isActual: true,  department: "第二営業部", amount: 960,  note: "" },
      { ym: "2024-11", isActual: true,  department: "第二営業部", amount: 1010, note: "" },
      { ym: "2024-12", isActual: true,  department: "第二営業部", amount: 1320, note: "年末納品集中" },
      { ym: "2025-01", isActual: true,  department: "第二営業部", amount: 880,  note: "" },
      { ym: "2025-02", isActual: true,  department: "第二営業部", amount: 940,  note: "" },
      { ym: "2025-03", isActual: true,  department: "第二営業部", amount: 1680, note: "年度末検収完了" },
      { ym: "2025-04", isActual: true,  department: "第二営業部", amount: 900,  note: "新年度スタート" },
      { ym: "2025-05", isActual: true,  department: "第二営業部", amount: 1020, note: "" },
      { ym: "2025-06", isActual: true,  department: "第二営業部", amount: 1180, note: "大型案件計上" },
      { ym: "2025-07", isActual: true,  department: "第二営業部", amount: 970,  note: "" },
      { ym: "2025-08", isActual: true,  department: "第二営業部", amount: 850,  note: "" },
      { ym: "2025-09", isActual: true,  department: "第二営業部", amount: 1430, note: "上期目標達成" },
      { ym: "2025-10", isActual: true,  department: "第二営業部", amount: 1180, note: "" },
      { ym: "2025-11", isActual: false, department: "第二営業部", amount: 1250, note: "見込み値" },
      { ym: "2025-12", isActual: false, department: "第二営業部", amount: 1560, note: "見込み値" },
      { ym: "2026-01", isActual: false, department: "第二営業部", amount: 920,  note: "見込み値" },
      { ym: "2026-02", isActual: false, department: "第二営業部", amount: 1080, note: "見込み値" },
      { ym: "2026-03", isActual: false, department: "第二営業部", amount: 1880, note: "年度末見込み" }
    ]
  },
  orders: {
    meta: {
      title: "受注件数データ",
      description: "受注管理API（/api/v1/orders）から取得した月別受注件数",
      endpoint: "API: /api/v1/orders",
      unit: "件",
      columns: [
        { key: "ym", label: "計上月" },
        { key: "isActual", label: "データ区分", isActualBadge: true },
        { key: "category", label: "区分" },
        { key: "amount", label: "単月件数（件）", isNumeric: true },
        { key: "cumulative", label: "年度累計（件）", isNumeric: true },
        { key: "status", label: "確定ステータス" }
      ]
    },
    records: [
      { ym: "2025-04", isActual: true,  category: "Web受注", amount: 94,  status: "確定" },
      { ym: "2025-05", isActual: true,  category: "Web受注", amount: 102, status: "確定" },
      { ym: "2025-06", isActual: true,  category: "Web受注", amount: 118, status: "確定" },
      { ym: "2025-07", isActual: true,  category: "Web受注", amount: 108, status: "確定" },
      { ym: "2025-08", isActual: true,  category: "Web受注", amount: 90,  status: "確定" },
      { ym: "2025-09", isActual: true,  category: "Web受注", amount: 145, status: "確定" },
      { ym: "2025-10", isActual: true,  category: "Web受注", amount: 120, status: "確定" },
      { ym: "2025-11", isActual: false, category: "Web受注", amount: 125, status: "予測" },
      { ym: "2025-12", isActual: false, category: "Web受注", amount: 152, status: "予測" }
    ]
  },
  overtime: {
    meta: {
      title: "月次残業時間データ",
      description: "勤怠管理API（/api/v1/overtime）から取得した部署別平均残業時間",
      endpoint: "API: /api/v1/overtime",
      unit: "時間",
      columns: [
        { key: "ym", label: "対象月" },
        { key: "isActual", label: "データ区分", isActualBadge: true },
        { key: "team", label: "対象グループ" },
        { key: "amount", label: "平均残業（時間）", isNumeric: true },
        { key: "cumulative", label: "年度累計（時間）", isNumeric: true },
        { key: "alert", label: "36協定チェック" }
      ]
    },
    records: [
      { ym: "2025-04", isActual: true,  team: "開発課", amount: 25.0, alert: "正常" },
      { ym: "2025-05", isActual: true,  team: "開発課", amount: 27.5, alert: "正常" },
      { ym: "2025-06", isActual: true,  team: "開発課", amount: 30.0, alert: "正常" },
      { ym: "2025-07", isActual: true,  team: "開発課", amount: 24.5, alert: "正常" },
      { ym: "2025-08", isActual: true,  team: "開発課", amount: 19.0, alert: "正常" },
      { ym: "2025-09", isActual: true,  team: "開発課", amount: 31.5, alert: "正常" },
      { ym: "2025-10", isActual: true,  team: "開発課", amount: 28.0, alert: "正常" },
      { ym: "2025-11", isActual: false, team: "開発課", amount: 26.0, alert: "予定" },
      { ym: "2025-12", isActual: false, team: "開発課", amount: 34.0, alert: "予定" }
    ]
  }
};
