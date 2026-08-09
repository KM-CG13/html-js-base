import {
  initAccordion,
  initCharacterCounter,
  initConditionalDisplay,
  initDrawer,
  initDropdown,
  initFormValidation,
  initModal,
  initPasswordToggle,
  initTabs,
  initToastRegion,
} from "../../src/index.js";

function mountSingle(initializer, selector) {
  return (preview) => [initializer(preview.querySelector(selector))];
}

function mountModal(preview, signal) {
  const dialog = preview.querySelector('dialog[data-hjb="modal"]');
  const instance = initModal(dialog);

  preview
    .querySelector("[data-modal-open]")
    .addEventListener("click", () => instance.open(), { signal });

  return [instance];
}

function mountDrawer(preview, signal) {
  const dialog = preview.querySelector('dialog[data-hjb="drawer"]');
  const instance = initDrawer(dialog);

  preview
    .querySelector("[data-drawer-open]")
    .addEventListener("click", () => instance.open(), { signal });

  return [instance];
}

function mountToast(preview, signal) {
  const region = preview.querySelector('[data-hjb="toast-region"]');
  const instance = initToastRegion(region);

  preview.querySelector("[data-toast-show]").addEventListener(
    "click",
    () => {
      instance.show("保存しました", { tone: "success" });
    },
    { signal },
  );

  return [instance];
}

