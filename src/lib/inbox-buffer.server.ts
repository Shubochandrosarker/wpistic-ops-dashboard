import type { Channel } from "@/lib/desk-store";

/**
 * Inbound Telnyx events — stored in Postgres, scoped to the team desk.
 *
 * This used to be a `Map` on `globalThis`. On a serverless deployment that is
 * not a buffer at all: the webhook POST and the browser's poll routinely land
 * on different (or cold) instances, so inbound messages were silently dropped.
 * The desk row is the shared identity every instance can resolve, so events
 * are written to and read from the database.
 */

export type StoredEvent = {
  id: string;
  at: string;
  kind: "message" | "status";
  channel: Channel;
  direction: "inbound" | "outbound";
  peer: string;
  text: string;
  status: string;
  telnyxId?: string;
  error?: string;
};

const TOKEN = /^[a-f0-9]{32,80}$/i;

type DeskLineRow = {
  id: string;
  telnyx_token: string | null;
  telnyx_public_key: string | null;
  telnyx_number: string | null;
};

/** The desk that owns a webhook token, or null. */
export async function deskForToken(token: string): Promise<DeskLineRow | null> {
  if (!TOKEN.test(token)) return null;
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<DeskLineRow>`
    select id, telnyx_token, telnyx_public_key, telnyx_number
    from desk
    where telnyx_token = ${token}
    limit 1
  `;
  return rows[0] ?? null;
}

/** Recent inbound events for a desk, newest last. */
export async function deskEvents(deskId: string, since?: string): Promise<StoredEvent[]> {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const from = since ? Date.parse(since) : 0;
  const rows = await sql<{
    id: string;
    at: string;
    kind: string;
    channel: string;
    direction: string;
    peer: string;
    text: string;
    status: string;
    telnyx_id: string | null;
    error: string | null;
  }>`
    select id,
      to_char(at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as at,
      kind, channel, direction, peer, text, status, telnyx_id, error
    from telnyx_event
    where desk_id = ${deskId}
      and (extract(epoch from at) * 1000) >= ${from}
    order by at asc
    limit 400
  `;
  return rows.map((row) => ({
    id: row.id,
    at: row.at,
    kind: row.kind === "status" ? "status" : "message",
    channel: row.channel === "whatsapp" ? "whatsapp" : "sms",
    direction: row.direction === "inbound" ? "inbound" : "outbound",
    peer: row.peer,
    text: row.text,
    status: row.status,
    telnyxId: row.telnyx_id ?? undefined,
    error: row.error ?? undefined,
  }));
}

/** Store one inbound event. Duplicates (same id) are ignored. */
async function storeEvent(deskId: string, event: StoredEvent): Promise<void> {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql`
    insert into telnyx_event (
      id, desk_id, at, kind, channel, direction, peer, text, status, telnyx_id, error
    ) values (
      ${event.id}, ${deskId}, ${event.at}, ${event.kind}, ${event.channel},
      ${event.direction}, ${event.peer}, ${event.text}, ${event.status},
      ${event.telnyxId ?? null}, ${event.error ?? null}
    )
    on conflict (id) do nothing
  `;
}

function copyBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

