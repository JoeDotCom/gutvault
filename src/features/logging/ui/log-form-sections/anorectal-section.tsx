"use client";

import {
  SEVERITY_LEVELS,
  type AnorectalSymptoms,
  type LogType,
  type Severity,
  type SeverityFinding,
} from "@/shared/db";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

const chipClass = (selected: boolean) =>
  `px-4 py-2 rounded-full text-sm font-medium transition-all ${
    selected
      ? "bg-emerald-500 text-white"
      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
  }`;

interface SeverityFieldProps {
  label: string;
  value: SeverityFinding | undefined;
  onChange: (value: SeverityFinding | undefined) => void;
}

/**
 * Tri-state finding: untouched (not recorded) -> No -> Yes (+ severity).
 * Tapping the active Yes/No chip again clears it back to "not recorded".
 */
function SeverityField({ label, value, onChange }: SeverityFieldProps) {
  const t = useTranslations("logging.anorectal");

  const setPresent = (present: boolean) => {
    if (value?.present === present) {
      onChange(undefined);
    } else {
      onChange(present ? { present: true } : { present: false });
    }
  };

  const setSeverity = (severity: Severity) => {
    onChange({
      present: true,
      severity: value?.severity === severity ? undefined : severity,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
        <div className="flex gap-2" role="group" aria-label={label}>
          <button
            type="button"
            aria-pressed={value?.present === false}
            onClick={() => setPresent(false)}
            className={chipClass(value?.present === false)}
          >
            {t("no")}
          </button>
          <button
            type="button"
            aria-pressed={value?.present === true}
            onClick={() => setPresent(true)}
            className={chipClass(value?.present === true)}
          >
            {t("yes")}
          </button>
        </div>
      </div>

      {value?.present && (
        <div className="flex flex-wrap gap-2 pl-1">
          {SEVERITY_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={value.severity === level}
              onClick={() => setSeverity(level)}
              className={chipClass(value.severity === level)}
            >
              {t(`severity.${level}`)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface AnorectalSectionProps {
  logType: LogType;
  value: AnorectalSymptoms;
  onChange: (value: AnorectalSymptoms) => void;
}

export function AnorectalSection({
  logType,
  value,
  onChange,
}: AnorectalSectionProps) {
  const t = useTranslations("logging.anorectal");
  const hasData = Object.keys(value).length > 0;
  const [open, setOpen] = useState(hasData);

  const setField = <K extends keyof AnorectalSymptoms>(
    key: K,
    next: AnorectalSymptoms[K] | undefined,
  ) => {
    const updated = { ...value };
    if (next === undefined) {
      delete updated[key];
    } else {
      updated[key] = next;
    }
    onChange(updated);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-4 text-sm font-medium text-slate-500 dark:text-slate-400"
      >
        <span>{t("title")}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-5 px-4 pb-4">
          <p className="text-xs text-slate-400">{t("hint")}</p>

          {logType === "bowel_movement" && (
            <SeverityField
              label={t("straining")}
              value={value.straining}
              onChange={(next) => setField("straining", next)}
            />
          )}

          <SeverityField
            label={t("itching")}
            value={value.itching}
            onChange={(next) => setField("itching", next)}
          />
        </div>
      )}
    </div>
  );
}
