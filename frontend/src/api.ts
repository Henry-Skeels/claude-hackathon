/**
 * API client — all backend calls go through here.
 * Each function matches one FastAPI endpoint.
 */

import type {
  ChatRequest,
  ChatResponse,
  ExpandNodeRequest,
  ExpandNodeResponse,
  GenerateTreeRequest,
  GenerateTreeResponse,
  NodeDetailsRequest,
  NodeDetailsResponse,
  SkillGapRequest,
  SkillGapResponse,
} from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function post<TReq, TRes>(path: string, body: TReq): Promise<TRes> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<TRes>;
}

export function generateTree(req: GenerateTreeRequest) {
  return post<GenerateTreeRequest, GenerateTreeResponse>(
    "/api/generate-tree",
    req
  );
}

export function getNodeDetails(req: NodeDetailsRequest) {
  return post<NodeDetailsRequest, NodeDetailsResponse>(
    "/api/node-details",
    req
  );
}

export function getSkillGap(req: SkillGapRequest) {
  return post<SkillGapRequest, SkillGapResponse>("/api/skill-gap", req);
}

export function sendChatMessage(req: ChatRequest) {
  return post<ChatRequest, ChatResponse>("/api/chat", req);
}

export function expandNode(req: ExpandNodeRequest) {
  return post<ExpandNodeRequest, ExpandNodeResponse>("/api/expand-node", req);
}
