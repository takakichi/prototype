# JSON可視化 PoCダッシュボード（Bootstrap版・CDN不使用）

## ディレクトリ構成

```text
json-dashboard-poc/
├── index.html                  # メイン画面（Bootstrap 5 レイアウト）
├── README.md                   # セットアップ手順
├── css/
│   └── custom.css              # 画面固有の微調整用CSS
├── js/
│   ├── app.js                  # メニュー切替・年度集計・Chart.js描画・テーブル生成ロジック
│   └── mockData.js             # WebAPI返却を模したサンプルJSONデータ（複数フォーマット）
└── vendor/                     # 外部ライブラリ（ローカル配置・CDN不使用）
    ├── bootstrap/
    │   ├── css/
    │   │   └── bootstrap.min.css
    │   └── js/
    │       └── bootstrap.bundle.min.js
    └── chartjs/
        └── chart.umd.min.js
```

## 導入手順（イントラネット環境向け）

1. インターネット接続環境にて以下のライブラリファイルを取得し、`vendor/` 配下の所定パスに配置してください。
   - **Bootstrap 5 (v5.3系)**:
     - `vendor/bootstrap/css/bootstrap.min.css`
     - `vendor/bootstrap/js/bootstrap.bundle.min.js`
   - **Chart.js (v4系 UMDビルド版)**:
     - `vendor/chartjs/chart.umd.min.js`
2. イントラネット内のWebサーバーまたはローカルPCにフォルダ一式を配置し、`index.html` をブラウザで開いて動作確認を行います。
