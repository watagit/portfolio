import type { APIRoute, GetStaticPaths } from "astro";

import { getPublishedPosts } from "~/data/blogPost";
import type { BlogPost } from "~/domain/blogPost";
import { renderOgImage } from "~/lib/ogImage";

export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: BlogPost }> = async ({ props }) => {
  const png = await renderOgImage(props.post.data);
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
