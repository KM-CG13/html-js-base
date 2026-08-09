# Parts catalog

開発サーバーの`/examples/parts/`は、コンポーネントを実際に操作し、初期HTML、最小CSS、初期化JavaScriptをコピーするためのパーツリストである。各パーツには、data属性、状態属性、JavaScriptオプションなど、挙動を変更する主な箇所も表示する。

## ファイルの責務

| ファイル                        | 責務                                                      |
| ------------------------------- | --------------------------------------------------------- |
| `examples/parts/index.html`     | カタログ画面と、コピー元になる未初期化の`template`        |
| `examples/parts/definitions.js` | パーツ名、検索語、initializer、JavaScript例、変更ポイント |
| `examples/parts/catalog.js`     | templateの複製、プレビュー初期化、検索、コピー、破棄      |
| `examples/parts/catalog.css`    | パーツリスト画面だけのレイアウトと装飾                    |
| `examples/parts/snippets.css`   | プレビューと利用サイトへコピーできるコンポーネント別CSS   |

`catalog.css`は利用サイトへコピーしない。各パーツの「CSSをコピー」は、`snippets.css`の`base`区画と対象コンポーネント区画だけを結合する。

## コピー元とプレビュー

コピー元HTMLは`template[data-part-template]`へ保持する。カタログはtemplateの複製だけをinitializerへ渡すため、自動生成ID、ARIA属性、`hidden`、状態属性がコピー元へ混入しない。

```html
<template data-part-template="accordion">
  <div data-hjb="accordion">...</div>
</template>
```

利用時はコピー後に次をサイトへ合わせる。

- サンプル文言、リンク先、フォームの`action`
- ページ内で一意にする必要がある`id`と対応する`for`
- 色、余白、幅、配置などのデザイン
- data属性による初期状態とオプション
- 外部の開くボタンなど、サイト側イベントの接続

## パーツを追加する

新しいコンポーネントを追加する時は次の4か所を更新する。

1. `index.html`へ同名の`data-part-template`を追加する
2. `definitions.js`へ定義、initializer、変更ポイントを追加する
3. `snippets.css`へ`/* @part {id}:start */`と`/* @part {id}:end */`の区画を追加する
4. `tests/examples/parts-catalog.test.js`で登録数、コピー元、代表操作を更新する

一覧、ナビゲーション、検索対象、コード表示、コピーボタンは定義から自動生成される。カタログ固有の処理を各templateへ追加せず、外部トリガーなどは定義の`mount`関数で接続する。

## CSSの区分

コピーされるCSSは完成済みテーマではなく、次の最小例である。

- `base`: `[hidden]`の表示保証
- コンポーネント区画: 配置、状態の識別、操作に必要な最小表示

Motionはサイトのデザインと描画寸法に依存するため、パーツCSSへ自動的には含めない。[Motion policy](./MOTION.md)のアダプター例を参照して追加する。
