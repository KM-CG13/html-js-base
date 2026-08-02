# Development guide

## 必要な環境

- Node.js 22.13以降
- npm 11以降を推奨

依存パッケージは開発時にのみ使用する。ブラウザへ配布するモジュールにはランタイム依存を追加しない。

## セットアップ

```sh
npm install
```

## コマンド

| コマンド                     | 用途                                        |
| ---------------------------- | ------------------------------------------- |
| `npm run dev`                | Viteでサンプルページを起動する              |
| `npm run lint`               | ESLintでJavaScriptを検査する                |
| `npm run format`             | Prettierでファイルを整形する                |
| `npm run format:check`       | 整形差分がないか確認する                    |
| `npm run test`               | Vitestでテストを一度実行する                |
| `npm run test:accessibility` | axe-coreの回帰検査を実行する                |
| `npm run test:keyboard`      | キーボード関連の回帰テストを実行する        |
| `npm run test:watch`         | テストを監視モードで実行する                |
| `npm run build`              | `dist/package`へES Modulesを生成する        |
| `npm run build:examples`     | サンプルページをビルドしてimportを検証する  |
| `npm run verify:package`     | export先とTree Shakingを検証する            |
| `npm run check`              | lint、format、test、buildをまとめて実行する |

## ディレクトリ

```text
src/
├─ core/          共通機能
├─ ui/            UIコンポーネント
├─ form/          フォーム機能
└─ index.js       公開エントリーポイント

tests/            自動テスト
examples/         ブラウザで確認できるサンプル
docs/             設計と開発文書
dist/package/     パッケージ用ES Modules（Git管理外）
dist/examples/    サンプルのビルド結果（Git管理外）
```

必要になるまで空ディレクトリは作らず、最初のモジュールと同時に追加する。

`examples/verification.html`は実ブラウザー・実端末・支援技術の共通検証ページとして使用する。

## モジュール追加手順

1. `src`の適切な分類へモジュールを追加する
2. 公開する機能を`src/index.js`からnamed exportする
3. `tests`へ正常系、境界値、破棄処理のテストを追加する
4. `examples`へブラウザで操作できる例を追加する
5. 公開API、オプション、イベント、必要なHTMLを文書化する
6. `npm run check`を通す

## 生成物

`dist`はリリース時に生成し、リポジトリにはコミットしない。公開準備が明示的に完了するまでは`package.json`を`private: true`として、誤公開を防ぐ。
