import { getSessionFromRequest } from "@/lib/auth/session";

export async function GET(request: Request): Promise<Response> {
  const session = getSessionFromRequest(request);
  return Response.json(
    {
      authenticated: Boolean(session),
      email: session?.email ?? null,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
