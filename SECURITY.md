# Security policy

## Reporting

脆弱性の可能性がある内容は公開Issueへ詳細を書かず、GitHubのPrivate vulnerability reportingまたはSecurity Advisoryを利用する。リポジトリで非公開報告が利用できない場合は、公開前に管理者へ連絡手段を確認する。

受領後は影響するバージョン、回避策、修正予定を確認し、修正版公開後に必要な範囲で情報を開示する。

## Supported versions

正式公開前は最新の開発版だけを対象とする。公開後は最新minor系列を原則としてサポートし、重大な問題では利用状況に応じて直前系列への修正を検討する。具体的な対象は各Security Advisoryに記載する。

## Library boundaries

- ランタイム依存パッケージ、ネットワーク通信、ストレージ、Cookie操作を持たない
- HTML文字列、スクリプト、styleを評価しない
- Toastとフォームエラーの外部メッセージは`textContent`として扱う
- Form Validationは入力値、パスワード、送信内容を保存・送信・ログ出力しない
- selectorオプションと`data-*`設定はサイト開発者が管理する信頼済み設定として扱う
- 利用側がToast文言やエラー文を生成する際も、認証情報や機密データを不要に表示しない

このライブラリはHTMLサニタイザーではない。利用側が別途DOMへ挿入するHTML、リンク、フォーム値、サーバーレスポンスの検証とエスケープは利用側の責任となる。

## Supply chain

配布モジュールにはランタイム依存を含めない。開発依存はlockfileで固定し、リリース前に`npm audit`、`npm run check`、`npm pack --dry-run`を確認する。source mapはデバッグ可能性を優先して公開するため、ソース、コメント、ビルドパスへ秘密情報を含めない。

初回npm公開後は長期tokenを保存せず、GitHub Actionsとnpm trusted publishingを利用する。公開workflowは最小権限と`id-token: write`を使用し、通常のCIと分離する。
