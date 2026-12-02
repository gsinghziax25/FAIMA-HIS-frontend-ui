import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import {
  useGetAllInventoryItemVendorQuery,
  useGetAllInventoryVendorMasterQuery,
  useGetAllInventoryVendorTypeMasterQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { Fragment, useMemo, useState } from "react";
import { FaChevronDown } from "react-icons/fa6";
import {
  useCreateIndentBySPMutation,
  useSaveIndentVendorsBySPMutation,
} from "@/features/api/inventoryTransactionsApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

export default function VendorListModal({
  setShowModal,
  selectedItems = [],
  indent,
  indentPayload,
  onVendorsSelected,
}) {
  const t = useT("stock");
  const [selectedVendors, setSelectedVendors] = useState<any[]>([]);
  const [expandedVendors, setExpandedVendors] = useState<string[]>([]);
  const { data: itemVSVendor } = useGetAllInventoryItemVendorQuery({});
  const { data: vendorMasters } = useGetAllInventoryVendorMasterQuery({});
  const { data: vendorTypes } = useGetAllInventoryVendorTypeMasterQuery({});
  const [saveIndentVendorsBySP, { isLoading: isSavingVendors }] =
    useSaveIndentVendorsBySPMutation();
  const [createIndentBySP, { isLoading: isCreatingIndent }] =
    useCreateIndentBySPMutation();

  const tableData = useMemo(() => {
    const selectedItemIds = new Set(
      selectedItems.map((item) => String(item.id))
    );
    const selectedItemMap = new Map(
      selectedItems.map((item) => [String(item.id), item])
    );
    const itemVendorMappings: any[] = Array.isArray(itemVSVendor?.data)
      ? itemVSVendor.data
      : [];
    const vendors: any[] = Array.isArray(vendorMasters?.data)
      ? vendorMasters.data
      : [];
    const vendorMap = new Map<string, any>(
      vendors.map((vendor) => [String(vendor.id), vendor])
    );
    const vendorTypeMap = new Map<string, string>(
      (Array.isArray(vendorTypes?.data) ? vendorTypes.data : []).map((type) => [
        String(type.id),
        type.vendorTypeName,
      ])
    );

    const matchedItemIds = new Set();
    const groupedVendors = new Map<string, any>();

    itemVendorMappings.forEach((mapping) => {
      const itemId = String(mapping.itemId);
      if (!selectedItemIds.has(itemId)) return;

      const selectedItem = selectedItemMap.get(itemId);
      const vendor = vendorMap.get(String(mapping.vendorId));
      matchedItemIds.add(itemId);

      const groupKey = String(mapping.vendorId);
      const existingVendor = groupedVendors.get(groupKey);
      if (existingVendor) {
        if (!existingVendor.matchedItems.some((item) => String(item.id) === itemId)) {
          existingVendor.matchedItems.push(selectedItem);
        }
      } else {
        groupedVendors.set(groupKey, {
          ...mapping,
          ...vendor,
          id: `vendor-${mapping.vendorId}`,
          vendorId: mapping.vendorId,
          vendorName: vendor?.vendorName || "-",
          vendorTypeName:
            vendorTypeMap.get(String(vendor?.vendorTypeId)) || "-",
          matchedItems: selectedItem ? [selectedItem] : [],
          isVendorMapped: Boolean(vendor),
        });
      }
    });

    const rows = Array.from(groupedVendors.values());
    const unmappedItems: any[] = [];

    selectedItems.forEach((item) => {
      if (matchedItemIds.has(String(item.id))) return;
      unmappedItems.push(item);
    });

    if (unmappedItems.length) {
      rows.push({
        id: "unmapped-items",
        vendorId: null,
        vendorName: t("indentsA.vendors.noVendorMapped"),
        email: "-",
        mobileNo: "-",
        matchedItems: unmappedItems,
        isVendorMapped: false,
      });
    }

    return rows;
  }, [itemVSVendor, selectedItems, vendorMasters, vendorTypes, t]);

  const handleVendorSelect = (vendorId) => {
    setSelectedVendors((prev) => {
      if (prev.includes(vendorId)) {
        return prev.filter((id) => id !== vendorId);
      } else {
        return [...prev, vendorId];
      }
    });
  };

  const toggleVendorItems = (vendorId: string) => {
    setExpandedVendors((current) =>
      current.includes(vendorId)
        ? current.filter((id) => id !== vendorId)
        : [...current, vendorId]
    );
  };
  const handleAddVendors = async () => {
    if (selectedVendors.length === 0) {
      handleApiError(t("indentsA.vendors.toast.selectVendor"));
      return;
    }

    const selectedRows = tableData.filter((row) =>
      selectedVendors.includes(row.id)
    );
    const uniqueVendors: any[] = Array.from(
      new Map<string, any>(
        selectedRows
          .filter((row) => row.vendorId)
          .map((row) => [String(row.vendorId), row])
      ).values()
    );

    if (uniqueVendors.length === 0) {
      handleApiError(t("indentsA.vendors.toast.noValidVendor"));
      return;
    }

    if (!indentPayload && !indent?.id) {
      handleApiError(t("indentsA.vendors.toast.missingIndent"));
      return;
    }

    const vendors = uniqueVendors.map((vendor) => ({
      id: crypto.randomUUID(),
      vendorId: vendor.vendorId,
      isShow: true,
    }));

    const vendorPayload = uniqueVendors.map((vendor) =>
      buildCreatePayload({
        indentId: indent?.id,
        indentNumber: indent?.indentNo || indent?.indentNumber,
        vendorId: vendor.vendorId,
        vendorName: vendor.vendorName,
        isShow: true,
      })
    );

    try {
      let createdIndent = indent;

      if (indentPayload) {
        const response = await createIndentBySP({
          payload: {
            ...indentPayload,
            vendors,
          },
        }).unwrap();
        createdIndent = response?.data || response;
      } else {
        await saveIndentVendorsBySP({ payload: vendorPayload }).unwrap();
      }

      handleApiSuccess(
        indentPayload
          ? t("indentsA.vendors.toast.created")
          : t("indentsA.vendors.toast.vendorsAdded", {
              count: uniqueVendors.length,
            })
      );
      onVendorsSelected?.(uniqueVendors);
      setShowModal((prev) => ({
        ...prev,
        isVendorModalOpen: false,
        isSendRfqModal: true,
        createdIndent,
      }));
      setSelectedVendors([]);
    } catch (error) {
      handleApiError(error);
    }
  };

  const mappedVendorIds = tableData
    .filter((vendor) => vendor.isVendorMapped)
    .map((vendor) => vendor.id);
  const allMappedSelected =
    mappedVendorIds.length > 0 &&
    mappedVendorIds.every((id) => selectedVendors.includes(id));

  return (
    <>
      <Modal
        title={
          <div>
            <h3 className="text-lg font-semibold text-white mt-5">
              {t("indentsA.vendors.title")}
            </h3>
            <p className="mt-1 mb-2 text-sm font-light text-white">
              {t("indentsA.vendors.subtitle")}
            </p>
          </div>
        }
        bgWhite="true"
        modalClass="sm:max-w-5xl !p-0 overflow-hidden"
        headerClass="!bg-[#101828] !mb-0 !border-b-0 !items-start !pt-0 rounded-t-xl sm:rounded-t-xl px-4 py-4 sm:px-6 [&_svg]:text-white [&_svg]:opacity-90 hover:[&_svg]:opacity-100"
        bodyClass="px-4 sm:px-6 py-4 sm:py-6"
        isButtonHidden={false}
        hideTopBorder={false}
        onClose={() => {
          setShowModal((prev) => ({
            ...prev,
            isVendorModalOpen: false,
          }));
          setSelectedVendors([]);
        }}
      >
        <div className="space-y-4">
          {/* <div>
            <h4 className="mb-2 text-sm font-semibold text-gray-900">
              Selected indent items
            </h4>
            <div className="overflow-x-auto rounded-md border border-gray-200">
              <table className="w-full min-w-[650px] text-sm">
                <thead className="bg-gray-50 text-left text-gray-600">
                  <tr>
                    <th className="px-3 py-2 font-medium">Item</th>
                    <th className="px-3 py-2 font-medium">Quantity</th>
                    <th className="px-3 py-2 font-medium">Is Show</th>
                    <th className="px-3 py-2 font-medium">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedItems.map((item) => (
                    <tr key={item.id} className="border-t border-gray-200">
                      <td className="px-3 py-2 font-medium text-gray-800">
                        {item.itemName || item.name || "-"}
                      </td>
                      <td className="px-3 py-2 text-gray-700">
                        {item.quantity || "-"}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                            item.isShow
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.isShow ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-700">
                        {item.remarks || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div> */}

          <div className="overflow-hidden rounded-xl border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-gray-50 text-start text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="w-12 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label={t("indentsA.vendors.selectAllAria")}
                        checked={allMappedSelected}
                        onChange={(event) =>
                          setSelectedVendors(event.target.checked ? mappedVendorIds : [])
                        }
                        className="h-4 w-4 accent-red-600"
                      />
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("indentsA.vendors.columns.vendorName")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("indentsA.vendors.columns.email")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("indentsA.vendors.columns.totalQuantity")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("indentsA.vendors.columns.phone")}
                    </th>
                    <th className="w-16 px-4 py-3 text-center font-semibold">
                      {t("indentsA.vendors.columns.items")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {tableData.map((vendor) => {
                    const isExpanded = expandedVendors.includes(vendor.id);
                    const totalQuantity = vendor.matchedItems.reduce(
                      (total, item) => total + Number(item?.quantity || 0),
                      0
                    );

                    return (
                      <Fragment key={vendor.id}>
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-4">
                            <input
                              type="checkbox"
                              aria-label={t("indentsA.vendors.selectVendorAria", {
                                name: vendor.vendorName,
                              })}
                              checked={selectedVendors.includes(vendor.id)}
                              onChange={() => handleVendorSelect(vendor.id)}
                              disabled={!vendor.isVendorMapped}
                              className="h-4 w-4 accent-red-600 disabled:cursor-not-allowed"
                            />
                          </td>
                          <td className="px-4 py-4 font-medium text-gray-900">{vendor.vendorName}</td>
                          <td className="px-4 py-4 text-gray-600">
                            <bdi>{vendor.email || vendor.emailId || "-"}</bdi>
                          </td>
                          <td className="px-4 py-4 text-gray-700">
                            <bdi>{totalQuantity || "-"}</bdi>
                          </td>
                          <td className="px-4 py-4 text-gray-600">
                            <bdi>{vendor.mobileNo || vendor.phone || "-"}</bdi>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => toggleVendorItems(vendor.id)}
                              aria-expanded={isExpanded}
                              aria-label={t(
                                isExpanded
                                  ? "indentsA.vendors.hideItemsAria"
                                  : "indentsA.vendors.showItemsAria",
                                { name: vendor.vendorName }
                              )}
                              className="inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
                            >
                              <bdi>{vendor.matchedItems.length}</bdi>
                              <FaChevronDown className={`h-3 w-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr>
                            <td colSpan={6} className="bg-slate-50 px-8 py-4">
                              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                                <table className="w-full text-sm">
                                  <thead className="bg-slate-100 text-start text-xs text-slate-500">
                                    <tr>
                                      <th className="px-4 py-2 font-medium">
                                        {t("indentsA.vendors.columns.itemName")}
                                      </th>
                                      <th className="px-4 py-2 font-medium">
                                        {t("indentsA.vendors.columns.quantity")}
                                      </th>
                                      <th className="px-4 py-2 font-medium">
                                        {t("indentsA.vendors.columns.remarks")}
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {vendor.matchedItems.map((item) => (
                                      <tr key={item.id}>
                                        <td className="px-4 py-2.5 font-medium text-slate-800">{item.itemName || item.name || "-"}</td>
                                        <td className="px-4 py-2.5 text-slate-600">
                                          <bdi>{item.quantity || "-"}</bdi>
                                        </td>
                                        <td className="px-4 py-2.5 text-slate-600">{item.remarks || "-"}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowModal((prev) => ({
                  ...prev,
                  isVendorModalOpen: false,
                }));
                setSelectedVendors([]);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleAddVendors}
              disabled={
                selectedVendors.length === 0 ||
                isSavingVendors ||
                isCreatingIndent
              }
            >
              {isSavingVendors || isCreatingIndent
                ? indentPayload
                  ? t("indentsA.vendors.creatingIndent")
                  : t("indentsA.vendors.savingVendors")
                : selectedVendors.length > 0
                ? t("indentsA.vendors.addVendorsCount", {
                    count: selectedVendors.length,
                  })
                : t("indentsA.vendors.addVendors")}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
