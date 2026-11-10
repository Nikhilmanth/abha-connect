import { describe, it, expect } from "vitest";
import { MockAbdmGateway } from "@/lib/abdm/gateway";

describe("ABDM Gateway Simulation", () => {
  const gateway = new MockAbdmGateway();

  it("should generate a 14-digit ABHA number adhering to XX-XXXX-XXXX-XXXX format", () => {
    const abha = gateway.generateAbhaNumber();
    expect(abha).toMatch(/^91-\d{4}-\d{4}-\d{4}$/);
    const rawDigits = abha.replace(/-/g, "");
    expect(rawDigits).toHaveLength(14);
  });

  it("should generate an ABDM virtual address conforming to name@abdm format", () => {
    const address = gateway.generateAbhaAddress("Rahul Sharma");
    expect(address).toMatch(/^rahulsharma\d{3}@abdm$/);
  });

  it("should sanitize non-alphanumeric characters in ABHA addresses", () => {
    const address = gateway.generateAbhaAddress("Dr. Rajesh Varma #1");
    expect(address).toMatch(/^drrajeshvarma1\d{3}@abdm$/);
  });
});
