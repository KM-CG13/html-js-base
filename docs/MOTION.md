# Motion policy

## 現在の方針

html-js-baseはアニメーションエンジンや固定のCSSを配布しない。状態変更は同期的に完了し、ARIA属性、`hidden`、`dialog`の`open`状態を先に正しく保つ。利用側は`data-hjb-{component}-state`を安定したCSSフックとして使用できる。

Accordion、Dropdown、Conditional Displayは閉じる時に`hidden`を即時反映する。このため、通常の`height`や`opacity`のtransitionだけでは終了アニメーションを表示できない。`display`の離散トランジションに対応するブラウザーではCSSだけで段階的に強化でき、未対応環境ではアニメーションなしで正しい最終状態になる。

```css
@media (prefers-reduced-motion: no-preference) {
  [data-hjb-dropdown-panel] {
    transition:
      opacity 160ms ease,
      display 160ms allow-discrete;
  }

  [data-hjb-dropdown-state="closed"] [data-hjb-dropdown-panel] {
    opacity: 0;
  }

  @starting-style {
    [data-hjb-dropdown-state="open"] [data-hjb-dropdown-panel] {
      opacity: 0;
    }
  }
}
```

この例は必須CSSではなく、対応ブラウザーでのprogressive enhancement用である。動きがなくても情報と操作を失わないことを前提とする。

## JavaScriptアニメーションを追加する場合

CSSだけで扱えないスライドアップ／ダウンには、将来コンポーネントへアニメーションアダプターを渡す方式を検討する。コアへ追加する前に、少なくともAccordionとDropdownの実サイト利用で次を確認する。

- 開始中に逆方向の操作が来た場合は前の処理を中止し、最後の操作を優先する
- 終了中のパネルをフォーカスや送信対象として残さない
- `prefers-reduced-motion`では待ち時間なく完了できる
- `destroy()`で進行中のAnimation、Promise、イベントリスナーを残さない
- アニメーション失敗時もARIA属性、`hidden`、内部状態を最終状態へそろえる
- 処理前イベントのキャンセルと完了イベントの発火順を維持する

これらを満たすまでは公開メソッドを非同期化せず、現在の同期APIを維持する。
