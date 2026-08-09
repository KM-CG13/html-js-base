# Device and assistive technology testing

実端末、Safari、モバイルブラウザー、スクリーンリーダーの確認には[verification page](../examples/verification.html)を使う。ページは環境情報、自動検証、手動チェック、メモを1つのJSONへまとめ、外部へ送信しない。

## Desktop

```sh
npm run dev
```

対象ブラウザーで`http://127.0.0.1:5173/examples/verification.html`を開く。

1. 「自動検証を実行」を押し、全11項目がPASSになることを確認する
2. キーボード、スクリーンリーダー、拡大、forced colorsでfixtureを操作する
3. 確認できた手動項目だけをチェックする
4. ブラウザーと支援技術の正確なバージョンをメモへ記載する
5. JSONをコピーし、リリースの検証記録へ保存する

保存済みの結果と未検証範囲は[Verification results](./verification-results/README.md)で管理する。

Android版Chromeの縮小User-Agentに表示される`Android 10; K`は、実際のOSバージョンや端末モデルを表さない。Androidの対象バージョンを検証する場合は、端末の設定画面で実OSバージョンを確認してメモへ記載する。

## iOS and Android on a trusted local network

開発PCと端末を同じ信頼済みLANへ接続し、必要な時間だけ次を起動する。

```sh
npm run dev -- --host 0.0.0.0
```

Viteが表示するNetwork URLの`/examples/verification.html`を端末で開く。Windows Firewallで許可が必要な場合がある。

- 公共Wi-Fiや信頼できないネットワークでは公開しない
- 検証後は開発サーバーを停止する
- ページへ実際のパスワード、個人情報、認証情報を入力しない
- Clipboard APIが使えない場合はJSON欄を選択して手動コピーする

## Required records

正式サポート対象ごとにJSONを1件以上保存する。

| 対象                                  | 必須記録                                                 |
| ------------------------------------- | -------------------------------------------------------- |
| Chrome／Edge／Firefox／Safari Desktop | OS、ブラウザーバージョン、viewport、キーボード結果       |
| iOS／iPadOS Safari                    | 端末、OS、縦横、VoiceOver、ソフトウェアキーボード        |
| Android Chrome                        | 端末、OS、Chrome、縦横、TalkBack、ソフトウェアキーボード |
| NVDA                                  | Windows、NVDA、FirefoxまたはChromeの各バージョン         |
| VoiceOver macOS                       | macOS、Safariの各バージョン                              |

自動結果がFAILの場合は、JSONと再現手順を保存する。手動項目を確認できなかった場合はチェックせず、未確認理由をメモへ書く。未確認をPASSとして扱わない。
