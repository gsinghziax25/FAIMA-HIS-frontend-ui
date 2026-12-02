"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import {
  useGetLabDashboardQuery,
  useCollectSampleMutation,
  useLazyGetSampleBarcodeSvgQuery,
  useRequestRecollectionMutation,
} from "@/features/api/labWorkflowApi";
import { useGetLabSpecimenTypeMasterQuery } from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { groupPanelRows } from "@/lib/lab/groupPanelRows";
import PaymentHoldNote, { isHeldState } from "@/components/billing/PaymentHoldNote";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

// Values are sent to the API (identifiersUsed) — keep English; labels are translated at render.
const IDENTIFIER_OPTIONS = ["Name", "MRN", "National ID", "DOB", "Wristband"];

const SampleCollectionTab = () => {
  const t = useT("lab");
  const [selectedItem, setSelectedItem] = useState(null);
  const [specimenTypeId, setSpecimenTypeId] = useState("");
  const [identifiers, setIdentifiers] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  const { data, isLoading, refetch } = useGetLabDashboardQuery({});
  const { data: specimenData } = useGetLabSpecimenTypeMasterQuery({ pageSize: 100 });
  const [collectSample, { isLoading: isCollecting }] = useCollectSampleMutation();
  const [fetchBarcode, { data: barcodeSvg }] = useLazyGetSampleBarcodeSvgQuery();
  const [requestRecollection, { isLoading: isRequestingRecollect }] = useRequestRecollectionMutation();

  const items = data?.data?.items ?? [];
  const specimenTypes = specimenData?.data ?? [];

  // A panel ordered as one (e.g. CBC) is ONE container, so its components show as a single row;
  // collecting it collects every component (the API applies the specimen to the whole panel).
  const panelLabel = (r) => t("labSample.panelRow", { name: r.panelName || r.testName, n: r.componentNames.length });
  const pendingItems = useMemo(
    () =>
      groupPanelRows(
        items.filter((i) => i.status === "Ordered"),
        { keyOf: (i) => `${i.orderId}|${i.panelTestId}`, label: panelLabel }
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, t]
  );
  const rejectedItems = useMemo(
    () =>
      groupPanelRows(
        items.filter((i) => i.status === "Rejected"),
        { keyOf: (i) => `${i.orderId}|${i.panelTestId}`, label: panelLabel }
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, t]
  );

  useEffect(() => {
    if (lastResult?.sampleId) fetchBarcode(lastResult.sampleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastResult]);

  const columns = [
    {
      header: t("labSample.columns.orderNumber"),
      accessor: "orderNumber",
      sortable: true,
      columnSearchable: true,
      render: (row) => <bdi>{row?.orderNumber}</bdi>,
    },
    {
      header: t("labSample.columns.patient"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div>
          <div>{row?.patientName}</div>
          {row?.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("labSample.columns.test"),
      accessor: "testName",
      sortable: true,
      columnSearchable: true,
      render: (row) =>
        row?.isPanel ? (
          <span title={row.componentNames.join(", ")}>{row.testName}</span>
        ) : (
          row?.testName
        ),
    },
    {
      header: t("labSample.columns.priority"),
      accessor: "priority",
      render: (row) =>
        row?.priority
          ? t(`labSample.priority.${keySlug(row.priority)}`, { defaultValue: row.priority })
          : row?.priority,
    },
    {
      header: t("labSample.columns.location"),
      accessor: "location",
      render: (row) => <span className="text-xs text-gray-600">{row?.location || "-"}</span>,
    },
    {
      header: t("labSample.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <Button
            size="sm"
            variant="outline"
            disabled={isHeldState(row?.clearanceState)}
            onClick={() => { setSelectedItem(row); setLastResult(null); }}
          >
            {t("labSample.collect")}
          </Button>
          <PaymentHoldNote
            state={row?.clearanceState}
            chargeId={row?.chargeId}
            name={row?.testName}
            onOverridden={refetch}
          />
        </div>
      ),
    },
  ];

  const handleRecollect = async (orderItemId) => {
    const user = getCurrentUser();
    try {
      await requestRecollection({
        rejectedOrderItemId: orderItemId,
        requestedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("labSample.recollectionCreated"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const toggleIdentifier = (label) => {
    setIdentifiers((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  };

  const handleCollect = async () => {
    if (!selectedItem || identifiers.length < 2) return;
    const user = getCurrentUser();
    try {
      const res = await collectSample({
        orderItemId: selectedItem.orderItemId,
        specimenTypeId: specimenTypeId || null,
        collectedBy: user?.id || null,
        collectedAt: new Date().toISOString(),
        identifiersUsed: identifiers.join(","),
      }).unwrap();
      handleApiSuccess(t("labSample.collected", { code: res?.data?.sampleCode || "" }));
      setLastResult(res?.data);
      setSelectedItem(null);
      setSpecimenTypeId("");
      setIdentifiers([]);
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={pendingItems}
            cardShow={true}
            pageName={t("labSample.tableName")}
          />
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("labSample.panelTitle")}</h3>
        {!selectedItem && !lastResult && (
          <p className="text-xs text-gray-400">{t("labSample.selectHint")}</p>
        )}

        {selectedItem && (
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-800">{selectedItem.testName}</p>
              <p className="text-xs text-gray-500">{selectedItem.patientName} · <bdi>{selectedItem.orderNumber}</bdi></p>
              {selectedItem.isPanel && (
                <p className="mt-1 text-[11px] text-gray-500">
                  {t("labSample.panelHint", { n: selectedItem.componentNames.length })}
                </p>
              )}
            </div>
            <div>
              <span className={labelClass}>{t("labSample.specimenType")}</span>
              <select
                className={inputClass}
                value={specimenTypeId}
                onChange={(e) => setSpecimenTypeId(e.target.value)}
              >
                <option value="">{t("labSample.selectSpecimenType")}</option>
                {specimenTypes.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <span className={labelClass}>
                {t("labSample.identifiersPrompt")}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {IDENTIFIER_OPTIONS.map((label) => (
                  <label
                    key={label}
                    className="flex items-center gap-1.5 text-xs text-gray-700 rounded-lg border border-gray-200 px-2 py-1.5 cursor-pointer hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={identifiers.includes(label)}
                      onChange={() => toggleIdentifier(label)}
                    />
                    {t(`labSample.identifiers.${keySlug(label)}`, { defaultValue: label })}
                  </label>
                ))}
              </div>
              {identifiers.length < 2 && (
                <p className="text-[11px] text-amber-600 mt-1">
                  {t("labSample.identifiersMin")}
                </p>
              )}
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => { setSelectedItem(null); setIdentifiers([]); }}>{t("common.cancel")}</Button>
              <Button
                variant="primary"
                size="sm"
                loading={isCollecting}
                disabled={isCollecting || identifiers.length < 2}
                onClick={handleCollect}
              >
                {t("labSample.confirmCollection")}
              </Button>
            </div>
          </div>
        )}

        {lastResult && !selectedItem && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 p-3">
              <FiCheckCircle className="w-5 h-5 text-green-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">{t("labSample.sampleCollected")}</p>
                <p className="text-xs text-green-700">{t("labSample.code")}: <bdi>{lastResult.sampleCode}</bdi></p>
              </div>
            </div>
            {barcodeSvg && (
              <div
                dir="ltr"
                className="border border-gray-200 rounded-lg p-3 bg-white overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: barcodeSvg }}
              />
            )}
          </div>
        )}
      </div>

      <div className="lg:col-span-3 mt-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {t("labSample.rejectedTitle", { n: rejectedItems.length })}
        </h3>
        {rejectedItems.length === 0 ? (
          <p className="text-xs text-gray-400">{t("labSample.noRejected")}</p>
        ) : (
          <div className="divide-y border border-gray-200 rounded-lg bg-white">
            {rejectedItems.map((row) => (
              <div key={row.orderItemId} className="flex items-center justify-between p-3">
                <div>
                  <p className="text-sm font-medium text-gray-800" title={row.isPanel ? row.componentNames.join(", ") : undefined}>{row.testName}</p>
                  <p className="text-xs text-gray-500">{row.patientName} · <bdi>{row.orderNumber}</bdi></p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isRequestingRecollect}
                  onClick={() => handleRecollect(row.orderItemId)}
                >
                  {t("labSample.requestRecollection")}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SampleCollectionTab;
