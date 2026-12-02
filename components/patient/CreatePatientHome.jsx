"use client";

import React, {
  useRef,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FormMaster from "@/components/formbuilder/FormMaster";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { FaUserInjured } from "react-icons/fa6";
import { GoArrowLeft } from "react-icons/go";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useGetCrmLeadsQuery,
  usePatientByIdQuery,
  usePatientRegisterMutation,
  usePatientIdTypesQuery,
  useLazyGetPatientsQuery,
  usePatientPutMutation,
  usePatientAddressByPatientIdQuery,
  usePatientAddressPostMutation,
  usePatientAddressPutMutation,
} from "@/features/api/patientApi";
import {
  usePatientArabicByPatientIdQuery,
  useLazyTransliteratePreviewQuery,
} from "@/features/api/patientArabicApi";
import { getStoredUser } from "@/utils/jwt";
import {
  useCountryListAllQuery,
  useStateQuery,
  useCityQuery,
  useAreasQuery,
  useResidenceQuery,
} from "@/features/api/geoApi";
import { useCountryList } from "@/hooks/useAsyncOptions/useCountryList";
import useDebounce from "@/hooks/useDebounce";
import { useAccountsQuery } from "@/features/api/crmApi";
import patientRegisterByFace from "./patientRegisterByFace";
import {
  buildAddressPayload,
  clearDependentAddressFields,
  formatDateForApi,
  getAddressFormData,
  getPatientAddressFields,
  toActiveOptions,
  toBoolean,
  fileToBase64,
} from "./constants";
import { useT } from "@/lib/i18n/useT";
import {
  readDobCalendar,
  saveDobCalendar,
} from "./registration/dobCalendarPreference";
import { usePatientOptions } from "./usePatientOptions";
import {
  cleanNationalNumber,
  getRegistrationFields,
  idTypeNeeds,
  ID_TYPES,
} from "./registration/registrationFields";
import RegistrationStepper from "./registration/RegistrationStepper";
import {
  contactProblem,
  COUNTRY_CODES,
  splitStoredContactNumber,
} from "./registration/ContactField";
import ReviewStep from "./registration/ReviewStep";
import PatientDocumentsPanel, {
  validateDocumentList,
  buildDocumentFormData,
} from "./registration/PatientDocumentsPanel";
import PatientInsurancePanel, {
  validateCoverages,
  toCoveragePayload,
} from "./registration/PatientInsurancePanel";
import PatientConsentPanel, {
  validateConsentDraft,
  canRegisterFace,
  emptyConsentDraft,
} from "./registration/PatientConsentPanel";
import GuardianFields, {
  validateGuardian,
  emptyGuardian,
} from "./registration/GuardianFields";
import PostRegistrationActions from "./print/PostRegistrationActions";

const WIZARD_STEPS = [
  "identity",
  "demographics",
  "address",
  "insurance",
  "consent",
  "review",
];
const INFO_STEPS = ["identity", "demographics"];

const ageFromIso = (iso) => {
  if (!iso) return null;
  const b = new Date(iso);
  if (Number.isNaN(b.getTime())) return null;
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (
    n.getMonth() < b.getMonth() ||
    (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())
  )
    a--;
  return a;
};
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

const urlToFile = async (url, filename = "document") => {
  const response = await fetch(url);
  const blob = await response.blob();

  return new File([blob], filename, {
    type: blob.type,
  });
};

