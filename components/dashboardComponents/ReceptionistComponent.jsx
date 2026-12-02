"use client";
import React, { useState } from "react";
import { Users } from "lucide-react";
import { FaRegCalendarPlus, FaFileCircleCheck } from "react-icons/fa6";
import { FaAmbulance, FaEllipsisH } from "react-icons/fa";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import Link from "next/link";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// ---------------- Dummy Data ----------------
const dummyAppointments = [
  {
    time: "09:00 AM",
    patient: "John Doe",
    doctor: "Dr. Smith",
    department: "Medicine",
    status: "Checked-In",
  },
  {
    time: "10:00 AM",
    patient: "Jane Roe",
    doctor: "Dr. Lee",
    department: "Surgery",
    status: "Waiting",
  },
  {
    time: "11:00 AM",
    patient: "Ali Khan",
    doctor: "Dr. Patel",
    department: "Pediatrics",
    status: "Cancelled",
  },
  {
    time: "09:00 AM",
    patient: "John Doe",
    doctor: "Dr. Smith",
    department: "Medicine",
    status: "Checked-In",
  },
  {
    time: "10:00 AM",
    patient: "Jane Roe",
    doctor: "Dr. Lee",
    department: "Surgery",
    status: "Waiting",
  },
  {
    time: "11:00 AM",
    patient: "Ali Khan",
    doctor: "Dr. Patel",
    department: "Pediatrics",
    status: "Cancelled",
  },
  {
    time: "09:00 AM",
    patient: "John Doe",
    doctor: "Dr. Smith",
    department: "Medicine",
    status: "Checked-In",
  },
  {
    time: "10:00 AM",
    patient: "Jane Roe",
    doctor: "Dr. Lee",
    department: "Surgery",
    status: "Waiting",
  },
  {
    time: "11:00 AM",
    patient: "Ali Khan",
    doctor: "Dr. Patel",
    department: "Pediatrics",
    status: "Cancelled",
  },
  {
    time: "09:00 AM",
    patient: "John Doe",
    doctor: "Dr. Smith",
    department: "Medicine",
    status: "Checked-In",
  },
  {
    time: "10:00 AM",
    patient: "Jane Roe",
    doctor: "Dr. Lee",
    department: "Surgery",
    status: "Waiting",
  },
  {
    time: "11:00 AM",
    patient: "Ali Khan",
    doctor: "Dr. Patel",
    department: "Pediatrics",
    status: "Cancelled",
  },
];

const admissionsData = [
  { ward: "Ward A", total: 20, occupied: 15, available: 5 },
  { ward: "Ward B", total: 15, occupied: 10, available: 5 },
  { ward: "Ward C", total: 10, occupied: 7, available: 3 },
  { ward: "Ward A", total: 20, occupied: 15, available: 5 },
  { ward: "Ward B", total: 15, occupied: 10, available: 5 },
  { ward: "Ward C", total: 10, occupied: 7, available: 3 },
  { ward: "Ward A", total: 20, occupied: 15, available: 5 },
  { ward: "Ward B", total: 15, occupied: 10, available: 5 },
  { ward: "Ward C", total: 10, occupied: 7, available: 3 },
  { ward: "Ward A", total: 20, occupied: 15, available: 5 },
  { ward: "Ward B", total: 15, occupied: 10, available: 5 },
  { ward: "Ward C", total: 10, occupied: 7, available: 3 },
];

const patientsByDept = [
  { name: "Medicine", value: 40 },
  { name: "Surgery", value: 35 },
  { name: "Pediatrics", value: 20 },
];

const COLORS = {
  Medicine: "#FACC15",
  Surgery: "#3B82F6",
  Pediatrics: "#EF4444",
  Fallback: "#E5E7EB",
};

