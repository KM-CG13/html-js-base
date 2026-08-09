# Migration guide

現時点で公開済みの安定版はない。この文書は、M0〜M4の手動初期化構成から`0.4.0`の配布構成へ移る場合の整理として提供する。

## 一括初期化へ移る

個別に列挙していた初期化処理は、HTMLに正しい`data-hjb`があれば`initAll()`へ置き換えられる。

```js
// Before
initAccordion(document.querySelector('[data-hjb="accordion"]'));
initTabs(document.querySelector('[data-hjb="tabs"]'));

// 0.4.0
import { initAll } from "html-js-base/auto-init";

initAll(document);
```

Modal、Drawer、Toastなど、外部ボタンやアプリケーション処理からインスタンスAPIを呼ぶ場合は、従来どおり個別初期化を使うか、`initAll()`の戻り値から対象の`element`を持つインスタンスを取得する。

## 個別importへ移る

```js
// Before
import { initAccordion } from "html-js-base";

// Smaller explicit entry point
import { initAccordion } from "html-js-base/accordion";
```

一括エントリーもTree Shaking可能だが、個別importは利用範囲と依存をより明確にできる。

## CSS

CSSはパッケージへ同梱しない。以前のサンプルに含まれるスタイルを自動的に取得するimportパスはない。[最小CSS例](./examples/minimal.css)から必要な規則だけをサイトへコピーする。

今後のバージョン固有の移行手順は、このファイルへバージョン見出しを追加する。
