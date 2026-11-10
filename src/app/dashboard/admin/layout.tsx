import React from "react";

export default function AdminDashboardLayout({
  children,
  analytics,
  audit,
  status,
}: {
  children: React.ReactNode;
  analytics: React.ReactNode;
  audit: React.ReactNode;
  status: React.ReactNode;
}) {
  return (
    <div className="space-y-8">
      {/* Top Banner and Overview from base page */}
      {children}

      {/* Parallel Route Slots Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {analytics}
          {audit}
        </div>
        <div className="space-y-6">
          {status}
        </div>
      </div>
    </div>
  );
}
