"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Stethoscope,
  Pill,
  FlaskConical,
  ShieldAlert,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input } from "@/components/ui/FormField";
import { loginAction, demoLoginAction } from "../actions";

export function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [demoRoleLoading, setDemoRoleLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await loginAction({ identifier, password });
      if (result.success && result.redirectUrl) {
        router.push(result.redirectUrl);
      } else {
        setError(result.error || "Authentication failed. Please check credentials.");
      }
    } catch (err) {
      setError("An unexpected error occurred during login.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (
    role: "PATIENT" | "DOCTOR" | "PHARMACIST" | "LAB_TECHNICIAN" | "ADMIN"
  ) => {
    setError(null);
    setDemoRoleLoading(role);

    try {
      const result = await demoLoginAction(role);
      if (result.success && result.redirectUrl) {
        router.push(result.redirectUrl);
      } else {
        setError(result.error || "Failed to launch demo persona.");
      }
    } catch (err) {
      setError("Failed to launch demo session.");
    } finally {
      setDemoRoleLoading(null);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <Card glass className="p-6 sm:p-8 shadow-xl">
        <CardHeader className="p-0 pb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-700 dark:text-teal-400 mx-auto mb-3 shadow-xs">
            <Lock className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-bold">Sign In to ABHA Connect</CardTitle>
          <CardDescription>
            Enter your Email, Phone Number, or 14-digit ABHA ID
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Email, Phone, or ABHA Number" required>
              <div className="relative">
                <Input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@abdm or 91-4821-9042-1102"
                  className="pl-10"
                  required
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </FormField>

            <FormField label="Password" required>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </FormField>

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              size="lg"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          {/* One-Click Demo Mode Quick-Login Strip */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Instant Demo Access (Evaluator Mode)</span>
              </div>
              <Badge variant="saffron" size="sm">
                1-Click Login
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Select any pre-configured persona to test full end-to-end functionality immediately:
            </p>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start text-xs border-teal-200 dark:border-teal-800 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-left"
                isLoading={demoRoleLoading === "PATIENT"}
                leftIcon={<User className="w-3.5 h-3.5 text-teal-600" />}
                onClick={() => handleDemoLogin("PATIENT")}
              >
                Patient
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start text-xs border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-left"
                isLoading={demoRoleLoading === "DOCTOR"}
                leftIcon={<Stethoscope className="w-3.5 h-3.5 text-indigo-600" />}
                onClick={() => handleDemoLogin("DOCTOR")}
              >
                Doctor (HIU)
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start text-xs border-amber-200 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-left"
                isLoading={demoRoleLoading === "PHARMACIST"}
                leftIcon={<Pill className="w-3.5 h-3.5 text-amber-600" />}
                onClick={() => handleDemoLogin("PHARMACIST")}
              >
                Pharmacy
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start text-xs border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left"
                isLoading={demoRoleLoading === "LAB_TECHNICIAN"}
                leftIcon={<FlaskConical className="w-3.5 h-3.5 text-emerald-600" />}
                onClick={() => handleDemoLogin("LAB_TECHNICIAN")}
              >
                Lab Tech
              </Button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-center text-xs border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-300"
              isLoading={demoRoleLoading === "ADMIN"}
              leftIcon={<Shield className="w-3.5 h-3.5" />}
              onClick={() => handleDemoLogin("ADMIN")}
            >
              System Administrator
            </Button>
          </div>

          <div className="text-center pt-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Don&apos;t have an ABHA Number?{" "}
              <Link
                href="/register"
                className="font-semibold text-teal-700 dark:text-teal-400 hover:underline"
              >
                Create ABHA Identity
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
