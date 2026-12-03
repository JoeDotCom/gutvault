"use client";

import { useLogs } from "@/shared/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Activity } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  bleedingAssociation,
  buildDays,
  hasAnorectalData,
  summarizeWindow,
  weeklyTrend,
} from "@/shared/lib/anorectal-stats";

const COLORS = {
  bleeding: "#ef4444",
  protrusion: "#f59e0b",
  straining: "#3b82f6",
} as const;

export function AnorectalTrends() {
  const logs = useLogs();
  const t = useTranslations("dashboard.anorectalTrends");

  const stats = useMemo(() => {
    if (!logs || !hasAnorectalData(logs)) return null;
    const now = new Date();
    const days = buildDays(logs);
    return {
      summary: summarizeWindow(days, now, 30),
      weekly: weeklyTrend(days, now, 8).map((w) => ({
        ...w,
        label: format(parseISO(w.weekStart), "MMM d"),
      })),
      strainingAssoc: bleedingAssociation(days, "straining"),
      hardStoolAssoc: bleedingAssociation(days, "hardStool"),
    };
  }, [logs]);

  if (!stats) return null;

  const { summary, weekly, strainingAssoc, hardStoolAssoc } = stats;

  const tiles = [
    { key: "bleeding", label: t("bleeding"), value: summary.bleeding },
    { key: "protrusion", label: t("protrusion"), value: summary.protrusion },
    { key: "straining", label: t("straining"), value: summary.straining },
  ] as const;

  return (
    <Card className="bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800/50 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-slate-800 dark:text-slate-100">
          <Activity className="w-5 h-5 text-emerald-500" />
          {t("title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">
            {t("last30Days", { logged: summary.loggedDays })}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {tiles.map((tile) => (
              <div
                key={tile.key}
                className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3 text-center"
              >
                <div
                  className="text-2xl font-bold"
                  style={{ color: COLORS[tile.key] }}
                >
                  {tile.value}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {tile.label}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
            {t("daysWith")}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            {t("weeklyTitle")}
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weekly}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "currentColor", fontSize: 11 }}
                  className="text-slate-500 dark:text-slate-400"
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, 7]}
                  ticks={[0, 2, 4, 6]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "currentColor", fontSize: 11 }}
                  className="text-slate-500 dark:text-slate-400"
                />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "12px",
                  }}
                  itemStyle={{ color: "var(--color-foreground)" }}
                  labelFormatter={(label) => t("weekOf", { date: String(label) })}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="bleeding"
                  name={t("bleeding")}
                  fill={COLORS.bleeding}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="protrusion"
                  name={t("protrusion")}
                  fill={COLORS.protrusion}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="straining"
                  name={t("straining")}
                  fill={COLORS.straining}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {(strainingAssoc || hardStoolAssoc) && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("patternsTitle")}
            </p>
            {strainingAssoc && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("strainingPattern", {
                  withCount: strainingAssoc.exposedWithOutcome,
                  withDays: strainingAssoc.exposedDays,
                  otherCount: strainingAssoc.otherWithOutcome,
                  otherDays: strainingAssoc.otherDays,
                })}
              </p>
            )}
            {hardStoolAssoc && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t("hardStoolPattern", {
                  withCount: hardStoolAssoc.exposedWithOutcome,
                  withDays: hardStoolAssoc.exposedDays,
                  otherCount: hardStoolAssoc.otherWithOutcome,
                  otherDays: hardStoolAssoc.otherDays,
                })}
              </p>
            )}
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {t("caveat")}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
