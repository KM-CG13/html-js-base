# Public surface inventory

この文書は`0.4.0`時点の公開面を一覧化する。export、初期化属性、部品属性、オプション、イベントはすべて互換性管理の対象とする。

## JavaScript exports

一括エントリーのexportはテストで完全一致を検証する。

- `NAMESPACE`
- `AUTO_INIT_COMPONENTS`
- `initAll`
- `initAccordion`
- `initTabs`
- `initModal`
- `initDropdown`
- `initDrawer`
- `initToastRegion`
- `initFormValidation`
- `initPasswordToggle`
- `initCharacterCounter`
- `initConditionalDisplay`

個別importパスは[API reference](./API.md)に定義し、生成先とimport可能性を`npm run verify:package`で検証する。

## HTML attributes and events

表中のオプション名は`data-hjb-{component}-{option}`の末尾部分を示す。

| Component           | `data-hjb`値          | 部品・状態属性                                                                                | dataオプション                                                                                       | イベントaction                                                              |
| ------------------- | --------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Accordion           | `accordion`           | `accordion-item`, `accordion-trigger`, `accordion-panel`, `accordion-state`                   | `collapsible`, `multiple`                                                                            | `before-open`, `open`, `before-close`, `close`                              |
| Tabs                | `tabs`                | `tabs-list`, `tabs-tab`, `tabs-panel`                                                         | `activation`, `orientation`                                                                          | `before-change`, `change`                                                   |
| Modal               | `modal`               | `modal-title`, `modal-close`                                                                  | `close-on-backdrop`, `close-on-escape`, `initial-focus`, `restore-focus`                             | `before-open`, `open`, `before-close`, `close`                              |
| Dropdown            | `dropdown`            | `dropdown-trigger`, `dropdown-panel`, `dropdown-close`, `dropdown-state`                      | `close-on-escape`, `close-on-outside`, `restore-focus`                                               | `before-open`, `open`, `before-close`, `close`                              |
| Drawer              | `drawer`              | `drawer-title`, `drawer-close`                                                                | `close-on-backdrop`, `close-on-escape`, `initial-focus`, `restore-focus`                             | `before-open`, `open`, `before-close`, `close`                              |
| Toast               | `toast-region`        | `toast`, `toast-message`, `toast-dismiss`, `toast-tone`                                       | `dismiss-label`, `duration`, `max-visible`, `pause-on-interaction`, `politeness`                     | `before-show`, `show`, `before-dismiss`, `dismiss`                          |
| Form Validation     | `form-validation`     | `form-error-for`, `form-summary`, `form-summary-list`, `form-status`, `validation-message`    | `focus-invalid`, `invalid-message`, `prevent-double-submit`, `validate-on-blur`, `validate-on-input` | `invalid`, `before-submit`, `submit`, `submit-blocked`, `submitting-change` |
| Password Toggle     | `password-toggle`     | `password-input`, `password-toggle-control`, `password-toggle-label`, `password-toggle-state` | `show-label`, `hide-label`                                                                           | `before-show`, `show`, `before-hide`, `hide`                                |
| Character Counter   | `character-counter`   | `character-counter-input`, `character-counter-output`, `character-counter-state`              | `maximum`, `template`                                                                                | `update`                                                                    |
| Conditional Display | `conditional-display` | `conditional-display-control`, `conditional-display-panel`, `conditional-display-state`       | `disable-when-hidden`, `value`                                                                       | `before-show`, `show`, `before-hide`, `hide`                                |

完全な属性名には`data-hjb-`を付ける。たとえばAccordionの`multiple`は`data-hjb-accordion-multiple`となる。Form Validationの`data-hjb-validation-message`はフィールド単位の文言であり、コンポーネント名を重ねない。

状態属性と値は次のとおり。Accordionの状態属性だけはルートではなく各`data-hjb-accordion-item`へ付与する。すべて初期化時に反映し、`destroy()`時に初期HTMLの値へ戻す。

| 属性                                 | 値                                        |
| ------------------------------------ | ----------------------------------------- |
| `data-hjb-accordion-state`           | `open` / `opening` / `closing` / `closed` |
| `data-hjb-dropdown-state`            | `open` / `opening` / `closing` / `closed` |
| `data-hjb-password-toggle-state`     | `visible` / `hidden`                      |
| `data-hjb-character-counter-state`   | `valid` / `exceeded`                      |
| `data-hjb-conditional-display-state` | `shown` / `hidden`                        |

`opening`と`closing`はmotion指定時だけ使用する。JavaScript専用の`motion`オプションはAccordionとDropdownで公開し、data属性は持たない。

イベント名は`hjb:{component}:{action}`。処理前の`before-*`だけをキャンセル可能とし、Form Validationの`before-submit`も同じ扱いとする。

## Compatibility rules

- 名前変更、削除、型変更、既定値変更、イベント発火順変更は公開API変更として扱う
- ARIA属性と自動生成IDは実装詳細だが、アクセシビリティ上の関係と操作結果は互換性対象とする
- 自動生成IDの具体的な連番、内部WeakMap、内部コア関数は公開しない
- CSSクラスは現在生成しない。`data-hjb-*`をスタイルフックとして使う場合は上表の属性だけを利用する
