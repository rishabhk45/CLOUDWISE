import { buildClearSessionCookie } from "@/lib/auth/session";
import { jsonError } from "@/lib/security/errors";
import { verifyRequestOrigin } from "@/lib/security/origin";

export async function POST(request: Request): Promise<Response> {
  const originCheck = verifyRequestOrigin(request);
  if (!originCheck.ok) {
    return jsonError(originCheck.error, 403);
  }

  return Response.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildClearSessionCookie(),
        "Cache-Control": "no-store",
      },
    },
  );
}
