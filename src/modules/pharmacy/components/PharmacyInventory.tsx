"use client";

import React, { useState } from "react";
import { Package, AlertTriangle, CheckCircle2, ArrowUpDown, Search, Filter } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/FormField";

interface InventoryItem {
  id: string;
  name: string;
  genericName: string;
  category: string;
  stock: number;
  unit: string;
  batchNumber: string;
  expiry: string;
  reorderLevel: number;
  status: "IN_STOCK" | "LOW_STOCK" | "CRITICAL";
}

const INVENTORY_DATA: InventoryItem[] = [
  {
    id: "med-1",
    name: "Telmisartan 40mg",
    genericName: "Telmisartan",
    category: "Antihypertensive",
    stock: 450,
    unit: "Tablets",
    batchNumber: "TEL-2026-B101",
    expiry: "2027-10-31",
    reorderLevel: 100,
    status: "IN_STOCK",
  },
  {
    id: "med-2",
    name: "Metformin 500mg SR",
    genericName: "Metformin Hydrochloride",
    category: "Antidiabetic",
    stock: 820,
    unit: "Tablets",
    batchNumber: "MET-2026-A44",
    expiry: "2028-02-28",
    reorderLevel: 200,
    status: "IN_STOCK",
  },
  {
    id: "med-3",
    name: "Atorvastatin 20mg",
    genericName: "Atorvastatin Calcium",
    category: "Lipid-lowering",
    stock: 42,
    unit: "Tablets",
    batchNumber: "ATO-2026-C09",
    expiry: "2027-06-30",
    reorderLevel: 50,
    status: "LOW_STOCK",
  },
  {
    id: "med-4",
    name: "Amoxicillin 500mg",
    genericName: "Amoxicillin Trihydrate",
    category: "Antibiotic",
    stock: 120,
    unit: "Capsules",
    batchNumber: "AMX-2026-D12",
    expiry: "2026-12-31",
    reorderLevel: 80,
    status: "IN_STOCK",
  },
  {
    id: "med-5",
    name: "Paracetamol 650mg",
    genericName: "Acetaminophen",
    category: "Antipyretic / Analgesic",
    stock: 1250,
    unit: "Tablets",
    batchNumber: "PCM-2026-G88",
    expiry: "2028-08-31",
    reorderLevel: 300,
    status: "IN_STOCK",
  },
  {
    id: "med-6",
    name: "Pantoprazole 40mg",
    genericName: "Pantoprazole Sodium",
    category: "Proton Pump Inhibitor",
    stock: 15,
    unit: "Tablets",
    batchNumber: "PAN-2026-E02",
    expiry: "2027-01-31",
    reorderLevel: 60,
    status: "CRITICAL",
  },
];

export function PharmacyInventory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const filteredItems = INVENTORY_DATA.filter((item) => {
    if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.batchNumber.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <Card glass className="p-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Package className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Pharmacy Dispensary Inventory-Lite
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live batch tracking, expiry monitor, and automated ABDM medication catalogue synchronizer.
            </p>
          </div>
          <Badge variant="outline" size="sm">
            {filteredItems.length} Products Tracked
          </Badge>
        </div>

        {/* Filter controls */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <Input
              id="inventory-search"
              placeholder="Search medication name, generic, or batch..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-xs"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-900 dark:text-slate-100"
          >
            <option value="ALL">All Therapeutic Classes</option>
            <option value="Antihypertensive">Antihypertensive</option>
            <option value="Antidiabetic">Antidiabetic</option>
            <option value="Lipid-lowering">Lipid-lowering</option>
            <option value="Antibiotic">Antibiotic</option>
            <option value="Antipyretic / Analgesic">Antipyretic / Analgesic</option>
            <option value="Proton Pump Inhibitor">Proton Pump Inhibitor</option>
          </select>
        </div>

        {/* Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mt-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-2.5 px-4">Medication & Generic</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Batch Number</th>
                <th className="py-2.5 px-4">Expiry Date</th>
                <th className="py-2.5 px-4">Stock Level</th>
                <th className="py-2.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900 dark:text-slate-100">{item.name}</p>
                    <p className="text-[11px] text-slate-400">{item.genericName}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{item.category}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">{item.batchNumber}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{item.expiry}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    {item.stock} {item.unit}
                  </td>
                  <td className="py-3 px-4">
                    {item.status === "IN_STOCK" ? (
                      <Badge variant="teal" size="sm" className="gap-1">
                        <CheckCircle2 className="w-3 h-3" /> In Stock
                      </Badge>
                    ) : item.status === "LOW_STOCK" ? (
                      <Badge variant="saffron" size="sm" className="gap-1">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </Badge>
                    ) : (
                      <Badge variant="destructive" size="sm" className="gap-1">
                        <AlertTriangle className="w-3 h-3" /> Critical Reorder
                      </Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
