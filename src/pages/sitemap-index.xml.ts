import { getCollection } from "astro:content";

export async function GET({ site }) {
  const base = site?.toString().replace(/\/$/, "") ?? "https://jackyyhhjj.github.io";
  const posts = (await getCollection("blog")).filter((post) => !post.data.draft);
  const urls = [
    { loc: `${base}/`, priority: "1.0" },
    { loc: `${base}/blog/`, priority: "0.8" },
    { loc: `${base}/skill/`, priority: "0.9" },
    ...posts.map((post) => ({
      loc: `${base}/blog/${post.slug}/`,
      priority: "0.7"
    }))
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>
    <loc>${url.loc}</loc>
    <priority>${url.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
}
