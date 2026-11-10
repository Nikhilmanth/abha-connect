import { Metadata } from "next";
import { LoginForm } from "@/modules/identity/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In – ABHA Connect",
  description: "Secure role-based login to the ABHA Connect health platform.",
};

export default function LoginPage() {
  return <LoginForm />;
}
