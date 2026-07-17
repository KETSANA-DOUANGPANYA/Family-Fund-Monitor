import { z } from "zod";
import {
  adminContributorSchema,
  apiErrorSchema,
  transactionSchema,
  type AdminContributor,
  type NewTransactionInput,
  type Transaction
} from "../types/api";
import type { AdminSession } from "../hooks/useAdminAuth";

const baseUrl = import.meta.env.VITE_PUBLIC_API_BASE_URL?.trim();

export class AdminApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "AdminApiError";
  }
}

async function postAction<T>(action: string, session: AdminSession, body: object, schema: z.ZodType<T>): Promise<T> {
  if (!baseUrl || baseUrl.includes("REPLACE_ME")) {
    throw new AdminApiError("NOT_CONFIGURED", "ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ API ສຳລັບຜູ້ດູແລລະບົບ");
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}?action=${action}`, {
      // text/plain (not application/json) avoids a CORS preflight that Apps Script
      // Web Apps cannot answer; the body is still JSON, parsed manually server-side.
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...body, username: session.username, password: session.password })
    });
  } catch {
    throw new AdminApiError("NETWORK_ERROR", "ບໍ່ສາມາດເຊື່ອມຕໍ່ໄດ້ ກະລຸນາລອງໃໝ່");
  }

  const payload: unknown = await response.json();
  const record = payload as { success?: boolean };
  if (!record.success) {
    const parsed = apiErrorSchema.safeParse(payload);
    const code = parsed.success ? (parsed.data.error.code ?? "UNKNOWN") : "UNKNOWN";
    const message = parsed.success ? (parsed.data.error.message ?? "Request failed") : "Request failed";
    throw new AdminApiError(code, message);
  }

  return schema.parse((payload as { data: unknown }).data);
}

export function verifyAdminSession(session: AdminSession): Promise<AdminContributor[]> {
  return postAction("listContributorsAdmin", session, {}, adminContributorSchema.array());
}

export function addTransaction(session: AdminSession, input: NewTransactionInput): Promise<Transaction> {
  return postAction("addTransaction", session, input, transactionSchema);
}

export function listContributorsAdmin(session: AdminSession): Promise<AdminContributor[]> {
  return postAction("listContributorsAdmin", session, {}, adminContributorSchema.array());
}
