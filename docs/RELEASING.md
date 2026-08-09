# Release procedure

この手順はnpmへ公開する直前の確認用である。`npm publish`、Git tag、GitHub Releaseの作成は外部状態を変更するため、明示的な承認を得てから個別に行う。

## Current state

| 項目                 | 状態                                                                        |
| -------------------- | --------------------------------------------------------------------------- |
| package name         | `html-js-base`（2026-08-02時点でnpm登録なし。公開までの確保は保証されない） |
| version              | `0.4.0`                                                                     |
| repository           | `https://github.com/KM-CG13/html-js-base`                                   |
| module format        | ESM only                                                                    |
| runtime dependencies | なし                                                                        |
| source map           | 公開する                                                                    |
| license              | MIT                                                                         |
| npm publishing       | 保留（`private: true`）                                                     |

## Deferred publication

現段階では利用者がプロジェクト所有者に限られるため、npm公開よりも実利用を通じたコアAPIの改善を優先する。この文書と公開ゲートは、複数プロジェクトでの配布や外部利用が必要になった時点で再利用する。

## When publication resumes

1. 未検証ブラウザーと支援技術が既知の制限として公開資料に残っていることを確認する
2. `private: true`を`private: false`へ変更する独立レビューを行う
3. `npm run release:check`と`npm publish --dry-run`を実行する
4. 実際の公開は明示的な承認を得てから行う

## Local release gate

```sh
npm ci
npm run release:check
```

`release:check`はlint、format、全テスト、ビルド、アクセシビリティとキーボード回帰、runtime audit、メタデータ、tarball内容を確認する。ライセンス不備、`LICENSE`なし、`private: true`のいずれかが残っている場合は意図的に失敗する。

`prepublishOnly`から同じゲートを実行するため、確認を省略した`npm publish`は成功しない。`prepack`は配布用ES Modulesを再ビルドし、exportとTree Shakingを検証する。

## Initial publication

初回公開時はnpmアカウントの2要素認証を有効にし、作業ツリー、version、CHANGELOG、tarballを最終確認してから手動で公開する。

```sh
npm login
npm run release:check
npm publish
```

公開後にnpm上のパッケージ内容、README、repositoryリンクを確認し、対応するGit tagとGitHub Releaseを作成する。

## Future trusted publishing

初回公開後は長期npm tokenを保存せず、GitHub Actionsとnpm trusted publishing（OIDC）を利用する。公開workflowは、npm側でrepositoryとworkflow名を登録してから別変更として追加する。trusted publishingにはGitHub Actionsの`id-token: write`、npm CLI 11.5.1以降、Node.js 22.14.0以降が必要になる。

## References

- [npm: Creating and publishing unscoped public packages](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/)
- [npm: Trusted publishing](https://docs.npmjs.com/trusted-publishers/)
- [GitHub Actions: Building and testing Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
