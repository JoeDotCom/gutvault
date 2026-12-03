import { useState, useCallback, useEffect } from "react";
import {
  addLog,
  type AnorectalSymptoms,
  updateLog,
  type AnxietyMarker,
  type BristolType,
  type LogEntry,
  type LogType,
  type PainLevel,
  type StressLevel,
  type Symptom,
  type TriggerFood,
  db,
  type IBSType,
} from "@/shared/db";
import { useLiveQuery } from "dexie-react-hooks";

interface UseLogFormProps {
  initialLog?: LogEntry | null;
  onSuccess?: () => void;
}

export function useLogForm({ initialLog, onSuccess }: UseLogFormProps) {
  const [step, setStep] = useState<"type" | "details">("type");
  const [logType, setLogType] = useState<LogType>("bowel_movement");
  const [bristolType, setBristolType] = useState<BristolType | null>(null);
  const [painLevel, setPainLevel] = useState<PainLevel>(5);
  const [stressLevel, setStressLevel] = useState<StressLevel>(5);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [anxietyMarkers, setAnxietyMarkers] = useState<AnxietyMarker[]>([]);
  const [anorectal, setAnorectal] = useState<AnorectalSymptoms>({});
  const [foods, setFoods] = useState<string[]>([]);
  const [triggerFoods, setTriggerFoods] = useState<TriggerFood[]>([]);
  const [medication, setMedication] = useState("");
  const [medicationDose, setMedicationDose] = useState("");
  const [notes, setNotes] = useState("");

  // Get IBS Type setting
  const settings = useLiveQuery(() => db.settings.toArray());
  const ibsType =
    (settings?.find((s) => s.id === "ibsType")?.value as IBSType) ?? "unsure";

  // Set default Bristol type based on IBS Type for new logs
  useEffect(() => {
    if (initialLog) return;
    if (bristolType !== null) return;

    if (ibsType === "ibs-c") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBristolType(2);
    } else if (ibsType === "ibs-d") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBristolType(6);
    }
  }, [ibsType, initialLog, bristolType]);

  const resetForm = useCallback(() => {
    setStep("type");
    setLogType("bowel_movement");
    setBristolType(null);
    setPainLevel(5);
    setStressLevel(5);
    setSymptoms([]);
    setAnxietyMarkers([]);
    setAnorectal({});
    setFoods([]);
    setTriggerFoods([]);
    setMedication("");
    setMedicationDose("");
    setNotes("");
  }, []);

  const [prevInitialLog, setPrevInitialLog] = useState(initialLog);
  if (initialLog !== prevInitialLog) {
    setPrevInitialLog(initialLog);
    if (initialLog) {
      setStep("type");
      setLogType(initialLog.type);
      setBristolType(initialLog.bristolType ?? null);
      setPainLevel(initialLog.painLevel ?? 5);
      setStressLevel(initialLog.stressLevel ?? 5);
      setSymptoms(initialLog.symptoms ?? []);
      setAnxietyMarkers(initialLog.anxietyMarkers ?? []);
      setAnorectal(initialLog.anorectal ?? {});
      setFoods(initialLog.foods ?? []);
      setTriggerFoods(initialLog.triggerFoods ?? []);
      setMedication(initialLog.medication ?? "");
      setMedicationDose(initialLog.medicationDose ?? "");
      setNotes(initialLog.notes ?? "");
    } else {
      resetForm();
    }
  }

  const handleSave = async () => {
    // Straining and bleeding timing only apply to bowel movements; drop stale values if the
    // user switched log type after filling the section in.
    const anorectalToSave: AnorectalSymptoms = { ...anorectal };
    if (logType !== "bowel_movement") {
      delete anorectalToSave.straining;
      if (anorectalToSave.bleeding) {
        anorectalToSave.bleeding = {
          ...anorectalToSave.bleeding,
          timing: undefined,
        };
      }
    }
    const hasAnorectalData =
      (logType === "bowel_movement" || logType === "symptom") &&
      Object.keys(anorectalToSave).length > 0;

    try {
      const logData: Partial<LogEntry> = {
        type: logType,
        bristolType:
          logType === "bowel_movement" ? bristolType ?? undefined : undefined,
        painLevel: painLevel,
        stressLevel: stressLevel,
        symptoms: symptoms.length > 0 ? symptoms : undefined,
        anxietyMarkers: anxietyMarkers.length > 0 ? anxietyMarkers : undefined,
        anorectal: hasAnorectalData ? anorectalToSave : undefined,
        foods:
          logType === "meal"
            ? foods.length > 0
              ? foods
              : undefined
            : undefined,
        triggerFoods: triggerFoods.length > 0 ? triggerFoods : undefined,
        medication:
          logType === "medication" ? medication || undefined : undefined,
        medicationDose:
          logType === "medication" ? medicationDose || undefined : undefined,
        notes: notes || undefined,
      };

      if (initialLog?.id) {
        await updateLog(initialLog.id, logData);
      } else {
        await addLog({
          ...logData,
          timestamp: new Date(),
        } as LogEntry);
      }

      resetForm();
      onSuccess?.();
    } catch (error) {
      console.error("Failed to save log:", error);
    }
  };

  return {
    step,
    setStep,
    logType,
    setLogType,
    bristolType,
    setBristolType,
    painLevel,
    setPainLevel,
    stressLevel,
    setStressLevel,
    symptoms,
    setSymptoms,
    anxietyMarkers,
    setAnxietyMarkers,
    anorectal,
    setAnorectal,
    foods,
    setFoods,
    triggerFoods,
    setTriggerFoods,
    medication,
    setMedication,
    medicationDose,
    setMedicationDose,
    notes,
    setNotes,
    handleSave,
    resetForm,
  };
}
