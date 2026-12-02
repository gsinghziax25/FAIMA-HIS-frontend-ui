"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { IoAddCircleOutline } from "react-icons/io5";
import DataTable from "@/components/reuseableComponents/DataTable";
import { MdRemoveRedEye } from "react-icons/md";
import { useRouter } from "next/navigation";
import { FaRegCircleXmark } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/context/DirectionContext";
import Swal from "sweetalert2";
import { FiEdit } from "react-icons/fi";

// import withReactContent from "sweetalert2-react-content";
import { showAlert } from "@/utils/sweetalert";
import FormMaster from "@/components/formbuilder/FormMaster";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
const MySwal = Swal;
const PRIMARY = "#446986";
const PRIMARY_HOVER = "#162B40";
/* ---------- Helpers ---------- */
const parseAppointmentDate = (dtString) => {
  if (!dtString) return null;
  const parts = dtString.trim().split(" ");
  if (
    parts.length === 2 &&
    /^\d{4}-\d{2}-\d{2}$/.test(parts[0]) &&
    /^\d{2}:\d{2}$/.test(parts[1])
  ) {
    const [datePart, timePart] = parts;
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    return new Date(year, month - 1, day, hour, minute);
  }
  const fallback = new Date(dtString);
  return isNaN(fallback.getTime()) ? null : fallback;
};

