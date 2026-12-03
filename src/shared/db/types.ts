// Bristol Stool Scale (Types 1-7)
export type BristolType = 1 | 2 | 3 | 4 | 5 | 6 | 7;

// IBS Types
export type IBSType = "ibs-c" | "ibs-d" | "ibs-m" | "unsure";

// Pain Level (1-10)
export type PainLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Stress Level (1-10)
export type StressLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Anxiety Markers
export type AnxietyMarker =
  | "calm"
  | "nervous"
  | "anxious"
  | "stressed"
  | "overwhelmed"
  | "panic"
  | "brain_fog"
  | "restless";

// Common symptoms for IBS
export type Symptom =
  | "bloating"
  | "cramping"
  | "gas"
  | "nausea"
  | "urgency"
  | "incomplete_evacuation"
  | "constipation"
  | "diarrhea"
  | "fatigue"
  | "headache"
  | "back_pain";

// Common trigger foods
export type TriggerFood =
  | "dairy"
  | "gluten"
  | "caffeine"
  | "alcohol"
  | "spicy"
  | "fatty"
  | "beans"
  | "onions"
  | "garlic"
  | "artificial_sweeteners"
  | "carbonated_drinks"
  | "processed_foods"
  | "medication";

// Anorectal symptom tracking.
// Every finding is tri-state: absent (undefined) = not recorded,
// present: false = explicitly "no", present: true = "yes".
export type Severity = "mild" | "moderate" | "severe";

export interface SeverityFinding {
  present: boolean;
  severity?: Severity;
}

export type BleedingAmount = "spotting" | "streaks" | "drops" | "more";
export type BleedingColor = "bright_red" | "dark_red" | "black_tarry";
// Only meaningful on bowel movement logs.
export type BleedingTiming = "during" | "after";

export interface BleedingFinding {
  present: boolean;
  amount?: BleedingAmount;
  color?: BleedingColor;
  timing?: BleedingTiming;
}

export type ProtrusionSize = "small" | "grape" | "larger";
export type ProtrusionReducibility = "self" | "manual" | "not_reducible";

export interface ProtrusionFinding {
  present: boolean;
  size?: ProtrusionSize;
  reducibility?: ProtrusionReducibility;
}

export interface AnorectalSymptoms {
  bleeding?: BleedingFinding;
  protrusion?: ProtrusionFinding;
  itching?: SeverityFinding;
  straining?: SeverityFinding;
}

export const SEVERITY_LEVELS: Severity[] = ["mild", "moderate", "severe"];
export const BLEEDING_AMOUNTS: BleedingAmount[] = [
  "spotting",
  "streaks",
  "drops",
  "more",
];
export const BLEEDING_COLORS: BleedingColor[] = [
  "bright_red",
  "dark_red",
  "black_tarry",
];
export const BLEEDING_TIMINGS: BleedingTiming[] = ["during", "after"];
export const PROTRUSION_SIZES: ProtrusionSize[] = ["small", "grape", "larger"];
export const PROTRUSION_REDUCIBILITIES: ProtrusionReducibility[] = [
  "self",
  "manual",
  "not_reducible",
];

// Log entry type
export type LogType = "bowel_movement" | "meal" | "symptom" | "medication";

// Main log entry interface
export interface LogEntry {
  id?: number;
  type: LogType;
  timestamp: Date;

  bristolType?: BristolType;
  painLevel?: PainLevel;
  stressLevel?: StressLevel;
  symptoms?: Symptom[];
  anxietyMarkers?: AnxietyMarker[];
  anorectal?: AnorectalSymptoms;

  foods?: string[];
  triggerFoods?: TriggerFood[];

  medication?: string;
  medicationDose?: string;

  notes?: string;

  aiGenerated?: boolean;
  rawTranscript?: string;

  createdAt: Date;
  updatedAt: Date;
}

export type NewLogEntry = Omit<LogEntry, "id" | "createdAt" | "updatedAt">;

export const BRISTOL_DESCRIPTIONS: Record<
  BristolType,
  { label: string; description: string }
> = {
  1: { label: "Type 1", description: "Separate hard lumps" },
  2: { label: "Type 2", description: "Lumpy, sausage-shaped" },
  3: { label: "Type 3", description: "Sausage with cracks" },
  4: { label: "Type 4", description: "Smooth, soft sausage" },
  5: { label: "Type 5", description: "Soft blobs with edges" },
  6: { label: "Type 6", description: "Fluffy, mushy pieces" },
  7: { label: "Type 7", description: "Watery, no solid" },
};

// Symptom labels for UI
export const SYMPTOM_LABELS: Record<Symptom, string> = {
  bloating: "Bloating",
  cramping: "Cramping",
  gas: "Gas",
  nausea: "Nausea",
  urgency: "Urgency",
  incomplete_evacuation: "Incomplete",
  constipation: "Constipation",
  diarrhea: "Diarrhea",
  fatigue: "Fatigue",
  headache: "Headache",
  back_pain: "Back Pain",
};

// Anxiety Marker labels for UI
export const ANXIETY_MARKER_LABELS: Record<AnxietyMarker, string> = {
  calm: "Calm",
  nervous: "Nervous",
  anxious: "Anxious",
  stressed: "Stressed",
  overwhelmed: "Overwhelmed",
  panic: "Panic",
  brain_fog: "Brain Fog",
  restless: "Restless",
};

// Trigger food labels for UI
export const TRIGGER_FOOD_LABELS: Record<TriggerFood, string> = {
  dairy: "Dairy",
  gluten: "Gluten",
  caffeine: "Caffeine",
  alcohol: "Alcohol",
  spicy: "Spicy Food",
  fatty: "Fatty Food",
  beans: "Beans",
  onions: "Onions",
  garlic: "Garlic",
  artificial_sweeteners: "Sweeteners",
  carbonated_drinks: "Carbonated",
  processed_foods: "Processed",
  medication: "Medication",
};

export interface AppSetting {
  id: string; // key, e.g., 'reminderEnabled', 'reminderTime'
  value: unknown;
}

export interface CachedFood {
  name: string;
  status: "low" | "medium" | "high";
  category?: string;
  notes?: string;
  createdAt: Date;
}
