# JSON可視化 PoCダッシュボード（Bootstrap版・CDN不使用）

## ディレクトリ構成

```text
json-dashboard-poc/
├── index.html                  # メイン画面（Bootstrap 5 レイアウト）
├── README.md                   # セットアップ手順・設定仕様
├── css/
│   └── custom.css              # 画面固有の微調整用CSS
├── js/
│   ├── app.js                  # メニュー動的生成・年度集計・Chart.js描画・テーブル生成ロジック
│   ├── menuConfig.js           # サイドバーのアコーディオンメニュー階層定義（JSON設定）
│   └── mockData.js             # WebAPI返却を模したサンプルJSONデータ（isActualフラグ付き）
└── vendor/                     # 外部ライブラリ（ローカル配置・CDN不使用）
    ├── bootstrap/
    │   ├── css/
    │   │   └── bootstrap.min.css
    │   └── js/
    │       └── bootstrap.bundle.min.js
    └── chartjs/
        └── chart.umd.min.js
```

## 1. サイドバーメニュー設定（`js/menuConfig.js`）

`MENU_CONFIG` オブジェクトを編集するだけで、アコーディオンのカテゴリ追加やサブメニュー項目の増減を行えます。

- `exclusiveAccordion`: `true` でアコーディオン排他開閉（1つ開くと他が閉じる）、`false` で複数カテゴリ同時展開
- `defaultDatasetKey`: 初期表示するデータセットのキー名
- `categories`: 親カテゴリ配列（`id`, `label`, `defaultOpen`, `items`）
- 売上データは `department` 設定により第一営業部・第二営業部へ絞り込めます。未指定の場合は全社集計として表示します。

## 2. JSONデータ仕様（実績／未来フラグ）

各レコードに `isActual`（boolean）を含めることで、グラフおよび明細テーブルの表示を自動で切り替えます。

- `isActual: true`：現在までの実績データ（グラフ：青実線・青丸ポイント）
- `isActual: false`：未来の見込み・予定データ（グラフ：オレンジ破線・オレンジ丸ポイント）

## 3. 導入手順（イントラネット環境向け）

1. インターネット接続環境にて以下のライブラリファイルを取得し、`vendor/` 配下の所定パスに配置してください。
   - **Bootstrap 5 (v5.3系)**:
     - `vendor/bootstrap/css/bootstrap.min.css`
     - `vendor/bootstrap/js/bootstrap.bundle.min.js`
   - **Chart.js (v4系 UMDビルド版)**:
     - `vendor/chartjs/chart.umd.min.js`
2. イントラネット内のWebサーバーまたはローカルPCにフォルダ一式を配置し、`index.html` をブラウザで開いて動作確認を行います。
