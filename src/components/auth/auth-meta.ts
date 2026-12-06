export function accountHead(title: string, description: string) {
  return { meta: [
    { title: `${title} — Digi Tactics` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Digi Tactics` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] };
}