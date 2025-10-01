const fs = require("fs");
const path = require("path");

const baseUrl = "https://dev-app.ontrackagent.com"; // change to your domain

const staticRoutes = [
  "/",
  "/view_more",
  "/search_result",
  "/payments/success",
  "/faq",
  "/terms-service",
  "/live-videos",
  "/privacy",
  "/find-trainer",
  "/about-us",
  "/contact-us",
  "/blogs",
  "/pricing",
];

const dynamicRoutes = [
  "/channel/[id]",
  "/blogs/[id]",
  "/channel/[id]/playlist/[playListId]",
  "/video/[id]",
];

const generateSitemap = () => {
  const urls = [...staticRoutes, ...dynamicRoutes].map((route) => {
    const cleanedRoute = route.replace(/\[.*?\]/g, "example");
    return `
  <url>
    <loc>${baseUrl}${cleanedRoute}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset 
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
>
${urls.join("\n")}
</urlset>`;

  const filePath = path.join(__dirname, "../public/sitemap.xml");
  fs.writeFileSync(filePath, sitemap);

};

generateSitemap();
