import rss from "@astrojs/rss";
import { getPosts, SITE } from "@/site";

export const GET = async () => rss({ ...SITE, site: import.meta.env.SITE, items: await getPosts() });
