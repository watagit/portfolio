# portfolio

[onwtr.dev](https://onwtr.dev) のソースコードです。Astro と Tailwind CSS で作った静的サイトで、トップページのプロフィールと `/blog` のブログがあります。Vercel にデプロイしています。

## 開発

Node.js は `.nvmrc` のバージョン、パッケージマネージャは pnpm を使います。

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # dist/ に出力
pnpm lint     # Biome / markuplint / tsc
```

## 構成

- `src/data/` にプロフィールの内容 (経歴・学歴・プロジェクト・SNS) があり、表示内容の変更はここを編集します
- ブログ記事は `src/content/blog/` に Markdown で置きます。frontmatter の項目は `src/content.config.ts` で定義しています
- `src/domain/` にそのデータの型、`src/component/` に表示コンポーネントがあります
- 画像は `src/assets/` に置き、`astro:assets` で webp に変換して配信します

## アクセス解析

[Vercel Web Analytics](https://vercel.com/docs/analytics) で全ページの閲覧数を計測しています。記事ごとの閲覧数は Vercel ダッシュボードの Analytics の Pages で確認できます。計測には、Vercel のプロジェクト側で Web Analytics を有効にしておく必要があります。

## テスト

Vercel の Preview デプロイに対して Playwright + Argos でビジュアルリグレッションテストを実行します。詳細は [docs/visual-regression-testing.md](docs/visual-regression-testing.md) を参照してください。
