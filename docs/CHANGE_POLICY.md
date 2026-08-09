# Change and deprecation policy

## Public API

[Public surface inventory](./PUBLIC_SURFACE.md)に記載したJavaScript、importパス、HTML属性、オプション、イベントを公開APIとする。

次は破壊的変更に含む。

- export、メソッド、プロパティ、importパスの削除・改名
- 引数、戻り値、オプションの型や意味の非互換変更
- `data-hjb-*`属性またはイベント名の削除・改名
- 既定値、初期状態、イベント順序の互換性を損なう変更
- 対応ブラウザー範囲の引き上げ

バグ修正により、明らかに文書と異なっていた挙動を直す場合はpatchで行える。ただし影響をCHANGELOGへ記載する。

## Deprecation

`1.0.0`以降に公開APIを廃止する場合は、原則として次の順序を守る。

1. CHANGELOGと移行ガイドで非推奨化を告知する
2. JSDocへ`@deprecated`と代替手段を記載する
3. 少なくとも1つのminorリリースで旧APIを維持する
4. 次のmajorリリースで削除する

ブラウザーコンソールへの警告は、利用サイトのログを汚染するため既定では出さない。移行不能なセキュリティ問題、ブラウザー仕様変更、誤ったアクセシビリティ実装は、通常の猶予を短縮できる。その場合も理由と代替策をCHANGELOGへ記載する。

## Release categories

- patch: 互換性のある修正、文書、テスト
- minor: 互換性のある機能・オプション追加、非推奨化
- major: 公開APIの削除・改名・非互換変更

`0.x`ではSemVer上minorに破壊的変更を含められるが、本プロジェクトは可能な限り上記の移行手順を先行適用する。
