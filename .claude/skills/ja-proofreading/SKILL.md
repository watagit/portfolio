---
name: ja-proofreading
license: MIT
description: |
  ブログ記事（src/content/blog/**/*.md）の日本語を、リポジトリの textlint 設定で校正する。
  「校正して」「textlint でチェックして」「誤字や表記ゆれを見て」「記事をレビューして」と言われたとき、
  またはブログ記事を書いた・直した後の仕上げに使う。指摘は日本語で報告する。
metadata:
  based-on: https://claudskills.com/skills/ja-proofreading/SKILL.md
---

# ブログ記事の日本語校正（textlint）

ルールはリポジトリの `.textlintrc.json` に従う。設定を変えたいときはこのファイルを編集し、skill 側に別の設定を持たない。

使っているプリセット:

- textlint-rule-preset-ja-technical-writing（文の長さ、読点の数、ら抜き、文体の統一など）
- textlint-rule-preset-japanese（一般的な日本語ルール）
- textlint-rule-preset-ja-spacing（全角と半角の間のスペース）

## 手順

### 1. textlint を実行する

```bash
pnpm lint:text                                    # すべての記事
pnpm exec textlint src/content/blog/<slug>/index.md  # 1 記事だけ
```

機械的に直せる指摘だけ自動修正するときは `pnpm exec textlint --fix <file>` を使う。ただし助詞の重複や長い文の分割など、文意が変わりうる指摘は手で直す。

### 2. 口語の縮約形を確認する

textlint は縮約形を拾わないので、grep で補う。コードブロック、引用、URL 内のヒットは除外する。

```bash
grep -n "てた\b\|てる\b\|てく\b\|でた\b\|でる\b\|ちゃ\|じゃ\|なきゃ" <file>
```

| 縮約形 | 正式形 | 例 |
|--------|--------|-----|
| 〜てた | 〜ていた | 「作業をしてたのですが」→「作業をしていたのですが」 |
| 〜てる | 〜ている | 「確認してる」→「確認している」 |
| 〜てく | 〜ていく | 「進めてく」→「進めていく」 |
| 〜ちゃ | 〜ては | 「やっちゃいけない」→「やってはいけない」 |
| 〜なきゃ | 〜なければ | 「直さなきゃ」→「直さなければ」 |

ブログはくだけた文体を許容しているので、縮約形は指摘にとどめ、直すかは書き手に確認する。

### 3. 日本語で報告する

```
## 校正結果: <ファイル名>

- 指摘件数: X件

**10行目: 「〇〇〇」**
- ルール: `preset-ja-technical-writing/no-doubled-joshi`
- 問題: 同じ助詞「で」が連続しています
- 修正案: 「〜で〜で」→「〜を使って〜で」
```

修正した場合は、機械的に直したものと、判断が必要だったものを分けて伝える。

## 注意

- コードブロック内はチェックされない。
- リンクや URL を含む文が「長すぎる」と出たら誤検知なので無視してよい。
- AI が加筆した文章の不自然さは textlint では拾えない。その確認には `stop-ai-slop-jp` を使う。
