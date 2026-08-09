# Drawer

画面端から表示するモーダルパネル。アクセシビリティとOverlay競合を標準化するため、ネイティブ`dialog.showModal()`を基盤とし、配置と表示表現をCSSでDrawerにする。

## HTML

```html
<button type="button" id="open-navigation">ナビゲーションを開く</button>

<dialog data-hjb="drawer">
  <h2 data-hjb-drawer-title>ナビゲーション</h2>
  <nav>...</nav>
  <button type="button" data-hjb-drawer-close>閉じる</button>
</dialog>
```

## JavaScript

```js
import { initDrawer } from "html-js-base";

const drawer = initDrawer(document.querySelector('[data-hjb="drawer"]'));

document.querySelector("#open-navigation").addEventListener("click", () => {
  drawer.open();
});
```

## オプションとAPI

`closeOnBackdrop`、`closeOnEscape`、`initialFocus`、`restoreFocus`を提供する。data属性は`data-hjb-drawer-*`を使用する。

```js
drawer.isOpen;
drawer.open();
drawer.close();
drawer.destroy();
```

イベント名は`hjb:drawer:before-open`、`open`、`before-close`、`close`。フォーカス、Layer Stack、Scroll Lockの規則はModalと共通である。
