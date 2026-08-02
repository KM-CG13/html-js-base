# Architecture

## 設計の中心

html-js-baseは、既存のHTMLへ振る舞いを追加するDOM拡張型のライブラリとする。コンポーネントはHTMLやCSSを全面的に生成せず、利用者が用意した要素を起点として初期化する。

内部実装には継承を前提とした巨大な基底クラスを置かず、ライフサイクル、イベント、オプション解決などの小さな機能を組み合わせる。

## 公開形式

- ソースと配布物はES Modulesとする
- `src/index.js`を一括エントリーポイントとする
- 個別コンポーネントからも直接import可能な構成を目指す
- default exportは使わず、named exportを使う
- ブラウザで実行するコードにはランタイム依存パッケージを持ち込まない
- `dist/package/index.js`はRollupで生成し、生成物はGit管理しない
- `dist/package`はソースのモジュール境界を維持し、一括importとコンポーネント別importを提供する
- `initAll()`は明示的に呼ばれた時だけ`data-hjb`を走査し、import時の自動実行は行わない

## 公開API

コンポーネントの初期化関数は、原則として要素とオプションを受け取る。

```js
const instance = initAccordion(element, options);
```

共通して必要な操作は、インスタンスのメソッドとして提供する。

```js
instance.open();
instance.close();
instance.toggle();
instance.destroy();
```

- 同じ要素を再度初期化した場合は、既存インスタンスを返す
- `destroy()`は複数回呼んでも安全にする
- `destroy()`後は同じ要素を再初期化できるようにする
- コンポーネント内部から無制限に`document`を検索せず、渡されたルート要素を検索範囲とする
- 状態はJavaScriptで管理し、必要な属性とDOMへ反映する

## オプション

設定値は、後に指定されたものを優先する。

1. コンポーネントのデフォルト値
2. HTMLの`data-*`属性
3. JavaScriptから渡されたオプション

`data-*`属性は文字列として読み取り、コンポーネントが宣言したスキーマに従って真偽値や数値へ変換する。値の型を推測する汎用パーサーは作らない。

## 名前空間と命名規則

プロジェクトの名前空間は`hjb`とする。

| 対象           | 形式                              | 例                           |
| -------------- | --------------------------------- | ---------------------------- |
| 自動初期化     | `data-hjb="{component}"`          | `data-hjb="accordion"`       |
| 部品指定       | `data-hjb-{component}-{part}`     | `data-hjb-accordion-trigger` |
| 状態           | `data-hjb-{component}-state`      | `data-hjb-dropdown-state`    |
| CSSクラス      | `hjb-{component}`                 | `hjb-accordion`              |
| 状態クラス     | `hjb-is-{state}`                  | `hjb-is-open`                |
| イベント       | `hjb:{component}:{action}`        | `hjb:accordion:open`         |
| 処理前イベント | `hjb:{component}:before-{action}` | `hjb:modal:before-open`      |

JavaScriptでは次の規則を使用する。

- ファイル名はkebab-case
- 関数と変数はcamelCase
- クラス名はPascalCase
- 定数はUPPER_SNAKE_CASE
- 公開関数と公開定数にはJSDocを書く

状態属性は複数コンポーネントが同じルート要素を共有しても衝突しないよう、コンポーネント名を含める。ライブラリはCSSクラスを自動付与せず、状態を反映する必要がある場合は`data-hjb-{component}-state`を使用する。

## イベント

- DOMの`CustomEvent`を使う
- 公開イベントは原則としてバブリングさせる
- 処理前イベントはキャンセル可能にする
- 処理完了イベントはDOMと内部状態の更新後に発火する
- イベントの`detail`へ対象インスタンスと関連データを含める

## アクセシビリティ

- ネイティブHTMLに同等の機能がある場合は、それを優先する
- ARIA属性だけでなく、規定されたキーボード操作も実装する
- フォーカス方針などコンポーネント固有の判断は、汎用コアへ隠さない
- JavaScriptが無効または実行に失敗した場合も、HTML本来の情報を可能な限り残す
- Modalはネイティブ`dialog.showModal()`を使い、トップレイヤー、背景の非活性化、フォーカス制限をブラウザ標準へ委ねる
- コアのフォーカス機能は、操作可能要素の検索、初期フォーカス、呼び出し元への復帰に限定する

## コアへ追加する条件

原則として、2つ以上のコンポーネントで同じ責務が必要になった時点でコアへ抽出する。将来利用するかもしれないという理由だけでは追加しない。

## Overlay管理

- Layer Stackは`Document`ごとに管理する
- Escキーは最前面の非ネイティブOverlayだけへ一度送る
- ネイティブ`dialog`のEsc処理は`cancel`イベントを使い、Layer Stackで最前面か確認する
- ModalとDrawerは共通のNative Dialogコントローラーを利用する
- Scroll Lockは参照カウント式とし、最後のOverlayが閉じた時だけ解除する
- Scroll Lock解除時は既存のinline styleを元の値と優先度へ戻す

## Motion管理

- motion未指定時は同期的に`hidden`を切り替え、既存挙動を維持する
- Motionアダプターは描画方法だけを担当し、ARIA、`hidden`、`inert`、状態属性はコンポーネントとコアが管理する
- 論理状態は操作受理時に更新し、完了イベントはmotion完了後に発火する
- 進行中の処理は新しい操作または`destroy()`でabortする
- 閉じる途中のパネルは表示を維持するが`inert`にする
- Animation、Promise、同期完了を同じVisibility Motionコントローラーで扱う

## フォーム管理

- Form ValidationはネイティブConstraint Validation APIを判定元とし、独自の検証ルールエンジンを持たない
- JavaScript実行中だけ`novalidate`を設定し、項目別エラーと読み上げ通知を一貫して表示する
- サーバーから返されたエラーは初期状態として受け入れ、対象項目が編集されるまで維持する
- 二重送信防止では送信コントロールを`disabled`にせず、submitterの`name`と`value`をフォームデータへ残す
- Password Toggle、Character Counter、Conditional Displayは単独で初期化・破棄でき、Form Validationへの依存を持たない
- 条件付きで非表示となるフォーム部品は`disabled`にし、再表示後は元の無効状態へ戻す
