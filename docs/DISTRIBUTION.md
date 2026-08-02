# Distribution and versioning

## Package contents

`npm run build`は`dist/package`へES Modulesを生成する。公開候補に含めるのは次の内容だけとする。

- `dist/package`のJavaScriptとsource map
- `README.md`
- npmが常に含める`package.json`

サンプル、テスト、開発設定、インラインデザイン用CSSはパッケージへ含めない。ブラウザーで実行するランタイム依存パッケージも持たない。

`html-js-base`は2026年8月2日時点でnpm登録が見つからないため公開名候補とするが、実際の公開まで確保は保証されない。repository、bugs、homepageはGitHubリポジトリに合わせ、`private: false`への独立レビューを完了している。実際の`npm publish`は別途明示的な承認を得るまで行わない。

ライセンスはMIT Licenseとし、`package.json`のSPDX識別子とルートの`LICENSE`へ反映する。未検証環境は既知の制限として明示する。具体的な作業は[Release procedure](./RELEASING.md)に従う。

## Module formats

- ESMのみを提供する
- 一括エントリーとコンポーネント別サブパスを提供する
- default exportは提供しない
- `sideEffects: false`を宣言する
- CommonJS、UMD、グローバル変数版は当面提供しない

`npm run verify:package`では、全export先の生成とimport、メインエントリーから単一コンポーネントを利用した場合のTree Shakingを検証する。

`npm run verify:release`では公開メタデータ、ライセンス、`private`、version同期、CHANGELOGを検証する。`npm run release:check`はこれらを含む全リリース前検証をまとめて実行する。

## Versioning

[Semantic Versioning](https://semver.org/)を基本とする。

- `0.x`期間は、マイナーバージョンで公開APIを変更する可能性がある
- `0.x`でも、可能な限り追加はminor、互換修正はpatchとして扱う
- `1.0.0`以降の破壊的変更はmajorのみで行う
- HTML属性、イベント名、オプション、exportパスも公開APIとして扱う
- 非推奨化と移行期間は[Change and deprecation policy](./CHANGE_POLICY.md)に従う

M5の開発上の基準バージョンは`0.4.0`とする。
