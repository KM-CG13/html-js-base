# Toast

短い状態メッセージをライブリージョンへ追加し、一定時間後または利用者の操作で消去する。

## HTMLとJavaScript

```html
<div data-hjb="toast-region"></div>
```

```js
import { initToastRegion } from "html-js-base";

const notifications = initToastRegion(document.querySelector('[data-hjb="toast-region"]'), {
  duration: 5000,
  maxVisible: 3,
});

notifications.show("保存しました", {
  tone: "success",
});
```

メッセージは文字列として`textContent`へ設定し、HTMLとして解釈しない。

## リージョンオプション

| 名前                 | 初期値                 | data属性                              | 説明                                      |
| -------------------- | ---------------------- | ------------------------------------- | ----------------------------------------- |
| `dismissLabel`       | `Dismiss notification` | `data-hjb-toast-dismiss-label`        | 閉じるボタンのアクセシブルな名前          |
| `duration`           | `5000`                 | `data-hjb-toast-duration`             | 自動消去までのミリ秒。`0`で自動消去しない |
| `maxVisible`         | `3`                    | `data-hjb-toast-max-visible`          | 同時表示数                                |
| `pauseOnInteraction` | `true`                 | `data-hjb-toast-pause-on-interaction` | hover・focus中にタイマーを止めるか        |
| `politeness`         | `polite`               | `data-hjb-toast-politeness`           | ライブリージョンの通知優先度              |

## Toastオプション

`show()`では`duration`、`dismissible`、`tone`を指定できる。`tone`は`info`、`success`、`warning`、`error`のいずれかで、視覚表現用の`data-hjb-toast-tone`へ反映される。

```js
const toast = notifications.show("通信に失敗しました", {
  duration: 0,
  dismissible: true,
  tone: "error",
});

toast.dismiss();
notifications.dismissAll();
notifications.destroy();
```

イベントは`hjb:toast:before-show`、`show`、`before-dismiss`、`dismiss`。処理前イベントはキャンセルできる。
