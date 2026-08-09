# Password Toggle

パスワード入力の表示・非表示を切り替える。入力値と選択範囲は維持する。

## HTML

```html
<div
  data-hjb="password-toggle"
  data-hjb-password-toggle-show-label="パスワードを表示"
  data-hjb-password-toggle-hide-label="パスワードを隠す"
>
  <label for="password">パスワード</label>
  <input id="password" name="password" type="password" data-hjb-password-input />
  <button type="button" data-hjb-password-toggle-control>
    <span data-hjb-password-toggle-label>パスワードを表示</span>
  </button>
</div>
```

```js
import { initPasswordToggle } from "html-js-base";

const password = initPasswordToggle(element);
```

ボタンへ`aria-controls`、`aria-pressed`、現在の操作を表す`aria-label`を設定する。ラベル用要素がある場合は表示文言も同期する。

ルート要素には`data-hjb-password-toggle-state="visible"`または`"hidden"`が反映される。

APIは`show()`、`hide()`、`toggle()`、`isVisible`、`destroy()`。イベントは`before-show`、`show`、`before-hide`、`hide`で、`before-*`はキャンセルできる。
