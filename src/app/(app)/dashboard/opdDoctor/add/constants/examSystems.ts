import { keySlug } from "@/lib/i18n/slug";

// Display helper. The English strings below are the stored/compared VALUES (they are sent
// to the API and used as keys for EXAM_NORMAL_DEFAULTS) and must not change; show
// `examSystemLabel(t, name)` wherever a system name is rendered. `t` comes from useT("opd").
// Key: opd.consultAdd.systems.<slug> (shared with the Review of Systems list).
export const examSystemLabel = (t: any, name: string) =>
  t(`consultAdd.systems.${keySlug(name)}`, { defaultValue: name });

// Physical Examination organ systems/body areas — CMS 1997 Documentation
// Guidelines for the General Multi-System Examination (the billing-compliant
// structure Epic SmartForms and Cerner Dynamic Documentation are built on).
// Deliberately NOT the same list as Review of Systems: ROS is what the
// patient reports (CMS/CPT ROS taxonomy, includes Endocrine and
// Allergic/Immunologic); this is what the doctor physically observes, which
// adds Neck, Chest (Breasts), and a separate Lymphatic system, and drops
// Endocrine/Allergic-Immunologic — neither is a directly examinable organ
// system.
export const EXAM_SYSTEMS = [
  "Constitutional",
  "Eyes",
  "Ears, Nose, Mouth, Throat",
  "Neck",
  "Respiratory",
  "Cardiovascular",
  "Chest (Breasts)",
  "Gastrointestinal",
  "Genitourinary",
  "Lymphatic",
  "Musculoskeletal",
  "Skin",
  "Neurologic",
  "Psychiatric",
];

// The 5 systems documented on nearly every routine OPD visit — promoted to
// the front of the Add-drawer's system choices so the common case is a
// couple of taps, while all 14 CMS systems stay available for the less
// routine ones (nothing lost for billing-compliant/comprehensive exams).
export const COMMON_EXAM_SYSTEMS = [
  "Cardiovascular",
  "Respiratory",
  "Neurologic",
  "Gastrointestinal",
  "Musculoskeletal",
];

// Standard "within normal limits" phrasing per system — pre-filled when a
// system is marked Normal so a normal exam can be documented in one click
// instead of retyped from scratch every time, matching how Epic/Cerner exam
// templates work. Overwritten with the actual finding when marked Abnormal.
// Sourced against published normal-exam-finding references (not written
// from memory) — Cardiovascular/Respiratory/Gastrointestinal/Lymphatic were
// already exact matches; ENT/Neck/Musculoskeletal/Skin/Psychiatric were
// found short of the standard phrasing (e.g. Psychiatric was missing the
// explicit SI/HI denial, a real safety-documentation element, not just
// wording) and have been brought in line; Chest (Breasts) and Genitourinary
// were unverified guesses and have since been sourced too.
export const EXAM_NORMAL_DEFAULTS: Record<string, string> = {
  Constitutional:
    "Alert and oriented x4, well-developed and well-nourished, no acute distress",
  Eyes: "PERRLA, EOMI, conjunctivae clear, sclera anicteric",
  "Ears, Nose, Mouth, Throat":
    "Tympanic membranes intact bilaterally, canals clear, nares patent, no sinus tenderness, oropharynx clear, uvula midline",
  Neck: "Supple, full range of motion without tenderness, no cervical lymphadenopathy, no thyromegaly, no JVD",
  Respiratory:
    "Lungs clear to auscultation bilaterally, no wheezes, rhonchi, or crackles, symmetric chest rise",
  Cardiovascular:
    "Regular rate and rhythm, S1 and S2 normal, no murmurs, rubs, or gallops, peripheral pulses 2+ bilaterally",
  "Chest (Breasts)":
    "Symmetric, normal contours, no masses, nodules, tenderness, or axillary adenopathy",
  Gastrointestinal:
    "Soft, non-tender, non-distended, normoactive bowel sounds in all four quadrants, no hepatosplenomegaly",
  Genitourinary:
    "No costovertebral angle tenderness bilaterally, external genitalia normal without lesions or discharge",
  Lymphatic: "No lymphadenopathy in cervical, axillary, or inguinal regions",
  Musculoskeletal:
    "Full active range of motion in all extremities, no joint swelling or deformity, muscle strength 5/5 bilaterally, gait steady",
  Skin: "Warm, dry, intact, normal skin turgor, no rash, lesions, petechiae, or purpura",
  Neurologic:
    "Alert and oriented x4, cranial nerves II-XII grossly intact, motor strength 5/5, sensation intact to light touch, gait steady",
  Psychiatric:
    "Well-groomed, cooperative behavior, normal speech, mood euthymic, affect congruent, denies suicidal or homicidal ideation",
};
