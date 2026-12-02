export const readDobCalendar = (patientId) => {
  try {
    return localStorage.getItem(`patient-dob-calendar:${patientId}`) === "hijri"
      ? "hijri"
      : "gregorian";
  } catch {
    return "gregorian";
  }
};

export const saveDobCalendar = (patientId, mode) => {
  if (!patientId) return;
  try {
    localStorage.setItem(
      `patient-dob-calendar:${patientId}`,
      mode === "hijri" ? "hijri" : "gregorian"
    );
  } catch {
    // Storage may be disabled; saving the patient must still succeed.
  }
};
