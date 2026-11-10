import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  HeartPulse,
  User,
  LogOut,
  Shield,
  Activity,
  Building2,
  FileText,
  Lock,
} from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { logoutAction } from "@/modules/identity/actions";

const ROLE_ICONS: Record<string, React.ReactNode> = {
  PATIENT: <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />,
  DOCTOR: <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
  PHARMACIST: <Building2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
  LAB_TECHNICIAN: <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
  ADMIN: <Lock className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
};

const ROLE_BADGE_VARIANTS: Record<string, "teal" | "indigo" | "saffron" | "emerald" | "destructive"> = {
  PATIENT: "teal",
  DOCTOR: "indigo",
  PHARMACIST: "saffron",
  LAB_TECHNICIAN: "emerald",
  ADMIN: "destructive",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Dashboard Top Navigation */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-700 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-teal-900/20">
                <HeartPulse className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-slate-100 tracking-tight">
                ABHA Connect
              </span>
            </Link>

            <Badge
              variant={ROLE_BADGE_VARIANTS[session.role] || "default"}
              size="sm"
              className="flex items-center gap-1.5"
            >
              {ROLE_ICONS[session.role]}
              <span>{session.role.replace("_", " ")} PORTAL</span>
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {session.name}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {session.abhaAddress || session.email || session.phone}
              </span>
            </div>

            <form action={logoutAction}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="text-xs"
                leftIcon={<LogOut className="w-3.5 h-3.5 text-slate-500" />}
              >
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Role Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
