import { NextResponse } from "next/server";
import { getAbdmGateway } from "@/lib/abdm/gateway";
import { getSession } from "@/lib/auth/session";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    if (!query || query.trim().length < 3) {
      return NextResponse.json(
        { error: "Search query must be at least 3 characters." },
        { status: 400 }
      );
    }

    const gateway = getAbdmGateway();
    const patient = await gateway.searchPatient(query);

    if (!patient) {
      return NextResponse.json({ error: "No patient found with provided identifier." }, { status: 404 });
    }

    return NextResponse.json(patient);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error during patient discovery." },
      { status: 500 }
    );
  }
}
