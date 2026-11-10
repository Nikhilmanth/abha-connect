import { NextResponse } from "next/server";
import { getAbdmGateway } from "@/lib/abdm/gateway";
import { z } from "zod";

const verifyOtpSchema = z.object({
  sessionId: z.string().min(1, "sessionId is required"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const gateway = getAbdmGateway();
    const result = await gateway.verifyOtp(parsed.data.sessionId, parsed.data.otp);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error during OTP verification." },
      { status: 500 }
    );
  }
}
