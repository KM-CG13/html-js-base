# html-js-base

通常のHTMLへ後付けできる、依存の少ないJavaScript UIモジュール集を目指すプロジェクトです。

フレームワークへ依存せず、既存のHTMLとCSSを尊重しながら、UIの振る舞いとアクセシビリティをES Modulesとして提供します。

## Development status

現在は`0.4.0`の開発版です。当面は実際のサイトで利用しながらコアと公開APIを詰めるため、npm公開を保留し`private: true`を維持します。未検証環境は[Browser support](./docs/BROWSER_SUPPORT.md)に明記しています。

## Development

Node.js 22.13以降を使用します。

```sh
npm install
npm run dev
```

主な確認コマンドは次のとおりです。

```sh
npm run lint
npm run format:check
npm test
npm run build
npm run check
```

## Usage

ページ内の`data-hjb`コンポーネントをまとめて初期化する場合：

```js
import { initAll } from "html-js-base/auto-init";

initAll(document);
```

必要なコンポーネントだけを読み込む場合：

```js
import { initAccordion } from "html-js-base/accordion";

initAccordion(document.querySelector('[data-hjb="accordion"]'));
```

配布パッケージはCSSを含まないため、既存サイトのCSSをそのまま使用できる。

## Documentation

- [Roadmap](./ROADMAP.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Browser support](./docs/BROWSER_SUPPORT.md)
- [Development guide](./docs/DEVELOPMENT.md)
- [API reference](./docs/API.md)
- [Auto initialization](./docs/AUTO_INIT.md)
- [Styling](./docs/STYLING.md)
- [Motion policy](./docs/MOTION.md)
- [Site integration notes](./docs/INTEGRATION.md)
- [Integration pilot](./docs/INTEGRATION_PILOT.md)
- [Parts catalog](./docs/PARTS_CATALOG.md)
- [Distribution and versioning](./docs/DISTRIBUTION.md)
- [Accessibility quality](./docs/ACCESSIBILITY.md)
- [Public surface inventory](./docs/PUBLIC_SURFACE.md)
- [Change and deprecation policy](./docs/CHANGE_POLICY.md)
- [Release checklist](./docs/RELEASE_CHECKLIST.md)
- [Release procedure](./docs/RELEASING.md)
- [Device and assistive technology testing](./docs/DEVICE_TESTING.md)
- [Security policy](./SECURITY.md)
- [Migration guide](./MIGRATION.md)
- [Changelog](./CHANGELOG.md)
- [Accordion](./docs/components/accordion.md)
- [Tabs](./docs/components/tabs.md)
- [Modal](./docs/components/modal.md)
- [Dropdown](./docs/components/dropdown.md)
- [Drawer](./docs/components/drawer.md)
- [Toast](./docs/components/toast.md)
- [Form Validation](./docs/components/form-validation.md)
- [Password Toggle](./docs/components/password-toggle.md)
- [Character Counter](./docs/components/character-counter.md)
- [Conditional Display](./docs/components/conditional-display.md)

## License

[MIT License](./LICENSE)
