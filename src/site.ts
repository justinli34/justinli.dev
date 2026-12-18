import { getCollection } from "astro:content";

export const SITE = {
  title: "Justin Li",
  description:
    "Justin Li is a CS student at UBC interested in AI and distributed systems. Writing on AI, consciousness, and software.",
};

function excerpt(body = "") {
  const [paragraph] = body.trim().split(/\n\s*\n/, 1);
  const text = paragraph
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length <= 160 ? text : `${text.slice(0, 159).replace(/ [^ ]*$/, "")}…`;
}

export async function getPosts() {
  const posts = await getCollection("blog");
  posts.sort((a, b) => b.data.date.localeCompare(a.data.date));
  return posts.map((entry) => {
    const pubDate = new Date(entry.data.date);
    const displayDate = pubDate.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
    const link = `/blog/${encodeURIComponent(entry.id)}/`;
    const description = entry.data.description || excerpt(entry.body);
    return { entry, ...entry.data, link, description, pubDate, displayDate };
  });
}
