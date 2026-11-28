/*
 * robots.txt as a route handler, because Next's robots.js metadata cannot output the
 * Content-Signal line (contentsignals.org) that agent scanners look for.
 *
 * Set NOINDEX=1 in the hosting environment for any preview or temporary domain
 * (e.g. a Hostinger temporary URL). That blocks crawling, so the staging copy never
 * competes with centuryscienceinstitute.in in Google. Leave NOINDEX unset on the real domain.
 */
const NOINDEX = process.env.NOINDEX === "1" || process.env.NOINDEX === "true";

const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "cohere-ai",
];

// ai-train=yes on purpose: the AI crawlers above are allowed, and the institute wants AI assistants to know it.
const SIGNAL = "Content-Signal: search=yes, ai-input=yes, ai-train=yes";

function body() {
  if (NOINDEX) return "User-Agent: *\nDisallow: /\n";
  const blocks = [
    `User-Agent: *\n${SIGNAL}\nAllow: /\nDisallow: /api/`,
    ...AI_CRAWLERS.map((ua) => `User-Agent: ${ua}\n${SIGNAL}\nAllow: /\nAllow: /llms.txt\nAllow: /llms-full.txt\nDisallow: /api/`),
  ];
  return `${blocks.join("\n\n")}\n\nHost: https://centuryscienceinstitute.in\nSitemap: https://centuryscienceinstitute.in/sitemap.xml\n`;
}

export function GET() {
  return new Response(body(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
