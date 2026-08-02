# Tabs

関連する複数のパネルから、選択した1つを表示する。

## HTML

```html
<div data-hjb="tabs">
  <div data-hjb-tabs-list aria-label="設定">
    <button type="button" data-hjb-tabs-tab aria-selected="true">基本設定</button>
    <button type="button" data-hjb-tabs-tab aria-selected="false">通知設定</button>
  </div>

  <div data-hjb-tabs-panel>基本設定の内容</div>
  <div data-hjb-tabs-panel>通知設定の内容</div>
</div>
```

タブとパネルは同じ数を同じ順序で記述する。初期選択は`aria-selected="true"`の最初の有効なタブとし、指定がなければ最初の有効なタブを選択する。

初期化時に`role`、ID、`aria-controls`、`aria-labelledby`、`tabindex`、`hidden`を同期する。

## JavaScript

```js
import { initTabs } from "html-js-base";

const root = document.querySelector('[data-hjb="tabs"]');
const tabs = initTabs(root, {
  activation: "automatic",
  orientation: "horizontal",
});
```

## オプション

| 名前          | 値                        | 初期値       | data属性                    | 説明                                                   |
| ------------- | ------------------------- | ------------ | --------------------------- | ------------------------------------------------------ |
| `activation`  | `automatic` / `manual`    | `automatic`  | `data-hjb-tabs-activation`  | フォーカス移動時に選択するか、Enter・Spaceで選択するか |
| `orientation` | `horizontal` / `vertical` | `horizontal` | `data-hjb-tabs-orientation` | タブの方向と使用する矢印キー                           |

## メソッドとプロパティ

```js
tabs.selectedIndex;
tabs.select(1);
tabs.destroy();
```

`select()`の対象には0始まりの番号、タブ要素、パネル要素を渡せる。状態を変更した場合は`true`、変更しなかった場合は`false`を返す。

## キーボード操作

| キー          | 動作                                       |
| ------------- | ------------------------------------------ |
| Left / Right  | 水平タブの前後へ移動する                   |
| Up / Down     | 垂直タブの前後へ移動する                   |
| Home          | 最初の有効なタブへ移動する                 |
| End           | 最後の有効なタブへ移動する                 |
| Enter / Space | manualモードでフォーカス中のタブを選択する |

端まで移動すると反対側へ循環し、無効な`button`は飛ばす。automaticモードではフォーカス移動と選択が同時に行われる。

## イベント

| 名前                     | キャンセル | タイミング       |
| ------------------------ | ---------- | ---------------- |
| `hjb:tabs:before-change` | 可能       | 選択を変更する前 |
| `hjb:tabs:change`        | 不可       | 選択を変更した後 |

`event.detail`には`fromIndex`、`toIndex`、`instance`が含まれる。