const getAppointmentsColumns = (t) => [
  {
    header: t("dashboardComponentsA.shared.time"),
    accessor: "time",
    render: (row) => <bdi>{row.time}</bdi>,
  },
  {
    header: t("dashboardComponentsA.shared.patientName"),
    accessor: "patient",
    sortable: true,
  },
  { header: t("dashboardComponentsA.shared.doctor"), accessor: "doctor" },
  {
    header: t("dashboardComponentsA.shared.department"),
    accessor: "department",
    sortable: true,
  },
  {
    header: t("dashboardComponentsA.receptionist.columns.taskStatus"),
    accessor: "status",
    sortable: true,
    render: (row) => {
      const colors = {
        "Checked-In": "bg-green-100 text-green-700",
        Waiting: "bg-yellow-100 text-yellow-700",
        Cancelled: "bg-red-100 text-red-700",
      };
      return (
        <span
          className={`px-3 py-1 rounded-full font-semibold ${
            colors[row.status] || ""
          }`}
        >
          {t(
            `dashboardComponentsA.receptionist.status.${keySlug(row.status)}`,
            {
              defaultValue: row.status,
            }
          )}
        </span>
      );
    },
  },
  {
    header: t("dashboardComponentsA.shared.action"),
    accessor: "action",
    render: () => <ActionDropdown />,
  },
];

const getAdmissionsColumns = (t) => [
  {
    header: t("dashboardComponentsA.receptionist.columns.ward"),
    accessor: "ward",
  },
  {
    header: t("dashboardComponentsA.receptionist.columns.totalBeds"),
    accessor: "total",
    sortable: true,
  },
  {
    header: t("dashboardComponentsA.receptionist.columns.occupied"),
    accessor: "occupied",
  },
  {
    header: t("dashboardComponentsA.receptionist.columns.available"),
    accessor: "available",
    sortable: true,
  },
];

