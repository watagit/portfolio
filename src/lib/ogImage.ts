import satori from "satori";
import sharp from "sharp";

import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const loadFonts = async () => {
  const dir = join(
    dirname(
      createRequire(import.meta.url).resolve(
        "@fontsource/zen-kaku-gothic-new/package.json",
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
}: {
  title: string;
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
          backgroundColor: "#f3efe6",
          color: "#2a2723",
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
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 28,
                borderTop: "1px solid #cdc4b4",
                fontSize: 28,
                letterSpacing: 6,
              },
              children: [
                { type: "div", props: { children: "Wataru Ono" } },
                {
                  // 落款印
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 64,
                      height: 64,
                      border: "4px solid #a3412a",
                      color: "#a3412a",
                      fontSize: 20,
                      letterSpacing: 1,
                      lineHeight: 1,
                      textAlign: "center",
                      transform: "rotate(-3deg)",
                    },
                    children: [
                      { type: "div", props: { children: "WA" } },
                      { type: "div", props: { children: "ON" } },
                    ],
                  },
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
