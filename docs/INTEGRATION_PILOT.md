# Integration pilot

M7では、fixtureだけで公開APIを増やさず、実際のサイトへ導入した時に発生した事実から変更を判断する。最初のパイロットはAccordionとDropdownを対象にし、必要に応じてDrawerなどを追加する。

## 進め方

1. 導入前のHTMLとCSSを保存し、対象ページと利用目的を決める
2. [Parts catalog](./PARTS_CATALOG.md)から必要なHTML、CSS、JavaScriptをコピーする
3. AccordionとDropdownの装飾には公開済みの状態属性を使用する
4. 外部トリガーなどサイト側イベントは`AbortController`でまとめる
5. 初期化、操作、`destroy()`、再初期化、狭いviewportを確認する
6. [Integration report template](./integration-reports/TEMPLATE.md)を複製して結果を残す

実サイトの名称、URL、顧客情報、実データは記録へ含めない。必要なら用途だけを「記事詳細」「会員設定」のように匿名化する。

## 最初に確認するCSS

- `[hidden]`が既存CSSに上書きされていないか
- button、dialog、form部品のリセットCSSが操作やフォーカス表示を壊していないか
- Dropdownの配置要素とMotion対象のsurfaceが分離されているか
- Drawer／Modalの`z-index`、幅、高さ、safe area、背景スクロールが破綻しないか
- 状態の装飾がARIA属性ではなく`data-hjb-*-state`を参照しているか

## コア変更の判断

一件のサイト固有事情だけでは公開APIを追加しない。次のいずれかを満たす場合に候補として記録する。

- 同じ回避コードが複数のサイトまたは複数コンポーネントで必要になった
- 公開APIだけでは安全に実現できず、内部状態へのアクセスが必要になった
- アクセシビリティ、破棄、再初期化を利用側だけで正しく保てない
- ブラウザー差を各サイトで個別に吸収する必要が生じた

候補を見つけても即時実装せず、再現例、代替策、互換性への影響をレポートへ記載する。CSSだけで解決できる事項はパーツリストまたはStyling文書へ、サイト固有の事項は導入側へ残す。

## 完了条件

- AccordionとDropdownを実ページで操作できる
- 既存CSSと共存し、JavaScript無効時も内容へ到達できる
- `destroy()`と再初期化でイベントや状態が重複しない
- 見つかった論点を「コア」「文書・例」「サイト固有」のいずれかへ分類できる
- レポートから公開APIを変更する必要の有無を説明できる
