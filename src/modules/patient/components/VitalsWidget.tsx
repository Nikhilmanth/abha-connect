"use client";

import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Activity, Heart, Droplets, Wind, TrendingUp, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

// Synthetic timeline vitals data
const vitalsHistory = [
  { date: "Oct 18", systolic: 142, diastolic: 92, heartRate: 78, glucose: 104, spo2: 98 },
  { date: "Oct 20", systolic: 138, diastolic: 88, heartRate: 74, glucose: 108, spo2: 99 },
  { date: "Oct 24", systolic: 136, diastolic: 86, heartRate: 72, glucose: 98, spo2: 98 },
  { date: "Oct 27", systolic: 130, diastolic: 84, heartRate: 70, glucose: 95, spo2: 99 },
  { date: "Oct 30", systolic: 124, diastolic: 82, heartRate: 68, glucose: 96, spo2: 98 },
  { date: "Nov 02", systolic: 122, diastolic: 80, heartRate: 70, glucose: 94, spo2: 99 },
];

type MetricType = "bp" | "hr" | "glucose" | "spo2";

export function VitalsWidget() {
  const [activeMetric, setActiveMetric] = useState<MetricType>("bp");

  const latest = vitalsHistory[vitalsHistory.length - 1];

  return (
    <Card glass className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-700 dark:text-teal-400">
              <Activity className="w-4 h-4" />
            </div>
            <CardTitle>Biometric Vitals & Health Trends</CardTitle>
          </div>
          <CardDescription className="mt-1">
            Aggregated physiological observations recorded across clinical consultations
          </CardDescription>
        </div>

        {/* Metric Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          <Button
            size="sm"
            variant={activeMetric === "bp" ? "primary" : "ghost"}
            onClick={() => setActiveMetric("bp")}
            className="text-xs py-1 h-8"
          >
            Blood Pressure
          </Button>
          <Button
            size="sm"
            variant={activeMetric === "hr" ? "primary" : "ghost"}
            onClick={() => setActiveMetric("hr")}
            className="text-xs py-1 h-8"
          >
            Heart Rate
          </Button>
          <Button
            size="sm"
            variant={activeMetric === "glucose" ? "primary" : "ghost"}
            onClick={() => setActiveMetric("glucose")}
            className="text-xs py-1 h-8"
          >
            Blood Glucose
          </Button>
          <Button
            size="sm"
            variant={activeMetric === "spo2" ? "primary" : "ghost"}
            onClick={() => setActiveMetric("spo2")}
            className="text-xs py-1 h-8"
          >
            SpO2
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-semibold">Blood Pressure</span>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {latest.systolic}/{latest.diastolic}{" "}
            <span className="text-[10px] font-normal text-slate-400">mmHg</span>
          </div>
          <Badge variant="emerald" size="sm" className="mt-1">
            Optimal (122/80)
          </Badge>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-semibold">Resting Pulse</span>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {latest.heartRate} <span className="text-[10px] font-normal text-slate-400">BPM</span>
          </div>
          <Badge variant="teal" size="sm" className="mt-1">
            Normal Rhythm
          </Badge>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-semibold">Fasting Glucose</span>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {latest.glucose} <span className="text-[10px] font-normal text-slate-400">mg/dL</span>
          </div>
          <Badge variant="emerald" size="sm" className="mt-1">
            Normal Fasting
          </Badge>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-semibold">Oxygen (SpO2)</span>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {latest.spo2}%
          </div>
          <Badge variant="emerald" size="sm" className="mt-1">
            Excellent Saturation
          </Badge>
        </div>
      </div>

      {/* Interactive Recharts Graph */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeMetric === "bp" ? (
            <LineChart data={vitalsHistory}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[60, 160]} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15, 23, 42, 0.9)",
                  borderColor: "rgba(30, 41, 59, 0.8)",
                  borderRadius: "0.75rem",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Line
                type="monotone"
                dataKey="systolic"
                name="Systolic BP"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="diastolic"
                name="Diastolic BP"
                stroke="#1E1B4B"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          ) : activeMetric === "hr" ? (
            <LineChart data={vitalsHistory}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15, 23, 42, 0.9)",
                  borderColor: "rgba(30, 41, 59, 0.8)",
                  borderRadius: "0.75rem",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey="heartRate"
                name="Heart Rate (BPM)"
                stroke="#E11D48"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          ) : activeMetric === "glucose" ? (
            <LineChart data={vitalsHistory}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[70, 130]} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15, 23, 42, 0.9)",
                  borderColor: "rgba(30, 41, 59, 0.8)",
                  borderRadius: "0.75rem",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey="glucose"
                name="Blood Glucose (mg/dL)"
                stroke="#F59E0B"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          ) : (
            <LineChart data={vitalsHistory}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[94, 100]} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15, 23, 42, 0.9)",
                  borderColor: "rgba(30, 41, 59, 0.8)",
                  borderRadius: "0.75rem",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey="spo2"
                name="Oxygen Saturation (%)"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
