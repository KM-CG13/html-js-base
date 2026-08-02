# Dropdown

ボタンに関連付けた小さなパネルを開閉する。メニュー、補助操作、簡単なフォームなど、内容のセマンティクスを固定しないDisclosureとして扱う。

## HTML

```html
<div data-hjb="dropdown">
  <button type="button" data-hjb-dropdown-trigger aria-expanded="false">操作</button>
  <div data-hjb-dropdown-panel>
    <a href="/settings">設定</a>
    <button type="button" data-hjb-dropdown-close>閉じる</button>
  </div>
</div>
```

## JavaScript

```js
import { initDropdown } from "html-js-base";

const dropdown = initDropdown(document.querySelector('[data-hjb="dropdown"]'));
```

ルート要素には`data-hjb-dropdown-state="open"`または`"closed"`が反映される。

## オプション

| 名前             | 初期値 | data属性                             | 説明                                           |
| ---------------- | ------ | ------------------------------------ | ---------------------------------------------- |
| `closeOnEscape`  | `true` | `data-hjb-dropdown-close-on-escape`  | Escキーで閉じるか                              |
| `closeOnOutside` | `true` | `data-hjb-dropdown-close-on-outside` | 外側のpointer操作で閉じるか                    |
| `motion`         | `null` | なし                                 | JSのenter／leaveアダプター                     |
| `restoreFocus`   | `true` | `data-hjb-dropdown-restore-focus`    | API、Esc、閉じる操作後に元のフォーカスへ戻すか |

外側を操作して閉じた場合は、新しく操作した要素からフォーカスを奪わない。

`motion`の契約は[Motion policy](../MOTION.md)を参照する。motion実行中は`data-hjb-dropdown-state`が`opening`または`closing`になる。

## API

```js
dropdown.isOpen;
dropdown.open();
dropdown.close();
dropdown.toggle();
dropdown.destroy();
```

イベントは`hjb:dropdown:before-open`、`open`、`before-close`、`close`。処理前イベントはキャンセルでき、closeイベントの`detail.reason`には`api`、`control`、`escape`、`outside`が入る。

このコンポーネントは`role="menu"`やメニュー項目の矢印キー移動を自動追加しない。ARIA Menu固有の操作が必要になった場合は、別コンポーネントとして設計する。
