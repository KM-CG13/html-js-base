# Auto initialization

`initAll()`は、指定した範囲にある`data-hjb`コンポーネントをDOM順に一度走査して初期化する。モジュールを読み込んだだけでは実行されないため、初期化のタイミングと範囲は利用側が明示する。

## 一括初期化

```html
<div data-hjb="accordion">...</div>
<div data-hjb="tabs">...</div>

<script type="module">
  import { initAll } from "html-js-base";

  const instances = initAll(document);
</script>
```

自動初期化だけを読み込む場合はサブパスを使用できる。

```js
import { initAll } from "html-js-base/auto-init";
```

`Document`、`DocumentFragment`、`Element`を走査範囲に指定できる。Element自身に`data-hjb`があれば、その要素も対象となる。

## オプション

コンポーネント名ごとのJavaScriptオプションを第2引数へ渡せる。個別要素の`data-*`属性よりJavaScriptオプションが優先される。

```js
const instances = initAll(document, {
  accordion: { multiple: true },
  dropdown: { closeOnOutside: false },
  "toast-region": false,
});
```

値を`false`にしたコンポーネントはその走査で初期化しない。Toastの自動初期化名はHTMLと同じ`toast-region`である。

同じ範囲を再度走査しても、各コンポーネントの二重初期化防止により既存インスタンスが返る。

## エラー方針

未知の`data-hjb`値、未知のオプション名、不正なHTML構造は例外とする。綴り間違いを黙って無視しないための方針である。

複数の振る舞いが同じルート構造と互換性を持つ場合は、空白区切りで指定できる。

```html
<div data-hjb="character-counter password-toggle">...</div>
```

通常は各コンポーネントを別のルート要素へ指定する方が構造と責務を理解しやすい。
