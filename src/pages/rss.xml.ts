import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { SITE } from "@/consts";
import { getPosts } from "@/utils/posts";

export const GET: APIRoute = async ({ site }) =>
  rss({ ...SITE, site: site ?? "https://justinli.dev", items: await getPosts() });
