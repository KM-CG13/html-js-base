# Pixel 6a／Android Chrome

## Environment

- Date: 2026-08-09
- Device: Google Pixel 6a
- OS: Android（実バージョン未記録。縮小User-Agentは固定値の`Android 10; K`）
- Browser: Chrome 150
- Tester: プロジェクトオーナー

## Scope and result

`examples/index.html`、`integration.html`、`motion.html`、`verification.html`、`parts/index.html`を実機で操作し、主要な挙動に問題がないことを確認した。

[verification pageのJSON](./2026-08-09-pixel6a-chrome150.json)では、タッチ操作、画面回転、ソフトウェアキーボード表示中の操作を確認済み。`automated`が空配列のため、自動検証11項目は未実行として扱う。キーボード、TalkBack、フォーカス移動、読み上げ、文字拡大、forced colorsは未検証である。

ChromeのUser-Agent Reductionにより、Android版のUser-Agentに含まれる`Android 10; K`は実際のOSバージョンや端末モデルを表さない。端末の設定画面などによる実OSバージョンの確認がないため、Android 10下限および最新Androidの正式検証には数えない。
