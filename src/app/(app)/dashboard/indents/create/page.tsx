"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useRouter, useSearchParams } from "next/navigation";
import { useGetLowStockItemsQuery } from "@/features/api/inventoryApi";
import {
  useGetIndentItemByIdQuery,
  useUpdateIndentBySPMutation,
} from "@/features/api/inventoryTransactionsApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getIndentsFormFields } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import VendorListModal from "./vendorListModal";
import IndentSubmissionPopup from "./indentSubmissionPopup";
import SendRfqModal from "./sendRfqModal";
import { useT } from "@/lib/i18n/useT";

const IndentsCreate = () => {
  const t = useT("stock");
  const searchParams = useSearchParams();
  const formRef = useRef(null);
  const router = useRouter();
  const id = searchParams.get("indentItemId");
  const isEditMode = Boolean(id);

  const [showModal, setShowModal] = useState({
    isVendorModalOpen: false,
    isSendRfqModal: false,
    isSuccessModalOpen: false,
    selectedItems: [],
    indentPayload: null,
    indent: null,
    createdIndent: null,
  });
  const [indentItemRows, setIndentItemRows] = useState([]);
  const [selectedVendorData, setSelectedVendorData] = useState([]);

  const [updateIndentBySP] = useUpdateIndentBySPMutation();
  const { data: indentItemById } = useGetIndentItemByIdQuery(
    { id },
    { skip: !id }
  );
  const { data: lowStockResponse } = useGetLowStockItemsQuery({});

  const indentItem = indentItemById?.data;
  const lowStockItems = useMemo(() => {
    const responseItems = Array.isArray(lowStockResponse)
      ? lowStockResponse
      : Array.isArray(lowStockResponse?.data)
      ? lowStockResponse.data
      : [];

    return responseItems
      .map((item) => ({
        ...item,
        id: item.id ?? item.itemId ?? item.itemMasterId,
      }))
      .filter((item) => item.id != null);
  }, [lowStockResponse]);

  const itemOptions = useMemo(
    () =>
      lowStockItems.map((item) => ({
        label: item.itemName,
        value: item.id,
      })),
    [lowStockItems]
  );

  const formFields = useMemo(
    () => getIndentsFormFields(isEditMode, [], itemOptions, t),
    [isEditMode, itemOptions, t]
  );

  const handleFormChange = (patch) => {
    if (!Object.prototype.hasOwnProperty.call(patch, "itemId")) return;

    const itemIds = Array.isArray(patch.itemId)
      ? patch.itemId
      : patch.itemId
      ? [patch.itemId]
      : [];

    setIndentItemRows((currentRows) =>
      itemIds
        .map((itemId) => {
          const existingRow = currentRows.find(
            (row) => String(row.id) === String(itemId)
          );
          if (existingRow) return existingRow;

          const item = lowStockItems.find(
            (stockItem) => String(stockItem.id) === String(itemId)
          );
          return item
            ? {
                ...item,
                quantity: "",
                remarks: "",
                isShow: true,
                selectedForVendor: true,
              }
            : null;
        })
        .filter(Boolean)
    );
  };

  const updateItemRow = (itemId, field, value) => {
    setIndentItemRows((rows) =>
      rows.map((row) =>
        String(row.id) === String(itemId) ? { ...row, [field]: value } : row
      )
    );
  };

  const removeItemRow = (itemId) => {
    const nextRows = indentItemRows.filter(
      (row) => String(row.id) !== String(itemId)
    );
    setIndentItemRows(nextRows);
    formRef.current?.setValue(
      "itemId",
      nextRows.map((row) => row.id)
    );
  };

  const openVendorModal = ({ payload = null, indent = null } = {}) => {
    const selectedItems = indentItemRows.filter(
      (item) => item.selectedForVendor
    );

    if (selectedItems.length === 0) {
      handleApiError(t("indentsA.create.toast.selectVendorItem"));
      return;
    }

    setShowModal((previous) => ({
      ...previous,
      isVendorModalOpen: true,
      selectedItems,
      indentPayload: payload,
      indent,
    }));
  };

  const handleSubmit = async () => {
    const isValid = await formRef.current?.validate();
    if (!isValid) return;

    if (indentItemRows.length === 0) {
      handleApiError(t("indentsA.create.toast.selectIndentItem"));
      return;
    }

    if (!indentItemRows.some((item) => item.selectedForVendor)) {
      handleApiError(t("indentsA.create.toast.selectVendorItem"));
      return;
    }

    const hasInvalidQuantity = indentItemRows.some(
      (item) =>
        !Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0
    );
    if (hasInvalidQuantity) {
      handleApiError(t("indentsA.create.toast.invalidQuantity"));
      return;
    }

    const values = formRef.current.getValues();
    const items = indentItemRows.map((item) => ({
      ...(isEditMode && item?.indentItemId ? { id: item?.indentItemId } : {}),
      itemId: item?.id,
      quantity: Number(item?.quantity),
      isShow: Boolean(item.isShow),
      remarks: String(item.remarks ?? "").trim(),
    }));
    const commonPayload = {
      indentNo: values?.indentNo || values?.indentNumber || "",
      indentDate: values?.indentDate2
        ? new Date(values.indentDate2).toISOString()
        : null,
      isShow: values?.isShow === "1",
      items,
    };

    if (!isEditMode) {
      openVendorModal({
        payload: buildCreatePayload(commonPayload),
      });
      return;
    }

    try {
      const response = await updateIndentBySP({
        payload: buildUpdatePayload({
          ...commonPayload,
          id,
          isActive: values.isActive === "1",
        }),
      }).unwrap();

      handleApiSuccess(t("indentsA.create.toast.updated"));
      openVendorModal({ indent: response?.data || response });
    } catch (error) {
      handleApiError(error);
    }
  };

  const indentItemColumns = [
    {
      header: t("indentsA.create.columns.serial"),
      accessor: "serialNumber",
      allowFilter: false,
    },
    {
      header: t("indentsA.create.columns.select"),
      accessor: "select",
      allowFilter: false,
      isCheckbox: true,
      render: (item) => (
        <input
          type="checkbox"
          checked={Boolean(item.selectedForVendor)}
          onChange={(event) =>
            updateItemRow(item.id, "selectedForVendor", event.target.checked)
          }
          aria-label={t("indentsA.create.selectForVendorAria", {
            name: item.itemName,
          })}
          className="h-4 w-4 accent-red-600"
        />
      ),
    },
    {
      header: t("indentsA.create.columns.itemName"),
      accessor: "itemName",
      render: (item) => item.itemName || "-",
    },
    {
      header: t("indentsA.create.columns.quantity"),
      accessor: "quantity",
      allowFilter: false,
      render: (item) => (
        <input
          type="number"
          min="1"
          value={item.quantity}
          onChange={(event) =>
            updateItemRow(item.id, "quantity", event.target.value)
          }
          placeholder={t("indentsA.create.placeholders.quantity")}
          className="w-28 rounded-md border border-gray-300 bg-white px-3 py-2 outline-none focus:border-primary"
        />
      ),
    },
    {
      header: t("indentsA.create.columns.isShow"),
      accessor: "isShow",
      allowFilter: false,
      render: (item) => (
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(item.isShow)}
          onClick={() => updateItemRow(item.id, "isShow", !item.isShow)}
          className={`relative h-6 w-11 rounded-full transition ${
            item.isShow ? "bg-emerald-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
              item.isShow ? "start-6" : "start-1"
            }`}
          />
        </button>
      ),
    },
    {
      header: t("indentsA.create.columns.remarks"),
      accessor: "remarks",
      allowFilter: false,
      render: (item) => (
        <input
          type="text"
          value={item.remarks}
          onChange={(event) =>
            updateItemRow(item.id, "remarks", event.target.value)
          }
          placeholder={t("indentsA.create.placeholders.remarks")}
          className="w-full min-w-52 rounded-md border border-gray-300 bg-white px-3 py-2 outline-none focus:border-primary"
        />
      ),
    },
    {
      header: t("common.actions"),
      accessor: "actions",
      allowFilter: false,
      isAction: true,
      render: (item) => (
        <button
          type="button"
          title={t("indentsA.create.removeItem")}
          onClick={() => removeItemRow(item.id)}
          className="text-red-500 transition hover:scale-110"
        >
          <RiDeleteBin6Line className="h-5 w-5" />
        </button>
      ),
    },
  ];

  const tableData = indentItemRows.map((item, index) => ({
    ...item,
    serialNumber: index + 1,
  }));
  const initialValues = indentItem
    ? {
        indentNumber: indentItem.indentId,
        itemId: indentItem.itemId,
        indentDate: indentItem.indentDate,
        isShow: indentItem.isShow ? "1" : "0",
        isActive: indentItem.isActive ? "1" : "2",
      }
    : {};

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link
        href="/dashboard/indents"
        className="flex items-center gap-2 hover:text-(--primary-red)"
      >
        <GoArrowLeft className="rtl:rotate-180" /> {t("common.back")}
      </Link>

      <Card className="border-0 border-primary shadow-lg mt-4">
        <CardHeader>
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("indentsA.create.titleEdit")
              : t("indentsA.create.titleCreate")}
          </CardTitle>
          <CardDescription>{t("indentsA.create.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <FormMaster
            ref={formRef}
            fields={formFields}
            title=""
            onChange={handleFormChange}
            initialValues={initialValues}
            onSubmit={handleSubmit}
            actions={
              <>
                {!isEditMode && (
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => {
                      formRef.current?.reset();
                      setIndentItemRows([]);
                    }}
                  >
                    {t("common.reset")}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/indents")}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="button" variant="danger" onClick={handleSubmit}>
                  {isEditMode
                    ? t("indentsA.create.update")
                    : t("indentsA.create.submit")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>

      <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <div className="px-5 py-5">
          <h2 className="text-xl font-semibold text-slate-800">
            {t("indentsA.create.itemsHeading")}
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {t("indentsA.create.itemCount", { count: indentItemRows.length })}
          </p>
        </div>
        <DataTable
          columns={indentItemColumns}
          data={tableData}
          showSearchAndFilter={false}
          showGlobalSearch={false}
          notfound={t("indentsA.create.emptyTable")}
        />
      </div>

      {showModal.isVendorModalOpen && (
        <VendorListModal
          setShowModal={setShowModal}
          selectedItems={showModal.selectedItems}
          indentPayload={showModal.indentPayload}
          indent={showModal.indent}
          onVendorsSelected={setSelectedVendorData}
        />
      )}
      {showModal.isSuccessModalOpen && (
        <IndentSubmissionPopup setShowModal={setShowModal} />
      )}
      {showModal.isSendRfqModal && (
        <SendRfqModal
          setShowModal={setShowModal}
          selectedVendors={selectedVendorData}
          selectedItems={showModal.selectedItems}
          indent={showModal.createdIndent || showModal.indent}
          isEditMode={isEditMode}
        />
      )}
    </div>
  );
};

export default IndentsCreate;
