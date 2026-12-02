import React from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { PiFlaskFill } from "react-icons/pi";
import { GiBubblingFlask } from "react-icons/gi";
import { TbReport } from "react-icons/tb";
import { BsFillPatchCheckFill } from "react-icons/bs";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// -------------------- Table Data --------------------
const getTestQueueColumns = (t) => [
  { header: t("dashboardComponentsB.pathologist.queue.columns.testId"), accessor: "testId" },
  { header: t("dashboardComponentsB.pathologist.queue.columns.patientName"), accessor: "patient" },
  { header: t("dashboardComponentsB.pathologist.queue.columns.testType"), accessor: "testType" },
  {
    header: t("dashboardComponentsB.pathologist.queue.columns.priority"),
    accessor: "priority",
    render: (row) => {
      let className = "";
      if (row.priority === "Urgent") className = "bg-red-100 text-red-700";
      else if (row.priority === "Normal")
        className = "bg-yellow-100 text-yellow-700";
      else if (row.priority === "Routine")
        className = "bg-green-100 text-green-700";
      return (
        <span className={`px-3 py-1 rounded-full font-semibold ${className}`}>
          {t(`dashboardComponentsB.pathologist.priority.${keySlug(row.priority)}`, {
            defaultValue: row.priority,
          })}
        </span>
      );
    },
  },
  {
    header: t("dashboardComponentsB.pathologist.queue.columns.status"),
    accessor: "status",
    render: (row) => {
      let className = "";
      if (row.status === "Processing") className = "bg-blue-100 text-blue-700";
      else if (row.status === "Completed")
        className = "bg-green-100 text-green-700";
      else if (row.status === "Pending")
        className = "bg-yellow-100 text-yellow-700";
      return (
        <span className={`px-3 py-1 rounded-full font-semibold ${className}`}>
          {t(`dashboardComponentsB.pathologist.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          })}
        </span>
      );
    },
  },
  {
    header: t("dashboardComponentsB.pathologist.queue.columns.action"),
    accessor: "action",
    render: (row) => {
      if (row.priority === "Urgent" && row.status === "Processing")
        return (
          <button className="text-white bg-red-600 px-3 py-1 rounded">
            {t("dashboardComponentsB.pathologist.queue.actions.update")}
          </button>
        );
      if (row.priority === "Normal" && row.status === "Pending")
        return (
          <button className="text-black bg-yellow-300 px-3 py-1 rounded">
            {t("common.view")}
          </button>
        );
      if (row.priority === "Routine" && row.status === "Completed")
        return (
          <button className="text-white bg-green-600 px-3 py-1 rounded">
            {t("dashboardComponentsB.pathologist.queue.actions.review")}
          </button>
        );
      return <button className="px-3 py-1 rounded border">
          {t("dashboardComponentsB.pathologist.queue.actions.notAvailable")}
        </button>;
    },
  },
];

const testQueueData = [
  {
    testId: "T-101",
    patient: "John Doe",
    testType: "Blood Test",
    priority: "Urgent",
    status: "Processing",
  },
  {
    testId: "T-102",
    patient: "Jane Roe",
    testType: "Urine Test",
    priority: "Normal",
    status: "Pending",
  },
  {
    testId: "T-103",
    patient: "Ali Khan",
    testType: "X-Ray",
    priority: "Routine",
    status: "Completed",
  },
  {
    testId: "T-101",
    patient: "John Doe",
    testType: "Blood Test",
    priority: "Urgent",
    status: "Processing",
  },
  {
    testId: "T-102",
    patient: "Jane Roe",
    testType: "Urine Test",
    priority: "Normal",
    status: "Pending",
  },
  {
    testId: "T-103",
    patient: "Ali Khan",
    testType: "X-Ray",
    priority: "Routine",
    status: "Completed",
  },
  {
    testId: "T-101",
    patient: "John Doe",
    testType: "Blood Test",
    priority: "Urgent",
    status: "Processing",
  },
  {
    testId: "T-102",
    patient: "Jane Roe",
    testType: "Urine Test",
    priority: "Normal",
    status: "Pending",
  },
  {
    testId: "T-103",
    patient: "Ali Khan",
    testType: "X-Ray",
    priority: "Routine",
    status: "Completed",
  },
];

// -------------------- Workflow --------------------
const workflowSteps = [
  "sampleCollecting",
  "labReached",
  "testing",
  "verification",
  "reportSent",
];
const currentStepIndex = 2;

// -------------------- Chart Data --------------------
const weeklyData = [
  { week: 1, Blood: 80, Microbiology: 60, Pathology: 70 },
  { week: 2, Blood: 95, Microbiology: 72, Pathology: 83 },
  { week: 3, Blood: 75, Microbiology: 85, Pathology: 68 },
  { week: 4, Blood: 110, Microbiology: 95, Pathology: 88 },
];

const sampleDistribution = [
  { key: "blood", value: 40 },
  { key: "microbiology", value: 35 },
  { key: "pathology", value: 25 },
];

const COLORS = ["#2563EB", "#10B981", "#F59E0B"];

const PathologistComponent = () => {
  const t = useT("dashboard");
  const testQueueColumns = getTestQueueColumns(t);
  const weeklyChartData = weeklyData.map((d) => ({
    ...d,
    week: t("dashboardComponentsB.pathologist.analytics.weekN", { n: d.week }),
  }));
  const sampleChartData = sampleDistribution.map((d) => ({
    ...d,
    name: t(`dashboardComponentsB.pathologist.analytics.categories.${d.key}`),
  }));
  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsB.pathologist.welcome")}
      </h2>

      {/* Stats Grid */}
      <StatsGrid
        cards={[
          { icon: PiFlaskFill, title: t("dashboardComponentsB.pathologist.cards.totalTestsToday"), value: 100 },
          { icon: GiBubblingFlask, title: t("dashboardComponentsB.pathologist.cards.pendingSamples"), value: 12 },
          { icon: TbReport, title: t("dashboardComponentsB.pathologist.cards.reportsPendingApproval"), value: 32 },
          { icon: BsFillPatchCheckFill, title: t("dashboardComponentsB.pathologist.cards.approvedReports"), value: 5 },
        ]}
      />

      {/* Test Queue & Workflow */}
      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Test Queue Table */}
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsB.pathologist.queue.title")}
          </h3>
          <div className="overflow-x-auto">
            <DataTable columns={testQueueColumns} data={testQueueData} />
          </div>
        </div>

        {/* Workflow Timeline */}
        <div className="w-full xl:w-1/3 flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsB.pathologist.workflow.title")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full space-y-4 overflow-x-auto">
            <div className="relative flex flex-col items-start ms-4 me-5">
              <div className="absolute start-2 top-5 h-[90%] w-0.5 bg-gray-300"></div>
              {workflowSteps.map((step, index) => (
                <div
                  key={index}
                  className="relative flex items-center mb-8 last:mb-0"
                >
                  <div
                    className={`w-5 h-4 rounded-full z-10 ${
                      index <= currentStepIndex ? "bg-[#162B40]" : "bg-gray-300"
                    }`}
                  ></div>
                  {index < currentStepIndex && (
                    <div className="absolute start-[7px] top-4 w-0.5 h-25 bg-[#162B40]"></div>
                  )}
                  <div className="ms-10 mb-3 flex flex-col w-full">
                    <span className="text-sm md:text-base font-medium">
                      {t(`dashboardComponentsB.pathologist.workflow.steps.${step}`)}
                      {index === currentStepIndex && (
                        <span className="ms-2 text-red-600 text-xs md:text-sm font-semibold">
                          {t("dashboardComponentsB.pathologist.workflow.inProgress")}
                        </span>
                      )}
                    </span>
                    <div className="w-full h-2 rounded-full mt-2 bg-gray-200 relative">
                      <div
                        className={`absolute top-0 start-0 h-2 rounded-full transition-all duration-500 ${
                          index < currentStepIndex
                            ? "bg-[#162B40] w-full"
                            : index === currentStepIndex
                              ? "bg-[#162B40] w-1/2"
                              : "bg-gray-200 w-0"
                        }`}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      <div>
        <h2 className="font-semibold text-lg md:text-xl mb-3">
          {t("dashboardComponentsB.pathologist.analytics.title")}
        </h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 w-full">
        {/* Line Chart */}
        <div className="w-full lg:w-2/3 bg-white p-5 rounded-xl shadow-md">
          <h3 className="font-semibold mb-4">
            {t("dashboardComponentsB.pathologist.analytics.weeklyComparison")}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={weeklyChartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="Blood"
                name={t("dashboardComponentsB.pathologist.analytics.categories.blood")}
                stroke="#2563EB"
                strokeWidth={2}
                dot
              />
              <Line
                type="monotone"
                dataKey="Microbiology"
                name={t("dashboardComponentsB.pathologist.analytics.categories.microbiology")}
                stroke="#10B981"
                strokeWidth={2}
                dot
              />
              <Line
                type="monotone"
                dataKey="Pathology"
                name={t("dashboardComponentsB.pathologist.analytics.categories.pathology")}
                stroke="#F59E0B"
                strokeWidth={2}
                dot
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Chart */}
        <div className="w-full lg:w-1/3 bg-white p-5 rounded-xl shadow-md">
          <h3 className="font-semibold mb-4">
            {t("dashboardComponentsB.pathologist.analytics.sampleDistribution")}
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={sampleChartData}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={5}
                label
              >
                {sampleChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default PathologistComponent;
