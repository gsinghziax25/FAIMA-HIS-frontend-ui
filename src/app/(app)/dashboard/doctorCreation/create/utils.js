import * as yup from "yup";
import { getExperienceYearsSelectValue } from "../constants";

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const maxDob = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().split("T")[0];
};
export const MAX_DOB = maxDob();

export const buildProviderSchema = (t) => {
  const required = t("common.required");
  return yup.object({
    doctorName: yup.string().trim().required(required),
    doctor_type: yup.string().required(required),
    qualification: yup.string().trim().required(required),
    designation: yup.string().trim().required(required),
    experienceYears: yup
      .number()
      .transform((v, orig) => (orig === "" || orig == null ? undefined : v))
      .typeError(required)
      .required(required),
    specialization: yup.string().required(required),
    registrationNumber: yup.string().trim().required(required),
    contactNumber: yup
      .string()
      .required(required)
      .matches(/^\d{1,10}$/, t("doctorCreation.form.contactInvalid", { defaultValue: "Enter up to 10 digits" })),
    email: yup
      .string()
      .trim()
      .email(t("doctorCreation.form.emailInvalid", { defaultValue: "Enter a valid email" }))
      .required(required),
    address: yup.string().trim(),
    dateOfBirth: yup
      .string()
      .required(required)
      .test(
        "adult",
        t("doctorCreation.form.dobInvalid", { defaultValue: "Must be at least 18 years old" }),
        (v) => !v || v <= MAX_DOB
      ),
    gender: yup.string().required(required),
    languagesSpoken: yup.array().of(yup.string()),
    awards: yup.string(),
    memberships: yup.string(),
    educationDetails: yup.string(),
    publications: yup.string(),
    description: yup.string().max(250, t("doctorCreation.form.descriptionValidation")),
    summary: yup.string(),
    isActive: yup.string().oneOf(["yes", "no"]),
    profileImage: yup
      .mixed()
      .nullable()
      .test(
        "fileType",
        t("doctorCreation.form.imageType", { defaultValue: "Only JPG, PNG or WEBP allowed" }),
        (f) => !f || ALLOWED_IMAGE_TYPES.includes(f.type)
      )
      .test(
        "fileSize",
        t("doctorCreation.form.imageSize", { defaultValue: "Image must be under 2 MB" }),
        (f) => !f || f.size <= MAX_IMAGE_SIZE
      ),
  });
};

export const EMPTY_VALUES = {
  doctorName: "",
  doctor_type: "",
  qualification: "",
  designation: "",
  experienceYears: "",
  specialization: "",
  registrationNumber: "",
  contactNumber: "",
  email: "",
  address: "",
  dateOfBirth: "",
  gender: "",
  languagesSpoken: [],
  awards: "",
  memberships: "",
  educationDetails: "",
  publications: "",
  description: "",
  summary: "",
  isActive: "yes",
  profileImage: null,
};

// API record -> form values
export const toFormValues = (d) => ({
  doctorName: d.providerName ?? "",
  doctor_type: d.providerTypeId ?? "",
  qualification: d.qualification ?? "",
  designation: d.designation ?? "",
  experienceYears: getExperienceYearsSelectValue(d.experienceYears),
  specialization: d.specialization ?? "",
  registrationNumber: d.registrationNumber ?? "",
  contactNumber: String(d.contactNumber ?? ""),
  email: d.email ?? "",
  address: d.address ?? "",
  dateOfBirth: d.dateOfBirth ? d.dateOfBirth.split("T")[0] : "",
  gender: d.gender?.toLowerCase() ?? "",
  languagesSpoken: d.languagesSpoken
    ? typeof d.languagesSpoken === "string"
      ? d.languagesSpoken.split(",").map((s) => s.trim()).filter(Boolean)
      : d.languagesSpoken
    : [],
  awards: d.awards ?? "",
  memberships: d.memberships ?? "",
  educationDetails: d.educationDetails ?? "",
  publications: d.publications ?? "",
  description: d.description ?? "",
  summary: d.summary ?? "",
  isActive: d.isActive ? "yes" : "no",
  profileImage: null, // only set when the user picks a new file
});

const pascal = (k) => k.charAt(0).toUpperCase() + k.slice(1);

/**
 * Form values -> multipart FormData.
 * `existing` (edit mode) is merged first so untouched backend fields survive the PUT.
 * Keys are merged in one object before appending, so no key is sent twice.
 */
export const buildProviderFormData = ({ values, existing, user, id }) => {
  const now = new Date().toISOString();

  const fields = {
    providerTypeId: values.doctor_type,
    providerName: values.doctorName.trim(),
    description: values.description || "",
    qualification: values.qualification,
    designation: values.designation,
    experienceYears: Number(values.experienceYears) || 0,
    specialization: values.specialization,
    registrationNumber: values.registrationNumber,
    contactNumber: String(values.contactNumber),
    email: values.email,
    address: values.address || "",
    dateOfBirth: values.dateOfBirth ? new Date(values.dateOfBirth).toISOString() : null,
    gender: values.gender,
    languagesSpoken: (values.languagesSpoken || []).join(", "),
    awards: values.awards || "",
    memberships: values.memberships || "",
    educationDetails: values.educationDetails || "",
    publications: values.publications || "",
    summary: values.summary || "",
    isActive: values.isActive === "yes",
    isDelete: false,
    tenantId: user?.tenantId,
    entityId: user?.selectedEntityId,
    ...(id
      ? { id, modifyBy: user?.id, modifyOn: now }
      : { createdBy: user?.id, createdOn: now }),
  };

  const merged = { ...(existing || {}), ...fields };
  const fd = new FormData();

  Object.entries(merged).forEach(([k, v]) => {
    if (v === undefined || v === null || typeof v === "object") return;
    fd.append(pascal(k), String(v));
  });

  if (values.profileImage instanceof File) {
    fd.append("profileImage", values.profileImage);
  }
  return fd;
};