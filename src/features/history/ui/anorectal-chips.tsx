"use client";

import type { AnorectalSymptoms } from "@/shared/db";
import { cn } from "@/shared/lib/utils";
import { useTranslations } from "next-intl";

interface Chip {
  key: string;
  text: string;
  tone: "present" | "alert" | "absent";
}

const TONE_CLASSES: Record<Chip["tone"], string> = {
  present:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  alert: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  absent: "bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500",
};

/**
 * Compact summary of anorectal findings for a history entry.
 * Findings the user marked "no" are shown muted; findings never recorded
 * are omitted entirely.
 */
export function AnorectalChips({ data }: { data: AnorectalSymptoms }) {
  const t = useTranslations("logging.anorectal");

  const chips: Chip[] = [];

  const describe = (label: string, parts: (string | undefined)[]) =>
    [label, ...parts.filter(Boolean)].join(" · ");

  const { bleeding, protrusion, straining, itching } = data;

  if (bleeding) {
    if (!bleeding.present) {
      chips.push({
        key: "bleeding",
        text: `${t("bleeding")}: ${t("no")}`,
        tone: "absent",
      });
    } else {
      chips.push({
        key: "bleeding",
        text: describe(t("bleeding"), [
          bleeding.amount && t(`amount.${bleeding.amount}`),
          bleeding.color && t(`color.${bleeding.color}`),
          bleeding.timing && t(`timingShort.${bleeding.timing}`),
        ]),
        tone:
          bleeding.color === "black_tarry" || bleeding.amount === "more"
            ? "alert"
            : "present",
      });
    }
  }

  if (protrusion) {
    if (!protrusion.present) {
      chips.push({
        key: "protrusion",
        text: `${t("protrusion")}: ${t("no")}`,
        tone: "absent",
      });
    } else {
      chips.push({
        key: "protrusion",
        text: describe(t("protrusion"), [
          protrusion.size && t(`size.${protrusion.size}`),
          protrusion.reducibility && t(`reducibility.${protrusion.reducibility}`),
        ]),
        tone: protrusion.reducibility === "not_reducible" ? "alert" : "present",
      });
    }
  }

  for (const [key, finding] of [
    ["straining", straining],
    ["itching", itching],
  ] as const) {
    if (!finding) continue;
    chips.push(
      finding.present
        ? {
            key,
            text: describe(t(key), [
              finding.severity && t(`severity.${finding.severity}`),
            ]),
            tone: "present",
          }
        : { key, text: `${t(key)}: ${t("no")}`, tone: "absent" },
    );
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className={cn(
            "px-2 py-0.5 rounded-lg text-[11px] font-medium",
            TONE_CLASSES[chip.tone],
          )}
        >
          {chip.text}
        </span>
      ))}
    </div>
  );
}
