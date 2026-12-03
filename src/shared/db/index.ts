export { db, isClient } from "./database";

export type {
  LogEntry,
  NewLogEntry,
  LogType,
  BristolType,
  IBSType,
  PainLevel,
  StressLevel,
  Symptom,
  AnxietyMarker,
  TriggerFood,
  Severity,
  SeverityFinding,
  AnorectalSymptoms,
  BleedingAmount,
  BleedingColor,
  BleedingTiming,
  BleedingFinding,
  ProtrusionSize,
  ProtrusionReducibility,
  ProtrusionFinding,
} from "./types";

export {
  BRISTOL_DESCRIPTIONS,
  SYMPTOM_LABELS,
  ANXIETY_MARKER_LABELS,
  TRIGGER_FOOD_LABELS,
  SEVERITY_LEVELS,
  BLEEDING_AMOUNTS,
  BLEEDING_COLORS,
  BLEEDING_TIMINGS,
  PROTRUSION_SIZES,
  PROTRUSION_REDUCIBILITIES,
} from "./types";

export {
  useLogs,
  useLogsByType,
  useLogsInRange,
  useLastBowelMovement,
  useLogsLastDays,
  useLogCount,
} from "./hooks";

export {
  addLog,
  updateLog,
  deleteLog,
  clearAllLogs,
  exportLogs,
  importLogs,
  getLogs,
} from "./operations";
