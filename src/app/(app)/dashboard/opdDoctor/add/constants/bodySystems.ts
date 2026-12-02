import { keySlug } from "@/lib/i18n/slug";

// Display helpers. The English strings below are the stored/compared VALUES (they are
// written into notes and sent to the API) and must not change; show `systemLabel(t, name)`
// / `symptomLabel(t, name)` wherever a name is rendered. `t` comes from useT("opd").
// Keys: opd.consultAdd.systems.<slug> and opd.consultAdd.symptoms.<slug>.
export const systemLabel = (t: any, name: string) =>
  t(`consultAdd.systems.${keySlug(name)}`, { defaultValue: name });
export const symptomLabel = (t: any, name: string) =>
  t(`consultAdd.symptoms.${keySlug(name)}`, { defaultValue: name });

// The 14-system taxonomy for Review of Systems (patient-reported) and
// Systemic Examination (doctor-observed findings) — per CMS/CPT E&M
// Documentation Guidelines' standard ROS system list, in their order.
// "Complete ROS" for E&M documentation purposes means 10+ of THESE systems
// reviewed, so the names and count both matter, not just having "a list".
export const BODY_SYSTEMS = [
  "Constitutional",
  "Eyes",
  "Ears, Nose, Mouth, Throat",
  "Cardiovascular",
  "Respiratory",
  "Gastrointestinal",
  "Genitourinary",
  "Musculoskeletal",
  "Integumentary",
  "Neurological",
  "Psychiatric",
  "Endocrine",
  "Hematologic/Lymphatic",
  "Allergic/Immunologic",
] as const;

// Standard ROS checklist per system (E&M/CPT-style symptom inventory) —
// clicking a chip appends/removes it from the free-text Symptoms field, so
// documentation is a couple of clicks instead of typing from scratch.
export const SYSTEM_SYMPTOMS: Record<string, string[]> = {
  Constitutional: ["Fever", "Chills", "Night sweats", "Weight loss", "Fatigue"],
  Eyes: ["Vision changes", "Eye pain", "Redness", "Double vision"],
  "Ears, Nose, Mouth, Throat": [
    "Hearing loss",
    "Ear pain",
    "Sore throat",
    "Nasal congestion",
    "Nosebleeds",
  ],
  Cardiovascular: [
    "Chest pain",
    "Palpitations",
    "Edema",
    "Orthopnea",
    "Exertional dyspnea",
  ],
  Respiratory: ["Cough", "Shortness of breath", "Wheezing", "Hemoptysis", "Sputum"],
  Gastrointestinal: [
    "Nausea",
    "Vomiting",
    "Diarrhea",
    "Constipation",
    "Abdominal pain",
    "Blood in stool",
    "Heartburn",
  ],
  Genitourinary: [
    "Dysuria",
    "Urinary frequency",
    "Urinary urgency",
    "Hematuria",
    "Flank pain",
  ],
  Musculoskeletal: ["Joint pain", "Muscle pain", "Back pain", "Stiffness", "Swelling"],
  Integumentary: ["Rash", "Itching", "Lesions", "Dryness"],
  Neurological: [
    "Headache",
    "Dizziness",
    "Numbness",
    "Tingling",
    "Weakness",
    "Seizures",
  ],
  Psychiatric: ["Depressed mood", "Anxiety", "Sleep disturbance"],
  Endocrine: [
    "Heat intolerance",
    "Cold intolerance",
    "Excessive thirst",
    "Excessive urination",
    "Unexplained weight change",
  ],
  "Hematologic/Lymphatic": ["Easy bruising", "Excessive bleeding", "Swollen glands"],
  "Allergic/Immunologic": ["Seasonal allergies", "Frequent infections", "Hives"],
};
