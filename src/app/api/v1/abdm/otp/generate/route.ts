import { NextResponse } from "next/server";
import { getAbdmGateway } from "@/lib/abdm/gateway";
import { z } from "zod";

const generateOtpSchema = z.object({
  identifier: z.string().min(3, "Identifier is required"),
  purpose: z.string().default("LOGIN"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = generateOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request payload" },
        { status: 400 }
      );
    }

    const gateway = getAbdmGateway();
    const result = await gateway.sendOtp(parsed.data.identifier, parsed.data.purpose);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error while generating OTP." },
      { status: 500 }
    );
  }
}
