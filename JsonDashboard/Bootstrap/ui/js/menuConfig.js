/**
 * サイドメニューおよびWebAPI接続設定
 * - apiBaseUrl: 同一IISサイト配下で動かす場合は空文字 "" を指定。
 *               別ポートのWebAPIを叩く場合は "http://localhost:50000" のように指定。
 * - useMockFallback: false = WebAPIから取得（本番・結合テスト用）
 *                    true  = mockData.js の固定データを使用（単体UI確認用）
 */
const MENU_CONFIG = {
  apiBaseUrl: "",
  useMockFallback: true,
  exclusiveAccordion: true,
  defaultDatasetKey: "sales",
  categories: [
    {
      id: "cat-sales",
      label: "営業・販売管理",
      defaultOpen: true,
      items: [
        {
          datasetKey: "sales",
          label: "売上実績データ（全社）",
          apiPath: "/api/v1/sales"
        },
        {
          datasetKey: "sales-first",
          baseDatasetKey: "sales",
          department: "第一営業部",
          label: "第一営業部",
          apiPath: "/api/v1/sales"
        },
        {
          datasetKey: "sales-second",
          baseDatasetKey: "sales",
          department: "第二営業部",
          label: "第二営業部",
          apiPath: "/api/v1/sales"
        },
        {
          datasetKey: "orders",
          label: "受注件数データ",
          apiPath: "/api/v1/orders"
        }
      ]
    },
    {
      id: "cat-hr",
      label: "勤怠・労務管理",
      defaultOpen: false,
      items: [
        {
          datasetKey: "overtime",
          label: "月次残業時間データ",
          apiPath: "/api/v1/overtime"
        }
      ]
    }
  ]
};
