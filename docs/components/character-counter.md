# Character Counter

`input`または`textarea`の文字数を表示し、`maxlength`によるネイティブの入力制限と組み合わせる。

## HTML

```html
<div data-hjb="character-counter" data-hjb-character-counter-template="残り{remaining}文字">
  <label for="message">メッセージ</label>
  <textarea id="message" maxlength="200" data-hjb-character-counter-input></textarea>
  <span data-hjb-character-counter-output></span>
</div>
```

```js
import { initCharacterCounter } from "html-js-base";

const counter = initCharacterCounter(element);
```

`template`では`{count}`、`{maximum}`、`{remaining}`を使用できる。最大値は入力要素の`maxlength`を使い、JavaScriptオプションまたは`data-hjb-character-counter-maximum`でも指定できる。

カウント方法はネイティブ`maxlength`と合わせてJavaScriptの`value.length`（UTF-16コード単位）とする。書記素単位のカウントは行わない。

ルート要素には`data-hjb-character-counter-state="valid"`または`"exceeded"`が反映される。

APIは`count`、`maximum`、`remaining`、`update()`、`destroy()`。値が変化すると`hjb:character-counter:update`を発火する。
