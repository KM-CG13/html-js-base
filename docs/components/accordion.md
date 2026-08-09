# Accordion

関連する内容を縦に並べ、見出しボタンからパネルを開閉する。

## HTML

```html
<div data-hjb="accordion">
  <section data-hjb-accordion-item>
    <h2>
      <button type="button" data-hjb-accordion-trigger aria-expanded="true">見出し</button>
    </h2>
    <div data-hjb-accordion-panel>パネルの内容</div>
  </section>

  <section data-hjb-accordion-item>
    <h2>
      <button type="button" data-hjb-accordion-trigger aria-expanded="false">別の見出し</button>
    </h2>
    <div data-hjb-accordion-panel>別のパネルの内容</div>
  </section>
</div>
```

トリガーにはネイティブの`button`を使用する。初期状態は`aria-expanded`を優先し、省略されている場合はパネルの`hidden`属性から決定する。初期化後、`aria-expanded`と`hidden`は同期される。

各項目には`data-hjb-accordion-state="open"`または`"closed"`も反映され、利用側CSSの状態フックとして使える。

JavaScript無効時にも内容を読めるようにする場合、初期HTMLのパネルには`hidden`を付けない。初期化時に`aria-expanded="false"`のパネルが非表示になる。一方、初期化前の表示変化を避けることが優先されるページでは、閉じたパネルへあらかじめ`hidden`を付ける。

## JavaScript

```js
import { initAccordion } from "html-js-base";

const root = document.querySelector('[data-hjb="accordion"]');
const accordion = initAccordion(root, {
  collapsible: true,
  multiple: false,
});
```

## オプション

| 名前          | 型      | 初期値  | data属性                         | 説明                               |
| ------------- | ------- | ------- | -------------------------------- | ---------------------------------- |
| `collapsible` | boolean | `true`  | `data-hjb-accordion-collapsible` | 開いている項目をすべて閉じられるか |
| `motion`      | object  | `null`  | なし                             | JSのenter／leaveアダプター         |
| `multiple`    | boolean | `false` | `data-hjb-accordion-multiple`    | 複数の項目を同時に開けるか         |

data属性のbooleanは`"true"`または`"false"`で指定する。JavaScriptのオプションはdata属性を上書きする。

`motion`の契約と実寸heightによる例は[Motion policy](../MOTION.md)を参照する。motion実行中は`data-hjb-accordion-state`が`opening`または`closing`になり、安定後に`open`または`closed`となる。

## メソッド

対象には0始まりの項目番号、項目要素、トリガー、パネルのいずれかを渡せる。

```js
accordion.open(1);
accordion.close(1);
accordion.toggle(1);
accordion.isOpen(1);
accordion.destroy();
```

状態を変更した場合は`true`、対象がない、すでに同じ状態、イベントでキャンセルされたなど変更しなかった場合は`false`を返す。

同じルート要素を複数回初期化すると既存インスタンスを返す。`destroy()`後は、属性を初期化前の状態へ戻してから再初期化できる。

## イベント

| 名前                         | キャンセル | タイミング       |
| ---------------------------- | ---------- | ---------------- |
| `hjb:accordion:before-open`  | 可能       | パネルを開く前   |
| `hjb:accordion:open`         | 不可       | パネルを開いた後 |
| `hjb:accordion:before-close` | 可能       | パネルを閉じる前 |
| `hjb:accordion:close`        | 不可       | パネルを閉じた後 |

イベントはルート要素からバブリングする。`event.detail`には`index`、`item`、`instance`が含まれる。

```js
root.addEventListener("hjb:accordion:before-close", (event) => {
  if (!window.confirm("閉じますか？")) {
    event.preventDefault();
  }
});
```

## アクセシビリティ

- トリガーは`button`でなければ初期化時にエラーにする
- トリガーとパネルのIDがない場合は自動生成する
- `aria-controls`と`aria-labelledby`で両者を関連付ける
- `aria-expanded`とパネルの`hidden`を同期する
- EnterとSpaceによる操作は、ネイティブ`button`のclick動作を利用する
