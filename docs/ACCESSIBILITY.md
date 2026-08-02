# Accessibility quality

## 基本方針

- ネイティブ要素とブラウザー標準の操作を優先する
- WAI-ARIAはネイティブの意味を補う用途に限定する
- キーボード、ポインター、タッチ、支援技術のいずれかだけに依存しない
- JavaScript無効時にも情報閲覧と通常のフォーム送信を残す
- 色、アニメーション、視覚配置は利用側CSSの責務とし、コンポーネントは状態属性を提供する

## 自動検査

```sh
npm run test:accessibility
npm run test:keyboard
```

`axe-core`検査は全コンポーネントを組み合わせたfixtureで、critical・seriousのARIA、ラベル、名前、文書構造違反を検出する。jsdomではレイアウトを計算できないため`color-contrast`は対象外とし、色コントラストは導入サイトと実ブラウザーで検査する。

キーボード回帰コマンドは次を対象にする。

- Tabsの矢印、Home、End、Enter、Space、disabled項目のスキップ
- Modal、Dropdown、入れ子OverlayのEsc処理
- Overlayのフォーカス復帰
- Form Validationの最初のエラーへのフォーカス

## 手動確認

リリース候補では[Release checklist](./RELEASE_CHECKLIST.md)に従い、少なくとも次を確認する。

- キーボードだけですべての操作へ到達できる
- フォーカス表示が利用側CSSで消えていない
- Modal／Drawer内のフォーカス制限と閉じた後の復帰
- スクリーンリーダーで名前、状態、エラー、Toastが一度だけ通知される
- 200%ズーム、狭い画面、文字拡大で情報が失われない
- `prefers-reduced-motion`利用時に、導入側アニメーションを停止できる
- Windows High Contrast／forced colorsで状態が識別できる

自動検査の成功はWCAG適合を保証しない。コンポーネントの文言、見出し階層、色、フォーカス表示、入力目的などは導入ページを含めて確認する必要がある。
