# Site integration notes

`/examples/integration.html`は、単体デモではなく実サイトに近いページ構成でコンポーネントを併用するための検証fixtureである。レスポンシブなヘッダー、外部ボタンから開くDrawer、Dropdown、Tabs、Accordion、Conditional Display、Toastを同じページへ配置している。

## 初期化パターン

統合例では必要なinitializerを個別にimportし、用途名を持つオブジェクトへ格納する。

```js
const components = Object.freeze({
  drawer: initDrawer(drawerElement),
  dropdown: initDropdown(dropdownElement),
  toast: initToastRegion(toastRegion),
});
```

外部の開くボタンやフォーム送信など、サイト側が追加したイベントは`AbortController`でまとめる。終了時はサイト側のsignalをabortしてから各コンポーネントの`destroy()`を呼ぶ。コンポーネントは自分が登録した処理だけを破棄し、利用側のイベントまでは所有しない。

## CSS連携

AccordionとDropdownの装飾は、公開済みの`data-hjb-*-state`を使用する。Tabsの選択状態は既存の`aria-selected`を使用する。Dropdownは配置を外側のpanel、見た目を内側のsurfaceへ分け、将来Motionを加えても配置規則へ触れずに済む構造とした。

## 統合で見つかった論点

| 論点                                                                         | 現状の判断                                                                                                                              |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `initAll()`の返却値から特定要素のinstanceを探す処理が複数のexampleで重複する | 外部操作が多いページでは個別initializerと名前付きオブジェクトの方が明瞭。新しいregistry APIは実サイトで同じ不便が再現するまで追加しない |
| Drawer／Modalの外部トリガーは利用側でイベントを登録する必要がある            | トリガーの配置と個数はサイト設計に依存するため、現時点ではコアの責務を広げない                                                          |
| 利用側イベントとコンポーネントの破棄順序が必要                               | `AbortController`と`destroy()`を組み合わせる統合例を標準パターンとして記録する                                                          |
| API一覧のTabs名が実装と一致していなかった                                    | 実装済みの`select()`／`selectedIndex`へ文書を修正する。公開APIの変更は行わない                                                          |

このfixtureで新たなコアAPIは必要にならなかった。次の判断は、実際のサイトへ導入した時に上記の重複が再発するかを基準にする。

コンポーネントをサイトへコピーして試す場合は[Parts catalog](./PARTS_CATALOG.md)を使用する。統合fixtureが複数UIの所有境界を確認するのに対し、パーツリストはコンポーネント単位の初期HTML、CSS、初期化コードと変更箇所を提供する。

実サイトへ導入する際は[Integration pilot](./INTEGRATION_PILOT.md)の手順と[report template](./integration-reports/TEMPLATE.md)を使用する。サイト固有の情報を残さず、同じ論点が複数の導入先で再現するかを比較してからコアAPIの追加を判断する。
