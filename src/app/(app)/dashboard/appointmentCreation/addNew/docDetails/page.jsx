"use client";

import Link from "next/link";
import React, { useMemo, useState, useEffect, useRef } from "react";
import { FaUser } from "react-icons/fa6";
import { GoArrowLeft } from "react-icons/go";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AppointmentCalendar from "@/components/reuseableComponents/calander";
import {
  useDoctorByIdQuery,
  useGetProviderAvailabilityQuery,
  useGetProviderAvailabilityByDateQuery,
  useDoctorAvailabilityGetAllQuery,
  useDoctorBySubServiceIdQuery,
} from "@/features/api/doctorApi";
import {
  useServiceMasterQuery,
  useSubServiceMasterQuery,
  useSpecialityMasterQuery,
  useSpecialtyMasterByProviderIdQuery,
  useServiceMasterBySpecialityIdQuery,
  useSubServiceByServiceIdQuery,
} from "@/features/api/serviceMaster";
import {
  useAppointmentsQuery,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
  useGetAppointmentByAppointmentIdQuery,
} from "@/features/api/appointmentApi";
import {
  useLocationMappingQuery,
  useLocationsQuery,
} from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import Swal from "sweetalert2";
import { useLeadsQuery, useLeadStatusQuery } from "@/features/api/leadApi";
import Select from "@/components/ui/Select";
import { usePatientList } from "@/hooks/usePatientList";
import DoctorProfile from "./components/DoctorProfile";
import ProfileImage from "@/components/reuseableComponents/ProfileImage";

const getUserData = () => {
  try {
    const raw = localStorage.getItem("hisuser");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Handle both shapes: { user: {...} } and { userData: { user: {...} } }
    return parsed?.userData?.user ?? parsed?.user ?? null;
  } catch {
    return null;
  }
};