function b64ToBytes(b64: string): Uint8Array {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/").trim();
  const pad = norm + "=".repeat((4 - (norm.length % 4)) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

async function verifySignature(
  rawBody: string,
  signature: string,
  timestamp: string,
  publicKey: string,
): Promise<boolean> {
  const skew = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(skew) || skew > 300) return false;
  const keyBytes = b64ToBytes(publicKey);
  const data = new TextEncoder().encode(`${timestamp}|${rawBody}`);
  const signatureBytes = b64ToBytes(signature);
  const format: "raw" | "spki" = keyBytes.byteLength === 32 ? "raw" : "spki";
  const key = await crypto.subtle.importKey(format, copyBuffer(keyBytes), { name: "Ed25519" }, false, [
    "verify",
  ]);
  return crypto.subtle.verify({ name: "Ed25519" }, key, copyBuffer(signatureBytes), data);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function phoneOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return phoneOf(value[0]);
  const record = asRecord(value);
  if (!record) return "";
  if (typeof record.phone_number === "string") return record.phone_number;
  return "";
}

function textOf(payload: Record<string, unknown>): string {
  if (typeof payload.text === "string" && payload.text.trim()) return payload.text;
  const body = payload.body;
  if (typeof body === "string" && body.trim()) return body;
  const record = asRecord(body);
  if (!record) return "";
  if (typeof record.text === "string" && record.text.trim()) return record.text;
  const nested = asRecord(record.text);
  if (nested && typeof nested.body === "string") return nested.body;
  const template = asRecord(record.template);
  if (template && typeof template.name === "string") return `Template: ${template.name}`;
  if (typeof record.caption === "string") return record.caption;
  if (typeof record.type === "string" && record.type !== "text") return `[${record.type}]`;
  return "";
}

function parseEvent(body: unknown): StoredEvent | null {
  const root = asRecord(body);
  const data = asRecord(root?.data);
  if (!data) return null;
  const eventType = String(data.event_type ?? "");
  const payload = asRecord(data.payload);
  if (!payload) return null;
  const direction = String(payload.direction ?? "").toLowerCase() === "inbound" ? "inbound" : "outbound";
  const type = String(payload.type ?? "").toUpperCase();
  const channel: Channel =
    type === "WHATSAPP" || eventType.includes("whatsapp") || eventType === "message.echo"
      ? "whatsapp"
      : "sms";
  const from = phoneOf(payload.from);
  const to = phoneOf(payload.to);
  const peer = direction === "inbound" ? from : to;
  const toRecord = Array.isArray(payload.to) ? asRecord(payload.to[0]) : asRecord(payload.to);
  const status =
    (toRecord && typeof toRecord.status === "string" && toRecord.status) ||
    (direction === "inbound" ? "received" : "sent");
  const errors = Array.isArray(payload.errors) ? asRecord(payload.errors[0]) : null;
  const error = errors
    ? [errors.title, errors.detail].filter((part) => typeof part === "string" && part).join(" — ")
    : undefined;
  const kind = eventType === "message.finalized" ? "status" : "message";
  const telnyxId = typeof payload.id === "string" ? payload.id : undefined;
  const at = typeof data.occurred_at === "string" ? data.occurred_at : new Date().toISOString();
  const id = typeof data.id === "string" ? data.id : `${telnyxId ?? "evt"}-${at}`;
  return {
    id,
    at,
    kind,
    channel,
    direction,
    peer,
    text: textOf(payload),
    status,
    telnyxId,
    error: error || undefined,
  };
}

/**
 * Accept one Telnyx webhook delivery.
 *
 * The desk is resolved from the URL token, so the signature is checked against
 * the account public key stored on that desk.
 */
export async function acceptWebhook(input: {
  desk: string;
  rawBody: string;
  signature: string | null;
  timestamp: string | null;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (!TOKEN.test(input.desk)) return { ok: false, status: 401, error: "Unknown desk" };
  const desk = await deskForToken(input.desk);
  if (!desk) return { ok: false, status: 401, error: "Unknown desk" };
  const publicKey = desk.telnyx_public_key?.trim();
  if (publicKey) {
    if (!input.signature || !input.timestamp) {
      return { ok: false, status: 401, error: "Missing Telnyx signature" };
    }
    const valid = await verifySignature(
      input.rawBody,
      input.signature,
      input.timestamp,
      publicKey,
    ).catch(() => false);
    if (!valid) return { ok: false, status: 401, error: "Invalid Telnyx signature" };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(input.rawBody);
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON" };
  }
  const event = parseEvent(parsed);
  if (event && (event.peer || event.telnyxId)) {
    await storeEvent(desk.id, event);
  }
  return { ok: true };
}
