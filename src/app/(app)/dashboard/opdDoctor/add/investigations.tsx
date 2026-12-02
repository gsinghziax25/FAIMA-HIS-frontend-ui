import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import Swal from "sweetalert2";
import {
  useCreateOrderMutation,
  useGetOrdersByVisitQuery,
  useLazyGetResultByOrderItemQuery,
} from "@/features/api/labWorkflowApi";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useMemo, useState } from "react";
import { useLabTestList } from "@/hooks/useAsyncOptions/useLabTestList";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useRadiologyStudyList } from "@/hooks/useAsyncOptions/useRadiologyStudyList";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

type TestType = "lab" | "radiology";

type SelectedTest = {
  key: string; // `${type}:${id}`, unique across both catalogs
  id: string;
  type: TestType;
  code: string;
  name: string;
  meta: string;
  priority: string;
  indication: string;
  diagnosisId: string;
};

const TrashIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" width="15" height="15">
    <path
      d="M6 4h8M4 6h12M7 6v9a1 1 0 001 1h4a1 1 0 001-1V6"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 9v4M11.5 9v4"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

const PRIORITY_OPTIONS = ["Routine", "Urgent", "Stat"];

// Full Lab_OrderItem.ItemStatus vocabulary (see LabConstants.OrderStatus on
// the backend) — the doctor's screen only ever places the order and reviews
// its progress/result; sample collection, processing, and result entry all
// happen on the lab technologist's own screens (Sample Collection, Process
// Sample, Enter Results, Verify Results — see his-global-standards: Epic/
// Cerner never fold lab processing actions into the ordering screen).
const STATUS_STYLES: Record<string, string> = {
  Ordered: "bg-slate-100 text-slate-600",
  SampleCollected: "bg-blue-50 text-blue-700 border border-blue-200",
  Received: "bg-blue-50 text-blue-700 border border-blue-200",
  Processing: "bg-amber-50 text-amber-700 border border-amber-200",
  ResultEntered: "bg-amber-50 text-amber-700 border border-amber-200",
  Verified: "bg-green-50 text-green-700 border border-green-200",
  Completed: "bg-green-50 text-green-700 border border-green-200",
  Rejected: "bg-red-50 text-red-700 border border-red-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const RESULT_AVAILABLE_STATUSES = new Set([
  "ResultEntered",
  "Verified",
  "Completed",
]);

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

