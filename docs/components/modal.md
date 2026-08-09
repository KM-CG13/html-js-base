# Modal

ページの操作を一時的に中断し、優先して操作するダイアログを表示する。ネイティブの`HTMLDialogElement.showModal()`を利用する。

## HTML

```html
<button type="button" id="open-settings">設定を開く</button>

<dialog data-hjb="modal">
  <h2 data-hjb-modal-title>設定</h2>
  <p>設定内容を入力します。</p>
  <button type="button" data-hjb-modal-close>閉じる</button>
</dialog>
```

`dialog`には、次のいずれかでアクセシブルな名前を指定する。

- `data-hjb-modal-title`を付けた見出し
- `aria-labelledby`
- `aria-label`

初期HTMLへ`open`属性を付けず、`open()`で表示する。

## JavaScript

```js
import { initModal } from "html-js-base";

const dialog = document.querySelector('[data-hjb="modal"]');
const modal = initModal(dialog, {
  closeOnBackdrop: true,
  closeOnEscape: true,
  initialFocus: null,
  restoreFocus: true,
});

document.querySelector("#open-settings").addEventListener("click", () => {
  modal.open();
});
```

## オプション

| 名前              | 型                        | 初期値 | data属性                           | 説明                                     |
| ----------------- | ------------------------- | ------ | ---------------------------------- | ---------------------------------------- |
| `closeOnBackdrop` | boolean                   | `true` | `data-hjb-modal-close-on-backdrop` | ダイアログ外のクリックで閉じるか         |
| `closeOnEscape`   | boolean                   | `true` | `data-hjb-modal-close-on-escape`   | Escキーで閉じるか                        |
| `initialFocus`    | Element / selector / null | `null` | `data-hjb-modal-initial-focus`     | 開いた直後にフォーカスする子孫要素       |
| `restoreFocus`    | boolean                   | `true` | `data-hjb-modal-restore-focus`     | 閉じた後に呼び出し元へフォーカスを戻すか |

`initialFocus`が未指定の場合は、最初の操作可能な子孫へフォーカスする。該当要素がない場合は`dialog`自身を対象とする。

## メソッドとプロパティ

```js
modal.isOpen;
modal.open();
modal.close("saved");
modal.destroy();
```

`close()`の引数はネイティブdialogの`returnValue`になる。状態を変更した場合は`true`、すでに同じ状態またはイベントでキャンセルされた場合は`false`を返す。

## イベント

| 名前                     | キャンセル | タイミング                     |
| ------------------------ | ---------- | ------------------------------ |
| `hjb:modal:before-open`  | 可能       | 開く前                         |
| `hjb:modal:open`         | 不可       | 開いた後、初期フォーカス設定後 |
| `hjb:modal:before-close` | 可能       | 閉じる前                       |
| `hjb:modal:close`        | 不可       | 閉じた後、フォーカス復帰後     |

closeイベントの`event.detail.reason`は`api`、`control`、`escape`、`backdrop`、`native`のいずれかになる。ネイティブAPIから直接閉じた場合は、事前処理を横取りできないため`before-close`は発火しない。キャンセル可能な処理が必要な場合はインスタンスの`close()`を使う。

## フォーカスと背景

`showModal()`による背景の非活性化、トップレイヤー表示、ダイアログ内へのフォーカス制限を利用する。ライブラリは初期フォーカスと、閉じた後の呼び出し元への復帰を補う。

複数Modalの優先順位や他のOverlayとの競合管理は、M3のLayer Stackで追加する。
