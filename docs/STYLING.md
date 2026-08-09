# Styling

html-js-baseの配布パッケージにはCSSを含めない。既存サイトのHTMLとデザインへ振る舞いだけを追加し、クラス名や見た目を強制しないためである。

## CSSなしで使う

Accordion、Tabs、フォーム機能などは、ブラウザー標準の`hidden`、`dialog`、フォーム部品だけでも動作する。既存サイト側で`[hidden]`の表示規則を上書きしている場合は、非表示状態を守る規則を追加する。

```css
[hidden] {
  display: none !important;
}
```

Dropdownの配置、Drawerの位置、Toastの固定表示など、レイアウトに関わる部分は利用側のCSSで定義する。

## 状態をスタイルする

見た目に状態が必要なコンポーネントは、コンポーネント固有の状態属性を反映する。ARIA属性や`hidden`はアクセシビリティと表示制御に使い、サイト固有の装飾には状態属性を利用できる。

```css
[data-hjb-accordion-state="open"] > h2 {
  font-weight: 700;
}

[data-hjb-dropdown-state="open"] [data-hjb-dropdown-trigger] {
  background: Canvas;
}
```

利用できる属性と値は[Public surface inventory](./PUBLIC_SURFACE.md)にまとめている。アニメーションの現在の制約と今後の方針は[Motion policy](./MOTION.md)を参照する。

## 最小CSS例

[examples/minimal.css](../examples/minimal.css)に、次の要素だけを含むコピー用の例を用意している。

- `hidden`の保証
- Dropdownの基準位置
- Drawerの右寄せ
- Dialogの背景
- Toast領域の固定位置
- フォームエラーの最小表示

このファイルは配布物へ含めず、必要な規則だけをサイトのCSSへコピーして使う。
