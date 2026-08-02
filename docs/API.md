# API reference

すべての公開APIはnamed exportで提供する。各初期化関数は同じ要素へ複数回呼び出しても同じインスタンスを返し、`destroy()`後は再初期化できる。

## Entry points

| Import                             | Export                            |
| ---------------------------------- | --------------------------------- |
| `html-js-base`                     | 全公開API                         |
| `html-js-base/auto-init`           | `initAll`, `AUTO_INIT_COMPONENTS` |
| `html-js-base/accordion`           | `initAccordion`                   |
| `html-js-base/character-counter`   | `initCharacterCounter`            |
| `html-js-base/conditional-display` | `initConditionalDisplay`          |
| `html-js-base/drawer`              | `initDrawer`                      |
| `html-js-base/dropdown`            | `initDropdown`                    |
| `html-js-base/form-validation`     | `initFormValidation`              |
| `html-js-base/modal`               | `initModal`                       |
| `html-js-base/password-toggle`     | `initPasswordToggle`              |
| `html-js-base/tabs`                | `initTabs`                        |
| `html-js-base/toast`               | `initToastRegion`                 |

## Component summary

| Component           | Initializer              | 主なAPI                                              |
| ------------------- | ------------------------ | ---------------------------------------------------- |
| Accordion           | `initAccordion`          | `open`, `close`, `toggle`, `isOpen`, `destroy`       |
| Tabs                | `initTabs`               | `activate`, `activeIndex`, `destroy`                 |
| Modal               | `initModal`              | `open`, `close`, `isOpen`, `destroy`                 |
| Dropdown            | `initDropdown`           | `open`, `close`, `toggle`, `isOpen`, `destroy`       |
| Drawer              | `initDrawer`             | `open`, `close`, `isOpen`, `destroy`                 |
| Toast               | `initToastRegion`        | `show`, `dismissAll`, `size`, `destroy`              |
| Form Validation     | `initFormValidation`     | `validate`, `setError`, `resetSubmitting`, `destroy` |
| Password Toggle     | `initPasswordToggle`     | `show`, `hide`, `toggle`, `isVisible`, `destroy`     |
| Character Counter   | `initCharacterCounter`   | `count`, `remaining`, `update`, `destroy`            |
| Conditional Display | `initConditionalDisplay` | `isShown`, `refresh`, `destroy`                      |

正確なHTML構造、オプション、イベントは[コンポーネント別ドキュメント](../README.md#documentation)を参照する。

## Common behavior

- オプションの優先順はデフォルト、`data-*`属性、JavaScript引数
- 未知のJavaScriptオプションは例外
- 状態変更前の`before-*`イベントはキャンセル可能
- AccordionとDropdownの`motion`はJavaScript専用で、処理中の完了イベントを視覚処理の終了まで遅延する
- イベントは`hjb:{component}:{action}`形式でバブリング
- `destroy()`は複数回呼んでも安全
- インスタンスの`element`は初期化対象のルート要素
