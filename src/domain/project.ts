import type { ImageMetadata } from "astro";

export type Project = {
  thumbnail: ImageMetadata;
  serviceName: string;
  description: string;
};
