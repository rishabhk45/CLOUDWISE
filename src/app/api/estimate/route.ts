import { estimateWorkload } from "@/lib/calc";
import { validateWorkloadInput } from "@/lib/validation/basic-workload";

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = validateWorkloadInput(body);
  if (!parsed.ok) {
    return Response.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 },
    );
  }

  const estimate = estimateWorkload(parsed.data);
  return Response.json(estimate, { status: 200 });
}
