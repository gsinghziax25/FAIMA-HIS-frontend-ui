"use client";
import { useRouter } from "next/navigation";
import React, { use, useState, useMemo } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FaUser, FaCalendarAlt, FaCheckCircle } from "react-icons/fa";
import {
  useDealStagesByPipelineQuery,
  usePipelinesQuery,
} from "@/features/api/pipelineApi";
import { useConvertLeadMutation } from "@/features/api/leadApi";
import { useAccountsQuery } from "@/features/api/crmApi";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  useServiceMasterQuery,
  useSpecialityMasterQuery,
  useSubServiceMasterQuery,
} from "@/features/api/serviceMaster";
import {
  useDoctorBySubServiceIdQuery,
  useLazyProviderAvailabilityBySubServiceQuery,
  useGetProviderAvailabilityQuery,
  useGetProviderAvailabilityByDateQuery,
} from "@/features/api/doctorApi";
import {
  useLocationMappingQuery,
  useLocationsQuery,
} from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import {
  useCountryListAllQuery,
  useResidenceQuery,
} from "@/features/api/geoApi";

import AppointmentCalendar from "@/components/reuseableComponents/calander";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { showValidationError } from "@/utils/alertServices";
import { useEffect } from "react";

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */
const DAY_NUM_TO_NAME = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