const dayMap = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const stripDayNumbers = [1, 2, 3, 4, 5, 6, 0];

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
const DoctorDetailsPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const docIdFromParams = searchParams.get("docId");
  const urlDay = searchParams.get("day");
  const urlDayNumber = dayMap[urlDay] ?? null;

  const appointmentId = searchParams.get("appointmentId");
  const isEditMode = !!appointmentId;

  const [selectedStripDay, setSelectedStripDay] = useState(urlDayNumber);

  // Pre-fill params from the speciality → service → doctor flow
  const prefillSpecialityId = searchParams.get("prefillSpecialityId") || "";
  const prefillServiceId = searchParams.get("prefillServiceId") || "";
  const prefillSubServiceId = searchParams.get("prefillSubServiceId") || "";

  const isPrefilled =
    !!prefillSpecialityId && !!prefillServiceId && !!prefillSubServiceId;

  const isPrefilledFlow =
    !!prefillSpecialityId && !!prefillServiceId && !!prefillSubServiceId;

  const isDirectDoctorFlow =
    !!docIdFromParams && !isPrefilledFlow && !isEditMode;

  const isEditFlow = isEditMode;

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const { data: appointmentInfo, isLoading: isAppointmentLoading } =
    useGetAppointmentByAppointmentIdQuery(
      { appointmentId },
      { skip: !isEditMode }
    );

  const docId = docIdFromParams || appointmentInfo?.providerId || null;

  // ── Form ───
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patientId: "",
      phone: "",
      specialityId: "",
      serviceId: "",
      subServiceId: "",
      locationId: "",
      clinicTypeId: "",
      providerId: docId,
      appointmentDate: "",
      duration: "30",
      isFollowUp: "no",
      appointmentType: "1", // default NewPatient
      notes: "",
      walkIn: true,
      consultationType: "virtual",
      timeSlot: "",
      leadId: "",
    },
  });

  const handleStripDayClick = (dayNumber) => {
    setSelectedStripDay(dayNumber);
  };

  const appointmentTypeOptions = [
    { label: "New Patient", value: "1" },
    { label: "Follow Up", value: "2" },
    { label: "Emergency", value: "3" },
    { label: "Routine", value: "4" },
    { label: "Specialist", value: "5" },
    { label: "Teleconsultation", value: "6" },
  ];
  // ── API Queries ───────────────────────────────
  const { data: doctorData, isLoading: isDoctorLoading } = useDoctorByIdQuery(
    { id: docId },
    { skip: !docId }
  );

  const { data: providerAvailability } = useDoctorAvailabilityGetAllQuery();
  // const { data: servicesData } = useServiceMasterQuery();
  // const { data: subServicesData } = useSubServiceMasterQuery();
  const { data: specialitiesData } = useSpecialityMasterQuery({
    pageNumber: 1,
    pageSize: 100,
  });
  const { data: appointmentsData } = useAppointmentsQuery();
  const { data: locationsData } = useLocationsQuery();
  const { data: clinicTypesData } = useClinicTypesQuery();
  const { data: allLeads } = useLeadsQuery();
  const { data: allLeadsStatus } = useLeadStatusQuery();
  const { data: locationMappingData } = useLocationMappingQuery();
  // ── Mutations ─────────────────────────────────
  const [bookAppointment, { isLoading: isBooking }] =
    useCreateAppointmentMutation();
  const [updateAppointment, { isLoading: isUpdating }] =
    useUpdateAppointmentMutation();

  const loadPatients = usePatientList();

  // Patient handed over by the post-registration "Book appointment" button (components/patient/print/PostRegistrationActions).
  // Consumed once and only if fresh (30 min), so a stale hand-off can never preselect the wrong patient later.
  const [prefillPatient, setPrefillPatient] = useState(null);
  useEffect(() => {
    if (isEditMode) return;
    try {
      const raw = sessionStorage.getItem("prefillAppointmentPatient");
      if (!raw) return;
      sessionStorage.removeItem("prefillAppointmentPatient");
      const { savedAt, patient } = JSON.parse(raw);
      if (!patient?.id || Date.now() - Number(savedAt) > 30 * 60 * 1000) return;
      setPrefillPatient(patient);
      setValue("patientId", patient.id);
      setValue(
        "phone",
        patient.contactNumber ? String(patient.contactNumber) : ""
      );
    } catch {
      // ignore malformed hand-off data
    }
  }, [isEditMode, setValue]);

  const isSaving = isBooking || isUpdating;

  // ── Watched values ────────────────────────────
  const watchPatientId = watch("patientId");
  const watchSpecialityId = watch("specialityId");
  const watchServiceId = watch("serviceId");
  const watchSubServiceId = watch("subServiceId");
  const watchLocationId = watch("locationId");
  const watchClinicTypeId = watch("clinicTypeId");
  const watchAppointmentType = watch("appointmentType");
  const watchWalkIn = watch("walkIn");
  const watchLeadId = watch("leadId");
  const watchProviderId = watch("providerId");

  const { data: doctorBySubServiceId, error: doctorBySubServiceIdError } =
    useDoctorBySubServiceIdQuery(
      { subServiceId: watchSubServiceId },
      { skip: !watchSubServiceId }
    );

  const { data: serviceBySpecialityId } = useServiceMasterBySpecialityIdQuery(
    watchSpecialityId,
    { skip: !watchSpecialityId }
  );

  const { data: subServicesByServiceId } = useSubServiceByServiceIdQuery(
    watchServiceId,
    { skip: !watchServiceId }
  );
  // console.log("subServicesByServiceId", subServicesByServiceId);

  useEffect(() => {
    if (doctorBySubServiceIdError) {
      // console.log(
      //   "Error fetching doctors by sub-service ID:",
      //   doctorBySubServiceIdError
      // );
      Swal.fire({
        icon: "error",
        title:
          doctorBySubServiceIdError?.data?.message ||
          "Failed to load doctors for the selected sub-service",
        text: doctorBySubServiceIdError.message,
      });
    }
  }, [doctorBySubServiceIdError]);

  const findProviderAvailabeDay = (providers, providerId) => {
    return providers?.reduce((matchedProvider, currentProvider) => {
      if (currentProvider.providerId === providerId) {
        return currentProvider;
      }

      return matchedProvider;
    }, null);
  };

  const { data: specialtyByProvider } = useSpecialtyMasterByProviderIdQuery(
    {
      providerId: docId,
    },
    { skip: !docId }
  );

  const DoctorAvailableDay = findProviderAvailabeDay(
    providerAvailability,
    docId
  );

  // Day based API
  const { data: availabilityDay } = useGetProviderAvailabilityQuery(
    {
      providerId: docId,
      day: selectedStripDay,
      ...(watchSubServiceId && {
        subServiceId: watchSubServiceId,
      }),
    },
    { skip: !docId || selectedStripDay === null }
  );

  const availableDate = availabilityDay?.map(
    (item) => item.startTime.split("T")[0]
  );

  // Date based API
  const { data: availabilityByDateData, refetch: refetchSlot } =
    useGetProviderAvailabilityByDateQuery(
      {
        providerId: docId,
        ...(watchSubServiceId && {
          subServiceId: watchSubServiceId,
        }),
        date: selectedDate,
      },
      { skip: !docId || !selectedDate || !watchSubServiceId }
    );

  const slotByDate = availabilityByDateData?.[0]?.slots || [];

  // for hide past time slot
  const filteredSlots = useMemo(() => {
    if (!slotByDate?.length || !selectedDate) return [];

    const now = new Date();

    const selectedDateObj = new Date(selectedDate);

    const isToday =
      selectedDateObj.getFullYear() === now.getFullYear() &&
      selectedDateObj.getMonth() === now.getMonth() &&
      selectedDateObj.getDate() === now.getDate();

    return slotByDate.filter((slot) => {
      // Hide booked slots
      if (!slot.isAvailable) return false;

      // For future dates show all available slots
      if (!isToday) return true;

      // For today hide past slots
      return new Date(slot.slotStart) > now;
    });
  }, [slotByDate, selectedDate]);

  // Keep a live ref so onSubmit never reads a stale closure value
  // const slotByDateRef = useRef(slotByDate);
  // useEffect(() => {
  //   slotByDateRef.current = slotByDate;
  // }, [slotByDate]);

  const slotByDateRef = useRef(filteredSlots);

  useEffect(() => {
    slotByDateRef.current = filteredSlots;
  }, [filteredSlots]);

  const stripAvailability = useMemo(() => {
    const availableDays = DoctorAvailableDay?.availableDays ?? [];
    return dayNames.map((dayLabel, i) => ({
      day: dayLabel,
      dayNumber: stripDayNumbers[i],
      isAvailable: availableDays.includes(stripDayNumbers[i]),
    }));
  }, [DoctorAvailableDay]);

  // ── Process doctor data ───────────────────────
  const doctor = useMemo(() => {
    if (!doctorData?.data) return null;
    const doc = doctorData.data;
    return {
      id: doc.id,
      name:
        doc.providerName ||
        `${doc.firstName || ""} ${doc.lastName || ""}`.trim(),
      doctorId: doc.providerCode || doc.id,
      profileImageUrl: doc.profileImageUrl || "",
      specialty:
        doc.specialization || doc.specialityName || doc.speciality || "General",
      profile: doc.summary || doc.description || doc.profile,
      qualification: doc.qualification || doc.qualifications,
      email: doc.email,
      phone: doc.contactNumber || doc.phoneNumber,
      consultationType: doc.consultationType || "virtual",
      designation: doc.designation,
      experienceYears: doc.experienceYears,
      specializationName: doc.specializationName,
    };
  }, [doctorData]);
  const leadOptions = useMemo(() => {
    if (!allLeads?.data || !allLeadsStatus?.data) return [];

    // Find the "Consultation Scheduled" status id
    const consultationScheduledStatus = allLeadsStatus.data.find(
      (s) => s.statusName === "Consultation Scheduled"
    );
    if (!consultationScheduledStatus) return [];

    return allLeads.data
      .filter(
        (lead) =>
          lead.leadStatusId === consultationScheduledStatus.id &&
          lead.isActive &&
          !lead.isDelete
      )
      .map((lead) => ({
        label: lead.fullName || `${lead.firstName} ${lead.lastName}`.trim(),
        value: lead.id,
      }));
  }, [allLeads, allLeadsStatus]);

  const specialityOptionsByProvider = useMemo(() => {
    const specialty = specialtyByProvider?.data;

    return specialty
      ? [
          {
            label: specialty.specialityName,
            value: specialty.id,
          },
        ]
      : [];
  }, [specialtyByProvider]);

  const specialityOptions = useMemo(
    () =>
      (specialitiesData?.data ?? []).map((s) => ({
        label: s.specialityName,
        value: s.id,
      })),
    [specialitiesData]
  );

  const specialityDropdownOptions = useMemo(() => {
    // Scenario 1 + 2
    if (isPrefilledFlow || isDirectDoctorFlow) {
      return specialityOptionsByProvider;
    }

    // Scenario 3 (Edit)
    if (isEditFlow) {
      return specialityOptions;
    }

    return specialityOptions;
  }, [
    isPrefilledFlow,
    isDirectDoctorFlow,
    isEditFlow,
    specialityOptionsByProvider,
    specialityOptions,
  ]);

  const serviceOptionsBySpeciality = useMemo(() => {
    if (!serviceBySpecialityId) return [];

    const filteredServices = prefillServiceId
      ? serviceBySpecialityId.filter(
          (service) => service.id === prefillServiceId
        )
      : serviceBySpecialityId;

    return filteredServices.map((service) => ({
      label: service.serviceName,
      value: service.id,
    }));
  }, [serviceBySpecialityId, prefillServiceId]);

  const subServiceOptionsByService = useMemo(() => {
    if (!subServicesByServiceId) return [];
    const filteredSubServices = prefillSubServiceId
      ? subServicesByServiceId?.filter((ss) => ss.id === prefillSubServiceId)
      : subServicesByServiceId;
    return filteredSubServices?.map((ss) => ({
      label: ss.subServiceName || ss.name,
      value: ss.id,
    }));
  }, [subServicesByServiceId, prefillSubServiceId]);

  // ⭐ Sub-service options — filtered by selected service
  // const subServiceOptions = useMemo(() => {
  //   if (!subServicesData?.data || !watchServiceId) return [];
  //   return subServicesData.data
  //     .filter(
  //       (ss) => ss.serviceId === watchServiceId && ss.isActive && !ss.isDelete
  //     )
  //     .map((ss) => ({
  //       label: ss.subServiceName || ss.name,
  //       value: ss.id,
  //     }));
  // }, [subServicesData, watchServiceId]);

  // ── Pre-fill speciality + service from URL (selectService → create → here flow) ──
  useEffect(() => {
    if (!prefillSpecialityId) return;
    setValue("specialityId", prefillSpecialityId, { shouldValidate: true });
  }, [prefillSpecialityId, setValue]);

  // ── Pre-fill ALL fields from appointment details in edit mode ──────────────
  const editPrefillDone = useRef(false);
  useEffect(() => {
    if (!isEditMode || !appointmentInfo || editPrefillDone.current) return;

    const info = appointmentInfo;
    // console.log("appointmentInfo", info);

    // scalar form fields
    setValue("patientId", info.patientId || "");
    setValue("specialityId", info.specialityId || "");
    setValue("subServiceId", info?.subService?.id || "");
    setValue("locationId", info?.locationId || "");
    setValue("clinicTypeId", info?.clinicType?.id || "");
    setValue("notes", info.notes || "");
    setValue("leadId", info.leadId || "");
    setValue("walkIn", info.appointmentType !== "virtual");
    setValue("consultationType", info.appointmentType || "virtual");
    setValue("providerId", info.providerId || "");

    // reasonForVisit → appointmentType option value
    const matchedType = appointmentTypeOptions.find(
      (o) => o.label === info.reasonForVisit
    );
    if (matchedType) setValue("appointmentType", matchedType.value);

    // phone from nested patient object
    if (info.patient?.contactNumber) {
      setValue("phone", String(info.patient.contactNumber));
    }

    const t1 = setTimeout(() => {
      setValue("serviceId", info.serviceId || "", {
        shouldValidate: true,
      });

      const t2 = setTimeout(() => {
        setValue("subServiceId", info?.subService?.id || "", {
          shouldValidate: true,
        });

        // First set location
        setValue("locationId", info.locationId || "", {
          shouldValidate: true,
        });

        // Wait for clinicTypeOptions to build
        setTimeout(() => {
          setValue("clinicTypeId", info?.clinicTypeId || "", {
            shouldValidate: true,
          });
        }, 300);
      }, 300);

      return () => clearTimeout(t2);
    }, 300);

    // date & time slot
    if (info.appointmentDate) {
      const dateStr = info.appointmentDate.split("T")[0]; // "YYYY-MM-DD"
      setSelectedDate(dateStr);
      setValue("appointmentDate", dateStr);
    }

    if (info.startTime) {
      // startTime from API is "HH:mm:ss" — convert to "hh:mm AM/PM" label
      const [hh, mm] = info.startTime.split(":").map(Number);
      const d = new Date();
      d.setHours(hh, mm, 0, 0);
      const label = d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      setSelectedTimeSlot(label);
      setValue("timeSlot", label);
    }

    // activate correct availability-strip day
    if (info.appointmentDate) {
      const dateStr = info.appointmentDate.split("T")[0];
      const [y, m, d] = dateStr.split("-").map(Number);
      const dow = new Date(y, m - 1, d).getDay(); // 0=Sun … 6=Sat
      setSelectedStripDay(dow);
    }

    const doneTimer = setTimeout(() => {
      editPrefillDone.current = true;
    }, 800);

    return () => clearTimeout(t1);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, appointmentInfo]);

  useEffect(() => {
    if (!prefillServiceId || !prefillSpecialityId) return;
    // Wait for the reset-on-speciality-change effect to fire first, then set service
    const t = setTimeout(() => {
      setValue("serviceId", prefillServiceId, { shouldValidate: true });
    }, 100);
    return () => clearTimeout(t);
  }, [prefillServiceId, prefillSpecialityId, watchSpecialityId, setValue]);

  useEffect(() => {
    if (
      !prefillSubServiceId ||
      !watchServiceId ||
      !subServiceOptionsByService.length
    ) {
      return;
    }

    // check subservice belongs to selected service
    // const isValidSubService = subServiceOptions.some(
    //   (ss) => ss.value === prefillSubServiceId
    // );

    // if (!isValidSubService) return;

    const t = setTimeout(() => {
      setValue("subServiceId", prefillSubServiceId, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }, 100);

    return () => clearTimeout(t);
  }, [
    prefillSubServiceId,
    watchServiceId,
    subServiceOptionsByService.length,
    setValue,
  ]);

  useEffect(() => {
    if (isEditMode && !editPrefillDone.current) return;

    setValue("providerId", "");
  }, [watchSubServiceId, setValue, isEditMode]);

  useEffect(() => {
    // Prevent reset during edit prefill
    if (isEditMode && !editPrefillDone.current) return;

    // Prevent reset for prefilled flow
    if (prefillSpecialityId && watchSpecialityId === prefillSpecialityId) {
      return;
    }

    setValue("serviceId", "");
    setValue("subServiceId", "");
    setValue("locationId", "");
    setValue("clinicTypeId", "");
  }, [watchSpecialityId, setValue, prefillSpecialityId, isEditMode]);

  useEffect(() => {
    if (isEditMode && !editPrefillDone.current) return;

    setValue("subServiceId", "");
  }, [watchServiceId, setValue, isEditMode]);

  useEffect(() => {
    if (isEditMode && !editPrefillDone.current) return;

    setValue("clinicTypeId", "");
  }, [watchLocationId, setValue, isEditMode]);

  const activeSpecialityId = watchSpecialityId;

  // ── Total appointments count (for number gen) ─
  const totalAppointments = useMemo(() => {
    return Array.isArray(appointmentsData)
      ? appointmentsData
      : appointmentsData?.data ?? [];
  }, [appointmentsData]);

  const doctorBySubServiceOptions = useMemo(() => {
    return (doctorBySubServiceId?.data ?? []).map((d) => ({
      label: `${d.providerName || ""}`.trim(),
      value: d.id,
    }));
  }, [doctorBySubServiceId]);

  // ⭐ Service options — FILTERED by selected speciality
  // const serviceOptions = useMemo(() => {
  //   if (!servicesData?.data) return [];
  //   const filtered = watchSpecialityId
  //     ? servicesData.data.filter(
  //         (s) =>
  //           s.specialityId === watchSpecialityId && s.isActive && !s.isDelete
  //       )
  //     : servicesData.data.filter((s) => s.isActive && !s.isDelete);

  //   return filtered.map((s) => ({
  //     label: s.serviceName || s.name,
  //     value: s.id,
  //   }));
  // }, [servicesData, watchSpecialityId]);

  const locationOptions = useMemo(() => {
    if (!locationsData?.data || !locationMappingData?.data) return [];

    // Get locationIds mapped to this doctor + selected speciality
    const validLocationIds = new Set(
      locationMappingData.data
        .filter(
          (m) =>
            m.providerId === docId &&
            m.specialityId === activeSpecialityId &&
            m.isActive &&
            !m.isDelete
        )
        .map((m) => m.locationId)
    );

    if (validLocationIds.size === 0) return [];

    return locationsData.data
      .filter((l) => validLocationIds.has(l.id) && l.isActive === true)
      .map((l) => ({
        label: l.locationName,
        value: l.id,
      }));
  }, [locationsData, locationMappingData, docId, activeSpecialityId]);
  const clinicTypeOptions = useMemo(() => {
    if (!clinicTypesData?.data || !watchLocationId) return [];

    const selectedLocation = locationsData?.data?.find(
      (location) => location.id === watchLocationId
    );

    const clinicType = clinicTypesData.data.find(
      (ct) => ct.isActive === true && ct.id === selectedLocation?.clinicTypeId
    );

    return clinicType
      ? [
          {
            label: clinicType.clinicTypeName,
            value: clinicType.id,
          },
        ]
      : [];
  }, [clinicTypesData, locationsData, watchLocationId]);

  // ── Handlers ──────────────────────────────────
  // const handlePatientChange = (patientId) => {
  //   const patient = patientsData?.data?.find((p) => p.id === patientId);
  //   if (patient) {
  //     setValue("phone", patient.contactNumber || patient.phoneNumber || "");
  //   }
  // };

  const handlePatientChange = (patientId, patient) => {
    // console.log("onChange Value from Select:", patient);
    // update RHF patientId
    setValue("patientId", patientId, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

    // fill phone from selected async option
    setValue("phone", patient?.contactNumber || patient?.phoneNumber || "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTimeSlot(null);
    setValue("appointmentDate", date);
    setValue("timeSlot", "");
  };

  const handleTimeSlotChange = (slot) => {
    setSelectedTimeSlot(slot);
    setValue("timeSlot", slot);
  };

  // ── Submit ────────────────────────────────────
  const onSubmit = async (data) => {
    if (!selectedDate) {
      Swal.fire({ icon: "warning", title: "Please select a date" });
      return;
    }
    if (!selectedTimeSlot) {
      Swal.fire({ icon: "warning", title: "Please select a time slot" });
      return;
    }
    if (!data.locationId) {
      Swal.fire({ icon: "warning", title: "Please select a location" });
      return;
    }
    if (!data.clinicTypeId) {
      Swal.fire({ icon: "warning", title: "Please select a clinic type" });
      return;
    }

    // ── Read from localStorage ──────────────────
    const userData = getUserData();
    const tenantId = userData?.tenantId || "";
    const entityId = userData?.selectedEntityId || "";
    const currentUserId = userData?.id || userData?.nameid || "";
    const now = new Date().toISOString();

    // ── Resolve start / end times from live slot data ──────────────────────
    const liveSlots = slotByDateRef.current;
    let startTime, endTime;

    const matchedSlot = liveSlots.find((slot) => {
      const label = new Date(slot.slotStart).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return label === selectedTimeSlot;
    });

    if (matchedSlot) {
      // Slot was picked from live API data — use exact timestamps
      startTime = matchedSlot.slotStart;
      endTime = matchedSlot.slotEnd;
    } else if (
      isEditMode &&
      appointmentInfo?.startTime &&
      appointmentInfo?.endTime
    ) {
      // Edit mode with unchanged slot (user did not re-pick from calendar)
      // Reconstruct ISO-like strings from the original appointment date + times
      const datePrefix = selectedDate; // "YYYY-MM-DD"
      startTime = `${datePrefix}T${appointmentInfo.startTime}`;
      endTime = `${datePrefix}T${appointmentInfo.endTime}`;
    } else {
      Swal.fire({
        icon: "warning",
        title: "Could not resolve the selected time slot. Please re-select.",
      });
      return;
    }

    // ── Shared payload fields ───────────────────
    const sharedFields = {
      patientId: data.patientId,
      specialityId: data.specialityId,
      providerId: data?.providerId || docId,
      locationId: data.locationId,
      clinicTypeId: data.clinicTypeId,
      appointmentType: data.consultationType,
      serviceId: data.serviceId,
      subServiceId: data.subServiceId || null,
      appointmentDate: selectedDate,
      startTime,
      endTime,
      priority: "normal",
      reasonForVisit:
        appointmentTypeOptions.find((t) => t.value === data.appointmentType)
          ?.label || "",
      notes: data.notes || "",
      isActive: true,
      isDelete: false,
      tenantId,
      entityId,
      isWalkIn: data.walkIn,
      leadId: data.leadId || null,
    };

    try {
      if (isEditMode) {
        // ── UPDATE ──────────────────────────────
        const updatePayload = {
          ...sharedFields,
          id: appointmentInfo.id,
          appointmentNumber: appointmentInfo.appointmentNumber,
          status: appointmentInfo.status,
          modifyBy: currentUserId,
          modifyOn: now,
        };
        await updateAppointment(updatePayload).unwrap();
        Swal.fire({
          icon: "success",
          title: "Appointment Updated!",
          text: "Appointment has been updated successfully.",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        // ── CREATE ──────────────────────────────
        const createPayload = {
          ...sharedFields,
          status: 1,
          createdBy: currentUserId,
          createdOn: now,
          modifyBy: currentUserId,
          modifyOn: now,
        };
        await bookAppointment(createPayload).unwrap();
        Swal.fire({
          icon: "success",
          title: "Appointment Created!",
          text: "Appointment has been created successfully.",
          timer: 2000,
          showConfirmButton: false,
        });
      }

      refetchSlot();
      setTimeout(() => router.push("/dashboard/appointmentCreation"), 2000);
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: isEditMode ? "Update Failed" : "Booking Failed",
        text: error?.data?.message || error?.message || "Something went wrong",
      });
    }
  };

  // ── Loading / Not-found states ────────────────
  if (isDoctorLoading || isAppointmentLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  // In edit mode the doctor loads after appointmentInfo resolves docId —
  // show spinner until both are ready.
  if (isEditMode && !appointmentInfo) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500">Doctor not found</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      {/* Back */}
      <div className="flex gap-3 justify-between items-center">
        <p
          onClick={() => router.back()}
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5" />
          Back
        </p>
      </div>

      <div className="mt-8 bg-white rounded-lg">
        {/* ── Doctor Header ── */}
        <div className="bg-(--primary-hover) text-white py-6 px-6 rounded-t-lg flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="w-26 h-26 rounded-full bg-white border-4 border-white flex items-center justify-center overflow-hidden shrink-0">
              <ProfileImage
                src={doctor.profileImageUrl}
                alt={doctor.name || ""}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-lg font-semibold">{doctor.name}</h1>
              <p className="text-sm text-white">#{doctor.doctorId}</p>
              <p className="text-sm text-white">{doctor.specializationName}</p>
            </div>
          </div>

          {/* Availability strip */}
          <div className="my-5 lg:mt-0 flex items-center">
            <span className="px-3 py-3 text-sm rounded-l-lg bg-(--primary-red) text-white">
              Available
            </span>

            {stripAvailability.map((d, index) => (
              <span
                key={d.day}
                onClick={() =>
                  d.isAvailable && handleStripDayClick(d.dayNumber)
                }
                className={`
                      px-3 py-3 text-sm border-(--primary-red)
                      ${index === 0 ? "border-l" : ""}
                      ${
                        index === stripAvailability.length - 1
                          ? "rounded-r-lg border-r"
                          : ""
                      }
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
        </div>

        {/* ── Doctor Profile ── */}
        <DoctorProfile doctor={doctor} />

        {/* ── Appointment Form ── */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="border-t pt-5 border-gray-200">
            <div className="p-6 flex flex-col lg:flex-row gap-6">
              {/* ── LEFT: Registration Form ── */}
              <div className="w-full lg:w-1/2">
                {/* Consult type */}
                {/* Walk-in type */}
                <div className="flex gap-6 mb-4">
                  <p className="text-lg font-semibold">Consult Type</p>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value={false}
                        checked={watchWalkIn === false}
                        onChange={() => setValue("walkIn", false)}
                      />
                      <span className="text-sm">Virtual</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value={true}
                        checked={watchWalkIn === true}
                        onChange={() => setValue("walkIn", true)}
                      />
                      <span className="text-sm">In-Person</span>
                    </label>
                  </div>
                </div>

                <Card className="bg-gray-50 border border-gray-200">
                  <CardHeader className="border-b border-gray-200">
                    <p className="text-2xl font-semibold text-red-500">
                      Register Appointment
                    </p>
                  </CardHeader>

                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                      {/* Patient */}

                      <div className="relative">
                        <Select
                          label={<span className="text-sm">Patient Name</span>}
                          name="patientId"
                          loadOptions={loadPatients}
                          defaultOptions={
                            prefillPatient ? [prefillPatient] : []
                          }
                          getOptionValue={(p) => p.id}
                          getOptionLabel={(p) =>
                            `${p.title || ""} ${
                              p.patientName || p.firstName || ""
                            } ${p.patientLastName || p.lastName || ""}`.trim()
                          }
                          value={watchPatientId}
                          setValue={setValue}
                          watch={watch}
                          onChange={handlePatientChange}
                          required
                          error={errors.patientId}
                          placeholder="Select patient"
                        />
                      </div>

                      <div className="relative">
                        <Button
                          variant="dangerOutline"
                          size="sm"
                          style={{ marginRight: "-11px" }}
                          className="absolute right-3 -top-11 z-14 "
                        >
                          <Link
                            href="/dashboard/patientCreation/create"
                            className="inline-flex items-center justify-center gap-2 whitespace-nowrap"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              className="h-3.5 w-3.5"
                            >
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                            Create New Patient
                          </Link>
                        </Button>
                        <label className="text-sm block mb-2">Phone</label>
                        <Input
                          {...register("phone", {
                            required: "Phone is required",
                          })}
                          readOnly
                          className="bg-gray-100"
                        />
                        {errors.phone && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.phone.message}
                          </p>
                        )}
                      </div>

                      {/* ⭐ Speciality */}
                      <div>
                        <CustomSelect
                          label={<span className="text-sm">Speciality</span>}
                          name="specialityId"
                          options={specialityDropdownOptions}
                          value={watchSpecialityId}
                          setValue={setValue}
                          watch={watch}
                          placeholder="Select speciality"
                          required
                          error={errors.specialityId}
                          disabled={isPrefilledFlow}
                        />
                      </div>

                      {/* ⭐ Service — filtered by speciality */}
                      <div>
                        <CustomSelect
                          label={<span className="text-sm">Service</span>}
                          name="serviceId"
                          options={serviceOptionsBySpeciality}
                          value={watchServiceId}
                          setValue={setValue}
                          watch={watch}
                          placeholder={
                            !watchSpecialityId
                              ? "Select speciality first"
                              : serviceOptionsBySpeciality.length === 0
                              ? "No services for this speciality"
                              : "Select service"
                          }
                          disabled={!watchSpecialityId || isPrefilled}
                          required
                          error={errors.serviceId}
                        />
                      </div>

                      {/* ⭐ Sub-Service — filtered by service */}
                      <div>
                        <CustomSelect
                          label={<span className="text-sm">Sub Service</span>}
                          name="subServiceId"
                          // options={subServiceOptions}
                          options={subServiceOptionsByService}
                          value={watchSubServiceId}
                          setValue={setValue}
                          watch={watch}
                          placeholder={
                            !watchServiceId
                              ? "Select service first"
                              : subServiceOptionsByService.length === 0
                              ? "No sub-services available"
                              : "Select sub service"
                          }
                          // disabled={!watchServiceId || isPrefilled}
                          required
                        />
                      </div>

                      {/* Doctor (read-only) */}
                      <div>
                        {isEditMode ? (
                          <>
                            <CustomSelect
                              label={<span className="text-sm">Doctor</span>}
                              name="providerId"
                              options={doctorBySubServiceOptions}
                              value={watchProviderId}
                              setValue={setValue}
                              watch={watch}
                              placeholder={
                                !watchSubServiceId
                                  ? "Select sub service first"
                                  : doctorBySubServiceOptions.length === 0
                                  ? "No doctors available"
                                  : "Select doctor"
                              }
                              disabled={!watchSubServiceId}
                              required
                            />
                          </>
                        ) : (
                          <>
                            <label className="text-sm block mb-2">
                              Doctor <span className="text-red-600">*</span>
                            </label>
                            <Input
                              className="bg-gray-100"
                              value={doctor.name}
                              disabled
                            />
                          </>
                        )}
                      </div>

                      {/* ⭐ Location */}
                      <div>
                        <CustomSelect
                          label={<span className="text-sm">Location</span>}
                          name="locationId"
                          options={locationOptions}
                          value={watchLocationId}
                          setValue={setValue}
                          watch={watch}
                          placeholder="Select location"
                          required
                          error={errors.locationId}
                        />
                      </div>

                      {/* ⭐ Clinic Type */}
                      <div>
                        <CustomSelect
                          label={<span className="text-sm">Clinic Type</span>}
                          name="clinicTypeId"
                          options={clinicTypeOptions}
                          value={watchClinicTypeId}
                          setValue={setValue}
                          watch={watch}
                          placeholder="Select clinic type"
                          required
                          error={errors.clinicTypeId}
                        />
                      </div>
                      <div>
                        <CustomSelect
                          label={
                            <span className="text-sm">Appointment Type</span>
                          }
                          name="appointmentType"
                          options={appointmentTypeOptions}
                          value={watchAppointmentType}
                          setValue={setValue}
                          watch={watch}
                          placeholder="Select appointment type"
                          required
                          error={errors.appointmentType}
                        />
                      </div>
                      {/* Date (from calendar) */}
                      <div>
                        <label className="text-sm block mb-2">
                          Date <span className="text-red-600">*</span>
                        </label>
                        <Input
                          type="text"
                          className="bg-gray-100"
                          value={
                            selectedDate
                              ? new Date(selectedDate).toLocaleDateString(
                                  "en-US",
                                  {
                                    weekday: "short",
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  }
                                )
                              : ""
                          }
                          placeholder="Select from calendar →"
                          readOnly
                        />
                      </div>

                      {/* Lead */}
                      <div>
                        <CustomSelect
                          label={<span className="text-sm">Select Lead</span>}
                          name="leadId"
                          options={leadOptions}
                          value={watchLeadId}
                          setValue={setValue}
                          watch={watch}
                          placeholder={
                            leadOptions.length === 0
                              ? "No consultation scheduled leads"
                              : "Select lead"
                          }
                        />
                      </div>
                      {/* Follow-up */}
                      <div className="flex items-center gap-6">
                        <label className="text-sm">Follow-up?</label>
                        {["yes", "no"].map((val) => (
                          <label key={val} className="flex items-center gap-2">
                            <input
                              type="radio"
                              value={val}
                              {...register("isFollowUp")}
                              defaultChecked={val === "no"}
                            />
                            <span className="text-sm capitalize">{val}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="mt-6">
                      <label className="text-sm block mb-2">
                        Notes <sup>(max 200 characters)</sup>{" "}
                      </label>
                      <textarea
                        {...register("notes")}
                        placeholder="Add any special notes or requirements"
                        maxLength={200}
                        className="placeholder:text-sm p-3 border w-full h-20 rounded-md border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                      />
                    </div>

                    {/* Submit */}
                    <div className="flex justify-center mt-6">
                      <Button
                        type="submit"
                        variant="danger"
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            {isEditMode ? "Updating..." : "Booking..."}
                          </span>
                        ) : isEditMode ? (
                          "Update Appointment"
                        ) : (
                          "Book Appointment"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* ── RIGHT: Calendar ── */}
              <div className="w-full lg:w-1/2">
                <div className="mb-4">
                  <p className="font-semibold text-lg">Select Date & Time</p>
                </div>
                <Card className="bg-gray-50 pt-6 pb-0 overflow-hidden border border-gray-200">
                  <CardHeader className="border-b border-gray-200 pb-4">
                    <div className="flex gap-5 text-sm text-gray-500">
                      {[
                        { color: "bg-green-500", label: "Available" },
                        { color: "bg-gray-500", label: "Booked" },
                        { color: "bg-red-500", label: "Selected" },
                      ].map(({ color, label }) => (
                        <div key={label} className="flex items-center gap-2">
                          <div className={`h-4 w-4 ${color}`} />
                          <p>{label}</p>
                        </div>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <AppointmentCalendar
                      doctorId={docId}
                      availableDates={availableDate}
                      onDateSelect={handleDateSelect}
                      selectedDate={selectedDate}
                      // slotByDate={slotByDate}
                      slotByDate={filteredSlots}
                      selectedTimeSlot={selectedTimeSlot}
                      onTimeSlotSelect={handleTimeSlotChange}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorDetailsPage;
