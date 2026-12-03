"use client";

import {
  BLEEDING_AMOUNTS,
  BLEEDING_COLORS,
  BLEEDING_TIMINGS,
  PROTRUSION_REDUCIBILITIES,
  PROTRUSION_SIZES,
  SEVERITY_LEVELS,
  type AnorectalSymptoms,
  type BleedingFinding,
  type LogType,
  type ProtrusionFinding,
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

interface YesNoProps {
  label: string;
  present: boolean | undefined;
  onChange: (present: boolean | undefined) => void;
}

/** Tri-state toggle: tap Yes/No to set, tap the active one again to clear. */
function YesNo({ label, present, onChange }: YesNoProps) {
  const t = useTranslations("logging.anorectal");
  const toggle = (next: boolean) => onChange(present === next ? undefined : next);

  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <div className="flex gap-2" role="group" aria-label={label}>
        <button
          type="button"
          aria-pressed={present === false}
          onClick={() => toggle(false)}
          className={chipClass(present === false)}
        >
          {t("no")}
        </button>
        <button
          type="button"
          aria-pressed={present === true}
          onClick={() => toggle(true)}
          className={chipClass(present === true)}
        >
          {t("yes")}
        </button>
      </div>
    </div>
  );
}

interface ChoiceRowProps<T extends string> {
  label?: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (value: T | undefined) => void;
}

/** Single-select chips; tapping the selected chip clears it. */
function ChoiceRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceRowProps<T>) {
  return (
    <div className="space-y-2 pl-1">
      {label && <p className="text-xs text-slate-400">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(value === option.value ? undefined : option.value)}
            className={chipClass(value === option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface SeverityFieldProps {
  label: string;
  value: SeverityFinding | undefined;
  onChange: (value: SeverityFinding | undefined) => void;
}

function SeverityField({ label, value, onChange }: SeverityFieldProps) {
  const t = useTranslations("logging.anorectal");

  return (
    <div className="space-y-3">
      <YesNo
        label={label}
        present={value?.present}
        onChange={(present) =>
          onChange(present === undefined ? undefined : { present })
        }
      />
      {value?.present && (
        <ChoiceRow<Severity>
          options={SEVERITY_LEVELS.map((level) => ({
            value: level,
            label: t(`severity.${level}`),
          }))}
          value={value.severity}
          onChange={(severity) => onChange({ present: true, severity })}
        />
      )}
    </div>
  );
}

interface BleedingFieldProps {
  logType: LogType;
  value: BleedingFinding | undefined;
  onChange: (value: BleedingFinding | undefined) => void;
}

function BleedingField({ logType, value, onChange }: BleedingFieldProps) {
  const t = useTranslations("logging.anorectal");
  const update = (patch: Partial<BleedingFinding>) =>
    onChange({ ...value, present: true, ...patch });

  const urgent = value?.color === "black_tarry" || value?.amount === "more";
  const dark = value?.color === "dark_red";

  return (
    <div className="space-y-3">
      <YesNo
        label={t("bleeding")}
        present={value?.present}
        onChange={(present) =>
          onChange(present === undefined ? undefined : { present })
        }
      />
      {value?.present && (
        <>
          <ChoiceRow
            label={t("amountLabel")}
            options={BLEEDING_AMOUNTS.map((v) => ({
              value: v,
              label: t(`amount.${v}`),
            }))}
            value={value.amount}
            onChange={(amount) => update({ amount })}
          />
          <ChoiceRow
            label={t("colorLabel")}
            options={BLEEDING_COLORS.map((v) => ({
              value: v,
              label: t(`color.${v}`),
            }))}
            value={value.color}
            onChange={(color) => update({ color })}
          />
          {logType === "bowel_movement" && (
            <ChoiceRow
              label={t("timingLabel")}
              options={BLEEDING_TIMINGS.map((v) => ({
                value: v,
                label: t(`timing.${v}`),
              }))}
              value={value.timing}
              onChange={(timing) => update({ timing })}
            />
          )}
          {(urgent || dark) && (
            <p
              role="note"
              className={`rounded-xl p-3 text-xs ${
                urgent
                  ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              }`}
            >
              {urgent ? t("advice.urgent") : t("advice.dark")}
            </p>
          )}
        </>
      )}
    </div>
  );
}

interface ProtrusionFieldProps {
  value: ProtrusionFinding | undefined;
  onChange: (value: ProtrusionFinding | undefined) => void;
}

function ProtrusionField({ value, onChange }: ProtrusionFieldProps) {
  const t = useTranslations("logging.anorectal");
  const update = (patch: Partial<ProtrusionFinding>) =>
    onChange({ ...value, present: true, ...patch });

  return (
    <div className="space-y-3">
      <YesNo
        label={t("protrusion")}
        present={value?.present}
        onChange={(present) =>
          onChange(present === undefined ? undefined : { present })
        }
      />
      {value?.present && (
        <>
          <ChoiceRow
            label={t("sizeLabel")}
            options={PROTRUSION_SIZES.map((v) => ({
              value: v,
              label: t(`size.${v}`),
            }))}
            value={value.size}
            onChange={(size) => update({ size })}
          />
          <ChoiceRow
            label={t("reducibilityLabel")}
            options={PROTRUSION_REDUCIBILITIES.map((v) => ({
              value: v,
              label: t(`reducibility.${v}`),
            }))}
            value={value.reducibility}
            onChange={(reducibility) => update({ reducibility })}
          />
          {value.reducibility === "not_reducible" && (
            <p
              role="note"
              className="rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300"
            >
              {t("advice.stuck")}
            </p>
          )}
        </>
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

          <BleedingField
            logType={logType}
            value={value.bleeding}
            onChange={(next) => setField("bleeding", next)}
          />

          <ProtrusionField
            value={value.protrusion}
            onChange={(next) => setField("protrusion", next)}
          />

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
