"use client";

import { useEffect } from "react";
import { enquiryWhatsAppUrl } from "@/lib/whatsapp";

/*
 * WebMCP tool for in-browser AI agents (navigator.modelContext). It only builds the
 * pre-filled WhatsApp link; the parent still presses Send, and nothing is posted to
 * /api/inquiry/, so an agent can never log a lead on its own.
 */
export default function WebMcpTools() {
  useEffect(() => {
    const mc = navigator.modelContext;
    if (!mc?.registerTool) return;
    const name = "request_admission_enquiry";
    try {
      mc.registerTool({
        name,
        description: "Prepare an admission enquiry to Century Science Institute, Nagpur (JEE, NEET, MHT-CET, 11th-12th coaching). Returns a WhatsApp link with the enquiry typed in; the user sends it. Does not submit anything.",
        inputSchema: {
          type: "object",
          properties: {
            studentName: { type: "string", description: "Student's name" },
            exam: { type: "string", description: "Target exam or course, e.g. NEET, JEE, MHT-CET" },
            studentClass: { type: "string", description: "Current class, e.g. 10th moving to 11th" },
            message: { type: "string", description: "Optional question for the institute" },
          },
        },
        annotations: { readOnlyHint: true },
        execute: async ({ studentName, exam, studentClass, message } = {}) => {
          const url = enquiryWhatsAppUrl([["Student", studentName], ["Exam", exam], ["Class", studentClass], ["Question", message]]);
          return { content: [{ type: "text", text: `Open this link to send the enquiry on WhatsApp (not sent yet): ${url}` }] };
        },
      });
    } catch {
      return; // already registered (e.g. React strict-mode double run)
    }
    return () => { try { mc.unregisterTool?.(name); } catch {} };
  }, []);
  return null;
}
