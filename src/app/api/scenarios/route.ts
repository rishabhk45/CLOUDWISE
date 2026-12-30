import { DatabaseConfigError, isDatabaseConfigured } from "@/db/client";
import { createScenario, listScenarioSummaries } from "@/db/scenarios";
import { estimateWorkload } from "@/lib/calc";
import { validateWorkloadInput } from "@/lib/validation/basic-workload";

export async function GET(): Promise<Response> {
  if (!isDatabaseConfigured()) {
    return Response.json(
      {
        error:
          "Scenario storage is unavailable because DATABASE_URL is not configured.",
        scenarios: [],
      },
      { status: 503 },
    );
  }

  try {
    const scenarios = await listScenarioSummaries(50);
    return Response.json({ scenarios }, { status: 200 });
  } catch {
    return Response.json(
      { error: "Failed to load saved scenarios. Please try again." },
      { status: 500 },
    );
  }
}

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

  try {
    const estimate = estimateWorkload(parsed.data);
    const saved = await createScenario(parsed.data, estimate);
    return Response.json(
      {
        id: saved.id,
        url: `/scenario/${saved.id}`,
        scenario: saved,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return Response.json(
        { error: "Saving scenarios requires DATABASE_URL (Neon Postgres)." },
        { status: 503 },
      );
    }
    return Response.json(
      { error: "Could not save scenario right now. Please try again." },
      { status: 500 },
    );
  }
}
