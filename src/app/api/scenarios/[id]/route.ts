import { DatabaseConfigError } from "@/db/client";
import { getScenarioById } from "@/db/scenarios";
import { isValidScenarioId } from "@/lib/scenarios/id";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  if (!isValidScenarioId(id)) {
    return Response.json({ error: "Invalid scenario ID." }, { status: 400 });
  }

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return Response.json({ error: "Scenario not found." }, { status: 404 });
    }
    return Response.json({ scenario }, { status: 200 });
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return Response.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }
    return Response.json(
      { error: "Could not retrieve scenario right now." },
      { status: 500 },
    );
  }
}