/* ─────────────────────────────────────────
   Reusable inline error message
───────────────────────────────────────── */
const FieldError = ({ message }) =>
  message ? <p className="text-red-500 text-xs mt-1">{message}</p> : null;

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
const ConvertLeadPage = ({ params }) => {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.userData?.user?.id;

  const [selectedStripDay, setSelectedStripDay] = useState(null);

  // ── CRM data ──
  const { data: pipeline } = usePipelinesQuery();
  const { data: account } = useAccountsQuery();

  // ── Patient / geo data ──
  const { data: getAllCountry } = useCountryListAllQuery({});
  const { data: getAllResidency } = useResidenceQuery({});

  // ── Appointment-related data ──
  const { data: specialitiesData } = useSpecialityMasterQuery();
  const { data: locationsData } = useLocationsQuery();
  const { data: locationMappingData } = useLocationMappingQuery();
  const { data: clinicTypesData } = useClinicTypesQuery();
  const { data: servicesData } = useServiceMasterQuery();
  const { data: subServicesData } = useSubServiceMasterQuery();

  const [convertLead, { isLoading: isConverting }] = useConvertLeadMutation();

  // ── Modal state ──
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);

  // ── Appointment sub-state (inside modal) ──
  const [apptDate, setApptDate] = useState(null);
  const [apptTimeSlot, setApptTimeSlot] = useState(null);
  const [apptForm, setApptForm] = useState({
    appointmentSpecialityId: "",
    appointmentServiceId: "",
    appointmentSubServiceId: "",
    appointmentProviderId: "",
    appointmentLocationId: "",
    appointmentClinicTypeId: "",
    appointmentNotes: "",
  });

  const { data: doctorBySubService } = useDoctorBySubServiceIdQuery(
    {
      subServiceId: apptForm.appointmentSubServiceId,
    },
    {
      skip: !apptForm.appointmentSubServiceId,
    }
  );

  const [getProviderAvailability, { data: availableDayOfWeek }] =
    useLazyProviderAvailabilityBySubServiceQuery();

  useEffect(() => {
    if (apptForm.appointmentProviderId && apptForm.appointmentSubServiceId) {
      getProviderAvailability({
        providerId: apptForm.appointmentProviderId,
        subServiceId: apptForm.appointmentSubServiceId,
      });
    }
  }, [
    apptForm.appointmentProviderId,
    apptForm.appointmentSubServiceId,
    getProviderAvailability,
  ]);

  const stripAvailability = useMemo(() => {
    const availableDays = availableDayOfWeek?.[0]?.availableDays || [];

    return [0, 1, 2, 3, 4, 5, 6].map((dayNumber) => ({
      day: DAY_NUM_TO_NAME[dayNumber],
      dayNumber,
      isAvailable: availableDays.includes(dayNumber),
    }));
  }, [availableDayOfWeek]);

  // ── Day-based API — fetches dates available for a given day-of-week ──
  const { data: availabilityDay } = useGetProviderAvailabilityQuery(
    {
      providerId: apptForm.appointmentProviderId,
      day: selectedStripDay,
      ...(apptForm.appointmentSubServiceId && {
        subServiceId: apptForm.appointmentSubServiceId,
      }),
    },
    { skip: !apptForm.appointmentProviderId || selectedStripDay === null }
  );

  const availableDate = availabilityDay?.map(
    (item) => item.startTime.split("T")[0]
  );

  // ── Date-based API — fetches pre-calculated slots for a specific date ──
  const { data: availabilityByDateData, refetch: refetchSlot } =
    useGetProviderAvailabilityByDateQuery(
      {
        providerId: apptForm.appointmentProviderId,
        ...(apptForm.appointmentSubServiceId && {
          subServiceId: apptForm.appointmentSubServiceId,
        }),
        date: apptDate,
      },
      {
        skip:
          !apptForm.appointmentProviderId ||
          !apptDate ||
          !apptForm.appointmentSubServiceId,
      }
    );

  const slotByDate = availabilityByDateData?.[0]?.slots || [];

  const filteredSlots = useMemo(() => {
    if (!apptDate || !slotByDate.length) return [];

    const today = new Date();
    const selectedDate = new Date(apptDate);

    // Check if selected date is today
    const isToday =
      selectedDate.getFullYear() === today.getFullYear() &&
      selectedDate.getMonth() === today.getMonth() &&
      selectedDate.getDate() === today.getDate();

    if (!isToday) {
      return slotByDate;
    }

    // For today, only show future slots
    return slotByDate.filter((slot) => {
      const slotStart = new Date(slot.slotStart);
      return slotStart >= today;
    });
  }, [slotByDate, apptDate]);

  // ── Main convert form state ──
  const [convertForm, setConvertForm] = useState({
    createContact: true,
    createAccount: true,
    createDeal: true,
    createPatient: false,
    scheduleAppointment: false,
    existingAccountId: "",
    newAccountName: "",
    dealName: "",
    dealAmount: "",
    pipelineId: "",
    dealStageId: "",
    nationalityId: "",
    residencyId: "",
    appointmentDate: "",
    appointmentStartTime: "",
    appointmentEndTime: "",
    appointmentProviderId: "",
    appointmentSpecialityId: "",
    appointmentLocationId: "",
    appointmentClinicTypeId: "",
    appointmentServiceId: "",
    appointmentSubServiceId: "",
    appointmentNotes: "",
  });

  const [errors, setErrors] = useState({});
  const [appointmentErrors, setAppointmentErrors] = useState({});

  // ── Pipeline → deal stages ──
  const { data: stageData } = useDealStagesByPipelineQuery(
    { pipelineId: convertForm.pipelineId },
    { skip: !convertForm.pipelineId }
  );

  /* ── Derived option lists ── */
  const pipelineOptions = (pipeline?.data || []).map((i) => ({
    label: i.pipelineName,
    value: i.id,
  }));
  const dealStageOptions = (stageData?.data || []).map((i) => ({
    label: i.stageName,
    value: i.id,
  }));
  const accountOptions = (account?.data || []).map((i) => ({
    label: i.accountName,
    value: i.id,
  }));
  const nationalityOptions = (getAllCountry?.data || [])
    .filter((s) => s.isActive)
    .map((c) => ({
      label: c.countryName,
      value: c.id,
    }));
  const residencyOptions = (getAllResidency?.data || [])
    .filter((s) => s.isActive)
    .map((r) => ({
      label: r.residencyName,
      value: r.id,
    }));

  const specialityOptions = useMemo(
    () =>
      (specialitiesData?.data || [])
        .filter((s) => s.isActive)
        .map((s) => ({
          label: s.specialityName,
          value: s.id,
        })),
    [specialitiesData]
  );

  const doctorOptions = useMemo(
    () =>
      (doctorBySubService?.data || [])
        .filter((s) => s.isActive)
        .map((d) => ({
          label:
            d.providerName || `${d.firstName || ""} ${d.lastName || ""}`.trim(),
          value: d.id,
        })),
    [doctorBySubService]
  );

  const serviceOptions = useMemo(() => {
    if (!servicesData?.data) return [];
    const filtered = apptForm.appointmentSpecialityId
      ? servicesData.data.filter(
          (s) =>
            s.specialityId === apptForm.appointmentSpecialityId &&
            s.isActive &&
            !s.isDelete
        )
      : servicesData.data.filter((s) => s.isActive && !s.isDelete);
    return filtered.map((s) => ({
      label: s.serviceName || s.name,
      value: s.id,
    }));
  }, [servicesData, apptForm.appointmentSpecialityId]);

  const subServiceOptions = useMemo(() => {
    if (!subServicesData?.data || !apptForm.appointmentServiceId) return [];
    return subServicesData.data
      .filter(
        (ss) =>
          ss.serviceId === apptForm.appointmentServiceId &&
          ss.isActive &&
          !ss.isDelete
      )
      .map((ss) => ({ label: ss.subServiceName || ss.name, value: ss.id }));
  }, [subServicesData, apptForm.appointmentServiceId]);

  // const locationOptions = useMemo(
  //   () =>
  //     (locationsData?.data || []).map((l) => ({
  //       label: l.locationName,
  //       value: l.id,
  //     })),
  //   [locationsData]
  // );

  const locationOptions = useMemo(() => {
    if (
      !locationsData?.data ||
      !locationMappingData?.data ||
      !apptForm.appointmentProviderId ||
      !apptForm.appointmentSpecialityId
    ) {
      return [];
    }

    const validLocationIds = new Set(
      locationMappingData.data
        .filter(
          (m) =>
            m.providerId === apptForm.appointmentProviderId &&
            m.specialityId === apptForm.appointmentSpecialityId &&
            m.isActive &&
            !m.isDelete
        )
        .map((m) => m.locationId)
    );

    return locationsData.data
      .filter((l) => validLocationIds.has(l.id))
      .map((l) => ({
        label: l.locationName,
        value: l.id,
      }));
  }, [
    locationsData,
    locationMappingData,
    apptForm.appointmentProviderId,
    apptForm.appointmentSpecialityId,
  ]);

  // const clinicTypeOptions = useMemo(
  //   () =>
  //     (clinicTypesData?.data || []).map((ct) => ({
  //       label: ct.clinicTypeName,
  //       value: ct.id,
  //     })),
  //   [clinicTypesData]
  // );

  const clinicTypeOptions = useMemo(() => {
    if (!clinicTypesData?.data || !apptForm.appointmentLocationId) {
      return [];
    }

    const selectedLocation = locationsData?.data?.find(
      (l) => l.id === apptForm.appointmentLocationId
    );

    if (!selectedLocation?.clinicTypeId) {
      return [];
    }

    return clinicTypesData.data
      .filter((ct) => ct.id === selectedLocation.clinicTypeId)
      .map((ct) => ({
        label: ct.clinicTypeName,
        value: ct.id,
      }));
  }, [clinicTypesData, locationsData, apptForm.appointmentLocationId]);

  useEffect(() => {
    setApptForm((prev) => ({
      ...prev,
      appointmentLocationId: "",
      appointmentClinicTypeId: "",
    }));
  }, [apptForm.appointmentProviderId, apptForm.appointmentSpecialityId]);

  useEffect(() => {
    setApptForm((prev) => ({
      ...prev,
      appointmentClinicTypeId: "",
    }));
  }, [apptForm.appointmentLocationId]);

  /* ── Helpers to clear a single error key ── */
  const clearError = (key) => setErrors((prev) => ({ ...prev, [key]: "" }));
  const clearApptError = (key) =>
    setAppointmentErrors((prev) => ({ ...prev, [key]: "" }));

  /* ── Handlers ── */
  const handleConvertFormChange = (key, value) => {
    setConvertForm((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  };

  const handleApptFormChange = (key, value) => {
    setApptForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "appointmentSpecialityId") {
        next.appointmentServiceId = "";
        next.appointmentSubServiceId = "";
      }
      if (key === "appointmentServiceId") next.appointmentSubServiceId = "";
      if (key === "appointmentProviderId") {
        setApptDate(null);
        setApptTimeSlot(null);
        setSelectedStripDay(null);
        clearApptError("apptDate");
        clearApptError("apptTimeSlot");
      }
      return next;
    });
    clearApptError(key);
  };

  const handleSaveAppointment = () => {
    if (!validateAppointmentForm()) return;

    // Find the matched slot from API data
    const matchedSlot = slotByDate.find((slot) => {
      const label = new Date(slot.slotStart).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return label === apptTimeSlot;
    });

    if (!matchedSlot) return;

    // Extract HH:mm:ss from ISO timestamps
    const startHHMMSS = new Date(matchedSlot.slotStart)
      .toTimeString()
      .slice(0, 8);
    const endHHMMSS = new Date(matchedSlot.slotEnd).toTimeString().slice(0, 8);

    setConvertForm((prev) => ({
      ...prev,
      appointmentDate: new Date(apptDate).toISOString(),
      appointmentStartTime: startHHMMSS,
      appointmentEndTime: endHHMMSS,
      appointmentProviderId: apptForm.appointmentProviderId,
      appointmentSpecialityId: apptForm.appointmentSpecialityId,
      appointmentLocationId: apptForm.appointmentLocationId,
      appointmentClinicTypeId: apptForm.appointmentClinicTypeId,
      appointmentServiceId: apptForm.appointmentServiceId,
      appointmentSubServiceId: apptForm.appointmentSubServiceId,
      appointmentNotes: apptForm.appointmentNotes,
    }));
    // clear the outer appointment errors once saved
    clearError("appointmentDate");
    clearError("appointmentProviderId");
    setShowAppointmentModal(false);
  };

  const getUserId = () => {
    try {
      const raw = localStorage.getItem("hisuser");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (
        parsed?.userData?.user?.id || parsed?.userData?.user?.nameid || null
      );
    } catch {
      return null;
    }
  };

  /* ── Main form validation ── */
  const validateConvertForm = () => {
    const newErrors = {};

    if (convertForm.createAccount) {
      if (!convertForm.newAccountName && !convertForm.existingAccountId) {
        newErrors.newAccountName =
          "Account name is required, or select an existing account";
      }
    }

    if (convertForm.createDeal) {
      if (!convertForm.dealName) newErrors.dealName = "Deal name is required";
      if (!convertForm.pipelineId)
        newErrors.pipelineId = "Pipeline is required";
      if (!convertForm.dealStageId)
        newErrors.dealStageId = "Deal stage is required";
    }

    if (convertForm.createPatient) {
      if (!convertForm.nationalityId)
        newErrors.nationalityId = "Nationality is required";
      if (!convertForm.residencyId)
        newErrors.residencyId = "Residency is required";
    }

    if (convertForm.scheduleAppointment) {
      if (!convertForm.appointmentDate)
        newErrors.appointmentDate = "Please configure the appointment details";
      if (!convertForm.appointmentProviderId)
        newErrors.appointmentProviderId = "Provider is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ── Appointment modal validation ── */
  const validateAppointmentForm = () => {
    const newErrors = {};

    if (!apptForm.appointmentSpecialityId)
      newErrors.appointmentSpecialityId = "Speciality is required";

    if (!apptForm.appointmentServiceId)
      newErrors.appointmentServiceId = "Service is required";

    if (!apptForm.appointmentSubServiceId)
      newErrors.appointmentSubServiceId = "Sub-Service is required";

    if (!apptForm.appointmentProviderId)
      newErrors.appointmentProviderId = "Doctor / Provider is required";

    if (!apptForm.appointmentLocationId)
      newErrors.appointmentLocationId = "Location is required";

    if (!apptForm.appointmentClinicTypeId)
      newErrors.appointmentClinicTypeId = "Clinic type is required";

    if (!apptDate) newErrors.apptDate = "Please select an appointment date";

    if (!apptTimeSlot) newErrors.apptTimeSlot = "Please select a time slot";

    setAppointmentErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConvertSubmit = async () => {
    const isValid = validateConvertForm();
    if (!isValid) {
      showValidationError("Please fill all required fields");
      return;
    }
    try {
      const resolvedUserId = userId || getUserId() || null;
      const payload = {
        leadId: id,
        createContact: convertForm.createContact,
        createAccount: convertForm.createAccount,
        createDeal: convertForm.createDeal,
        ...(convertForm.createAccount && {
          newAccountName: convertForm.newAccountName || null,
          existingAccountId: convertForm.existingAccountId || null,
        }),
        ...(convertForm.createDeal && {
          dealName: convertForm.dealName || null,
          dealAmount: parseFloat(convertForm.dealAmount) || 0,
          pipelineId: convertForm.pipelineId || null,
          dealStageId: convertForm.dealStageId || null,
        }),
        createPatient: convertForm.createPatient,
        ...(convertForm.createPatient && {
          nationalityId: convertForm.nationalityId || null,
          residencyId: convertForm.residencyId || null,
        }),
        scheduleAppointment: convertForm.scheduleAppointment,
        ...(convertForm.scheduleAppointment && {
          appointmentDate: convertForm.appointmentDate || null,
          appointmentStartTime: convertForm.appointmentStartTime || null,
          appointmentEndTime: convertForm.appointmentEndTime || null,
          appointmentProviderId: convertForm.appointmentProviderId || null,
          appointmentSpecialityId: convertForm.appointmentSpecialityId || null,
          appointmentLocationId: convertForm.appointmentLocationId || null,
          appointmentClinicTypeId: convertForm.appointmentClinicTypeId || null,
          appointmentServiceId: convertForm.appointmentServiceId || null,
          appointmentSubServiceId: convertForm.appointmentSubServiceId || null,
          appointmentNotes: convertForm.appointmentNotes || null,
        }),
        convertedBy: resolvedUserId,
      };
      await convertLead(payload).unwrap();
      router.push("/crm/dashboard/leads");
    } catch (err) {
      console.error("Convert lead error:", err);
    }
  };

  const isApptConfigured =
    convertForm.scheduleAppointment &&
    convertForm.appointmentDate &&
    convertForm.appointmentStartTime;

  return (
    <div className="p-4">
      {/* ── Back button ── */}
      <button
        onClick={() => router.back()}
        className="text-md text-gray-600 cursor-pointer flex items-center gap-1 mb-4"
      >
        <FaArrowLeftLong className="text-gray-600" /> Back
      </button>

      {/* ── Page Header ── */}
      <div className="bg-[#152B40] p-5 text-white text-xl rounded-t-lg">
        <h2>Convert Lead</h2>
      </div>

      <div className="border border-gray-200 rounded-b-lg bg-white">
        <div className="p-6 space-y-6">
          {/* ── Checkboxes ── */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              Create from this lead:
            </p>
            <div className="flex flex-wrap gap-6">
              {[
                { key: "createContact", label: "Contact" },
                { key: "createAccount", label: "Account" },
                { key: "createDeal", label: "Deal" },
                { key: "createPatient", label: "Create Patient" },
                { key: "scheduleAppointment", label: "Schedule Appointment" },
              ].map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center gap-2 cursor-pointer text-sm text-gray-700"
                >
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-red-500 cursor-pointer"
                    checked={convertForm[key]}
                    onChange={(e) =>
                      handleConvertFormChange(key, e.target.checked)
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* ── Account Section ── */}
          {convertForm.createAccount && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-gray-700 border-b pb-2">
                Account Details
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    New Account Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="e.g. Acme Corp"
                    value={convertForm.newAccountName}
                    onChange={(e) =>
                      handleConvertFormChange("newAccountName", e.target.value)
                    }
                    className={
                      errors.newAccountName
                        ? "border-red-400 focus-visible:ring-red-300"
                        : ""
                    }
                  />
                  <FieldError message={errors.newAccountName} />
                </div>
                <CustomSelect
                  label="Or use Existing Account"
                  name="existingAccountId"
                  options={accountOptions}
                  value={convertForm.existingAccountId}
                  onChange={(val) =>
                    handleConvertFormChange("existingAccountId", val)
                  }
                />
              </div>
            </div>
          )}

          {/* ── Deal Section ── */}
          {convertForm.createDeal && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-gray-700 border-b pb-2">
                Deal Details
              </p>
              <div className="grid grid-cols-2 gap-4">
                {/* Deal Name */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Deal Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="e.g. Knee Surgery – Patient"
                    value={convertForm.dealName}
                    onChange={(e) =>
                      handleConvertFormChange("dealName", e.target.value)
                    }
                    className={
                      errors.dealName
                        ? "border-red-400 focus-visible:ring-red-300"
                        : ""
                    }
                  />
                  <FieldError message={errors.dealName} />
                </div>

                {/* Deal Amount */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Deal Amount
                  </label>
                  <div className="flex">
                    <span className="flex items-center px-3 border border-r-0 rounded-l-md bg-gray-100 text-gray-600 text-sm">
                      SAR
                    </span>
                    <Input
                      type="number"
                      placeholder="0.00"
                      className="rounded-l-none"
                      value={convertForm.dealAmount}
                      onChange={(e) =>
                        handleConvertFormChange("dealAmount", e.target.value)
                      }
                    />
                  </div>
                </div>

                {/* Pipeline */}
                <div>
                  <CustomSelect
                    label="Pipeline"
                    name="pipelineId"
                    options={pipelineOptions}
                    value={convertForm.pipelineId}
                    onChange={(val) =>
                      handleConvertFormChange("pipelineId", val)
                    }
                    required
                    error={errors.pipelineId}
                  />
                  <FieldError message={errors.pipelineId} />
                </div>

                {/* Deal Stage */}
                <div>
                  <CustomSelect
                    label="Deal Stage"
                    name="dealStageId"
                    options={dealStageOptions}
                    value={convertForm.dealStageId}
                    onChange={(val) =>
                      handleConvertFormChange("dealStageId", val)
                    }
                    required
                    error={errors.dealStageId}
                  />
                  <FieldError message={errors.dealStageId} />
                </div>
              </div>
            </div>
          )}

          {/* ── Patient Section ── */}
          {convertForm.createPatient && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-gray-700 border-b pb-2">
                Patient Details
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <CustomSelect
                    label="Nationality"
                    name="nationalityId"
                    options={nationalityOptions}
                    value={convertForm.nationalityId}
                    onChange={(val) =>
                      handleConvertFormChange("nationalityId", val)
                    }
                    required
                    error={errors.nationalityId}
                  />
                  <FieldError message={errors.nationalityId} />
                </div>
                <div>
                  <CustomSelect
                    label="Residency"
                    name="residencyId"
                    options={residencyOptions}
                    value={convertForm.residencyId}
                    onChange={(val) =>
                      handleConvertFormChange("residencyId", val)
                    }
                    required
                    error={errors.residencyId}
                  />
                  <FieldError message={errors.residencyId} />
                </div>
              </div>
            </div>
          )}

          {/* ── Schedule Appointment ── */}
          {convertForm.scheduleAppointment && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-gray-700 border-b pb-2">
                Appointment Details
              </p>

              {isApptConfigured ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                  <FaCheckCircle className="text-green-500 mt-0.5 text-lg flex-shrink-0" />
                  <div className="flex-1 text-sm text-gray-700 space-y-1">
                    <p className="font-semibold text-green-700">
                      Appointment Configured
                    </p>
                    <p>
                      <span className="font-medium">Date:</span>{" "}
                      {new Date(convertForm.appointmentDate).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </p>
                    <p>
                      <span className="font-medium">Time:</span>{" "}
                      {convertForm.appointmentStartTime} →{" "}
                      {convertForm.appointmentEndTime}
                    </p>
                    {convertForm.appointmentNotes && (
                      <p>
                        <span className="font-medium">Notes:</span>{" "}
                        {convertForm.appointmentNotes}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAppointmentModal(true)}
                    className="flex-shrink-0"
                  >
                    Edit
                  </Button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAppointmentModal(true)}
                    className={`flex items-center gap-2 px-4 py-2.5 border-2 border-dashed rounded-lg transition-colors text-sm font-medium cursor-pointer
                                            ${
                                              errors.appointmentDate
                                                ? "border-red-400 text-red-500 hover:bg-red-50"
                                                : "border-red-300 text-red-500 hover:bg-red-50"
                                            }`}
                  >
                    <FaCalendarAlt />
                    Configure Appointment
                  </button>
                  <FieldError message={errors.appointmentDate} />
                </>
              )}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="border-t p-4">
          <div className="w-full flex justify-center gap-3">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConvertSubmit}
              disabled={isConverting}
            >
              {isConverting ? "Converting..." : "Convert Lead"}
            </Button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
                APPOINTMENT MODAL
            ════════════════════════════════════== */}
      <Dialog
        open={showAppointmentModal}
        onOpenChange={setShowAppointmentModal}
        model={false}
      >
        <DialogContent
          className="max-w-5xl w-full max-h-[90vh] overflow-y-auto p-0"
          showCloseButton={true}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Modal Header */}
          <DialogHeader className="bg-[#152B40] text-white px-6 py-4 rounded-t-lg">
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <FaCalendarAlt />
              Schedule Appointment
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 space-y-6">
            {/* Row 1: Clinical Information */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
                Clinical Information
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Speciality */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Speciality <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={apptForm.appointmentSpecialityId}
                    onChange={(e) =>
                      handleApptFormChange(
                        "appointmentSpecialityId",
                        e.target.value
                      )
                    }
                    className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]
                                            ${
                                              appointmentErrors.appointmentSpecialityId
                                                ? "border-red-400"
                                                : "border-[#446986]"
                                            }`}
                  >
                    <option value="">Select speciality</option>
                    {specialityOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    message={appointmentErrors.appointmentSpecialityId}
                  />
                </div>

                {/* Service */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Service <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={apptForm.appointmentServiceId}
                    onChange={(e) =>
                      handleApptFormChange(
                        "appointmentServiceId",
                        e.target.value
                      )
                    }
                    className="w-full border border-[#446986] rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]"
                  >
                    <option value="">Select service</option>
                    {serviceOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    message={appointmentErrors.appointmentServiceId}
                  />
                </div>

                {/* Sub-Service */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sub-Service <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={apptForm.appointmentSubServiceId}
                    onChange={(e) =>
                      handleApptFormChange(
                        "appointmentSubServiceId",
                        e.target.value
                      )
                    }
                    className="w-full border border-[#446986] rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]"
                  >
                    <option value="">Select sub-service</option>
                    {subServiceOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    message={appointmentErrors.appointmentSubServiceId}
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Provider & Location */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
                Provider & Location
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Doctor / Provider */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Doctor / Provider <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={apptForm.appointmentProviderId}
                    onChange={(e) =>
                      handleApptFormChange(
                        "appointmentProviderId",
                        e.target.value
                      )
                    }
                    className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]
                                            ${
                                              appointmentErrors.appointmentProviderId
                                                ? "border-red-400"
                                                : "border-[#446986]"
                                            }`}
                  >
                    <option value="">Select provider</option>
                    {doctorOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    message={appointmentErrors.appointmentProviderId}
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={apptForm.appointmentLocationId}
                    onChange={(e) =>
                      handleApptFormChange(
                        "appointmentLocationId",
                        e.target.value
                      )
                    }
                    className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]
                                            ${
                                              appointmentErrors.appointmentLocationId
                                                ? "border-red-400"
                                                : "border-[#446986]"
                                            }`}
                  >
                    <option value="">Select location</option>
                    {locationOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    message={appointmentErrors.appointmentLocationId}
                  />
                </div>

                {/* Clinic Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Clinic Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={apptForm.appointmentClinicTypeId}
                    onChange={(e) =>
                      handleApptFormChange(
                        "appointmentClinicTypeId",
                        e.target.value
                      )
                    }
                    className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]
                                            ${
                                              appointmentErrors.appointmentClinicTypeId
                                                ? "border-red-400"
                                                : "border-[#446986]"
                                            }`}
                  >
                    <option value="">Select clinic type</option>
                    {clinicTypeOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    message={appointmentErrors.appointmentClinicTypeId}
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Calendar + Time Slots */}
            {apptForm.appointmentProviderId ? (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
                  Select Date & Time <span className="text-red-500">*</span>
                </p>

                <div className="my-5 lg:mt-0 flex items-center">
                  <span className="px-3 py-3 text-sm rounded-l-lg bg-(--primary-red) text-white">
                    Available
                  </span>

                  {stripAvailability.map((d, index) => (
                    <span
                      key={d.dayNumber}
                      onClick={() => {
                        if (!d.isAvailable) return;
                        setSelectedStripDay(d.dayNumber);
                      }}
                      className={`
        px-3 py-3 text-sm border-(--primary-red)
        ${index === 0 ? "border-l" : ""}
        ${index === stripAvailability.length - 1 ? "rounded-r-lg border-r" : ""}
        border-t border-b
        ${
          !d.isAvailable
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : selectedStripDay === d.dayNumber
            ? "bg-(--primary-red) text-white font-bold cursor-pointer"
            : "bg-white text-(--primary-red) cursor-pointer hover:bg-red-50"
        }
      `}
                      title={
                        d.isAvailable
                          ? `Click to view slots for ${d.day}`
                          : "Not available"
                      }
                    >
                      {d.day}
                    </span>
                  ))}
                </div>

                <AppointmentCalendar
                  availableDates={availableDate}
                  onDateSelect={(d) => {
                    setApptDate(d);
                    setApptTimeSlot(null);
                    clearApptError("apptDate");
                    clearApptError("apptTimeSlot");
                  }}
                  selectedDate={apptDate}
                  // slotByDate={slotByDate}
                  slotByDate={filteredSlots}
                  selectedTimeSlot={apptTimeSlot}
                  onTimeSlotSelect={(label) => {
                    setApptTimeSlot(label);
                    clearApptError("apptTimeSlot");
                  }}
                />
                <FieldError message={appointmentErrors.apptDate} />
                <FieldError message={appointmentErrors.apptTimeSlot} />

                {/* Selected summary */}
                {apptDate && apptTimeSlot && (
                  <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
                    <span className="font-semibold">Selected: </span>
                    {new Date(apptDate + "T00:00:00").toLocaleDateString(
                      "en-US",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                    {" at "}
                    <span className="font-semibold">{apptTimeSlot}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400 text-sm border border-dashed rounded-lg">
                <FaUser className="text-4xl mb-2 opacity-20" />
                <p>Select a Doctor / Provider to see the schedule</p>
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Appointment Notes
              </label>
              <textarea
                rows={3}
                placeholder="Add any notes for the appointment..."
                value={apptForm.appointmentNotes}
                onChange={(e) =>
                  handleApptFormChange("appointmentNotes", e.target.value)
                }
                className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
              />
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowAppointmentModal(false)}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={handleSaveAppointment}>
                Save Appointment Details
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ConvertLeadPage;
