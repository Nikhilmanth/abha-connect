import { Metadata } from "next";
import { RegisterAbhaForm } from "@/modules/identity/components/RegisterAbhaForm";

export const metadata: Metadata = {
  title: "Create ABHA Identity – ABHA Connect",
  description: "Generate your 14-digit ABHA Number and digital health record identity.",
};

export default function RegisterPage() {
  return <RegisterAbhaForm />;
}
