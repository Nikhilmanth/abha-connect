"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  User,
  Phone,
  Calendar,
  MapPin,
  Lock,
  ArrowRight,
  KeyRound,
  CheckCircle2,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Select } from "@/components/ui/FormField";
import { registerAbhaAction } from "../actions";

export function RegisterAbhaForm() {
  const router = useRouter();

  // Form states
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER">("MALE");
  const [dateOfBirth, setDateOfBirth] = useState("1996-05-12");
  const [bloodGroup, setBloodGroup] = useState("B+");
  const [phone, setPhone] = useState("9876543210");
  const [simulatedAadhaar, setSimulatedAadhaar] = useState("123456789012");
  const [district, setDistrict] = useState("Jalandhar");
  const [state, setState] = useState("Punjab");
  const [pincode, setPincode] = useState("144001");
  const [password, setPassword] = useState("demo123");

  // OTP flow simulation
  const [otpStep, setOtpStep] = useState<"FORM" | "OTP">("FORM");
  const [enteredOtp, setEnteredOtp] = useState("123456");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProceedToOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !dateOfBirth) {
      setError("Please fill in all required demographic details.");
      return;
    }
    setError(null);
    setOtpStep("OTP");
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (enteredOtp !== "123456") {
      setError("Incorrect simulated OTP. Please use 123456 for demo verification.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerAbhaAction({
        name,
        gender,
        dateOfBirth,
        bloodGroup,
        phone,
        simulatedAadhaar,
        district,
        state,
        pincode,
        password,
      });

      if (result.success && result.redirectUrl) {
        router.push(result.redirectUrl);
      } else {
        setError(result.error || "Failed to create ABHA identity.");
      }
    } catch (err) {
      setError("An unexpected error occurred during registration.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      <Card glass className="p-6 sm:p-8 shadow-xl">
        <CardHeader className="p-0 pb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-700 dark:text-teal-400 mx-auto mb-3 shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-bold">Create ABHA Identity</CardTitle>
          <CardDescription>
            Ayushman Bharat Health Account (Simulated Registration)
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {otpStep === "FORM" ? (
            <form onSubmit={handleProceedToOtp} className="space-y-4">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Aadhaar Verification Simulated:</strong> Enter any synthetic 12-digit number. Never input actual government Aadhaar credentials.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Full Name" required>
                  <div className="relative">
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="pl-10"
                      required
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  </div>
                </FormField>

                <FormField label="Gender" required>
                  <Select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as "MALE" | "FEMALE" | "OTHER")}
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </Select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Date of Birth" required>
                  <div className="relative">
                    <Input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="pl-10"
                      required
                    />
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  </div>
                </FormField>

                <FormField label="Blood Group">
                  <Select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </Select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Mobile Number" required>
                  <div className="relative">
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="pl-10"
                      required
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  </div>
                </FormField>

                <FormField label="Simulated Aadhaar (12-Digits)">
                  <Input
                    value={simulatedAadhaar}
                    onChange={(e) => setSimulatedAadhaar(e.target.value)}
                    placeholder="12 digits"
                    maxLength={12}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <FormField label="District" required>
                  <Input
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="District"
                    required
                  />
                </FormField>
                <FormField label="State" required>
                  <Input
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    required
                  />
                </FormField>
                <FormField label="Pincode" required>
                  <Input
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode"
                    maxLength={6}
                    required
                  />
                </FormField>
              </div>

              <FormField label="Create Password" required>
                <div className="relative">
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="pl-10"
                    required
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full mt-2"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Continue to Simulated OTP Verification
              </Button>
            </form>
          ) : (
            <form onSubmit={handleFinalSubmit} className="space-y-4">
              <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Demographic Profile Ready</span>
                </div>
                <p>
                  A simulated OTP was dispatched to <strong>+91-{phone}</strong>.
                </p>
                <div className="p-2 rounded bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800/80 font-mono text-center font-bold text-teal-800 dark:text-teal-300">
                  Demo Simulated OTP: 123456
                </div>
              </div>

              <FormField label="Enter 6-Digit OTP" required>
                <div className="relative">
                  <Input
                    type="text"
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    placeholder="123456"
                    className="pl-10 font-mono text-center text-lg tracking-widest"
                    maxLength={6}
                    required
                  />
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </FormField>

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOtpStep("FORM")}
                  className="w-1/3"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-2/3"
                  isLoading={isLoading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Generate ABHA ID
                </Button>
              </div>
            </form>
          )}

          <div className="text-center pt-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Already have an ABHA Number?{" "}
              <Link
                href="/login"
                className="font-semibold text-teal-700 dark:text-teal-400 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