const isSameDay = (d1, d2) =>
  d1 &&
  d2 &&
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();
/* Generate available time slots */
const suggestAvailableTimes = (
  dateStr,
  doctorName,
  patientData,
  duration = 30,
  windowStart = "09:00",
  windowEnd = "17:00",
  step = 15
) => {
  const slots = [];
  const timeToMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + (m || 0);
  };
  const minutesToTime = (m) => {
    const hh = String(Math.floor(m / 60)).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const startMin = timeToMinutes(windowStart);
  const endMin = timeToMinutes(windowEnd);
  const targetDate = new Date(dateStr);

  const booked = patientData
    .filter((a) => a.doctor === doctorName)
    .map((a) => {
      const start = parseAppointmentDate(a.appointmentDateTime);
      if (!start || !isSameDay(start, targetDate)) return null;
      const startMin = start.getHours() * 60 + start.getMinutes();
      const endMin = startMin + (a.durationMinutes || 30);
      return [startMin, endMin];
    })
    .filter(Boolean)
    .sort((a, b) => a[0] - b[0]);

  for (let t = startMin; t + duration <= endMin; t += step) {
    const slotStart = t;
    const slotEnd = t + duration;
    const overlaps = booked.some(([bS, bE]) => slotStart < bE && slotEnd > bS);
    if (!overlaps) {
      slots.push(minutesToTime(slotStart));
    }
  }
  return slots;
};
const AppointmentPage = () => {
  const router = useRouter();
  const { direction } = useDirection();
  const isRtl = direction === "rtl";
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const minsLabel = (n) => t("receptionist.list.minutes", { count: n });
  const slotLabel = (slot, endStr, duration) =>
    t("receptionist.list.slotRange", {
      start: slot,
      end: endStr,
      duration: minsLabel(duration),
    });
  /* ---------- get masters from redux (no hardcoding) ---------- */
  const masters = useSelector((s) => s.masters || {});
  const masterSpecialities = masters.specialities || [];
  const masterServices = masters.services || [];
  const masterSubServices = masters.subServices || [];
  const masterLocations = masters.locations || [];
  const masterProviders = masters.providers || [];
  /* ---------- sample appointments initialised using a memo block ---------- */
  const initialData = useMemo(() => {
    const today = new Date();
    const isoToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const todayAppointments = [
      {
        id: 1,
        name: "Aman Tiwari",
        appointmentDateTime: `${isoToday} 09:30`,
        department: "Neurology",
        doctor: "Dr. Joshi",
        status: "Confirmed",
        durationMinutes: 30,
        phone: "123-456-7890",
        service: "Consultation",
        subService: "Follow-up",
        location: "Main Clinic",
      },
      {
        id: 2,
        name: "Sneha Reddy",
        appointmentDateTime: `${isoToday} 11:00`,
        department: "Orthopedic",
        doctor: "Dr. Patel",
        status: "Pending",
        durationMinutes: 45,
        phone: "098-765-4321",
        service: "X-Ray",
        subService: "Full Body",
        location: "Ortho Wing",
      },
      {
        id: 3,
        name: "John Doe",
        appointmentDateTime: `${isoToday} 14:15`,
        department: "Cardiology",
        doctor: "Dr. Mehta",
        status: "Confirmed",
        durationMinutes: 30,
        phone: "555-123-4567",
        service: "ECG",
        subService: "Stress Test",
        location: "Heart Center",
      },
      {
        id: 4,
        name: "Rita Sharma",
        appointmentDateTime: `${isoToday} 16:45`,
        department: "Dermatology",
        doctor: "Dr. Kapoor",
        status: "Pending",
        durationMinutes: 20,
        phone: "777-888-9999",
        service: "Skin Check",
        subService: "Biopsy",
        location: "Skin Clinic",
      },
    ];
    const upcomingAppointments = [
      {
        id: 5,
        name: "Arjun Patel",
        appointmentDateTime: "2025-12-15 10:30",
        department: "ENT",
        doctor: "Dr. Nair",
        status: "Pending",
        durationMinutes: 30,
        phone: "111-222-3333",
        service: "Hearing Test",
        subService: "Audiometry",
        location: "ENT Dept",
      },
      {
        id: 6,
        name: "Rahul Jain",
        appointmentDateTime: "2025-12-20 13:00",
        department: "Cardiology",
        doctor: "Dr. Mehta",
        status: "Confirmed",
        durationMinutes: 60,
        phone: "444-555-6666",
        service: "Angiography",
        subService: "Consult",
        location: "Heart Center",
      },
      {
        id: 7,
        name: "Zara Khan",
        appointmentDateTime: "2025-12-18 15:20",
        department: "Dermatology",
        doctor: "Dr. Kapoor",
        status: "Pending",
        durationMinutes: 25,
        phone: "999-000-1111",
        service: "Laser Treatment",
        subService: "Facial",
        location: "Skin Clinic",
      },
      {
        id: 8,
        name: "Priya Singh",
        appointmentDateTime: "2025-12-25 09:00",
        department: "Neurology",
        doctor: "Dr. Joshi",
        status: "Confirmed",
        durationMinutes: 40,
        phone: "222-333-4444",
        service: "MRI Scan",
        subService: "Brain",
        location: "Neuro Wing",
      },
    ];
    const completedAppointments = [
      {
        id: 9,
        name: "Mike Johnson",
        appointmentDateTime: "2025-12-10 12:00",
        department: "Orthopedic",
        doctor: "Dr. Patel",
        status: "Completed",
        durationMinutes: 30,
        phone: "333-444-5555",
        service: "Physiotherapy",
        subService: "Session 1",
        location: "Ortho Wing",
      },
      {
        id: 10,
        name: "Lisa Brown",
        appointmentDateTime: "2025-12-08 17:30",
        department: "Cardiology",
        doctor: "Dr. Mehta",
        status: "Completed",
        durationMinutes: 30,
        phone: "666-777-8888",
        service: "Check-up",
        subService: "Annual",
        location: "Heart Center",
      },
    ];
    return [
      ...todayAppointments,
      ...upcomingAppointments,
      ...completedAppointments,
    ];
  }, []);
  const [patientData, setPatientData] = useState(initialData);
  /* ---------- UI state ---------- */
  const [activeTab, setActiveTab] = useState("today");
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editRow, setEditRow] = useState(null); // if set, modal is edit
  const [availableSlots, setAvailableSlots] = useState([]);

  const [form, setForm] = useState({
    patientName: "",
    phone: "",
    specialityId: "",
    serviceId: "",
    subServiceId: "",
    locationId: "",
    providerId: "",
    date: "",
    selectedSlot: "",
    durationMinutes: 30,
    walkIn: false,
    message: "",
  });
  /* ---------- Filtering / pagination ---------- */
  const today = new Date();
  const filteredByTab = () => {
    const q = (searchTerm || "").toLowerCase().trim();
    return patientData
      .filter((row) => {
        const date = parseAppointmentDate(row.appointmentDateTime);
        const status = (row.status || "").toLowerCase();
        const sameDay = isSameDay(date, today);
        if (activeTab === "today") {
          return sameDay && ["confirmed", "pending"].includes(status);
        }
        if (activeTab === "upcoming") {
          return (
            date && date > today && ["confirmed", "pending"].includes(status)
          );
        }
        if (activeTab === "completed") {
          return status === "completed";
        }
        return true;
      })
      .filter((p) => {
        if (!q) return true;
        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.department || "").toLowerCase().includes(q) ||
          (p.doctor || "").toLowerCase().includes(q)
        );
      });
  };
  /* Generate available slots */
  useEffect(() => {
    if (!form.date || !form.providerId) {
      setAvailableSlots([]);
      return;
    }

    const provider = masterProviders.find(
      (p) => p.id === Number(form.providerId)
    );
    if (!provider) {
      setAvailableSlots([]);
      return;
    }

    const doctorName = provider.provider; // e.g., "Dr. Joshi"

    const slots = suggestAvailableTimes(
      form.date,
      doctorName,
      patientData,
      form.durationMinutes || 30
    );

    setAvailableSlots(slots);

    // If current selected slot is no longer available, clear it
    if (form.selectedSlot && !slots.includes(form.selectedSlot)) {
      setForm((prev) => ({ ...prev, selectedSlot: "" }));
    }
  }, [
    form.date,
    form.providerId,
    form.durationMinutes,
    patientData,
    masterProviders,
  ]);
  // useEffect(() => {
  //     setPatientData((prev) =>
  //         prev.map((p) => {
  //             const d = parseAppointmentDate(p.appointmentDateTime);
  //             if (d && d < new Date() && p.status !== "Completed") {
  //                 return { ...p, status: "Completed" };
  //             }
  //             return p;
  //         })
  //     );
  // }, []);
  /* All data + search (tabs are visual only) */
  const filteredData = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();

    return patientData
      .filter((row) => {
        const date = parseAppointmentDate(row.appointmentDateTime);
        const status = (row.status || "").toLowerCase();

        if (activeTab === "today") {
          return (
            isSameDay(date, today) && ["confirmed", "pending"].includes(status)
          );
        }
        if (activeTab === "upcoming") {
          return (
            date && date > today && ["confirmed", "pending"].includes(status)
          );
        }
        if (activeTab === "completed") {
          return status === "completed";
        }
        return true; // fallback (shouldn't happen)
      })
      .filter((p) => {
        if (!q) return true;
        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.department || "").toLowerCase().includes(q) ||
          (p.doctor || "").toLowerCase().includes(q)
        );
      });
  }, [patientData, searchTerm, activeTab, today]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + rowsPerPage
  );
  /* ---------- columns ---------- */
  const columns = [
    {
      header: (
        <input
          type="checkbox"
          className="cursor-pointer"
          checked={
            paginatedData.length > 0 &&
            paginatedData.every((p) => selectedPatients.includes(p.id))
          }
          onChange={(e) => {
            if (e.target.checked) {
              const toAdd = paginatedData
                .map((p) => p.id)
                .filter((id) => !selectedPatients.includes(id));
              setSelectedPatients((prev) => [...prev, ...toAdd]);
            } else {
              const toRemove = new Set(paginatedData.map((p) => p.id));
              setSelectedPatients((prev) =>
                prev.filter((id) => !toRemove.has(id))
              );
            }
          }}
        />
      ),
      accessor: "select",
      render: (row) => (
        <input
          type="checkbox"
          className="cursor-pointer accent-(--primary)"
          checked={selectedPatients.includes(row.id)}
          onChange={(e) => {
            if (e.target.checked)
              setSelectedPatients((prev) =>
                prev.includes(row.id) ? prev : [...prev, row.id]
              );
            else
              setSelectedPatients((prev) => prev.filter((id) => id !== row.id));
          }}
        />
      ),
    },
    {
      header: t("receptionist.list.columns.patientName"),
      accessor: "name",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("receptionist.list.columns.dateTime"),
      accessor: "appointmentDateTime",
      render: (row) => {
        const d = parseAppointmentDate(row.appointmentDateTime);
        const endTime = row.endTime || "";
        const dtStr = d
          ? `${d.toLocaleDateString(dateLocale(lang))} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
          : row.appointmentDateTime;
        return (
          <div>
            <div>
              <bdi>{dtStr}</bdi>
            </div>
            {endTime ? (
              <div className="text-xs text-gray-500">
                {t("receptionist.list.ends")} <bdi>{endTime}</bdi>
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      header: t("receptionist.list.columns.department"),
      accessor: "department",
      sortable: true,
      columnSearchable: true,
    },
    { header: t("receptionist.list.columns.doctor"), accessor: "doctor" },
    {
      header: t("receptionist.list.columns.status"),
      accessor: "status",
      sortable: true,
      columnSearchable: true,
      render: (row) => {
        return (
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full ${
              row.status === "Confirmed"
                ? "bg-green-100 text-green-700 border border-green-700"
                : row.status === "Pending"
                  ? "bg-yellow-100 text-yellow-700 border border-yellow-700"
                  : row.status === "Completed"
                    ? "bg-gray-100 text-gray-800 border border-gray-800"
                    : "bg-red-100 text-red-700 border border-red-700"
            }`}
          >
            {t(`receptionist.list.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
    {
      header: t("receptionist.list.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() => router.push(`/dashboard/receptionist/${row.id}`)}
            aria-label={t("common.view")}
            title={t("common.view")}
            className="text-primary cursor-pointer transition transition-all duration-200  hover:scale-[1.1]"
          >
            <MdRemoveRedEye className="w-5 h-5" />
          </button>{" "}
          |
          <button
            className="cursor-pointer transition transition-all duration-200  hover:scale-[1.1]"
            aria-label={t("common.edit")}
            title={t("common.edit")}
            onClick={() => {
              // open edit modal with filled values
              openEditModal(row);
            }}
          >
            <FiEdit className="w-5 h-5 " />
          </button>
          {/* |
                    <button
                        className="cursor-pointer text-red-600  transition transition-all duration-200  hover:scale-[1.1]"
                        onClick={() => {
                            confirmDelete(row.id);
                        }}
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
        </div>
      ),
    },
  ];
  /* ---------- handlers ---------- */
  /* Handlers */
  useEffect(() => {
    if (!showModal) {
      setEditRow(null);
      setForm({
        patientName: "",
        phone: "",
        specialityId: "",
        serviceId: "",
        subServiceId: "",
        locationId: "",
        providerId: "",
        date: "",
        selectedSlot: "",
        durationMinutes: 30,
        walkIn: false,
        message: "",
      });
      setAvailableSlots([]);
    }
  }, [showModal]);
  const openEditModal = (row) => {
    const providerId =
      masterProviders.find((p) => p.provider === row.doctor)?.id || "";
    const specialityId =
      masterSpecialities.find((s) => s.speciality === row.department)?.id || "";
    const serviceId =
      masterServices.find((s) => s.service === row.service)?.id || "";
    const subServiceId =
      masterSubServices.find((s) => s.subService === row.subService)?.id || "";
    const locationId =
      masterLocations.find((l) => l.locationName === row.location)?.id || "";

    const start = parseAppointmentDate(row.appointmentDateTime);
    const dateStr = start
      ? `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`
      : "";
    const startTimeStr = start
      ? `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`
      : "";

    setEditRow(row);
    setForm({
      patientName: row.name || "",
      phone: row.phone || "",
      specialityId,
      serviceId,
      subServiceId,
      locationId,
      providerId,
      date: dateStr,
      selectedSlot: startTimeStr,
      durationMinutes: row.durationMinutes || 30,
      walkIn: !!row.walkIn,
      message: row.message || "",
    });
    setShowModal(true);
  };

  const handleSaveAppointment = (data) => {
    if (!data.patientName?.trim())
      return showAlert("error", t("receptionist.list.validation.patientName"));
    if (!data.providerId)
      return showAlert("error", t("receptionist.list.validation.doctor"));
    if (!data.date)
      return showAlert("error", t("receptionist.list.validation.date"));
    if (!data.selectedSlot)
      return showAlert("error", t("receptionist.list.validation.slot"));

    const provider = masterProviders.find(
      (p) => p.id === Number(data.providerId)
    );
    const providerName = provider?.provider || "";

    const [sh, sm] = data.selectedSlot.split(":").map(Number);
    const endDate = new Date(2020, 0, 1, sh, sm);
    endDate.setMinutes(endDate.getMinutes() + data.durationMinutes);
    const endTime = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`;

    const newRow = {
      id: editRow
        ? editRow.id
        : Math.max(...patientData.map((r) => r.id), 0) + 1,
      name: data.patientName,
      phone: data.phone,
      appointmentDateTime: `${data.date} ${data.selectedSlot}`,
      startTime: data.selectedSlot,
      endTime,
      durationMinutes: data.durationMinutes,
      department:
        masterSpecialities.find((s) => s.id === Number(data.specialityId))
          ?.speciality || "",
      service:
        masterServices.find((s) => s.id === Number(data.serviceId))?.service ||
        "",
      subService:
        masterSubServices.find((s) => s.id === Number(data.subServiceId))
          ?.subService || "",
      location:
        masterLocations.find((l) => l.id === Number(data.locationId))
          ?.locationName || "",
      doctor: providerName,
      status: editRow ? editRow.status || "Pending" : "Pending",
      walkIn: !!data.walkIn,
      message: data.message,
    };

    setPatientData((prev) =>
      editRow
        ? prev.map((r) => (r.id === editRow.id ? newRow : r))
        : [newRow, ...prev]
    );
    showAlert(
      "success",
      editRow
        ? t("receptionist.list.toast.updated")
        : t("receptionist.list.toast.created")
    );
    setShowModal(false);
  };
  const notfound = t("receptionist.list.notFound");
  const footerActions = (
    <div className="flex justify-end gap-3 mt-6">
      <Button
        type="button"
        variant="outline"
        onClick={() => setShowModal(false)}
        style={{ backgroundColor: "#f1f5f9", color: "#475569" }}
      >
        {t("common.cancel")}
      </Button>
      <Button
        type="submit"
        style={{ backgroundColor: "#446986", color: "white" }}
      >
        {editRow
          ? t("receptionist.list.saveChanges")
          : t("receptionist.list.createAppointment")}
      </Button>
    </div>
  );

  const slotOptions = availableSlots.map((slot) => {
    const [h, m] = slot.split(":").map(Number);
    const end = new Date(2020, 0, 1, h, m);
    end.setMinutes(end.getMinutes() + form.durationMinutes);
    const endStr = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
    return {
      label: slotLabel(slot, endStr, form.durationMinutes),
      value: slot,
    };
  });
  const slotPlaceholder =
    !form.date || !form.providerId
      ? t("receptionist.list.slot.selectFirst")
      : availableSlots.length === 0
        ? t("receptionist.list.slot.none")
        : t("receptionist.list.slot.choose");

  const formFields = useMemo(() => {
    const slotOptions = availableSlots.map((slot) => {
      const [h, m] = slot.split(":").map(Number);
      const end = new Date(2020, 0, 1, h, m);
      end.setMinutes(end.getMinutes() + (form.durationMinutes || 30));
      const endStr = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
      return {
        label: slotLabel(slot, endStr, form.durationMinutes || 30),
        value: slot,
      };
    });

    const slotPlaceholder =
      !form.date || !form.providerId
        ? t("receptionist.list.slot.selectFirst")
        : availableSlots.length === 0
          ? t("receptionist.list.slot.noneForSelection")
          : t("receptionist.list.slot.choose");

    return [
      {
        name: "patientName",
        label: t("receptionist.list.form.patientName"),
        type: "text",
        required: true,
        gridCols: 1,
      },
      { name: "phone", label: t("receptionist.list.form.phone"), type: "number", gridCols: 1 },
      {
        name: "specialityId",
        label: t("receptionist.list.form.speciality"),
        type: "select",
        required: true,
        options: masterSpecialities.map((s) => ({
          label: s.speciality,
          value: s.id,
        })),
        gridCols: 1,
      },
      {
        name: "serviceId",
        label: t("receptionist.list.form.service"),
        type: "select",
        required: true,
        options: masterServices.map((s) => ({ label: s.service, value: s.id })),
        gridCols: 1,
      },
      {
        name: "subServiceId",
        label: t("receptionist.list.form.serviceType"),
        type: "select",
        options: masterSubServices.map((s) => ({
          label: s.subService,
          value: s.id,
        })),
        gridCols: 1,
      },
      {
        name: "locationId",
        label: t("receptionist.list.form.location"),
        type: "select",
        options: masterLocations.map((l) => ({
          label: l.locationName,
          value: l.id,
        })),
        gridCols: 1,
      },
      {
        name: "providerId",
        label: t("receptionist.list.form.doctor"),
        type: "select",
        required: true,
        options: masterProviders.map((p) => ({
          label: p.provider,
          value: p.id,
        })),
        gridCols: 1,
      },
      {
        name: "date",
        label: t("receptionist.list.form.date"),
        type: "date",
        required: true,
        gridCols: 1,
      },
      {
        name: "durationMinutes",
        label: t("receptionist.list.form.duration"),
        type: "select",
        required: true,
        options: [15, 30, 45, 60, 90, 120].map((m) => ({
          label: minsLabel(m),
          value: m,
        })),
        gridCols: 1,
      },
      {
        name: "selectedSlot",
        label: t("receptionist.list.form.slot"),
        type: "select",
        required: true,
        options: slotOptions,
        placeholder: slotPlaceholder,
        disabled: !form.date || !form.providerId || availableSlots.length === 0,
        gridCols: 1,
      },
      {
        name: "walkIn",
        label: t("receptionist.list.form.walkIn"),
        type: "radio",
        options: [
          { label: t("common.yes"), value: true },
          { label: t("common.no"), value: false },
        ],
        gridCols: 1,
      },
      { name: "message", label: t("common.notes"), type: "textarea", gridCols: 4 },
    ];
  }, [
    masterSpecialities,
    masterServices,
    masterSubServices,
    masterLocations,
    masterProviders,
    availableSlots,
    form.durationMinutes,
    form.date,
    form.providerId,
    t,
  ]);
  return (
    <div
      className="p-4 md:p-6 bg-(--main-bg)    min-h-[calc(100vh-80px)]  mt-18 w-full "
      dir={direction}
    >
      <div className="w-full grid grid-cols-1">
        {/* header */}
        <div className="flex flex-col sm:flex-row sm:items-center md:justify-between gap-4 mb-6">
          <h2 className="text-2xl md:text-3xl font-semibold">
            {t("receptionist.list.title")}
          </h2>
          <div className="flex gap-3 items-center w-full sm:w-auto">
            <Button
              onClick={() => {
                setEditRow(null);
                setShowModal(true);
              }}
              icon={<IoAddCircleOutline size={20} />}
            >
              {t("receptionist.list.add")}
            </Button>
          </div>
        </div>
        {/* Tabs + controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 sm:items-center sm:justify-between gap-4 mb-4">
          <div className="overflow-x-auto w-full sm:w-auto">
            <div className="flex gap-3 px-1 py-1">
              {[
                { id: "today", label: t("receptionist.list.tabs.today") },
                { id: "upcoming", label: t("receptionist.list.tabs.upcoming") },
                { id: "completed", label: t("receptionist.list.tabs.completed") },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <Button
                    variant="link"
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCurrentPage(1);
                    }}
                    className={`flex-shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-lg font-medium transition ${active ? "underline underline-offset-8" : "bg-transparent hover:underline hover:underline-offset-8 cursor-pointer"}`}
                    style={
                      active
                        ? {
                            color: PRIMARY_HOVER,
                            textDecorationColor: PRIMARY_HOVER,
                          }
                        : { color: "#475569" }
                    }
                    aria-pressed={active}
                  >
                    {tab.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
        {/* Table */}
        <div className="p-4 bg-white rounded-md shadow border border-gray-200">
          <DataTable
            height="auto"
            columns={columns}
            data={paginatedData}
            notfound={notfound}
          />
        </div>
        {/* Pagination */}
        <div className="flex gap-3 justify-between  items-center mt-5 flex-col lg:flex-row">
          <div className="text-sm">
            <Trans
              t={t}
              i18nKey="receptionist.list.pageOf"
              values={{ page: currentPage, total: totalPages }}
              components={{ strong: <strong /> }}
            />
          </div>
          <div className="flex gap-3 justify-between items-center flex-col lg:flex-row">
            <div className="w-28 flex items-center gap-2">
              <span className="text-sm text-gray-700">
                {t("receptionist.list.rows")}
              </span>

              <CustomSelect
                name="rowsPerPage"
                options={[
                  { label: "1", value: 1 },
                  { label: "5", value: 5 },
                  { label: "10", value: 10 },
                  { label: "12", value: 12 },
                ]}
                value={rowsPerPage}
                onChange={(val) => {
                  setRowsPerPage(Number(val));
                  setCurrentPage(1);
                }}
                placeholder={t("receptionist.list.rowsPlaceholder")}
              />
            </div>
            <div className=" flex flex-wrap items-center justify-center gap-4">
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                onNext={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                onPage={(p) => setCurrentPage(p)}
              />
            </div>
          </div>
        </div>
      </div>
      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/40"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white m-4 rounded-t-xl sm:rounded-xl w-full sm:max-w-4xl max-h-[95vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#446986] text-white p-4 sm:p-6 flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                {editRow
                  ? t("receptionist.list.editAppointment")
                  : t("receptionist.list.createAppointment")}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                aria-label={t("common.close")}
                className="hover:bg-white/20 rounded-full p-1"
              >
                <FaRegCircleXmark className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5">
              <FormMaster
                key={`${form.date || "no-date"}-${form.providerId || "no-provider"}-${form.durationMinutes}-${availableSlots.length}`}
                initialValues={form}
                onSubmit={handleSaveAppointment}
                fields={formFields}
                actions={footerActions}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AppointmentPage;
