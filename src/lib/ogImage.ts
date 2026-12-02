import satori from "satori";
import sharp from "sharp";

import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const loadFonts = async () => {
  const dir = join(
    dirname(
      createRequire(import.meta.url).resolve(
        "@fontsource/noto-sans-jp/package.json",
      ),
    ),
    "files",
  );
  const files = (await readdir(dir)).filter((file) =>
    file.endsWith("-700-normal.woff"),
  );
  return Promise.all(
    files.map(async (file) => ({
      name: file,
      data: await readFile(join(dir, file)),
      weight: 700 as const,
      style: "normal" as const,
    })),
  );
};

const fontsPromise = loadFonts();

export const renderOgImage = async ({
  title,
  publishedAt,
}: {
  title: string;
  publishedAt: Date;
}): Promise<Buffer> => {
  const fonts = await fontsPromise;
  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxSizing: "border-box",
          padding: 80,
          backgroundColor: "#fff",
          color: "#333",
          // サブセットごとに同じ name を付けると豆腐になるため、別名で登録して全部を並べる
          fontFamily: fonts.map((font) => font.name).join(", "),
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                display: "block",
                lineClamp: 3,
                fontSize: 64,
                lineHeight: 1.4,
              },
              children: title,
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 24,
                borderTop: "2px solid #d9d9d9",
                fontSize: 28,
              },
              children: [
                { type: "div", props: { children: "Wataru Ono" } },
                {
                  type: "div",
                  props: { children: publishedAt.toISOString().slice(0, 10) },
                },
              ],
            },
          },
        ],
      },
    },
    { width: 1200, height: 630, fonts },
  );
  return sharp(Buffer.from(svg)).png().toBuffer();
};
