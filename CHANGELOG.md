# Changelog

形式は[Keep a Changelog](https://keepachangelog.com/)を参考にし、バージョン番号は[Semantic Versioning](https://semver.org/)に従う。

## [Unreleased]

### Added

- axe-coreによるアクセシビリティ回帰検査
- キーボード回帰テスト用コマンド
- 公開API、変更管理、セキュリティ、リリース検証資料
- 実端末・支援技術の検証結果をJSON化するverification page
- Windows Firefox／Narrator、iPhone Safari、Pixel 6a／Android Chromeの実機検証記録
- npm公開メタデータ、公開前検証スクリプト、GitHub Actions CI
- MIT License
- CSS連携用のコンポーネント固有状態属性と共通の状態反映コア
- CSSアニメーションと将来のJavaScriptアダプターの方針
- AccordionとDropdownのMotion比較・検証ページ
- AccordionとDropdownの任意指定Motionアダプター
- Animation／Promiseの中断と`opening`／`closing`を管理するVisibility Motionコア
- Dropdownのopacity／translate Motionアダプター例
- 実サイト相当の構成で複数UIと破棄／再初期化を確認する統合fixture
- サイト側イベントの所有範囲とAPI追加判断をまとめた統合ノート
- CSS離散トランジションの適用範囲を確認するdisplay probe
- 全10コンポーネントのHTML／CSS／JavaScriptと変更ポイントを提供するパーツリスト
- 実サイト導入の評価手順と匿名化した統合レポートテンプレート

### Changed

- Form Validationのサマリー復元から`innerHTML`利用を除去
- API一覧のTabs表記を実装済みの`select`／`selectedIndex`へ修正

## [0.4.0] - 2026-08-01

### Added

- Accordion、Tabs、Modal
- Dropdown、Drawer、Toast
- Form Validation、Password Toggle、Character Counter、Conditional Display
- Layer Stack、Scroll Lock、フォーカス、ライフサイクル、オプション解決
- `initAll()`による明示的な自動初期化
- 一括エントリーとコンポーネント別ESM export
- サンプル、コンポーネント資料、最小CSS例
- Tree Shaking、パッケージexport、npm package内容の検証

### Security

- ランタイム依存なし
- Toastとフォームエラーの文字列をHTMLとして解釈しない実装