export const PART_DEFINITIONS = Object.freeze([
  {
    id: "accordion",
    title: "Accordion",
    category: "Disclosure",
    summary: "見出しボタンで関連する内容を開閉します。",
    keywords: "開閉 faq disclosure slide motion",
    mount: mountSingle(initAccordion, '[data-hjb="accordion"]'),
    javascript: `import { initAccordion } from "html-js-base/accordion";

const accordion = initAccordion(document.querySelector('[data-hjb="accordion"]'));`,
    suggestions: [
      ["aria-expanded", "trueの項目を初期表示します。"],
      ["data-hjb-accordion-multiple", "trueで複数項目を同時に開けます。"],
      ["data-hjb-accordion-collapsible", "falseで常に1項目を開いた状態にします。"],
      ["motion", "JavaScriptオプションでslideDown／slideUpを追加できます。"],
      ["data-hjb-accordion-state", "open、opening、closing、closedをCSSへ利用できます。"],
    ],
  },
  {
    id: "tabs",
    title: "Tabs",
    category: "Navigation",
    summary: "関連するパネルをキーボード操作可能なタブへまとめます。",
    keywords: "navigation keyboard arrow select panel",
    mount: mountSingle(initTabs, '[data-hjb="tabs"]'),
    javascript: `import { initTabs } from "html-js-base/tabs";

const tabs = initTabs(document.querySelector('[data-hjb="tabs"]'));`,
    suggestions: [
      ["aria-selected", "trueのタブを初期選択にします。"],
      ["data-hjb-tabs-activation", "manualでEnter／Spaceによる選択に変更します。"],
      ["data-hjb-tabs-orientation", "verticalで上下矢印キーを使用します。"],
      ['aria-selected="true"', "選択中タブの装飾フックとして利用できます。"],
    ],
  },
  {
    id: "modal",
    title: "Modal",
    category: "Overlay",
    summary: "ネイティブdialogを使い、フォーカス復帰と閉じる操作を管理します。",
    keywords: "dialog overlay focus escape backdrop",
    mount: mountModal,
    javascript: `import { initModal } from "html-js-base/modal";

const modal = initModal(document.querySelector('dialog[data-hjb="modal"]'));
document.querySelector("[data-modal-open]").addEventListener("click", () => modal.open());`,
    suggestions: [
      ["data-hjb-modal-title", "dialogのアクセシブルな名前へ関連付けます。"],
      ["data-hjb-modal-close", "任意のボタンを閉じる操作にします。"],
      ["data-hjb-modal-close-on-backdrop", "falseで背景クリックによる閉鎖を無効にします。"],
      ["data-hjb-modal-initial-focus", "開いた直後にフォーカスする要素を指定します。"],
      ["外部の開くボタン", "サイト側でmodal.open()へ接続します。"],
    ],
  },
  {
    id: "dropdown",
    title: "Dropdown",
    category: "Overlay",
    summary: "トリガーの近くへ操作メニューなどのパネルを表示します。",
    keywords: "menu overlay outside escape motion",
    mount: mountSingle(initDropdown, '[data-hjb="dropdown"]'),
    javascript: `import { initDropdown } from "html-js-base/dropdown";

const dropdown = initDropdown(document.querySelector('[data-hjb="dropdown"]'));`,
    suggestions: [
      ["aria-expanded", "初期開閉状態を指定します。"],
      ["data-hjb-dropdown-close-on-outside", "falseで外側操作による閉鎖を無効にします。"],
      ["data-hjb-dropdown-restore-focus", "閉じた後のフォーカス復帰を制御します。"],
      ["data-hjb-dropdown-state", "open／closingなどをトリガー装飾へ利用できます。"],
      ["内側surface", "配置用panelとアニメーション対象を分けるとCSS競合を避けられます。"],
    ],
  },
  {
    id: "drawer",
    title: "Drawer",
    category: "Overlay",
    summary: "ネイティブdialogを画面端のモーダルパネルとして利用します。",
    keywords: "navigation dialog overlay mobile scroll lock",
    mount: mountDrawer,
    javascript: `import { initDrawer } from "html-js-base/drawer";

const drawer = initDrawer(document.querySelector('dialog[data-hjb="drawer"]'));
document.querySelector("[data-drawer-open]").addEventListener("click", () => drawer.open());`,
    suggestions: [
      ["data-hjb-drawer-title", "Drawerのアクセシブルな名前へ関連付けます。"],
      ["data-hjb-drawer-close", "任意のボタンを閉じる操作にします。"],
      ["dialogのmargin", "左右どちらから表示するかをサイトCSSで決めます。"],
      ["100dvh", "スマートフォンの動的viewportへ追従できます。"],
      ["外部の開くボタン", "サイト側でdrawer.open()へ接続します。"],
    ],
  },
  {
    id: "toast",
    title: "Toast",
    category: "Feedback",
    summary: "短い状態通知をライブリージョンへ追加します。",
    keywords: "notification live region feedback success error",
    mount: mountToast,
    javascript: `import { initToastRegion } from "html-js-base/toast";

const notifications = initToastRegion(document.querySelector('[data-hjb="toast-region"]'));
notifications.show("保存しました", { tone: "success" });`,
    suggestions: [
      ["data-hjb-toast-duration", "0で自動消去せず、ミリ秒で表示時間を設定します。"],
      ["data-hjb-toast-max-visible", "同時に表示する最大数を指定します。"],
      ["data-hjb-toast-politeness", "politeまたはassertiveで読み上げ優先度を変更します。"],
      ["data-hjb-toast-tone", "info、success、warning、errorをCSSへ利用できます。"],
      ["regionのposition", "画面内の表示位置はサイトCSSで決めます。"],
    ],
  },
  {
    id: "form-validation",
    title: "Form Validation",
    category: "Form",
    summary: "ネイティブ制約検証へ項目エラーとエラー概要を追加します。",
    keywords: "form error validation required submit summary",
    mount: mountSingle(initFormValidation, 'form[data-hjb="form-validation"]'),
    javascript: `import { initFormValidation } from "html-js-base/form-validation";

const validation = initFormValidation(
  document.querySelector('form[data-hjb="form-validation"]'),
);`,
    suggestions: [
      ["required／type／pattern", "入力条件はネイティブHTML属性で指定します。"],
      ["data-hjb-form-error-for", "idまたはnameでエラー表示先を関連付けます。"],
      ["data-hjb-form-summary", "ページ上部へエラー一覧を表示します。"],
      ["data-hjb-validation-message", "フィールド固有のエラー文へ変更します。"],
      ["setError()", "サーバーや非同期処理からエラーを追加できます。"],
    ],
  },
  {
    id: "password-toggle",
    title: "Password Toggle",
    category: "Form",
    summary: "パスワード入力の表示・非表示を値を保ったまま切り替えます。",
    keywords: "form password visibility show hide",
    mount: mountSingle(initPasswordToggle, '[data-hjb="password-toggle"]'),
    javascript: `import { initPasswordToggle } from "html-js-base/password-toggle";

const password = initPasswordToggle(document.querySelector('[data-hjb="password-toggle"]'));`,
    suggestions: [
      ["show-label／hide-label", "data属性で操作ラベルをサイトの文言へ変更します。"],
      ["data-hjb-password-toggle-label", "表示中のボタン文言を同期します。"],
      ["data-hjb-password-toggle-state", "visible／hiddenをアイコン装飾へ利用できます。"],
    ],
  },
  {
    id: "character-counter",
    title: "Character Counter",
    category: "Form",
    summary: "入力文字数、最大数、残り文字数を表示します。",
    keywords: "form textarea maxlength count remaining",
    mount: mountSingle(initCharacterCounter, '[data-hjb="character-counter"]'),
    javascript: `import { initCharacterCounter } from "html-js-base/character-counter";

const counter = initCharacterCounter(document.querySelector('[data-hjb="character-counter"]'));`,
    suggestions: [
      ["maxlength", "ネイティブの入力上限とカウンター最大値をそろえます。"],
      ["data-hjb-character-counter-template", "{count}、{maximum}、{remaining}を表示できます。"],
      ["data-hjb-character-counter-state", "valid／exceededを警告色へ利用できます。"],
    ],
  },
  {
    id: "conditional-display",
    title: "Conditional Display",
    category: "Form",
    summary: "入力値に応じてフォームの追加項目を表示します。",
    keywords: "form conditional checkbox select disable hidden",
    mount: mountSingle(initConditionalDisplay, '[data-hjb="conditional-display"]'),
    javascript: `import { initConditionalDisplay } from "html-js-base/conditional-display";

const conditional = initConditionalDisplay(
  document.querySelector('[data-hjb="conditional-display"]'),
);`,
    suggestions: [
      ["checked", "チェックボックスの初期表示条件になります。"],
      ["data-hjb-conditional-display-value", "selectや入力欄で表示対象の値を指定します。"],
      ["data-hjb-conditional-display-disable-when-hidden", "falseで非表示中も入力を有効にします。"],
      ["data-hjb-conditional-display-state", "shown／hiddenをCSSへ利用できます。"],
    ],
  },
]);
