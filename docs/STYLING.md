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

## 最小CSS例

[examples/minimal.css](../examples/minimal.css)に、次の要素だけを含むコピー用の例を用意している。

- `hidden`の保証
- Dropdownの基準位置
- Drawerの右寄せ
- Dialogの背景
- Toast領域の固定位置
- フォームエラーの最小表示

このファイルは配布物へ含めず、必要な規則だけをサイトのCSSへコピーして使う。
