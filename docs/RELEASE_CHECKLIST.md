# Release checklist

日付、OS、ブラウザー、バージョン、端末名、結果、確認者をリリース記録へ残す。未確認項目がある場合は正式サポートを宣言せず、既知の制限として記載する。

実行とJSON記録の手順は[Device and assistive technology testing](./DEVICE_TESTING.md)を使用する。

## Current verification evidence

2026年8月9日時点の[保存済み検証結果](./verification-results/README.md)では、Windows 11／Firefox 153／Windows Narrator、iPhone／iOS 18.7／Safari 26.5.2に加え、Pixel 6a／Android Chrome 150で全exampleページの基本動作、タッチ、回転、ソフトウェアキーボードを確認済み。Pixel 6aの実OSバージョンは未記録で、自動検証は未実行である。チェックされていない対象は不合格ではなく未検証として扱い、`1.0.0`の正式サポート宣言前に残件を判断する。

## Automated

- [x] `npm ci`が成功する（2026-08-02、210 packages、脆弱性0件）
- [x] `npm run check`が成功する（2026-08-02、20 files／100 tests）
- [x] `npm run test:accessibility`が成功する（2026-08-02、1 test）
- [x] `npm run test:keyboard`が成功する（2026-08-02、5 files／38 tests）
- [x] `npm audit`の結果を確認する（2026-08-02、runtime vulnerabilities 0件）
- [x] `npm pack --dry-run`でファイル、サイズ、依存を確認する（2026-08-02、47 files／56.3 kB、MIT LICENSEを含みランタイム依存なし）
- [x] package versionとCHANGELOGの日付・内容が一致する（`0.4.0`／2026-08-01）

## Desktop browsers

- [ ] Chrome 最新／1つ前
- [ ] Edge 最新／1つ前
- [ ] Firefox 最新／1つ前／ESR（Firefox 153の実機検証済み。1つ前とESRは未検証）
- [ ] Safari 最新／1つ前

各環境でAccordion、Tabs、Modal、Drawer、Dropdown、Toast、Form Validationを操作し、コンソールエラーがないことを確認する。

## Mobile devices

- [ ] iOS／iPadOS 26系の最新Safari
- [ ] iOS／iPadOS 18系の最新Safari（iPhone／iOS 18.7／Safari 26.5.2の基本操作済み。VoiceOverと拡大は未検証）
- [ ] 最新Androidの最新Chrome
- [ ] Android 10の最新Chrome
- [x] Pixel 6a／Android Chrome 150で全exampleページの基本操作を確認する（2026-08-09、実OSバージョン未記録、自動検証未実行）
- [ ] ベストエフォート対象のFirefox for Android／Samsung Internet

縦横回転、200%相当の文字拡大、ソフトウェアキーボード表示中のModal／Drawer、背景スクロール、タップ外閉じ、Toast、フォーム送信を確認する。

## Accessibility manual checks

- [x] キーボードのみで操作し、フォーカス順と復帰を確認する
- [x] Windows Narrator + Firefox（Windows 11／Firefox 153）
- [ ] NVDA + FirefoxまたはChrome
- [ ] VoiceOver + Safari（macOS）
- [ ] VoiceOver + Safari（iOS）
- [ ] TalkBack + Chrome（Android）
- [x] 200%ズームと狭いviewport
- [ ] forced colors／High Contrast
- [ ] 導入側CSSの色コントラスト

## Package and documentation

- [x] 全export、属性、イベントを[Public surface inventory](./PUBLIC_SURFACE.md)と照合する
- [ ] READMEと各コンポーネント例をコピーして動作確認する
- [ ] `examples/verification.html`のJSON記録を対象環境ごとに保存する（Firefox／Narrator、iPhone Safari、Pixel 6a／Chrome 150を保存済み。Pixel 6aの自動検証は未実行）
- [x] 対応ブラウザー基準の日付を更新する（2026-08-01基準）
- [x] 移行ガイド、CHANGELOG、Security Policyを更新する
- [x] パッケージ名候補、repository、bugs、homepageを設定する（`html-js-base`／GitHub repository）
- [x] SPDXライセンスを決定し、`LICENSE`と`package.json#license`へ反映する（MIT）
- [x] source mapを公開するか判断する（ES Modulesとともに公開する）
- [ ] `private: true`を外す変更を独立レビューする（npm公開を保留しているため未実施）
- [x] `prepack`、`prepublishOnly`、`release:check`で公開前ゲートを用意する
- [x] GitHub Actionsで`npm ci`と品質チェックを実行する
- [x] `npm run release:check`が成功する（2026-08-02）
- [x] `npm publish --dry-run`が成功する（2026-08-02、実公開なし）
