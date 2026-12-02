import type { ImageMetadata } from "astro";

export type Project = {
  id: string;
  thumbnail: ImageMetadata;
  serviceName: string;
  description: string;
};
