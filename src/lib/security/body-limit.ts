import { INPUT_LIMITS } from "@/config/cloudwise";

export type ReadJsonResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; error: string };

/**
 * Safely read and parse a JSON request body while enforcing a hard byte limit.
 * Prevents oversized payloads from exhausting serverless memory.
 */
export async function readBoundedJson(
  request: Request,
  maxBytes: number = INPUT_LIMITS.maxRequestBodyBytes,
): Promise<ReadJsonResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: `Request body exceeds the ${maxBytes}-byte limit.`,
      };
    }
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, error: "Could not read request body." };
  }

  const actualBytes = new TextEncoder().encode(text).byteLength;
  if (actualBytes > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: `Request body exceeds the ${maxBytes}-byte limit.`,
    };
  }

  if (!text.trim()) {
    return { ok: false, status: 400, error: "Request body cannot be empty." };
  }

  try {
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON request body." };
  }
}