export default function Investigations({ opVisitId, patientId }) {
  const t = useT("opd");
  const priorityLabel = (v: string) =>
    v ? t(`invTab.priority.${keySlug(v)}`, { defaultValue: v }) : v;
  const statusLabel = (v: string) =>
    v ? t(`invTab.status.${keySlug(v)}`, { defaultValue: v }) : v;
  const currentUser = getCurrentUser();

  const { data: ordersResponse, refetch: refetchOrders } =
    useGetOrdersByVisitQuery(opVisitId, {
      skip: !opVisitId,
      refetchOnMountOrArgChange: true,
    });
  const orders = ordersResponse?.data?.items ?? ordersResponse?.items ?? [];

  const labTestList = useLabTestList();
  const radiologyStudyList = useRadiologyStudyList();

  const { data: diagnosesResponse } = useGetDiagnosisMasterQuery(undefined);
  const diagnosisOptions = useMemo(
    () => asList(diagnosesResponse),
    [diagnosesResponse]
  );

  const [createOrder] = useCreateOrderMutation();
  const [fetchResult] = useLazyGetResultByOrderItemQuery();

  const tableData = orders.map((item: any) => ({
    id: item.orderItemId,
    testName: item.testName || "-",
    priority: item.priority,
    indication: item.indication,
    diagnosisLabel: item.diagnosisName || "-",
    status: item.status || "Ordered",
    orderDate: item.orderDate,
  }));

  const [activeTab, setActiveTab] = useState<TestType>("lab");
  // const [selectedTests, setSelectedTests] = useState<
  //   {
  //     id: string;
  //     code: string;
  //     name: string;
  //     priority: string;
  //     indication: string;
  //     diagnosisId: string;
  //   }[]
  // >([]);
  const [selectedTests, setSelectedTests] = useState<SelectedTest[]>([]);
  // const [searchValue, setSearchValue] = useState("");
  // const [showSuggestions, setShowSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);

  const testSources: Record<TestType, { loadOptions: any; label: string }> = {
    lab: {
      loadOptions: labTestList,
      label: t("invTab.tabs.lab", { defaultValue: "Lab Test" }),
    },
    radiology: {
      loadOptions: radiologyStudyList,
      label: t("invTab.tabs.radiology", { defaultValue: "Radiology Test" }),
    },
  };

  // const addTest = (item: any) => {
  //   if (!selectedTests.some((x) => x.id === item.id)) {
  //     setSelectedTests((prev) => [
  //       ...prev,
  //       {
  //         id: item.id,
  //         code: item.code || "",
  //         name: item.name || "",
  //         priority: "Routine",
  //         indication: "",
  //         diagnosisId: "",
  //       },
  //     ]);
  //   }
  //   setSearchValue("");
  //   setShowSuggestions(false);
  // };

  const addTest = (item: any, type: TestType) => {
    const key = `${type}:${item.id}`;
    setSelectedTests((prev) =>
      prev.some((x) => x.key === key)
        ? prev
        : [
            ...prev,
            {
              key,
              id: item.id,
              type,
              code: item.code || "",
              name: item.name || "",
              meta:
                type === "radiology"
                  ? [item.modality, item.bodyPart].filter(Boolean).join(" · ")
                  : "",
              priority: "Routine",
              indication: "",
              diagnosisId: "",
            },
          ]
    );
  };

  // const removeTest = (id: string) => {
  //   setSelectedTests((prev) => prev.filter((x) => x.id !== id));
  // };

  const removeTest = (key: string) =>
    setSelectedTests((prev) => prev.filter((x) => x.key !== key));

  // const updateField = (
  //   id: string,
  //   field: "priority" | "indication" | "diagnosisId",
  //   value: string
  // ) => {
  //   setSelectedTests((prev) =>
  //     prev.map((x) => (x.id === id ? { ...x, [field]: value } : x))
  //   );
  // };

  const updateField = (
    key: string,
    field: "priority" | "indication" | "diagnosisId",
    value: string
  ) =>
    setSelectedTests((prev) =>
      prev.map((x) => (x.key === key ? { ...x, [field]: value } : x))
    );

  // const handleSaveOrder = async () => {
  //   setSaving(true);
  //   try {
  //     for (const item of selectedTests) {
  //       const payload = buildCreatePayload({
  //         patientId,
  //         opVisitId,
  //         testIds: [item.id],
  //         priority: item.priority,
  //         orderedBy: currentUser?.id || null,
  //         indication: item.indication || null,
  //         diagnosisId: item.diagnosisId || null,
  //       });
  //       await createOrder(payload).unwrap();
  //     }
  //     setSelectedTests([]);
  //     await refetchOrders();
  //     handleApiSuccess(t("invTab.ordered"));
  //   } catch (error) {
  //     handleApiError(error, t("invTab.saveFailed"), t("invTab.saveFailed"));
  //   } finally {
  //     setSaving(false);
  //   }
  // };

  const handleSaveOrder = async () => {
    setSaving(true);
    try {
      for (const item of selectedTests) {
        const payload = buildCreatePayload({
          patientId,
          opVisitId,
          testIds: [item.id], // lab test id or radiology study id
          priority: item.priority,
          orderedBy: currentUser?.id || null,
          indication: item.indication || null,
          diagnosisId: item.diagnosisId || null,
        });
        await createOrder(payload).unwrap();
        // Drop each item as soon as it saves, so a mid-loop failure can't cause duplicates on retry
        setSelectedTests((prev) => prev.filter((x) => x.key !== item.key));
      }
      await refetchOrders();
      handleApiSuccess(t("invTab.ordered"));
    } catch (error) {
      await refetchOrders();
      handleApiError(error, t("invTab.saveFailed"), t("invTab.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleViewResult = async (row: any) => {
    let result: any = null;
    try {
      result = await fetchResult(row.id).unwrap();
    } catch {
      // no result yet — dialog below shows the order details only
    }
    const r = result?.data ?? result;
    const line = (label: string, value: any) =>
      `<div style="display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-bottom:1px solid #f1f5f9;"><span style="color:#64748b;">${label}</span><span style="font-weight:500;text-align:end;">${
        value ?? "-"
      }</span></div>`;

    Swal.fire({
      title: row.testName,
      width: 460,
      html: `
        <div style="text-align:start;font-size:13px;">
          ${line(t("invTab.priorityLabel"), priorityLabel(row.priority))}
          ${line(t("invTab.indicationLabel"), row.indication)}
          ${line(t("invTab.diagnosisLabel"), row.diagnosisLabel)}
          ${line(t("invTab.statusLabel"), statusLabel(row.status))}
          ${
            r
              ? `
          ${line(
            t("invTab.result"),
            r.resultValue ? `<bdi>${r.resultValue} ${r.unit || ""}</bdi>` : "-"
          )}
          ${line(
            t("invTab.referenceRange"),
            r.referenceRange
              ? `<bdi>${r.referenceRange}</bdi>`
              : r.referenceRange
          )}
          ${line(
            t("invTab.abnormal"),
            r.isAbnormal ? t("common.yes") : t("common.no")
          )}
          ${line(
            t("invTab.critical"),
            r.isCritical ? t("common.yes") : t("common.no")
          )}
          ${line(t("invTab.resultStatus"), r.resultStatus)}
          `
              : `<p style="margin-top:8px;color:#94a3b8;">${t(
                  "invTab.resultNotEntered"
                )}</p>`
          }
        </div>
      `,
      confirmButtonText: t("common.close"),
      confirmButtonColor: "#446986",
    });
  };

  const investigationsColumns = [
    {
      header: t("invTab.cols.testName"),
      accessor: "testName",
      sortable: true,
    },
    {
      header: t("invTab.cols.priority"),
      accessor: "priority",
      sortable: true,
      render: (row: any) => priorityLabel(row.priority),
    },
    {
      header: t("invTab.cols.indication"),
      accessor: "indication",
      render: (row: any) => (
        <span className="text-xs" title={row.indication || ""}>
          {row.indication || "-"}
        </span>
      ),
    },
    {
      header: t("invTab.cols.diagnosis"),
      accessor: "diagnosisLabel",
      render: (row: any) => (
        <span className="text-xs" title={row.diagnosisLabel || ""}>
          {row.diagnosisLabel || "-"}
        </span>
      ),
    },
    {
      header: t("invTab.cols.status"),
      accessor: "status",
      render: (row: any) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            STATUS_STYLES[row.status] || STATUS_STYLES.Ordered
          }`}
        >
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      header: t("invTab.cols.action"),
      accessor: "action",
      render: (row: any) =>
        RESULT_AVAILABLE_STATUSES.has(row.status) ? (
          <button
            type="button"
            onClick={() => handleViewResult(row)}
            className="text-xs font-medium text-[#446986] hover:underline"
          >
            {t("invTab.viewResult")}
          </button>
        ) : (
          <span className="text-xs text-gray-400">
            {t("invTab.pendingInLab")}
          </span>
        ),
    },
  ];

  return (
    <div className="w-full space-y-3 px-4 mb-4">
      {/* Section Heading */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t("invTab.title")}
        </h2>
        <p className="mt-1 text-sm text-gray-500">{t("invTab.subtitle")}</p>
      </div>

      {/* Lab Test Async Select */}
      {/* <div className="relative w-full space-y-2 mt-2">
        <Select
          loadOptions={labTestList}
          getOptionLabel={(option) =>
            option?.name
              ? `${option?.code ? `${option.code} - ` : ""}${option.name}`
              : ""
          }
          getOptionValue={(option) => option?.id}
          value=""
          onChange={(selectedValue, raw) => {
            if (raw) {
              addTest(raw);
            }
          }}
          placeholder={t("invTab.selectPlaceholder")}
          searchPlaceholder={t("invTab.searchPlaceholder")}
        />
      </div> */}
      <Tabs
        className=""
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as TestType)}
      >
        <TabsList className="">
          {(Object.keys(testSources) as TestType[]).map((type) => (
            <TabsTrigger className="" key={type} value={type}>
              {testSources[type].label}
            </TabsTrigger>
          ))}
        </TabsList>

        {(Object.keys(testSources) as TestType[]).map((type) => (
          <TabsContent key={type} value={type} className="mt-2">
            <Select
              loadOptions={testSources[type].loadOptions}
              getOptionLabel={(o) =>
                o?.name
                  ? `${o.code ? `${o.code} - ` : ""}${o.name}${
                      type === "radiology" && o.modality
                        ? ` (${o.modality})`
                        : ""
                    }`
                  : ""
              }
              getOptionValue={(o) => o?.id}
              value=""
              onChange={(_, raw) => raw && addTest(raw, type)}
              placeholder={t("invTab.selectPlaceholder")}
              searchPlaceholder={t("invTab.searchPlaceholder")}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Pending order rows */}
      {/* <div className="space-y-2">
        {selectedTests.map((item) => (
          <div
            key={item.id}
            className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2"
          >
            <div className="flex items-center gap-3 min-h-7">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0 tracking-wide">
                {item.code || "-"}
              </span>
              <span className="text-sm text-gray-800 flex-1">
                {item.name || "-"}
              </span>
              <select
                value={item.priority}
                onChange={(e) =>
                  updateField(item.id, "priority", e.target.value)
                }
                className="border border-gray-300 rounded-md text-sm text-gray-600 px-2.5 py-1 h-8 bg-white cursor-pointer outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 shrink-0 transition-all"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {priorityLabel(p)}
                  </option>
                ))}
              </select>
              <button
                onClick={() => removeTest(item.id)}
                className="flex items-center justify-center w-7 h-7 rounded text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors shrink-0"
                title={t("invTab.removeTooltip")}
              >
                <TrashIcon />
              </button>
            </div>
            <div className="flex items-center gap-2 flex-wrap ps-1">
              <input
                value={item.indication}
                onChange={(e) =>
                  updateField(item.id, "indication", e.target.value)
                }
                placeholder={t("invTab.indicationPlaceholder")}
                className="flex-1 min-w-[220px] rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
              />
              <select
                value={item.diagnosisId}
                onChange={(e) =>
                  updateField(item.id, "diagnosisId", e.target.value)
                }
                className="rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 outline-none max-w-[220px]"
              >
                <option value="">{t("invTab.diagnosisNone")}</option>
                {diagnosisOptions.map((d: any) => {
                  const label = `${d?.icdCode || d?.diagnosisCode || ""} ${
                    d?.name || d?.diagnosisName || ""
                  }`.trim();
                  return (
                    <option key={d.id} value={d.id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        ))}
      </div> */}

      {/* Pending order rows */}
      <div className="space-y-2">
        {selectedTests.map((item) => (
          <div
            key={item.key}
            className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2"
          >
            <div className="flex items-center gap-3 min-h-7">
              {/* Type badge */}
              <span
                className={`text-[10px] font-semibold uppercase rounded px-1.5 py-0.5 shrink-0 ${
                  item.type === "lab"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-purple-50 text-purple-700"
                }`}
              >
                {testSources[item.type].label}
              </span>

              {/* Code */}
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0 tracking-wide">
                {item.code || "-"}
              </span>

              {/* Name + radiology meta */}
              <span className="text-sm text-gray-800 flex-1">
                {item.name || "-"}
                {item.meta && (
                  <span className="ms-2 text-xs text-gray-400">
                    {item.meta}
                  </span>
                )}
              </span>

              {/* Priority */}
              <select
                value={item.priority}
                onChange={(e) =>
                  updateField(item.key, "priority", e.target.value)
                }
                className="border border-gray-300 rounded-md text-sm text-gray-600 px-2.5 py-1 h-8 bg-white cursor-pointer outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 shrink-0 transition-all"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {priorityLabel(p)}
                  </option>
                ))}
              </select>

              {/* Remove */}
              <button
                type="button"
                onClick={() => removeTest(item.key)}
                className="flex items-center justify-center w-7 h-7 rounded text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors shrink-0"
                title={t("invTab.removeTooltip")}
              >
                <TrashIcon />
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap ps-1">
              {/* Indication */}
              <input
                value={item.indication}
                onChange={(e) =>
                  updateField(item.key, "indication", e.target.value)
                }
                placeholder={t("invTab.indicationPlaceholder")}
                className="flex-1 min-w-[220px] rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
              />

              {/* Diagnosis */}
              <select
                value={item.diagnosisId}
                onChange={(e) =>
                  updateField(item.key, "diagnosisId", e.target.value)
                }
                className="rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 outline-none max-w-[220px]"
              >
                <option value="">{t("invTab.diagnosisNone")}</option>
                {diagnosisOptions.map((d: any) => {
                  const label = `${d?.icdCode || d?.diagnosisCode || ""} ${
                    d?.name || d?.diagnosisName || ""
                  }`.trim();
                  return (
                    <option key={d.id} value={d.id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 mt-10">
        <Button type="button" variant="outline">
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant="danger"
          onClick={handleSaveOrder}
          disabled={saving || selectedTests.length === 0}
        >
          {saving ? t("common.saving") : t("invTab.saveInvestigation")}
        </Button>
      </div>

      <div className="mt-2 pt-2 border-t border-gray-100">
        <DataTable
          columns={investigationsColumns}
          data={tableData}
          height="22rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>
    </div>
  );
}
