import type { BlogPost } from "~/domain/blogPost";
import { getCollection } from "astro:content";

export const getPublishedPosts = async (): Promise<Array<BlogPost>> => {
  const posts = await getCollection(
    "blog",
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return posts.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
};
