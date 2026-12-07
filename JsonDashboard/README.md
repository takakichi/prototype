# 年度別累積データ可視化 PoC 仕様書・セットアップ手順書

## 1. 概要
本プロジェクトは、WebAPIから返却される形式の異なる複数種類のJSONレスポンスをフロントエンド側で正規化し、**対象年度（4月〜翌年3月）の月次累積折れ線グラフ**および**データテーブル**として可視化するPoC（概念実証）アプリケーションです。

Node.js（`npm`）やブラウザ実行型のTailwind CDNを使用せず、**Tailwind CSS スタンドアロンCLI**を用いたコマンドラインビルド構成を採用しています。

---

## 2. ディレクトリ構成

```text
json-dashboard-poc/
├── README.md            # 本仕様書・セットアップ手順書
├── src/
│   └── input.css        # Tailwind CSS 入力ファイル
└── public/
    ├── index.html       # 画面HTML（ビルド済み output.css を読み込み）
    ├── app.js           # JSONアダプター・4〜3月累積計算・グラフ描画ロジック
    └── output.css       # Tailwind CLI によりビルド出力されるCSS（※要ビルド）
```

---

## 3. 機能仕様

### 3.1 APIスキーマ切り替え機能
左サイドメニューから、データ構造や日付フォーマットが異なる3種類のAPIレスポンスを切り替えて表示できます。

| スキーマ名 | JSON構造の特徴 | 日付キー形式 | 指標（系列） | 単位 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 売上・粗利API** (`sales`) | `payload.records` 配列を持つネスト構造 | `"YYYY-MM"` (文字列) | 累積売上高 / 累積粗利益 | 万円 |
| **2. 新規契約数API** (`users`) | ルート直下が配列のフラット構造 | `"YYYY/MM/DD"` (文字列) | 累積新規契約数 | 件 |
| **3. 問い合わせ対応API** (`tickets`) | `metrics.items` 配下のオブジェクト配列 | `year`, `month` (数値分離) | 累積受付数 / 累積完了数 | 件 |

### 3.2 年度指定・4月〜翌3月累積ロジック
* **対象年度セレクター**: `2024年度` / `2025年度` / `2026年度` を選択可能。
* **会計年度マッピング**: 選択された年度 `Y` に対し、`Y年4月` 〜 `Y年12月` および `(Y+1)年1月` 〜 `(Y+1)年3月` の計12ヶ月分のスロットを生成します。
* **累積計算**: 4月を起算点として月次データを順次加算します。データが存在しない未来月（期中時点での未発生月）は `null` として扱い、折れ線グラフが0に急落せず途切れる仕様としています（`spanGaps: false`）。

### 3.3 画面構成要素
1. **累積折れ線グラフ（Chart.js）**: 4月〜3月の累積推移を視覚化。ホバー時に該当の「YYYY年M月」と累積値をツールチップ表示。
2. **月別・累積データ一覧テーブル**: 12ヶ月分の「単月値」と「累積値」を並べて表示。未発生月は `-` 表示。
3. **受信JSONサンプルビューア**: 現在選択されているAPI・対象年度に該当する生JSONペイロードを整形表示。

### 3.4 アーキテクチャ設計（アダプターパターン）
`app.js` 内の `SCHEMA_ADAPTERS` に各API仕様ごとの `normalize(rawJson)` 関数を定義しています。

```javascript
// 統一中間フォーマット
{
  year: Number,   // 西暦年 (例: 2026)
  month: Number,  // 月 (1〜12)
  values: Object, // 指標キーと数値のマップ (例: { sales: 165, profit: 50 })
  raw: Object     // プレビュー表示用の元レコード
}
```
新しいAPI形式を追加する場合は、`SCHEMA_ADAPTERS` に新しい定義オブジェクトと `normalize` 関数を追加するだけで、グラフ・テーブル・累積計算ロジックを改修せずに拡張できます。

---

## 4. Tailwind CSS スタンドアロンCLI ビルド手順

Node.js 環境なしでコマンドラインから `public/output.css` を生成する手順です。

### ステップ1: Tailwind CLI バイナリの取得
`json-dashboard-poc/` ディレクトリ直下で、OSに合わせた公式バイナリをダウンロードします。

* **Linux (x64)**:
  ```bash
  curl -sLO https://github.com/tailwindlabs/tailwindcss/releases/latest/download/tailwindcss-linux-x64
  chmod +x tailwindcss-linux-x64
  mv tailwindcss-linux-x64 tailwindcss
  ```
* **macOS (Apple Silicon / arm64)**:
  ```bash
  curl -sLO https://github.com/tailwindlabs/tailwindcss/releases/latest/download/tailwindcss-macos-arm64
  chmod +x tailwindcss-macos-arm64
  mv tailwindcss-macos-arm64 tailwindcss
  ```
* **Windows (x64)**:
  ```powershell
  curl.exe -sLO https://github.com/tailwindlabs/tailwindcss/releases/latest/download/tailwindcss-windows-x64.exe
  ren tailwindcss-windows-x64.exe tailwindcss.exe
  ```

### ステップ2: CSSのビルド実行
```bash
# 通常ビルド（圧縮あり）
./tailwindcss -i ./src/input.css -o ./public/output.css --minify

# 開発用（HTML/JSの変更を監視して自動再ビルド）
./tailwindcss -i ./src/input.css -o ./public/output.css --watch
```

### ステップ3: ローカルサーバーでの動作確認
```bash
python3 -m http.server 8080 -d ./public
```
ブラウザで `http://localhost:8080` にアクセスしてください。

---

## 5. 実API連携への移行方法
`public/app.js` 内の `MOCK_API_RESPONSES[currentSchemaKey]` を参照している箇所を `fetch()` による非同期取得へ置き換えてください。

```javascript
// 例: エンドポイントマッピングを追加して取得
const API_ENDPOINTS = {
  sales: "/api/v1/sales",
  users: "/api/v1/contracts",
  tickets: "/api/v1/support-tickets"
};

const res = await fetch(`${API_ENDPOINTS[currentSchemaKey]}?fy=${currentFiscalYear}`);
const rawJson = await res.json();
```
