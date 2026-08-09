# Form Validation

ネイティブのConstraint Validation APIを使い、既存フォームへ項目別エラー、エラー概要、読み上げ通知、二重送信防止を追加する。

初期化中は`novalidate`を設定してブラウザー固有の吹き出しを抑え、`required`、`type`、`pattern`、`minlength`、`maxlength`などの判定自体はネイティブAPIへ委ねる。`destroy()`時には元の属性へ戻す。

## HTML

```html
<form
  action="/account"
  method="post"
  data-hjb="form-validation"
  data-hjb-form-validation-invalid-message="{count}件の入力を確認してください"
>
  <div data-hjb-form-summary hidden>
    <p>入力エラーがあります。</p>
    <ul data-hjb-form-summary-list></ul>
  </div>
  <p data-hjb-form-status></p>

  <label for="email">メールアドレス</label>
  <input id="email" name="email" type="email" required />
  <p data-hjb-form-error-for="email" hidden></p>

  <button type="submit" name="action" value="save">保存</button>
</form>
```

エラー要素の`data-hjb-form-error-for`には対象フィールドの`id`または`name`を指定する。省略した場合はフィールドの直後へエラー要素を生成する。

## JavaScript

```js
import { initFormValidation } from "html-js-base";

const validation = initFormValidation(document.querySelector("form"));
```

## サーバー側バリデーションとの併用

サーバーから再表示するHTMLへエラー文と`aria-invalid="true"`を含める。初期化後もそのエラーを維持し、利用者が対象項目を編集するとネイティブ検証へ切り替わる。

```html
<input id="email" name="email" type="email" value="used@example.com" required aria-invalid="true" />
<p data-hjb-form-error-for="email">このメールアドレスは既に登録されています。</p>
```

非同期レスポンスのエラーは`validation.setError(field, message)`で追加できる。

## オプション

| 名前                  | 初期値                                     | 説明                                   |
| --------------------- | ------------------------------------------ | -------------------------------------- |
| `focusInvalid`        | `true`                                     | 送信時に最初のエラー項目へ移動する     |
| `invalidMessage`      | `Please correct {count} invalid field(s).` | 読み上げる件数メッセージ               |
| `preventDoubleSubmit` | `true`                                     | 最初の有効な送信後に追加送信を防ぐ     |
| `validateOnBlur`      | `true`                                     | 項目からフォーカスが外れた時に検証する |
| `validateOnInput`     | `true`                                     | 入力中に検証結果を更新する             |

各オプションは`data-hjb-form-validation-{kebab-case}`でも指定できる。

## APIとイベント

```js
validation.validate();
validation.validateField(field);
validation.setError(field, "確認が必要です");
validation.clearError(field);
validation.resetSubmitting();
validation.destroy();
```

有効な送信では送信ボタンを`disabled`にせず、`aria-disabled`とイベント抑止を使う。これにより送信ボタンの`name`と`value`がフォームデータから欠落しない。非同期送信を完了または失敗させた後は`resetSubmitting()`を呼ぶ。

主なイベントは`hjb:form-validation:invalid`、`before-submit`、`submit`、`submit-blocked`、`submitting-change`。`before-submit`はキャンセルできる。

JavaScriptが無効な場合は`novalidate`が付かないため、ブラウザー標準の検証と通常送信がそのまま動作する。