const CreatePatientHome = () => {
  const t = useT("patient");
  const options = usePatientOptions();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const user = getStoredUser();
  const { data: patientData } = usePatientByIdQuery(editId, { skip: !editId });
  const { data: addressData } = usePatientAddressByPatientIdQuery(editId, {
    skip: !editId,
  });
  // Get all countries
  const { data: getAllCountry } = useCountryListAllQuery({});
  const { data: getAllResidency } = useResidenceQuery({});
  const { data: getAllCrmAccounts } = useAccountsQuery({});

  const [patientRegister] = usePatientRegisterMutation();
  const [fetchPatientsLazy] = useLazyGetPatientsQuery();
  const [patientPut] = usePatientPutMutation();
  const [addressPost] = usePatientAddressPostMutation();
  const [addressPut] = usePatientAddressPutMutation();

  const { data: patientArabicData } = usePatientArabicByPatientIdQuery(editId, {
    skip: !editId,
  });
  const [fetchTransliteration] = useLazyTransliteratePreviewQuery();
  // Display-only — auto-derived from the English name (see
  // handleAutoTransliterate) and re-derived server-side on every save by
  // PatientManager, so nothing here needs to be submitted from the form.
  const [arabicName, setArabicName] = useState({
    first: "",
    middle: "",
    last: "",
  });

  const formInfoRef = useRef(null);
  const formAddressRef = useRef(null);
  const addressTabRef = useRef(null);
  // const hasClearedInitialAddressMobileRef = useRef(false);

  // Refs to hold the latest form data for the restore effect
  // (avoids stale closures and prevents the restore effect from re-firing on every keystroke)
  const infoFormDataRef = useRef({});

  const [patientImage, setPatientImage] = useState("");
  // State variable to hold the face capture data URL (replaces sessionStorage)
  const [faceCaptureDataURL, setFaceCaptureDataURL] = useState(null);

  // Load face capture from sessionStorage into state on mount, then clear sessionStorage
  useEffect(() => {
    const storedImage = sessionStorage.getItem("faima_face_capture");
    console.log("storedImage", storedImage);
    if (storedImage) {
      setPatientImage(storedImage);
      setFaceCaptureDataURL(storedImage);
      // Pre-fill the form field so it's available in getValues() and shows a preview.
      // Use a short delay to ensure the FormMaster ref is mounted.
      setTimeout(() => {
        formInfoRef.current?.setValue("profile_image", storedImage);
      }, 150);
      // Clear sessionStorage now that it's in state
      sessionStorage.removeItem("faima_face_capture");
    }
  }, []);

  const [formResetId, setFormResetId] = useState(0);
  // ---- registration wizard ----
  const [step, setStep] = useState("identity"); // WIZARD_STEPS or "done"
  const [completedSteps, setCompletedSteps] = useState([]);
  const [invalidSteps, setInvalidSteps] = useState([]);
  const [errorSummary, setErrorSummary] = useState([]);
  const [showErrors, setShowErrors] = useState(false);
  const [category, setCategory] = useState("Cash");
  const [coverages, setCoverages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const documentsRef = useRef(null);
  const [consentDraft, setConsentDraft] = useState(emptyConsentDraft());
  const [consentLanguage, setConsentLanguage] = useState("en");
  const [guardian, setGuardian] = useState(emptyGuardian());
  const [savedPatient, setSavedPatient] = useState(null);
  const [leaveDialog, setLeaveDialog] = useState(false);
  const [idLookup, setIdLookup] = useState({ matches: [] });
  const [infoDirty, setInfoDirty] = useState(false);
  const [isSavingPatientInfo, setIsSavingPatientInfo] = useState(false);
  const [patientId, setPatientId] = useState(editId || null);

  // Store form data in state to preserve across tab switches
  const [infoFormData, setInfoFormData] = useState({});
  const crmName = (infoFormData.first_name ?? "").trim();
  const crmPhone = cleanNationalNumber(infoFormData.contactNumber);
  const crmLookup = useMemo(
    () => ({ phone: crmPhone, name: crmName }),
    [crmPhone, crmName]
  );
  const debouncedCrmLookup = useDebounce(crmLookup);
  const [crmSelection, setCrmSelection] = useState(null);
  const matchingSelection =
    !editId &&
    crmSelection?.name === crmName &&
    crmSelection?.phone === crmPhone
      ? crmSelection
      : null;
  const skipCrmLookup =
    Boolean(editId || matchingSelection) ||
    !crmName ||
    !crmPhone ||
    crmLookup !== debouncedCrmLookup;
  const { currentData: crmResponse } = useGetCrmLeadsQuery(debouncedCrmLookup, {
    skip: skipCrmLookup,
  });
  const crmMatches = useMemo(() => {
    if (matchingSelection) return matchingSelection.matches;
    if (skipCrmLookup || crmResponse?.success === false) return [];
    const data = crmResponse?.data;
    return (Array.isArray(data) ? data : [data]).filter((lead) => lead?.id);
  }, [matchingSelection, skipCrmLookup, crmResponse]);
  const leadPrefilledFields = useMemo(
    () =>
      new Set(
        Object.entries(crmSelection?.prefilled ?? {})
          .filter(([field, value]) => !editId && infoFormData[field] === value)
          .map(([field]) => field)
      ),
    [crmSelection, editId, infoFormData]
  );

  // Track selected IDs for cascading dropdowns - PERMANENT
  const [permSelectedCountry, setPermSelectedCountry] = useState(null);
  const [permSelectedState, setPermSelectedState] = useState(null);
  const [permSelectedCity, setPermSelectedCity] = useState(null);
  const patientImagePreviewUrl = patientData?.data?.patientImageUrl || null;
  const patientContactNumber = useMemo(() => {
    const value =
      infoFormData.contactNumber ??
      infoFormDataRef.current.contactNumber ??
      patientData?.data?.contactNumber ??
      "";

    return value === null || value === undefined ? "" : value.toString();
  }, [infoFormData.contactNumber, patientData]);

  const withPatientContactNumber = useCallback(
    (data = {}) => ({
      ...data,
      contact_number: patientContactNumber,
    }),
    [patientContactNumber]
  );

  const patientAddressRows = useMemo(() => {
    if (Array.isArray(addressData?.data)) return addressData.data;
    if (addressData?.data && typeof addressData.data === "object") {
      return [addressData.data];
    }
    return [];
  }, [addressData]);

  const permanentAddress = patientAddressRows.find(
    (address) => address.addressType === 1
  );
  const addressGeoDefaults = useMemo(() => {
    const getDefaults = (address) => {
      const selectedOption = (idKey, labelKeys) => {
        const value = address?.[idKey];
        if (value === null || value === undefined || value === "") return null;

        return {
          value,
          label:
            labelKeys.map((key) => address?.[key]).find(Boolean) ||
            String(value),
        };
      };

      const country = selectedOption("countryId", [
        "countryDisplayName",
        "countryName",
      ]);

      return {
        countryDefaultOptions: country
          ? [{ id: country.value, countryName: country.label }]
          : [],
        stateDefaultOption: selectedOption("stateId", [
          "stateDisplayName",
          "stateName",
        ]),
        cityDefaultOption: selectedOption("cityId", [
          "cityDisplayName",
          "cityName",
        ]),
        areaDefaultOption: selectedOption("areaId", [
          "areaDisplayName",
          "areaName",
        ]),
      };
    };

    return getDefaults(permanentAddress);
  }, [permanentAddress]);

  // Use the same filtered list endpoints as Area Creation for address geo data.
  const { data: permStateData } = useStateQuery(
    { CountryId: permSelectedCountry },
    { skip: !permSelectedCountry }
  );
  const { data: permCityData } = useCityQuery(
    { StateId: permSelectedState },
    { skip: !permSelectedState }
  );
  const { data: permAreaData } = useAreasQuery(
    { CityId: permSelectedCity },
    { skip: !permSelectedCity }
  );

  const loadCountryOptions = useCountryList();

  const accountsList = useMemo(() => {
    const options = toActiveOptions(getAllCrmAccounts?.data, ["accountName"]);

    return options.filter(
      (item, index, self) =>
        index === self.findIndex((i) => i.label === item.label)
    );
  }, [getAllCrmAccounts]);

  const permStateOptions = useMemo(() => {
    return toActiveOptions(permStateData?.data, [
      "stateDisplayName",
      "stateName",
    ]);
  }, [permStateData]);

  const permCityOptions = useMemo(() => {
    return toActiveOptions(permCityData?.data, ["cityDisplayName", "cityName"]);
  }, [permCityData]);

  const permAreaOptions = useMemo(() => {
    return toActiveOptions(permAreaData?.data, ["areaDisplayName", "areaName"]);
  }, [permAreaData]);

  const countryOptions = useMemo(() => {
    return toActiveOptions(getAllCountry?.data, [
      "countryDisplayName",
      "countryName",
    ]);
  }, [getAllCountry]);

  const residencyOptions = useMemo(() => {
    return toActiveOptions(getAllResidency?.data, [
      "residencyDisplayName",
      "residencyName",
      "name",
    ]);
  }, [getAllResidency]);

  // Load patient data when editing
  useEffect(() => {
    if (editId && patientData?.data) {
      const patient = patientData.data;
      const emergencyPhone = splitStoredContactNumber(
        patient.emergencyContactNumber,
        patient.contactCountryCode || "+966"
      );
      console.log(editId, "editId");

      const infoData = {
        title: patient.title,
        first_name: patient.patientName,
        middle_name: patient.patientMiddleName,
        grandfather_name: patient.grandfatherName || "",
        last_name: patient.patientLastName,
        dob: patient.dob?.split("T")[0],
        dob_calendar_mode: readDobCalendar(editId),
        age: patient.age,
        gender:
          patient.gender === 0
            ? "male"
            : patient.gender === 1
            ? "female"
            : "other",
        marital_status:
          patient.maritalStatus === 0
            ? "married"
            : patient.maritalStatus === 1
            ? "unmarried"
            : patient.maritalStatus === 2
            ? "divorced"
            : "widowed",
        nationality: patient.nationalityId,
        residency: patient.residencyId,
        religion: patient.religion,

        email: patient.emailId,
        emergency_contact: patient.emergencyContactPerson,
        contact_country_code: patient.contactCountryCode || "+966",
        contactNumber: patient.contactNumber?.toString() || "",
        emergency_phone_country_code: emergencyPhone.code,
        emergency_phone: emergencyPhone.number,
        blood_group: patient.bloodGroup,
        national_id_number: patient.nationalIdOrPassport,
        patient_address: patient.notes,
        profile_image: patient.patientImageUrl,
        id_type: patient.idType || "",
        id_issuing_country: patient.idIssuingCountryId || "",
        id_expiry: patient.idExpiryDate?.split("T")[0] || "",
        mother_patient_id: patient.motherPatientId || "",
        contact_ownership: patient.contactOwnership || "",
        CrmAccountId: patient.crmAccountId || patient.CrmAccountId || "",
        patient_source: patient.patientSource || "",
        active: patient.isActive ?? true, // ← ADD THIS
        delete: patient.isDelete ?? false, // ← ADD THIS
        mrnNumber: patient?.mrnNumber || "",
      };
      setArabicName({
        first: patientArabicData?.data?.patientNameArabic || "",
        middle: patientArabicData?.data?.patientMiddleNameArabic || "",
        last: patientArabicData?.data?.patientLastNameArabic || "",
      });
      setCategory(patient.patientCategory || "Cash");
      setGuardian({
        name: patient.guardianName || "",
        relationship: patient.guardianRelationship || "",
        idNumber: patient.guardianIdNumber || "",
        contactNumber: patient.guardianContactNumber || "",
      });
      setCompletedSteps(WIZARD_STEPS.slice(0, -1)); // an existing record has every step filled
      setInfoFormData(infoData);
      infoFormDataRef.current = infoData;
      if (formInfoRef.current) {
        formInfoRef.current.setValues(infoData);
      }
    }
  }, [editId, patientData, patientArabicData]);

  useEffect(() => {
    if (!editId || !patientData?.data || accountsList.length === 0) return;

    const crmAccountId =
      patientData.data.crmAccountId || patientData.data.CrmAccountId || "";

    if (!crmAccountId) return;

    formInfoRef.current?.setValue("CrmAccountId", crmAccountId);
    setInfoFormData((prev) => ({ ...prev, CrmAccountId: crmAccountId }));
    infoFormDataRef.current = {
      ...infoFormDataRef.current,
      CrmAccountId: crmAccountId,
    };
  }, [accountsList, editId, patientData]);

  // Load the saved permanent address when editing.
  useEffect(() => {
    if (!editId || !permanentAddress) return;

    setPermSelectedCountry(permanentAddress.countryId);
    setPermSelectedState(permanentAddress.stateId);
    setPermSelectedCity(permanentAddress.cityId);

    formAddressRef.current?.setValues(getAddressFormData(permanentAddress));
  }, [editId, permanentAddress]);

  const checkDirty = (values) => {
    return Object.values(values || {}).some(
      (v) => v !== undefined && v !== null && v !== "" && v !== false && v !== 0
    );
  };

  const applyCrmLead = useCallback(
    (lead) => {
      const form = formInfoRef.current;
      if (!form || !lead) return;

      const current = form.getValues();
      const original = { ...current };
      const updates = {};
      const setIfPresent = (field, value) => {
        if (typeof value === "string" && value.trim())
          updates[field] = value.trim();
      };
      setIfPresent("first_name", lead.firstName || lead.fullName);
      setIfPresent("last_name", lead.lastName);
      setIfPresent("email", lead.email);
      setIfPresent("patient_source", lead.leadSourceName);

      const gender = String(lead.gender ?? "").toLowerCase();
      if (options.genderOptions.some(({ value }) => value === gender))
        updates.gender = gender;
      const dob = String(lead.dateOfBirth ?? "").split("T")[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dob)) updates.dob = dob;

      const nationality = String(lead.nationality ?? "")
        .trim()
        .toLowerCase();
      const country = countryOptions.find(
        ({ value, label }) =>
          nationality &&
          [value, label].some(
            (item) => String(item).toLowerCase() === nationality
          )
      );
      if (country) updates.nationality = country.value;
      if (lead.crmAccountId) updates.CrmAccountId = lead.crmAccountId;

      const rawPhone = (lead.mobile || lead.phone || "").trim();
      const countryCode = COUNTRY_CODES.find(({ code }) =>
        rawPhone.startsWith(code)
      )?.code;
      const code = countryCode || current.contact_country_code || "+966";
      const number = cleanNationalNumber(
        countryCode ? rawPhone.slice(countryCode.length) : rawPhone
      );
      if (number && !contactProblem(code, number)) {
        updates.contact_country_code = code;
        updates.contactNumber = number;
      }

      const prefilled = { ...updates };
      for (const [field, previous] of Object.entries(
        matchingSelection?.updates ?? {}
      )) {
        if (current[field] === previous) {
          original[field] = matchingSelection.original[field];
          if (!(field in updates)) updates[field] = original[field] ?? "";
        }
      }

      const values = { ...current, ...updates };
      setCrmSelection({
        id: lead.id,
        matches: crmMatches,
        name: String(values.first_name ?? "").trim(),
        phone: cleanNationalNumber(values.contactNumber),
        original,
        updates,
        prefilled,
      });
      form.setValues(updates);
      infoFormDataRef.current = values;
      setInfoFormData(values);
      setInfoDirty(true);
    },
    [matchingSelection, crmMatches, countryOptions, options.genderOptions]
  );

  useEffect(() => {
    if (!matchingSelection && crmMatches.length === 1)
      applyCrmLead(crmMatches[0]);
  }, [matchingSelection, crmMatches, applyCrmLead]);

  const handleAddressChange = (values) => {
    // Merge partial values (from select fields) with current form values
    const currentValues = formAddressRef.current?.getValues() || {};
    const fullValues = {
      ...currentValues,
      ...values,
    };
    if (fullValues.country && fullValues.country !== permSelectedCountry) {
      setPermSelectedCountry(fullValues.country);
      setPermSelectedState(null);
      setPermSelectedCity(null);
      clearDependentAddressFields(formAddressRef, fullValues, {
        state: null,
        city: null,
        area: null,
      });
    }

    if (fullValues.state && fullValues.state !== permSelectedState) {
      setPermSelectedState(fullValues.state);
      setPermSelectedCity(null);
      clearDependentAddressFields(formAddressRef, fullValues, {
        city: null,
        area: null,
      });
    }

    if (fullValues.city && fullValues.city !== permSelectedCity) {
      setPermSelectedCity(fullValues.city);
      clearDependentAddressFields(formAddressRef, fullValues, {
        area: null,
      });
    }
  };

  const resetInfo = () => {
    setFormResetId((prev) => prev + 1);
    setInfoFormData({});
    infoFormDataRef.current = {};
    setInfoDirty(false);
  };

  const urlToFile = async (url, filename = "image.jpg") => {
    const response = await fetch(url);
    const blob = await response.blob();
    return new File([blob], filename, { type: blob.type });
  };

  // Auto-derives the Arabic name the moment staff leave (blur) the First/
  // Middle/Last Name field — local transliteration only (see
  // Patient_ArabicController.Preview), nothing sent anywhere external.
  // Display-only: the same transliteration also runs server-side
  // (PatientManager -> Patient_ArabicManager) whenever the patient is saved,
  // so what's shown here always matches what gets persisted — the form
  // never submits these values itself.
  const handleAutoTransliterate = async () => {
    const current = formInfoRef.current?.getValues() || {};
    if (!current.first_name && !current.middle_name && !current.last_name) {
      return;
    }
    try {
      const res = await fetchTransliteration({
        firstName: current.first_name,
        middleName: current.middle_name,
        lastName: current.last_name,
      }).unwrap();
      const suggestion = res?.data || {};
      setArabicName({
        first: suggestion.firstName || "",
        middle: suggestion.middleName || "",
        last: suggestion.lastName || "",
      });
    } catch (err) {
      // Silent — this runs on every blur; a transient failure here isn't
      // worth interrupting registration for a field that's re-derived
      // server-side anyway.
    }
  };
  // Patients already registered with the contact number being entered (families share one number).
  // The server answers 409 DUPLICATE_CONTACT; saving continues only after the user confirms.
  const [sharedContactMatches, setSharedContactMatches] = useState([]);

  const handleSavePatientInfo = async (acknowledgeDuplicateContact = false) => {
    if (isSavingPatientInfo) return;

    const validInfo = await formInfoRef.current?.validate();
    if (!validInfo) {
      handleApiError(t("form.toast.fillRequired"));
      return;
    }

    const infoData = formInfoRef.current?.getValues();
    // console.log(infoData, "infoData");

    let documentFile = infoData.DocumentUrl;
    if (documentFile instanceof File) {
      const maxFileSize = 20 * 1024 * 1024; // 20MB
      if (documentFile.size > maxFileSize) {
        handleApiError(t("form.toast.documentTooLarge"));
        return;
      }
    }

    if (!editId && Object.keys(validateCoverages(category, coverages)).length) {
      setShowErrors(true);
      handleApiError(t("registration.wizard.stepIncomplete"));
      return;
    }

    setIsSavingPatientInfo(true);

    try {
      const formData = new FormData();

      // Append all scalar fields
      if (editId && patientId) formData.append("Id", patientId);

      formData.append(
        "AcknowledgeDuplicateContact",
        acknowledgeDuplicateContact === true
      );
      formData.append("Title", infoData.title || "");
      formData.append("PatientName", infoData.first_name || "");
      formData.append("PatientMiddleName", infoData.middle_name || "");
      formData.append("PatientLastName", infoData.last_name || "");
      formData.append("DOB", formatDateForApi(infoData.dob));
      formData.append("Age", parseFloat(infoData.age) || 0);

      formData.append("NationalityId", infoData.nationality || "");
      formData.append("ResidencyId", infoData.residency || "");

      const maritalMap = { married: 0, unmarried: 1, divorced: 2, widowed: 3 };
      formData.append(
        "MaritalStatus",
        maritalMap[infoData.marital_status] ?? 0
      );

      const genderMap = { male: 0, female: 1, other: 2 };
      formData.append("Gender", genderMap[infoData.gender] ?? 2);

      formData.append(
        "contactNumber",

        infoData.contactNumber?.toString() || ""
      );
      formData.append("EmailId", infoData.email || "");
      formData.append("Religion", infoData.religion || "");
      formData.append("BloodGroup", infoData.blood_group || "");
      formData.append(
        "NationalIdOrPassport",
        infoData.national_id_number || ""
      );
      formData.append("MrnNumber", infoData?.mrnNumber || "");
      formData.append("IdType", infoData.id_type || "");
      if (infoData.id_issuing_country)
        formData.append("IdIssuingCountryId", infoData.id_issuing_country);
      if (infoData.id_expiry)
        formData.append("IdExpiryDate", formatDateForApi(infoData.id_expiry));
      if (infoData.mother_patient_id)
        formData.append("MotherPatientId", infoData.mother_patient_id);
      formData.append("GrandfatherName", infoData.grandfather_name || "");
      formData.append(
        "ContactCountryCode",
        infoData.contact_country_code || "+966"
      );
      formData.append("ContactOwnership", infoData.contact_ownership || "");
      formData.append("PatientCategory", category || "");
      formData.append("GuardianName", isMinor ? guardian.name || "" : "");
      formData.append(
        "GuardianRelationship",
        isMinor ? guardian.relationship || "" : ""
      );
      formData.append(
        "GuardianIdNumber",
        isMinor ? guardian.idNumber || "" : ""
      );
      formData.append(
        "GuardianContactNumber",
        isMinor ? guardian.contactNumber || "" : ""
      );
      formData.append(
        "IsEmergencyRegistration",
        consentDraft.emergency?.on === true
      );
      formData.append(
        "EmergencyReason",
        consentDraft.emergency?.on ? consentDraft.emergency.reason || "" : ""
      );

      formData.append(
        "EmergencyContactPerson",
        infoData.emergency_contact || ""
      );
      formData.append(
        "EmergencyContactNumber",
        infoData.emergency_phone
          ? `${
              infoData.emergency_phone_country_code || "+966"
            }${cleanNationalNumber(infoData.emergency_phone)}`
          : ""
      );
      formData.append("Notes", infoData.patient_address || "");
      // if (documentFile instanceof File) {
      //   formData.append("patientDocument", documentFile);
      //   formData.append("DocumentUrl", documentFile.name);
      // }
      if (documentFile instanceof File) {
        // User uploaded a new document
        formData.append("patientDocument", documentFile);
        formData.append("DocumentUrl", documentFile.name);
      } else if (
        typeof documentFile === "string" &&
        documentFile.trim() !== ""
      ) {
        // Existing document → send again
        try {
          const existingFile = await urlToFile(
            documentFile,
            "patient_document"
          );
          formData.append("patientDocument", existingFile);
          formData.append("DocumentUrl", existingFile.name);
        } catch (err) {
          console.warn("Could not fetch existing document", err);

          // Optional: if backend supports URL
          formData.append("DocumentUrl", documentFile);
        }
      }
      formData.append("CrmAccountId", infoData.CrmAccountId || "");
      formData.append("PatientSource", (infoData.patient_source || "").trim());

      formData.append("TenantId", user?.userData?.user?.tenantId || "");
      formData.append("EntityId", user?.userData?.user?.selectedEntityId || "");
      formData.append("IsDelete", toBoolean(infoData.delete, false));
      formData.append("IsActive", toBoolean(infoData.active, true));
      formData.append("CreatedBy", user?.userData?.user?.id || user?.id || "");
      formData.append("CreatedOn", formatDateForApi());

      if (editId) {
        formData.append("ModifyBy", user?.userData?.user?.id || user?.id || "");
        formData.append("ModifyOn", formatDateForApi());
      }

      // Handle profile image: File upload, webcam data URL, or existing URL (edit mode)
      if (infoData.profile_image instanceof File) {
        // User selected a new image from disk → send it directly
        formData.append("patientImage", infoData.profile_image);
      } else if (
        typeof infoData.profile_image === "string" &&
        infoData.profile_image.startsWith("data:")
      ) {
        // Webcam capture stored as a data URL → convert to File and send
        try {
          const res = await fetch(infoData.profile_image);
          const blob = await res.blob();
          const webcamFile = new File([blob], "webcam_capture.jpg", {
            type: blob.type || "image/jpeg",
          });
          formData.append("patientImage", webcamFile);
        } catch (err) {
          console.warn("Could not convert webcam data URL to file:", err);
        }
      } else if (
        typeof infoData.profile_image === "string" &&
        infoData.profile_image
      ) {
        // Edit mode: user didn't change image → convert existing URL to File and send
        try {
          const existingFile = await urlToFile(
            infoData.profile_image,
            "patient_image.jpg"
          );
          formData.append("patientImage", existingFile);
        } catch (err) {
          console.warn("Could not fetch existing image, skipping:", err);
          // Optionally append the URL as a string fallback if your API supports it
          formData.append("PatientImageUrl", infoData.profile_image);
        }
      }
      // If null/undefined → don't append anything (no image)

      if (editId) {
        await patientPut(formData).unwrap();
        saveDobCalendar(editId, infoData.dob_calendar_mode);
        handleApiSuccess(t("form.toast.updated"));
        setInfoDirty(false);
        await handleSaveAddresses();
      } else {
        // Everything the wizard collected goes in one request and one database transaction (all or nothing).
        const permanentAddress = buildAddressPayload({
          data: withPatientContactNumber(formAddressRef.current?.getValues()),
          patientId: undefined,
          addressType: 1,
          user,
        });
        formData.append("addresses", JSON.stringify([permanentAddress]));
        formData.append(
          "coverages",
          JSON.stringify(
            category && category !== "Cash"
              ? coverages.map(toCoveragePayload)
              : []
          )
        );
        formData.append("consents", JSON.stringify(consentDraft.items || []));
        buildDocumentFormData(documents, formData);

        const result = await patientRegister(formData).unwrap();
        const newPatientId = result.data?.id || result.id;
        saveDobCalendar(newPatientId, infoData.dob_calendar_mode);
        setPatientId(newPatientId);
        const patientData = result?.data;

        // --- Face Registration ---
        // Determine base64 from either: webcam capture (state) or manually uploaded file
        try {
          let imageBase64 = null;

          if (faceCaptureDataURL) {
            // Case 1: Image came from webcam capture (stored as data URL in state)
            imageBase64 = faceCaptureDataURL.split(",")[1];
          } else if (infoData.profile_image instanceof File) {
            // Case 2: Image was manually uploaded from local PC
            imageBase64 = await fileToBase64(infoData.profile_image);
          }

          // Photo/biometric consent gates face enrolment: no consent, no template.
          if (imageBase64 && canRegisterFace(consentDraft)) {
            await patientRegisterByFace({
              firstName: patientData.patientName,
              lastName: patientData.patientLastName,
              entityId: patientData.entityId,
              patientId: patientData.id,
              phoneNumber: patientData.contactNumber?.toString(),
              email: patientData.emailId,
              imageBase64,
            });
            console.log("Face registration successful");
          } else {
            console.log("No face image available, skipping face registration");
          }
        } catch (faceError) {
          console.error("Face registration failed:", faceError);
          handleApiError(t("form.toast.faceFailed"));
        }

        // Clear the face capture state after registration attempt
        setFaceCaptureDataURL(null);

        handleApiSuccess(t("registration.wizard.registered"));
        setSavedPatient(patientData);
        setStep("done");
      }

      setInfoDirty(false);
    } catch (error) {
      if (error?.status === 409 && error?.data?.code === "DUPLICATE_CONTACT") {
        setSharedContactMatches(error.data.data || []);
      } else {
        console.error("Error saving patient info:", error);
        handleApiError(error);
      }
    } finally {
      setIsSavingPatientInfo(false);
    }
  };

  const handleSaveAddresses = async () => {
    if (!patientId) {
      handleApiError(t("form.toast.saveInfoFirst"));
      return;
    }

    const validPermanent = await formAddressRef.current?.validate();
    if (!validPermanent) {
      handleApiError(t("form.toast.fillAddress"));
      return;
    }

    try {
      const payload = buildAddressPayload({
        data: {
          ...formAddressRef.current?.getValues(),
          contact_number:
            permanentAddress?.contactNumber1 ?? patientContactNumber,
          landline:
            permanentAddress?.contactNumber2 ?? permanentAddress?.landline,
        },
        patientId,
        addressType: 1,
        user,
      });
      if (permanentAddress) {
        await addressPut({ ...payload, id: permanentAddress.id }).unwrap();
      } else {
        await addressPost(payload).unwrap();
      }

      handleApiSuccess(t("form.toast.addressSaved"));

      setTimeout(() => router.push("/dashboard/patientCreation"), 1000);
    } catch (error) {
      console.error("Error saving addresses:", error);
      handleApiError(error);
    }
  };

  const isMinor = useMemo(() => {
    const age = ageFromIso(infoFormData.dob);
    return age !== null && age < 18;
  }, [infoFormData.dob]);

  // ID types allowed for the chosen residency (its category drives the list on the server).
  const { data: idTypesResponse } = usePatientIdTypesQuery(
    infoFormData.residency || undefined
  );
  const idTypeOptions = useMemo(() => {
    const list = idTypesResponse?.data ?? ID_TYPES.map((type) => ({ type }));
    return list.map((x) => ({
      value: x.type,
      label: t(`registration.idTypes.${x.type}`),
    }));
  }, [idTypesResponse, t]);

  // A residency change can make the chosen ID type invalid: clear it so the user picks again.
  useEffect(() => {
    const current = infoFormData.id_type;
    if (
      current &&
      idTypesResponse?.data &&
      !idTypesResponse.data.some((x) => x.type === current)
    ) {
      formInfoRef.current?.setValue("id_type", "");
      setInfoFormData((prev) => ({ ...prev, id_type: "" }));
    }
  }, [idTypesResponse, infoFormData.id_type]);

  // Defaults for a new registration.
  useEffect(() => {
    if (editId) return;
    const timer = setTimeout(() => {
      formInfoRef.current?.setValues({
        contact_country_code: "+966",
        contact_ownership: "Self",
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [editId]);

  // Duplicate check on the ID number as soon as it is typed (the server enforces it again on save).
  const handleIdBlur = async () => {
    const values = formInfoRef.current?.getValues() || {};
    const number = String(values.national_id_number || "").trim();
    if (!number || idTypeNeeds(values.id_type).generated) {
      setIdLookup({ matches: [] });
      return;
    }
    try {
      const res = await fetchPatientsLazy({
        search: number,
        pageNumber: 1,
        pageSize: 5,
      }).unwrap();
      const rows = res?.data || [];
      setIdLookup({
        matches: rows.filter(
          (r) =>
            String(r.nationalIdOrPassport || "").toUpperCase() ===
              number.toUpperCase() && r.id !== editId
        ),
      });
    } catch {
      setIdLookup({ matches: [] });
    }
  };

  const loadMotherOptions = async (search, page = 1) => {
    const res = await fetchPatientsLazy({
      search: search || "",
      pageNumber: page,
      pageSize: 20,
    }).unwrap();
    const rows = (res?.data || []).filter((r) => r.gender === 1);
    return { options: rows, hasMore: page < (res?.totalPages ?? 1) };
  };

  const labelOf = (list, value) =>
    (list || []).find((o) => String(o.value) === String(value))?.label ||
    value ||
    "";

  // Validate one step; returns the problems (empty = ok).
  const validateStep = async (target) => {
    const problems = [];
    const stepName = t(`registration.steps.${target}`);
    if (INFO_STEPS.includes(target)) {
      const ok = await formInfoRef.current?.validateSection(target);
      if (!ok)
        problems.push(
          `${stepName}: ${t("registration.wizard.stepIncomplete")}`
        );
      if (target === "identity" && idLookup.matches.length > 0)
        problems.push(`${stepName}: ${t("registration.id.alreadyRegistered")}`);
    } else if (target === "address") {
      const validPermanent = await formAddressRef.current?.validate();
      if (!validPermanent)
        problems.push(`${stepName}: ${t("form.toast.fillAddress")}`);
    } else if (target === "insurance" && !editId) {
      if (!category)
        problems.push(`${stepName}: ${t("registration.review.category")}`);
      const cov = validateCoverages(category, coverages);
      if (Object.keys(cov).length > 0)
        problems.push(
          `${stepName}: ${t("registration.wizard.stepIncomplete")}`
        );
      if (validateDocumentList(documents).length > 0)
        problems.push(
          `${stepName}: ${t("registration.wizard.stepIncomplete")}`
        );
    } else if (target === "consent" && !editId) {
      const c = validateConsentDraft(consentDraft, { isMinor, guardian });
      const g =
        isMinor && !consentDraft.emergency?.on
          ? validateGuardian(guardian)
          : {};
      if (Object.keys(c).length > 0 || Object.keys(g).length > 0)
        problems.push(
          `${stepName}: ${t("registration.wizard.stepIncomplete")}`
        );
    }
    return problems;
  };

  const goToStep = (target) => {
    setErrorSummary([]);
    setStep(target);
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  const handleNext = async () => {
    const problems = await validateStep(step);
    if (problems.length > 0) {
      setShowErrors(true);
      setErrorSummary(problems);
      setInvalidSteps((prev) => Array.from(new Set([...prev, step])));
      return;
    }
    setShowErrors(false);
    setInvalidSteps((prev) => prev.filter((x) => x !== step));
    setCompletedSteps((prev) => Array.from(new Set([...prev, step])));
    goToStep(WIZARD_STEPS[WIZARD_STEPS.indexOf(step) + 1]);
  };

  const handleBackStep = () => {
    const index = WIZARD_STEPS.indexOf(step);
    if (index <= 0) return requestLeave();
    goToStep(WIZARD_STEPS[index - 1]);
  };

  // Final save: re-validate every step, then save everything at once.
  const handleFinalSave = async () => {
    const problems = [];
    const bad = [];
    for (const target of WIZARD_STEPS.slice(0, -1)) {
      const p = await validateStep(target);
      if (p.length) {
        problems.push(...p);
        bad.push(target);
      }
    }
    if (problems.length > 0) {
      setShowErrors(true);
      setErrorSummary(problems);
      setInvalidSteps(bad);
      goToStep(bad[0]);
      setErrorSummary(problems);
      return;
    }
    setErrorSummary([]);
    await handleSavePatientInfo();
  };

  const requestLeave = () => {
    if (infoDirty && step !== "done") setLeaveDialog(true);
    else router.push("/dashboard/patientCreation");
  };

  // Warn before closing the tab with unsaved registration data.
  useEffect(() => {
    if (!infoDirty || step === "done") return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [infoDirty, step]);

  const reviewWarnings = useMemo(() => {
    const out = [];
    const today = new Date().toISOString().slice(0, 10);
    if (infoFormData.id_expiry && infoFormData.id_expiry < today)
      out.push({ key: "id", text: t("registration.review.idExpired") });
    if (
      coverages.some((c) => c.validTo && String(c.validTo).slice(0, 10) < today)
    )
      out.push({ key: "cov", text: t("registration.review.coverageExpiring") });
    if (consentDraft.emergency?.on)
      out.push({
        key: "consent",
        text: t("registration.review.consentPending"),
      });
    return out;
  }, [infoFormData.id_expiry, coverages, consentDraft, t]);

  const patientInfoFields = useMemo(
    () =>
      getRegistrationFields({
        t,
        options,
        values: infoFormData,
        editId,
        idTypeOptions,
        countryOptions,
        residencyOptions,
        accountsList,
        loadMotherOptions,
        lookup: idLookup,
        onOpenExisting: (m) =>
          router.push(`/dashboard/patientCreation/create?id=${m.id}`),
        onIdBlur: handleIdBlur,
        patientImagePreviewUrl,
        onAutoTransliterate: handleAutoTransliterate,
        arabicName,
        crmMatches,
        leadPrefilledFields,
        selectedCrmLeadId: matchingSelection?.id,
        onCrmLeadSelect: applyCrmLead,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      t,
      options,
      infoFormData.id_type,
      infoFormData.title,
      infoFormData.gender,
      infoFormData.residency,
      editId,
      idTypeOptions,
      countryOptions,
      residencyOptions,
      accountsList,
      idLookup,
      patientImagePreviewUrl,
      arabicName,
      crmMatches,
      leadPrefilledFields,
      matchingSelection?.id,
      applyCrmLead,
    ]
  );

  const patientAddressFields = useMemo(
    () =>
      getPatientAddressFields({
        loadCountryOptions,
        countryDefaultOptions: addressGeoDefaults.countryDefaultOptions,
        permSelectedCountry,
        permStateOptions,
        permStateDefaultOption: addressGeoDefaults.stateDefaultOption,
        permCityOptions,
        permSelectedState,
        permCityDefaultOption: addressGeoDefaults.cityDefaultOption,
        permSelectedCity,
        permAreaOptions,
        permAreaDefaultOption: addressGeoDefaults.areaDefaultOption,
        isEditMode: Boolean(editId),
        t,
      }),
    [
      t,
      loadCountryOptions,
      addressGeoDefaults,
      permSelectedCountry,
      permStateOptions,
      permCityOptions,
      permSelectedState,
      permSelectedCity,
      permAreaOptions,
      editId,
    ]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-72px)] mt-18 w-full">
      <Card className="border-0 shadow-lg pt-0">
        <CardHeader className="bg-primary text-white rounded-t-lg p-6">
          <div className="flex gap-3 items-center justify-between">
            <div className="flex gap-3 items-center">
              <div className="bg-(--primary2) p-3 rounded-full">
                <FaUserInjured className="w-9 h-9" />
              </div>
              <div>
                <CardTitle className="text-xl 2xl:text-2xl text-white">
                  {editId ? t("form.titleEdit") : t("form.titleNew")}
                </CardTitle>
                <CardDescription className="text-white/80">
                  {editId ? t("form.subtitleEdit") : t("form.subtitleNew")}
                </CardDescription>
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={requestLeave}
              className="flex items-center gap-2"
            >
              <GoArrowLeft size={20} className="rtl:rotate-180" />
              {t("common.back")}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          {step === "done" ? (
            <div className="py-6">
              <h2 className="text-xl font-semibold text-green-700">
                {editId
                  ? t("registration.wizard.doneEdit")
                  : t("registration.wizard.doneTitle")}
              </h2>
              {!editId && savedPatient && (
                <p className="mt-1 text-gray-600">
                  {t("registration.wizard.doneBody", {
                    mrn: savedPatient.mrnNumber,
                  })}
                </p>
              )}
              {savedPatient && (
                <div className="mt-6">
                  <PostRegistrationActions
                    patient={savedPatient}
                    entityName={user?.userData?.user?.selectedEntityName || ""}
                  />
                </div>
              )}
              <div className="mt-8 flex gap-3">
                <Button
                  variant="outline"
                  onClick={() =>
                    window.location.assign("/dashboard/patientCreation/create")
                  }
                >
                  {t("registration.wizard.newRegistration")}
                </Button>
                <Button
                  onClick={() => router.push("/dashboard/patientCreation")}
                >
                  {t("registration.wizard.goToList")}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <RegistrationStepper
                steps={WIZARD_STEPS}
                current={step}
                completed={completedSteps}
                invalid={invalidSteps}
                onSelect={goToStep}
              />

              {errorSummary.length > 0 && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                >
                  <p className="font-semibold">
                    {t("registration.wizard.errorSummaryTitle")}
                  </p>
                  <ul className="mt-1 list-disc ps-5">
                    {errorSummary.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Identity and demographics share one form across both steps. */}
              <FormMaster
                key={`info-${formResetId}`}
                ref={formInfoRef}
                fields={patientInfoFields}
                activeSection={INFO_STEPS.includes(step) ? step : "__none__"}
                onChange={(values) => {
                  const currentValues = formInfoRef.current?.getValues() || {};
                  const fullValues = { ...currentValues, ...values };
                  setInfoFormData(fullValues);
                  infoFormDataRef.current = fullValues;
                  setInfoDirty(checkDirty(fullValues));
                }}
                title=""
              />

              {/* The address form stays mounted so nothing typed is lost when stepping around. */}
              <div className={step === "address" ? "" : "hidden"}>
                <h3 className="text-lg font-semibold mb-2">
                  {t("form.sections.permanent")}
                </h3>
                <FormMaster
                  key={`permanent-${formResetId}`}
                  ref={formAddressRef}
                  fields={patientAddressFields}
                  onChange={handleAddressChange}
                  title=""
                />
              </div>

              {step === "insurance" && (
                <div className="space-y-8">
                  <PatientInsurancePanel
                    patientId={editId || undefined}
                    category={category}
                    onCategoryChange={setCategory}
                    value={coverages}
                    onChange={setCoverages}
                    onAddDocument={(file, type) =>
                      documentsRef.current?.addFile(file, type)
                    }
                    showErrors={showErrors}
                  />
                  <PatientDocumentsPanel
                    ref={documentsRef}
                    patientId={editId || undefined}
                    value={documents}
                    onChange={setDocuments}
                  />
                </div>
              )}

              {step === "consent" && (
                <div className="space-y-6">
                  {isMinor && (
                    <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                      <GuardianFields
                        value={guardian}
                        onChange={setGuardian}
                        errors={
                          showErrors && !consentDraft.emergency?.on
                            ? validateGuardian(guardian)
                            : {}
                        }
                      />
                    </section>
                  )}
                  <PatientConsentPanel
                    patientId={editId || undefined}
                    value={consentDraft}
                    onChange={setConsentDraft}
                    patientName={[
                      infoFormData.first_name,
                      infoFormData.last_name,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    isMinor={isMinor}
                    guardian={guardian}
                    language={consentLanguage}
                    onLanguageChange={setConsentLanguage}
                    emergencyAllowed
                    showErrors={showErrors}
                  />
                </div>
              )}

              {step === "review" && (
                <ReviewStep
                  info={infoFormData}
                  labelOf={labelOf}
                  options={{
                    residency: residencyOptions,
                    nationality: countryOptions,
                    country: countryOptions,
                    gender: options.genderOptions,
                    marital: options.maritalOptions,
                  }}
                  idTypeLabel={
                    infoFormData.id_type
                      ? t(`registration.idTypes.${infoFormData.id_type}`)
                      : ""
                  }
                  addresses={{
                    permanent: formAddressRef.current?.getValues(),
                  }}
                  category={category}
                  coverages={coverages}
                  documents={documents}
                  consentDraft={consentDraft}
                  guardian={guardian}
                  isMinor={isMinor}
                  warnings={reviewWarnings}
                  onEdit={goToStep}
                  editMode={!!editId}
                />
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <Button
                  variant="outline"
                  onClick={handleBackStep}
                  className="flex items-center gap-2"
                >
                  <GoArrowLeft className="w-4 h-4 rtl:rotate-180" />
                  {t("registration.wizard.back")}
                </Button>
                {step === "review" ? (
                  <Button
                    onClick={handleFinalSave}
                    disabled={isSavingPatientInfo}
                    loading={isSavingPatientInfo}
                  >
                    {isSavingPatientInfo ? (
                      <>
                        <AiOutlineLoading3Quarters className="animate-spin w-5 h-5" />
                        {t("registration.wizard.saving")}
                      </>
                    ) : editId ? (
                      t("registration.wizard.saveEdit")
                    ) : (
                      t("registration.wizard.saveNew")
                    )}
                  </Button>
                ) : (
                  <Button onClick={handleNext}>
                    {t("registration.wizard.next")}
                  </Button>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={leaveDialog} onOpenChange={setLeaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("registration.wizard.leaveTitle")}</DialogTitle>
            <DialogDescription>
              {t("registration.wizard.leaveBody")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLeaveDialog(false)}>
              {t("registration.wizard.stay")}
            </Button>
            <Button
              variant="danger"
              onClick={() => router.push("/dashboard/patientCreation")}
            >
              {t("registration.wizard.leave")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={sharedContactMatches.length > 0}
        onOpenChange={(open) => {
          if (!open) setSharedContactMatches([]);
        }}
      >
        <DialogContent
          className="max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg gap-4 overflow-y-auto rounded-xl bg-white p-5 sm:gap-5 sm:p-6"
          closeClassName="[&_svg]:size-5 [&_svg]:text-slate-500 hover:[&_svg]:text-slate-800"
        >
          <DialogHeader className="pe-7 text-start">
            <DialogTitle className="leading-snug text-slate-900">
              {t("form.sharedContact.title")}
            </DialogTitle>
            <DialogDescription className="leading-relaxed text-slate-600">
              {t("form.sharedContact.body")}
            </DialogDescription>
          </DialogHeader>
          <ul className="max-h-56 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50">
            {sharedContactMatches.map((m) => (
              <li
                key={m.id}
                className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span className="min-w-0 wrap-break-word font-semibold text-slate-800">
                  {[m.patientName, m.patientLastName].filter(Boolean).join(" ")}
                </span>
                <span className="shrink-0 text-xs leading-relaxed text-slate-600">
                  <bdi>{m.mrnNumber}</bdi>
                  {m.dob ? (
                    <>
                      {" "}
                      {" · "}
                      <bdi>{String(m.dob).split("T")[0]}</bdi>
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          <DialogFooter className="gap-3 border-t border-slate-200 pt-4">
            <Button
              variant="outline"
              onClick={() => setSharedContactMatches([])}
            >
              {t("form.sharedContact.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setSharedContactMatches([]);
                handleSavePatientInfo(true);
              }}
            >
              {t("form.sharedContact.registerAnyway")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreatePatientHome;
