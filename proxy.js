import { NextResponse } from "next/server";

/*
 * Homepage only, for AI agents:
 * - Accept: text/markdown → serve /llms.txt instead of the HTML (far fewer tokens).
 *   no-store so the Hostinger CDN never caches the Markdown and shows it to a person.
 * - Link header (RFC 8288) pointing agents at llms.txt and the MCP server card.
 * - Vary: Accept on both, so caches keep the HTML and Markdown versions apart.
 */
const LINK = '</llms.txt>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

export function proxy(request) {
  const wantsMarkdown = (request.headers.get("accept") || "").includes("text/markdown");
  const res = wantsMarkdown
    ? NextResponse.rewrite(new URL("/llms.txt", request.url))
    : NextResponse.next();
  res.headers.set("Link", LINK);
  res.headers.append("Vary", "Accept");
  if (wantsMarkdown) {
    res.headers.set("Content-Type", "text/markdown; charset=utf-8");
    res.headers.set("Cache-Control", "private, no-store");
  }
  return res;
}

export const config = { matcher: "/" };
