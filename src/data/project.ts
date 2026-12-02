import codeforyamaguchi from "~/assets/projects/codeforyamaguchi.png";
import easyreview from "~/assets/projects/easyreview.png";
import yowin from "~/assets/projects/yowin.png";
import type { Project } from "~/domain/project";

export const projects: Array<Project> = [
  {
    thumbnail: easyreview,
    serviceName: "Easy Review",
    description:
      "日本語話者フレンドリーかつ、初心者エンジニアフレンドリーな UI で、気軽にコードレビューを投稿できるサービスです。",
  },
  {
    thumbnail: codeforyamaguchi,
    serviceName: "山口県公認 新型コロナウイルス感染症対策サイト",
    description:
      "山口県内のコロナウイルスに関する情報をまとめた山口県公認のサイトです。",
  },
  {
    thumbnail: yowin,
    serviceName: "Yowin",
    description:
      "ゲーマー向けのマッチングサービスです。ボタンを 1 クリックするだけで自分と相性のいいプレイヤーとマッチングし Discord でコミュニケーションを取ることができます。",
  },
];
