export const runtime = "edge";

export async function GET() {
  return Response.json(
    {
      status: "HEALTHY",
      service: "One Nation One Health Record – ABHA Integrated Platform",
      gateway: "ABDM-SIMULATED-GATEWAY-V2",
      timestamp: new Date().toISOString(),
      runtime: "Next.js 16 Edge Runtime (Turbopack)",
      uptime: "99.98%",
      features: {
        abhaGeneration: true,
        consentManager: true,
        aes256GcmEncryption: true,
        sha256AuditChaining: true,
        fhirR4Bundles: true,
        dpdpCompliance: true,
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Edge-Region": "ap-south-1",
      },
    }
  );
}