const ActionDropdown = () => {
  const t = useT("dashboard");
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1 rounded hover:bg-gray-100"
      >
        <FaEllipsisH />
      </button>
      {open && (
        <div className="absolute end-0 mt-2 w-36 bg-white shadow-lg border rounded z-10">
          <ul className="flex flex-col">
            <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
              {t("dashboardComponentsA.receptionist.menu.checkIn")}
            </li>
            <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
              {t("dashboardComponentsA.receptionist.menu.reschedule")}
            </li>
            <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
              {t("common.cancel")}
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

const ReceptionistComponent = () => {
  const t = useT("dashboard");
  const { direction } = useDirection();
  const appointmentsColumns = getAppointmentsColumns(t);
  const admissionsColumns = getAdmissionsColumns(t);

  const totalPatients = patientsByDept.reduce((sum, d) => sum + d.value, 0);
  const donutData = [...patientsByDept];
  if (totalPatients < 100) {
    donutData.push({
      name: t("dashboardComponentsA.shared.other"),
      value: 100 - totalPatients,
      fill: COLORS.Fallback,
    });
  }

  const patientFields = [
    {
      name: "name",
      label: t("dashboardComponentsA.receptionist.form.name"),
      type: "text",
      required: true,
      placeholder: t("dashboardComponentsA.receptionist.form.enterName"),
      gridCols: 2,
    },
    {
      name: "age",
      label: t("dashboardComponentsA.receptionist.form.age"),
      type: "number",
      required: true,
      placeholder: t("dashboardComponentsA.receptionist.form.enterAge"),
      gridCols: 2,
    },
    {
      name: "gender",
      label: t("dashboardComponentsA.receptionist.form.gender"),
      type: "select",
      required: true,
      gridCols: 2,
      options: [
        {
          label: t("dashboardComponentsA.receptionist.form.male"),
          value: "male",
        },
        {
          label: t("dashboardComponentsA.receptionist.form.female"),
          value: "female",
        },
      ],
    },
    {
      name: "contact",
      label: t("dashboardComponentsA.receptionist.form.contact"),
      type: "number",
      required: true,
      placeholder: t("dashboardComponentsA.receptionist.form.enterNumber"),
      gridCols: 2,
    },
    {
      name: "department",
      label: t("dashboardComponentsA.shared.department"),
      type: "select",
      gridCols: 2,
      options: [
        {
          label: t("dashboardComponentsA.receptionist.form.medicine"),
          value: "medicine",
        },
        {
          label: t("dashboardComponentsA.receptionist.form.surgery"),
          value: "surgery",
        },
        {
          label: t("dashboardComponentsA.receptionist.form.pediatrics"),
          value: "pediatrics",
        },
        {
          label: t("dashboardComponentsA.receptionist.form.lab"),
          value: "lab",
        },
      ],
    },

    {
      name: "dob",
      label: t("dashboardComponentsA.receptionist.form.dob"),
      type: "date",
      required: true,
      placeholder: t("dashboardComponentsA.receptionist.form.enterNumber"),
      gridCols: 2,
    },
    {
      name: "purpose",
      label: t("dashboardComponentsA.receptionist.form.purpose"),
      type: "select",
      options: [
        {
          label: t("dashboardComponentsA.receptionist.form.consultation"),
          value: "consultation",
        },
        {
          label: t("dashboardComponentsA.receptionist.form.followUp"),
          value: "follow-up",
        },
        {
          label: t("dashboardComponentsA.receptionist.form.treatment"),
          value: "treatment",
        },
        { label: t("dashboardComponentsA.shared.other"), value: "other" },
      ],
      gridCols: 4,
    },
  ];
  const [formKey, setFormKey] = useState(0);

  const handleRegister = (data) => {
    setFormKey((prev) => prev + 1); // ← CHANGE KEY
  };
  return (
    <div className="p-4 md:p-6 space-y-8" dir={direction}>
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsA.shared.welcome")}
      </h2>

      <StatsGrid
        cards={[
          {
            icon: Users,
            title: t("dashboardComponentsA.receptionist.stats.totalToday"),
            value: 100,
          },
          {
            icon: FaRegCalendarPlus,
            title: t("dashboardComponentsA.receptionist.stats.scheduled"),
            value: 12,
          },
          {
            icon: FaFileCircleCheck,
            title: t("dashboardComponentsA.receptionist.stats.admissions"),
            value: 32,
          },
          {
            icon: FaAmbulance,
            title: t("dashboardComponentsA.receptionist.stats.emergency"),
            value: 5,
          },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Appointments */}
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">
              {t("dashboardComponentsA.receptionist.todaysAppointments")}
            </h3>
            <Link
              href="dashboard/receptionist"
              className="text-sm text-gray-500 hover:underline"
            >
              {t("dashboardComponentsA.receptionist.viewAll")}
            </Link>
          </div>
          <DataTable
            columns={appointmentsColumns}
            data={dummyAppointments}
            height="30rem"
          />
        </div>

        {/* Registration Form */}
        <div className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold">
            {t("dashboardComponentsA.receptionist.registrationForm")}
          </h3>
          <div className="bg-white p-4 rounded-xl shadow-md">
            <FormMaster
              key={formKey}
              fields={patientFields}
              onSubmit={handleRegister}
              title=""
              actions={
                <Button type="submit">
                  {t("dashboardComponentsA.receptionist.register")}
                </Button>
              }
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Admissions */}
        <div className="lg:col-span-2">
          <h3 className="font-semibold text-lg mb-3">
            {t("dashboardComponentsA.receptionist.currentAdmissions")}
          </h3>
          <DataTable
            columns={admissionsColumns}
            data={admissionsData}
            height="22rem"
          />
        </div>

        {/* Donut Chart */}
        <div>
          <h3 className="font-semibold text-lg mb-3">
            {t("dashboardComponentsA.receptionist.patientsByDept")}
          </h3>
          <div className="bg-white p-4 rounded-xl shadow-md h-[380px] min-h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {donutData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill || COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistComponent;
