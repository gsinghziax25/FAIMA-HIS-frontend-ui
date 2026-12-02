import { useMemo, useState } from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { TbUrgent } from "react-icons/tb";
import { BsFillPatchCheckFill } from "react-icons/bs";
import { LuFileImage } from "react-icons/lu";
import { FaAudible } from "react-icons/fa6";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useDirection } from "@/context/DirectionContext";

const RadiologyComponent = () => {
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const [tab, setTab] = useState("week"); // Performance analytics tab
  const [calendarTab, setCalendarTab] = useState("week"); // Calendar tab
  const [date, setDate] = useState(new Date());

  // Example Appointments
  const appointments = [
    {
      patient: "John Doe",
      testType: "CT",
      date: new Date(2025, 9, 14, 4, 0),
      time: "04:00 AM",
    },
    {
      patient: "Jane Roe",
      testType: "MRI",
      date: new Date(2025, 9, 14, 3, 0),
      time: "03:00 AM",
    },
    {
      patient: "Ali Khan",
      testType: "X-Ray",
      date: new Date(2025, 9, 15, 2, 0),
      time: "02:00 AM",
    },
    {
      patient: "Sara Lee",
      testType: "CT",
      date: new Date(2025, 9, 13, 1, 0),
      time: "01:00 AM",
    },
    {
      patient: "Adam Smith",
      testType: "MRI",
      date: new Date(2025, 9, 12, 0, 0),
      time: "12:00 AM",
    },
  ];

  // Filter appointments by day
  const localizer = momentLocalizer(moment);

  // Toolbar / empty-state texts of the calendar.
  const calendarMessages = {
    today: t("dashboardComponentsA.radiology.calendar.today"),
    previous: t("dashboardComponentsA.radiology.calendar.previous"),
    next: t("dashboardComponentsA.radiology.calendar.next"),
    day: t("dashboardComponentsA.shared.period.day"),
    week: t("dashboardComponentsA.shared.period.week"),
    month: t("dashboardComponentsA.shared.period.month"),
    agenda: t("dashboardComponentsA.radiology.calendar.agenda"),
    date: t("dashboardComponentsA.shared.date"),
    time: t("dashboardComponentsA.shared.time"),
    event: t("dashboardComponentsA.radiology.calendar.event"),
    allDay: t("dashboardComponentsA.radiology.calendar.allDay"),
    noEventsInRange: t("dashboardComponentsA.radiology.calendar.noEvents"),
    showMore: (total) => t("dashboardComponentsA.radiology.calendar.showMore", { count: total }),
  };

  // Month/weekday names and AM/PM follow the UI language (Gregorian, Western digits).
  // English keeps react-big-calendar's own moment-based defaults.
  const calendarFormats = useMemo(() => {
    if (lang !== "ar") return undefined;
    const dl = dateLocale(lang);
    const tl = timeLocale(lang);
    const fmt = (d, opts, loc = dl) => new Intl.DateTimeFormat(loc, opts).format(d);
    const clock = (d) => fmt(d, { hour: "numeric", minute: "2-digit" }, tl);
    const dayMonth = (d) => fmt(d, { month: "long", day: "2-digit" });
    return {
      dayFormat: (d) =>
        `${fmt(d, { day: "2-digit" })} ${fmt(d, { weekday: "short" })}`,
      weekdayFormat: (d) => fmt(d, { weekday: "short" }),
      dayHeaderFormat: (d) =>
        fmt(d, { weekday: "long", month: "short", day: "2-digit" }),
      dayRangeHeaderFormat: ({ start, end }) =>
        `${dayMonth(start)} – ${dayMonth(end)}`,
      monthHeaderFormat: (d) => fmt(d, { month: "long", year: "numeric" }),
      timeGutterFormat: clock,
      eventTimeRangeFormat: ({ start, end }) =>
        `${clock(start)} – ${clock(end)}`,
      agendaTimeRangeFormat: ({ start, end }) =>
        `${clock(start)} – ${clock(end)}`,
      agendaDateFormat: (d) =>
        fmt(d, { weekday: "short", month: "short", day: "2-digit" }),
    };
  }, [lang]);

  // Chart axis/tooltip category labels (weekdays, hours) come from code constants.
  const axisLabel = (v) =>
    typeof v === "string" ? t(`dashboardComponentsA.shared.axis.${v}`, { defaultValue: v }) : v;

  // Patient Table
  const patientColumns = [
    { header: t("dashboardComponentsA.shared.patientName"), accessor: "name" },
    { header: t("dashboardComponentsA.radiology.columns.testType"), accessor: "testType" },
    {
      header: t("dashboardComponentsA.shared.priority"),
      accessor: "priority",
      render: (row) => {
        let colorClass = "";
        if (row.priority === "High") colorClass = "text-red-600 font-semibold";
        else if (row.priority === "Urgent")
          colorClass = "text-yellow-600 font-semibold";
        else colorClass = "text-green-600 font-semibold";
        return (
          <span className={colorClass}>
            {t(`dashboardComponentsA.radiology.priority.${keySlug(row.priority)}`, {
              defaultValue: row.priority,
            })}
          </span>
        );
      },
    },
    { header: t("dashboardComponentsA.radiology.columns.requestedBy"), accessor: "requestedBy" },
    {
      header: t("dashboardComponentsA.shared.status"),
      accessor: "status",
      render: (row) => {
        let colorClass = "";
        if (row.status === "In Progress")
          colorClass = "text-[#446986] font-semibold";
        else if (row.status === "Awaiting")
          colorClass = "text-yellow-600 font-semibold";
        return (
          <span className={colorClass}>
            {t(`dashboardComponentsA.radiology.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
    {
      header: t("dashboardComponentsA.shared.action"),
      accessor: "action",
      render: (row) => {
        return row.status === "In Progress" ? (
          <button className="">{t("dashboardComponentsA.radiology.actions.start")}</button>
        ) : (
          <button className="">{t("dashboardComponentsA.radiology.actions.open")}</button>
        );
      },
    },
  ];

  const patientData = [
    {
      name: "John Doe",
      testType: "CT",
      priority: "High",
      requestedBy: "Dr. Smith",
      status: "In Progress",
    },
    {
      name: "Jane Roe",
      testType: "MRI",
      priority: "Urgent",
      requestedBy: "Dr. Adams",
      status: "Awaiting",
    },
    {
      name: "Ali Khan",
      testType: "X-Ray",
      priority: "Normal",
      requestedBy: "Dr. Lee",
      status: "In Progress",
    },
    {
      name: "John Doe",
      testType: "CT",
      priority: "High",
      requestedBy: "Dr. Smith",
      status: "In Progress",
    },
    {
      name: "Jane Roe",
      testType: "MRI",
      priority: "Urgent",
      requestedBy: "Dr. Adams",
      status: "Awaiting",
    },
    {
      name: "Ali Khan",
      testType: "X-Ray",
      priority: "Normal",
      requestedBy: "Dr. Lee",
      status: "In Progress",
    },
    {
      name: "John Doe",
      testType: "CT",
      priority: "High",
      requestedBy: "Dr. Smith",
      status: "In Progress",
    },
    {
      name: "Jane Roe",
      testType: "MRI",
      priority: "Urgent",
      requestedBy: "Dr. Adams",
      status: "Awaiting",
    },
    {
      name: "Ali Khan",
      testType: "X-Ray",
      priority: "Normal",
      requestedBy: "Dr. Lee",
      status: "In Progress",
    },
    {
      name: "John Doe",
      testType: "CT",
      priority: "High",
      requestedBy: "Dr. Smith",
      status: "In Progress",
    },
    {
      name: "Jane Roe",
      testType: "MRI",
      priority: "Urgent",
      requestedBy: "Dr. Adams",
      status: "Awaiting",
    },
    {
      name: "Ali Khan",
      testType: "X-Ray",
      priority: "Normal",
      requestedBy: "Dr. Lee",
      status: "In Progress",
    },
  ];

  // Performance data
  const performanceDataWeek = [
    { day: "Mon", CT: 10, MRI: 5, XRay: 8 },
    { day: "Tue", CT: 12, MRI: 6, XRay: 9 },
    { day: "Wed", CT: 8, MRI: 7, XRay: 10 },
    { day: "Thu", CT: 15, MRI: 8, XRay: 7 },
    { day: "Fri", CT: 11, MRI: 9, XRay: 12 },
  ];

  const performanceDataDay = [
    { time: "8AM", CT: 2, MRI: 1, XRay: 1 },
    { time: "10AM", CT: 3, MRI: 2, XRay: 2 },
    { time: "12PM", CT: 1, MRI: 1, XRay: 3 },
    { time: "2PM", CT: 2, MRI: 1, XRay: 1 },
    { time: "4PM", CT: 2, MRI: 0, XRay: 2 },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsA.shared.welcome")}
      </h2>

      <StatsGrid
        cards={[
          {
            icon: LuFileImage,
            title: t("dashboardComponentsA.radiology.stats.pendingStudies"),
            value: 500,
          },
          {
            icon: FaAudible,
            title: t("dashboardComponentsA.radiology.stats.reportsReview"),
            value: 100,
          },
          { icon: TbUrgent, title: t("dashboardComponentsA.radiology.stats.urgentCases"), value: 12 },
          {
            icon: BsFillPatchCheckFill,
            title: t("dashboardComponentsA.radiology.stats.completedToday"),
            value: 32,
          },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Patient Table */}
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsA.radiology.employeeOverview")}
          </h3>
          <div className="">
            <DataTable
              columns={patientColumns}
              data={patientData}
              height="430px"
            />
          </div>
        </div>

        {/* Report Writing Form */}
        <div className="w-full xl:w-1/3">
          <h3 className="font-semibold mb-2">
            {t("dashboardComponentsA.radiology.reportPanel")}
          </h3>
          <div className="bg-white p-6 rounded-xl shadow-md space-y-4 mt-5">
            <div>
              <label className="block mb-1 font-medium">
                {t("dashboardComponentsA.shared.patientName")}
              </label>
              <input
                className="w-full px-4 py-2 rounded-full border border-gray-300 focus:border-[#446986] outline-none"
                placeholder={t("dashboardComponentsA.radiology.form.enterPatientName")}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">
                {t("dashboardComponentsA.radiology.form.age")}
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 rounded-full border border-gray-300 focus:border-[#446986] outline-none"
                placeholder={t("dashboardComponentsA.radiology.form.enterAge")}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">
                {t("dashboardComponentsA.radiology.form.reasonForExam")}
              </label>
              <select className="w-full px-4 py-2 rounded-full border border-gray-300 focus:border-[#446986] outline-none">
                <option value="">{t("dashboardComponentsA.radiology.form.selectReason")}</option>
                <option value="Headache">{t("dashboardComponentsA.radiology.form.headache")}</option>
                <option value="Fracture">{t("dashboardComponentsA.radiology.form.fracture")}</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 font-medium">
                {t("dashboardComponentsA.radiology.form.finding")}
              </label>
              <select className="w-full px-4 py-2 rounded-full border border-gray-300 focus:border-[#446986] outline-none">
                <option value="">{t("dashboardComponentsA.radiology.form.selectFinding")}</option>
                <option value="Normal">{t("dashboardComponentsA.radiology.form.normal")}</option>
                <option value="Abnormal">{t("dashboardComponentsA.radiology.form.abnormal")}</option>
              </select>
            </div>
            <div className="flex gap-3 flex-col md:flex-row items-center">
              <button className="px-4 py-2 rounded-full bg-white hover:bg-[#162B40] text-[#446986] hover:text-white border border-[#446986] cursor-pointer">
                {t("dashboardComponentsA.radiology.form.saveDraft")}
              </button>
              <button className="px-4 py-2 rounded-full bg-white hover:bg-[#162B40] text-[#446986] hover:text-white border border-[#446986] cursor-pointer">
                {t("common.submit")}
              </button>
              <button className="px-4 py-2 rounded-full bg-white hover:bg-[#162B40] text-[#446986] hover:text-white border border-[#446986] cursor-pointer">
                {t("dashboardComponentsA.radiology.form.sendToDoctor")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar + Performance Tabs */}
      <div className="flex flex-col xl:flex-row gap-6 w-full">
        <div className="w-full xl:w-2/3">
          <div className="flex items-center justify-between ">
            <h3 className="font-semibold text-lg mb-2">
              {t("dashboardComponentsA.radiology.upcomingAppointments")}
            </h3>
            <div className="flex gap-2 mb-4">
              <button
                className={`px-4 py-2  ${
                  calendarTab === "day"
                    ? " text-[#162B40] underline  underline-offset-8"
                    : " cursor-pointer text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setCalendarTab("day")}
              >
                {t("dashboardComponentsA.shared.period.day")}
              </button>
              <button
                className={`px-4 py-2  ${
                  calendarTab === "week"
                    ? " text-[#162B40] underline  underline-offset-8"
                    : " cursor-pointer text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setCalendarTab("week")}
              >
                {t("dashboardComponentsA.shared.period.week")}
              </button>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md">
            {/* Calendar */}
            <Calendar
              localizer={localizer}
              events={appointments.map((app) => ({
                title: `${app.patient} - ${app.testType}`,
                start: app.date,
                end: new Date(app.date.getTime() + 60 * 60 * 1000), // 1 hour block
              }))}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 400 }}
              views={["day", "week"]}
              view={calendarTab} // dynamically switch view
              date={date}
              onNavigate={(newDate) => setDate(newDate)}
              rtl={direction === "rtl"}
              messages={calendarMessages}
              formats={calendarFormats}
            />
          </div>
        </div>

        <div className="w-full xl:w-1/3">
          <div className="flex items-center justify-between ">
            <h3 className="font-semibold mb-2">{t("dashboardComponentsA.radiology.performance")}</h3>
            <div className="flex gap-2 mb-4">
              <button
                className={`px-4 py-2 rounded-full ${
                  tab === "day"
                    ? "text-[#162B40] underline  underline-offset-8"
                    : "cursor-pointer text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setTab("day")}
              >
                {t("dashboardComponentsA.shared.period.day")}
              </button>
              <button
                className={`px-4 py-2 rounded-full ${
                  tab === "week"
                    ? "text-[#162B40] underline  underline-offset-8"
                    : "cursor-pointer text-gray-500 hover:text-gray-900"
                }`}
                onClick={() => setTab("week")}
              >
                {t("dashboardComponentsA.shared.period.week")}
              </button>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md ">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={tab === "week" ? performanceDataWeek : performanceDataDay}
              >
                <XAxis
                  dataKey={tab === "week" ? "day" : "time"}
                  tickFormatter={axisLabel}
                />
                <YAxis />
                <Tooltip labelFormatter={axisLabel} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="CT"
                  name={t("dashboardComponentsA.radiology.modality.ct")}
                  stroke="#446986"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="MRI"
                  name={t("dashboardComponentsA.radiology.modality.mri")}
                  stroke="#e8a82c"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="XRay"
                  name={t("dashboardComponentsA.radiology.modality.xray")}
                  stroke="red"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RadiologyComponent;
