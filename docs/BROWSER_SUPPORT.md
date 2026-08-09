# Browser support

## 方針

対応ブラウザーは固定したバージョン番号ではなく、ベンダーのリリースとサポート状況に追従するローリングポリシーで定義する。

端末の機種名ではなく、OSとブラウザーを単位として扱う。正式サポート対象と、基本動作を考慮するベストエフォート対象を分ける。

## 正式サポート

### デスクトップ

- Chromeの最新安定版と1つ前のメジャーバージョン
- Edgeの最新安定版と1つ前のメジャーバージョン
- Firefoxの最新安定版と1つ前のメジャーバージョン
- Firefoxの最新ESR
- Safariの最新安定版と1つ前のメジャーバージョン

### スマートフォンとタブレット

- 現行および直前のメジャーリリース系列のiOS・iPadOSで利用できる最新Safari
- Chromeが公式にサポートしている最低Androidバージョン以降で利用できる最新Chrome

2026年8月1日時点のリリース検証基準は、iOS・iPadOS 26系と18系の最新Safari、およびAndroid 10以降の最新Chromeとする。Appleは26系に加えて18系以前へもセキュリティ更新を提供しているが、正式な操作検証範囲は現行系列と直前系列に限定し、古いセキュリティ更新対象はベストエフォートとする。この数値は永続的な保証ではなく、定期レビュー時に更新する。

## ベストエフォート

- セキュリティ更新が提供されている、正式サポート対象より古いiOS・iPadOS
- 最新版のFirefox for Android
- 最新版のSamsung Internet
- OS標準の最新Android System WebView
- SNSやメッセージアプリなどのアプリ内ブラウザー

ベストエフォート対象では、情報の閲覧、基本操作、フォーム送信を可能な限り維持する。表示、アニメーション、高度な操作の完全な一致は保証しない。

## 対象外

- Internet Explorer
- ベンダーサポートが終了したOSとブラウザー
- 更新されていないAndroid System WebView
- JavaScriptまたは必須Web APIを意図的に無効化した環境

## 実装ルール

- 正式サポート範囲で利用できるWeb標準を優先する
- 新しいWeb APIを採用する際は、機能検出とフォールバックを検討する
- 古い環境のためだけに、既定ではトランスパイルや包括的なpolyfillを導入しない
- アニメーションや装飾が利用できなくても、主要な操作は維持する
- タッチだけに依存せず、click、キーボード、支援技術から操作可能にする

## 検証

自動テストではChromium、Firefox、WebKit系ブラウザーの検証を段階的に導入する。スマートフォンでは少なくとも次の環境を実機またはクラウド端末で確認する。

- 最新iOS・iPadOSのSafari
- 正式サポート下限のiOS・iPadOSのSafari
- 最新AndroidのChrome
- 正式サポート下限Androidの最新Chrome

特にタッチ操作、画面回転、ソフトウェアキーボード、フォーカス移動、スクロールロックを確認する。

### M6ローカル検証状況

2026年8月1日にCodex in-app BrowserのChromium環境で、全コンポーネントの初期化、Tabs、Modal、フォーム、フォーカス復帰、コンソールエラーを確認した。jsdom上の単体・統合テストとaxe-core検査も実施している。

2026年8月2日にWindows 11／Firefox 153／Windows Narratorで自動検証11/11、キーボード、読み上げ、フォーカス復帰、200%相当の拡大を確認した。同日、iPhone／iOS 18.7／Safari 26.5.2で自動検証11/11、タッチ、画面回転、ソフトウェアキーボード表示中の操作を確認した。生のJSONと詳細は[Verification results](./verification-results/README.md)へ保存している。

2026年8月9日にPixel 6a／Android Chrome 150で全exampleページとパーツリストの主要な挙動に加え、タッチ、画面回転、ソフトウェアキーボード表示中の操作を確認し、問題は確認されなかった。verification pageのJSONは保存済みだが、自動検証は未実行である。縮小User-Agentの`Android 10; K`から実OSバージョンは判定できないため、Android 10下限または最新Androidの検証完了とは扱わない。

macOS Safari、iOS VoiceOver、Android 10下限、NVDA、TalkBack、forced colorsは未検証であり、非対応または不具合確認済みという意味ではない。これらを未検証として明示したまま開発を継続し、正式な`1.0.0`宣言前に追加検証またはベストエフォート対象への変更を判断する。

対象環境では[実端末検証ページ](../examples/verification.html)と[記録手順](./DEVICE_TESTING.md)を使用する。

## 見直し

四半期ごと、およびマイナーリリース前にサポート対象を確認する。対象を引き上げる場合は変更履歴へ記載する。

## 参考資料

- [Google Chrome: Androidでのシステム要件](https://support.google.com/chrome/answer/95346)
- [Chromium: User-Agent Reduction](https://www.chromium.org/updates/ua-reduction/)
- [Apple security releases](https://support.apple.com/100100)
- [Safari release notes](https://developer.apple.com/documentation/safari-release-notes)
- [Firefox for Androidの対応環境](https://support.mozilla.org/kb/will-firefox-work-my-mobile-device)
- [MDN: HTMLDialogElement.showModal()](https://developer.mozilla.org/docs/Web/API/HTMLDialogElement/showModal)
