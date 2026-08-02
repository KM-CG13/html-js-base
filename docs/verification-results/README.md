# Verification results

検証ページから保存した生のJSONと、その結果から判断できる範囲を記録する。チェックされていない手動項目は失敗ではなく未検証として扱う。

## 2026-08-02

| 環境                                                               | 自動検証   | 手動検証済み                                                                                     | 未検証                                                     | 記録                                                    |
| ------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------- |
| Windows 11／Firefox 153／Windows Narrator（2026年4月リリース相当） | 11/11 PASS | キーボード、Narratorによる状態・Toast・フォームエラー、Modal／Drawerのフォーカス、200%相当の拡大 | タッチ、回転、ソフトウェアキーボード、forced colors        | [JSON](./2026-08-02-windows11-firefox153-narrator.json) |
| iPhone／iOS 18.7／Safari 26.5.2                                    | 11/11 PASS | タッチ、回転、ソフトウェアキーボード                                                             | 外付けキーボード、VoiceOver、200%相当の拡大、forced colors | [JSON](./2026-08-02-iphone-ios18.7-safari26.5.2.json)   |

Windows NarratorはWindows 11組み込み版で、個別の製品バージョンを確認できなかったため、Microsoftの更新履歴に基づくリリース時期を記載した。Firefox記録のToastが自動で閉じないというメモは、検証ページが読み上げ確認用に`duration: 0`を指定しているため期待された動作である。

## 未検証環境

- Chrome／Edgeの実ブラウザー
- Firefoxの1つ前の安定版とESR
- macOS SafariとVoiceOver
- iOS 26系SafariとiOS VoiceOver
- Android ChromeとTalkBack
- Firefox for AndroidとSamsung Internet
- forced colors／Windows High Contrast

これらは非対応または不具合確認済みという意味ではない。実機またはクラウド端末を利用できる時点で追加検証する。
