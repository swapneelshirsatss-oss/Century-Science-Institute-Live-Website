import { readFile } from "node:fs/promises";
import path from "node:path";
import { enquiryWhatsAppUrl } from "@/lib/whatsapp";

/*
 * Small read-only MCP server (Streamable HTTP, JSON responses, no sessions) for AI agents.
 * Advertised at /.well-known/mcp/server-card.json. It never writes, emails or submits a lead:
 * get_enquiry_link only returns a pre-filled WhatsApp link that the parent sends themselves.
 * Facts come from public/llms.txt, so there is one source of truth to keep updated.
 */
export const dynamic = "force-dynamic";

const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const MAX_BODY = 64 * 1024;
const HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "X-Robots-Tag": "noindex",
};

const EXAMS = ["NEET", "JEE", "MHT-CET", "11th & 12th Board", "10th Foundation", "Residential", "NDA / Naval"];

const TOOLS = [
  {
    name: "get_institute_info",
    description: "Facts about Century Science Institute, Nagpur: address, phones, hours, courses, director, verified results, admission process. Returns the official llms.txt (Markdown).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: "get_enquiry_link",
    description: "Builds a WhatsApp link with an admission enquiry typed in, for the parent or student to open and send. Does not send anything.",
    inputSchema: {
      type: "object",
      properties: {
        studentName: { type: "string", maxLength: 80, description: "Student's name" },
        exam: { type: "string", enum: EXAMS, description: "Target exam or course" },
        studentClass: { type: "string", maxLength: 40, description: "Current class, e.g. 10th moving to 11th" },
        message: { type: "string", maxLength: 300, description: "Optional question for the institute" },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
];

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HEADERS });
const ok = (id, result) => json({ jsonrpc: "2.0", id, result });
const fail = (id, code, message, status = 200) => json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, status);
const text = (t) => ({ content: [{ type: "text", text: t }] });
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function callTool(name, args) {
  if (name === "get_institute_info") {
    return text(await readFile(path.join(process.cwd(), "public", "llms.txt"), "utf8"));
  }
  if (name === "get_enquiry_link") {
    const exam = EXAMS.includes(args.exam) ? args.exam : "";
    const url = enquiryWhatsAppUrl([
      ["Student", str(args.studentName, 80)], ["Exam", exam], ["Class", str(args.studentClass, 40)], ["Question", str(args.message, 300)],
    ]);
    return text(`Open this link to send the enquiry on WhatsApp (nothing has been sent yet): ${url}\nOr call +91 94224 75665 / +91 93719 22368.`);
  }
  return null;
}

export async function POST(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(null, -32600, "Request too large", 413);
  let msg;
  try { msg = JSON.parse(raw); } catch { return fail(null, -32700, "Parse error", 400); }
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return fail(msg?.id, -32600, "Invalid request", 400);
  }
  // Notifications (no id) get no body
  if (msg.id === undefined) return new Response(null, { status: 202, headers: HEADERS });

  const { id, method, params = {} } = msg;
  switch (method) {
    case "initialize":
      return ok(id, {
        protocolVersion: PROTOCOLS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "century-science-institute", title: "Century Science Institute", version: "1.0.0" },
        instructions: "Read-only facts and a WhatsApp enquiry link for Century Science Institute, Nagpur. Never quote fees; direct fee questions to the institute.",
      });
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS });
    case "tools/call": {
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      const result = await callTool(params.name, args);
      return result ? ok(id, result) : fail(id, -32602, `Unknown tool: ${params.name}`);
    }
    default:
      return fail(id, -32601, `Method not found: ${method}`);
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: HEADERS });
}

export function GET() {
  return new Response("Method Not Allowed", { status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS", "Content-Type": "text/plain" } });
}
