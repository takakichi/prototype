/**
 * サイドメニュー階層構成定義（JSON設定）
 * - exclusiveAccordion: true の場合、1つのカテゴリを開くと他のカテゴリが自動で閉じる
 * - categories: 親カテゴリと配下サブメニュー（datasetKey は MOCK_API_RESPONSES のキーに対応）
 */
const MENU_CONFIG = {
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
          label: "売上実績データ"
        },
        {
          datasetKey: "orders",
          label: "受注件数データ"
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
          label: "月次残業時間データ"
        }
      ]
    }
  ]
};
