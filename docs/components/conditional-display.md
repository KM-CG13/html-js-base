# Conditional Display

チェックボックス、ラジオグループ、セレクト、入力欄の値に応じてフォームの一部を表示する。

## HTML

```html
<div data-hjb="conditional-display">
  <label>
    <input type="checkbox" data-hjb-conditional-display-control />
    会社情報を入力する
  </label>

  <div data-hjb-conditional-display-panel>
    <label>会社名 <input name="company" required /></label>
  </div>
</div>
```

```js
import { initConditionalDisplay } from "html-js-base";

const conditional = initConditionalDisplay(element);
```

チェックボックスの初期条件は`checked`。セレクト、入力欄、ラジオグループでは`data-hjb-conditional-display-value`へ表示対象の値を指定する。

非表示中は既定でパネル内のフォーム部品を`disabled`にする。これにより非表示の必須項目が送信を妨げず、フォームデータにも含まれない。元から`disabled`だった項目は再表示後も無効のまま維持する。無効化が不要な場合は`disableWhenHidden: false`を指定する。

ルート要素には`data-hjb-conditional-display-state="shown"`または`"hidden"`が反映される。

APIは`isShown`、`refresh()`、`destroy()`。イベントは`before-show`、`show`、`before-hide`、`hide`で、`before-*`はキャンセルできる。

JavaScript無効時も入力できるよう、初期HTMLではパネルを`hidden`にしないことを推奨する。
