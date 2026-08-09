# Motion policy

## 現在の方針

html-js-baseはアニメーションエンジンや固定のCSSを配布しない。論理状態とARIA属性は同期的に更新し、任意指定のmotionがある場合だけ`hidden`と完了イベントを視覚処理の終了まで遅らせる。利用側は`data-hjb-{component}-state`を安定したCSSフックとして使用できる。

Accordion、Dropdownは`motion`オプションを指定しない場合、閉じる時に`hidden`を即時反映する。Conditional Displayも常に同じ即時動作を行う。このため、通常の`height`や`opacity`のtransitionだけでは終了アニメーションを表示できない。退出動作を保証する場合はMotionアダプターを使用する。

## CSS離散トランジション

`transition-behavior: allow-discrete`は、利用側がCSSの`display`状態を直接切り替える要素ではprogressive enhancementとして利用できる。

```css
[data-discrete-state="closed"] [data-discrete-panel] {
  display: none;
  opacity: 0;
  translate: 0 -0.35rem;
}

@media (prefers-reduced-motion: no-preference) {
  [data-discrete-panel] {
    transition:
      opacity 160ms ease,
      translate 160ms ease,
      display 160ms allow-discrete;
  }

  @starting-style {
    [data-discrete-state="open"] [data-discrete-panel] {
      opacity: 0;
      translate: 0 -0.35rem;
    }
  }
}
```

`/examples/motion.html`のCSS discrete probeでは、2026-08-07のCodex in-app browserで構文対応、閉じる開始時の`display=block`、終了時の`display=none`、再表示時のopacity／translate transitionを確認した。未対応環境や`prefers-reduced-motion`では、動きを省略して正しい最終状態へ切り替える。

このprobeはコアコンポーネントではなく、`hidden`を使わずに利用側が`display`を所有する比較用要素である。AccordionとDropdownはARIA、`inert`、`hidden`、完了イベントをコアで同期するため、CSS離散トランジションだけへ処理を委ねない。ブラウザー差を含めて退出完了を扱う場合はMotionアダプターを選ぶ。

開発サーバーの`/examples/motion.html`では、Accordionの実寸heightアダプター、Dropdownのopacity／translateアダプター、CSS離散トランジションprobeを確認できる。ページ内にはWeb Animations APIと離散トランジションの対応状況、現在の状態属性、コンポーネントイベント、アダプター、CSS transitionのログを表示する。既定では`prefers-reduced-motion`を尊重し、開発者向けプレビューモードで動きの強制表示と停止を比較できる。

## Motionアダプター

AccordionとDropdownはJavaScriptから`motion`オプションを渡せる。HTMLのdata属性から関数を安全に指定できないため、`motion`に対応するdataオプションは提供しない。

```js
const motion = {
  enter(panel, context) {
    return panel.animate([{ height: "0px" }, { height: `${panel.scrollHeight}px` }], {
      duration: 240,
    });
  },
  leave(panel, context) {
    return panel.animate([{ height: `${context.fromBlockSize}px` }, { height: "0px" }], {
      duration: 240,
    });
  },
};

initAccordion(element, { motion });
```

`enter`と`leave`は両方必須で、`Animation`、Promise、または何も返さない。何も返さない場合は即時完了する。contextには次が入る。

- `signal`: 逆方向の操作または`destroy()`でabortされる`AbortSignal`
- `fromBlockSize`: 直前の描画上の高さ。進行中の動きを反転する時にも使用できる
- `component`、`instance`: 呼び出し元
- Accordionでは`index`、`item`
- Dropdownでは`reason`

アダプターは`hidden`、`inert`、状態属性を変更しない。コアが次の順序で管理する。

1. `before-open`または`before-close`を発火する
2. 論理状態と`aria-expanded`を即時更新する
3. `opening`または`closing`を状態属性へ反映する
4. 閉じるパネルを`inert`にし、アダプターを実行する
5. 完了後に`open`または`closed`を反映し、閉じる場合は`hidden`を設定する
6. `open`または`close`イベントを発火する

公開メソッドは従来どおり同期的に変更を受理したかをbooleanで返す。motion指定時の完了イベントだけは視覚処理の完了後となる。逆方向の操作は進行中のsignalをabortし、古い完了イベントを発火しない。アダプターが例外、reject、またはAnimationのcancelとなった場合も、最新操作の最終DOM状態へ収束させる。

実装時は次を守る。

- 開始中に逆方向の操作が来た場合は前の処理を中止し、最後の操作を優先する
- 終了中のパネルをフォーカスや送信対象として残さない
- `prefers-reduced-motion`では待ち時間なく完了できる
- `destroy()`で進行中のAnimation、Promise、イベントリスナーを残さない
- アニメーション失敗時もARIA属性、`hidden`、内部状態を最終状態へそろえる
- 処理前イベントのキャンセルと完了イベントの発火順を維持する

`/examples/motion.html`のheightアダプターは`max-height`を使わず、描画時の実寸をWeb Animations APIへ渡す。アニメーション中だけ設定したinline styleは完了・中断の両方で元へ戻す。Dropdownは配置を担うパネルではなく内側のsurfaceへopacityとtranslateを適用し、`position`や配置用`transform`との競合を避ける。
