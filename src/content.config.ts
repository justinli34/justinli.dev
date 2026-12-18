import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./blog" }),
    schema: z.object({ title: z.string(), date: z.iso.date(), description: z.string().optional() }),
  }),
};
