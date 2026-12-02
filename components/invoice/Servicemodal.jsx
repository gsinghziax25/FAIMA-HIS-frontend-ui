import React, { useCallback, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaRegCircleXmark } from "react-icons/fa6";
import { handleApiError } from "@/utils/alertServices";
import TaxSelector from "./Taxselector";
import { useLazyGetProviderMasterListQuery } from "@/features/api/doctorApi";
import { useLazyGetSubServiceMasterListQuery } from "@/features/api/serviceMaster";
import Select from "@/components/ui/Select";

const providerOption = (doc) => ({
  label: doc.providerName || doc.doctorName || doc.name || doc.label || "",
  value: doc.providerId || doc.id || doc.value || "",
});

const ServiceModal = ({
  setShowModal,
  editingService,
  serviceForm,
  setServiceForm,
  services,
  setServices,
  apiData,
}) => {
  const [getServices] = useLazyGetSubServiceMasterListQuery();
  const [getProviders] = useLazyGetProviderMasterListQuery();

  const {
    ServiceOptions,
    DoctorOptions,
    DiscountOptions,
    CommissionOptions,
    TaxOptions,
    ServiceTaxMappingData,
    ServiceDiscountMappingData,
    ServiceCommissionMappingData,
  } = apiData;

  const loadServices = useCallback(
    async (search, page) => {
      const result = await getServices({
        search: search.trim(),
        pageNumber: page,
        pageSize: 10,
      }).unwrap();
      const selectedServiceIds = (services || [])
        .filter((s) => !editingService || s.id !== editingService.id)
        .map((s) => String(s.serviceId));

      return {
        options: (result.data || []).map((service) => ({
          label: service.subServiceName,
          value: service.id,
          price: service.price,
          description: service.description,
          disabled: selectedServiceIds.includes(String(service.id)),
        })),
        hasMore: result.hasNextPage,
      };
    },
    [getServices, services, editingService]
  );

  const loadProviders = useCallback(
    async (search, page) => {
      const result = await getProviders({
        search,
        pageNumber: page,
        pageSize: 10,
      }).unwrap();
      return {
        options: (result.data || []).map(providerOption),
        hasMore: result.hasNextPage,
      };
    },
    [getProviders]
  );

  const providerOptions = useMemo(() => {
    const options = DoctorOptions || [];

    const currentProvider =
      serviceForm?.providerId && serviceForm?.provider
        ? {
            label: serviceForm.provider,
            value: serviceForm.providerId,
          }
        : null;

    return [...(currentProvider ? [currentProvider] : []), ...options].filter(
      (option, index, allOptions) =>
        option.value &&
        option.label &&
        allOptions.findIndex(
          (item) => String(item.value) === String(option.value)
        ) === index
    );
  }, [DoctorOptions, serviceForm?.provider, serviceForm?.providerId]);

  useEffect(() => {
    if (serviceForm?.provider || !serviceForm?.providerId) return;

    const selectedProvider = providerOptions.find(
      (provider) => String(provider.value) === String(serviceForm.providerId)
    );

    if (selectedProvider) {
      setServiceForm((prev) => ({
        ...prev,
        provider: selectedProvider.label,
      }));
    }
  }, [
    providerOptions,
    serviceForm?.provider,
    serviceForm?.providerId,
    setServiceForm,
  ]);

  // Filter taxes based on selected sub-service id
  const availableTaxesForService = useMemo(() => {
    if (!serviceForm.serviceId || !ServiceTaxMappingData || !TaxOptions) {
      return [];
    }

    const mappedTaxIds = ServiceTaxMappingData.filter(
      (mapping) =>
        String(mapping.subServiceId || "") === String(serviceForm.serviceId) &&
        mapping.isActive !== false
    ).map((mapping) => mapping.taxId);

    return TaxOptions.filter((tax) =>
      mappedTaxIds.some((taxId) => String(taxId) === String(tax.value))
    );
  }, [serviceForm.serviceId, ServiceTaxMappingData, TaxOptions]);

  // ✅ FILTER DISCOUNTS BASED ON SUB-SERVICE ID (CORRECTED)
  const availableDiscountsForService = useMemo(() => {
    const noDiscountOption = {
      label: "No Discount",
      value: "",
      id: null,
      name: "No Discount",
      rate: 0,
    };

    if (
      !serviceForm.serviceId ||
      !ServiceDiscountMappingData ||
      !DiscountOptions
    ) {
      return [noDiscountOption];
    }

    const mappedDiscounts = ServiceDiscountMappingData.filter(
      (mapping) =>
        String(mapping.subServiceId || "") === String(serviceForm.serviceId) &&
        mapping.isActive !== false
    )
      .map((mapping) => {
        const discount = DiscountOptions.find(
          (d) => String(d.id) === String(mapping.discountId)
        );

        return {
          ...discount,
          mappingId: mapping.serviceDiscountMappingId || mapping.id,
        };
      })
      .filter((discount) => discount.id || discount.mappingId);

    return mappedDiscounts.length ? mappedDiscounts : [noDiscountOption];
  }, [serviceForm.serviceId, ServiceDiscountMappingData, DiscountOptions]);

  // ✅ FILTER COMMISSIONS BASED ON SUB-SERVICE ID (CORRECTED)
  const availableCommissionsForService = useMemo(() => {
    if (
      !serviceForm.serviceId ||
      !ServiceCommissionMappingData ||
      !CommissionOptions
    ) {
      return [
        {
          label: "No Commission",
          value: "",
          id: null,
          name: "No Commission",
          rate: 0,
        },
      ];
    }

    // ✅ FIX: Commission mapping uses subServiceId (the selected service ID itself)
    const mappedCommissionIds = ServiceCommissionMappingData.filter(
      (mapping) =>
        mapping.subServiceId === serviceForm.serviceId && // ✅ Use subServiceId
        mapping.isActive === true // ✅ Only active mappings
    ).map((mapping) => mapping.commissionId);

    const mappedCommissions = ServiceCommissionMappingData.filter(
      (mapping) =>
        mapping.subServiceId === serviceForm.serviceId &&
        mapping.isActive === true
    )
      .map((mapping) => {
        const commission = CommissionOptions.find(
          (c) => c.id === mapping.commissionId
        );

        return {
          ...commission,
          mappingId: mapping.serviceCommissionMappingId || mapping.id,
        };
      })
      .filter(Boolean);

    return [
      {
        label: "Select Commission",
        value: "",
        id: null,
        name: "Select Commission",
        rate: 0,
      },
      ...mappedCommissions,
    ];
  }, [serviceForm.serviceId, ServiceCommissionMappingData, CommissionOptions]);

  const resolvedCommissionMappingId = useMemo(() => {
    const directMappingId = serviceForm.serviceCommissionMappingId || "";
    if (
      directMappingId &&
      availableCommissionsForService.some(
        (opt) => String(opt.mappingId) === String(directMappingId)
      )
    ) {
      return directMappingId;
    }

    const fallbackCommission = availableCommissionsForService.find(
      (opt) =>
        String(opt.id) === String(serviceForm.commissionId) ||
        String(opt.id) === String(serviceForm.commission)
    );

    return fallbackCommission?.mappingId || directMappingId || "";
  }, [
    serviceForm.serviceCommissionMappingId,
    serviceForm.commissionId,
    serviceForm.commission,
    availableCommissionsForService,
  ]);

  const resolvedCommissionId = useMemo(() => {
    const directMatch = availableCommissionsForService.find(
      (opt) => String(opt.id) === String(serviceForm.commissionId)
    );
    if (directMatch) {
      return directMatch.id;
    }

    const mappingAsCommissionMatch = availableCommissionsForService.find(
      (opt) => String(opt.mappingId) === String(serviceForm.commissionId)
    );
    if (mappingAsCommissionMatch) {
      return mappingAsCommissionMatch.id;
    }

    const mappingMatch = availableCommissionsForService.find(
      (opt) =>
        String(opt.mappingId) === String(resolvedCommissionMappingId) ||
        String(opt.mappingId) === String(serviceForm.serviceCommissionMappingId)
    );

    return mappingMatch?.id || "";
  }, [
    serviceForm.commissionId,
    serviceForm.serviceCommissionMappingId,
    availableCommissionsForService,
    resolvedCommissionMappingId,
  ]);
  const handleServiceSelect = (serviceId, option) => {
    const selectedService =
      option || ServiceOptions.find((s) => s.value === serviceId);

    if (selectedService) {
      setServiceForm((prev) => ({
        ...prev,
        serviceName: selectedService.label,
        serviceId: selectedService.value,
        rate: String(selectedService.price ?? 0),
        provider: "",
        providerId: "",
        serviceDescription: selectedService.description || "",
        taxes: [],
        discount: "",
        discountId: "",
        commission: "",
        commissionId: "",
        serviceCommissionMappingId: "",
      }));
    }
  };

  const handleTaxesChange = (taxes) => {
    setServiceForm((prev) => ({
      ...prev,
      taxes: taxes,
    }));
  };

  const handleSaveService = () => {
    if (
      !serviceForm.serviceName ||
      !serviceForm.provider ||
      !serviceForm.rate
    ) {
      handleApiError({ message: "Please fill in all required fields" });
      return;
    }

    const rate = parseFloat(serviceForm.rate) || 0;
    const quantity = parseInt(serviceForm.quantity) || 1;

    // ✅ Get full commission object including type
    const selectedCommission =
      availableCommissionsForService.find(
        (opt) =>
          String(opt.id) === String(resolvedCommissionId) ||
          String(opt.mappingId) === String(resolvedCommissionMappingId) ||
          String(opt.id) === String(serviceForm.commission)
      ) ||
      CommissionOptions.find(
        (c) =>
          String(c.id) === String(serviceForm.commissionId) ||
          String(c.id) === String(serviceForm.commission)
      );

    // ✅ Handle both complete and incomplete commission data structures
    let commissionType = null;
    let commission = 0;

    if (selectedCommission) {
      // Check if we have the full data structure
      if ("commissionType" in selectedCommission) {
        // Full structure from backend
        commissionType = selectedCommission.commissionType;
        commission =
          commissionType === 1
            ? selectedCommission.commissionValue ?? 0 // Fixed amount
            : selectedCommission.commissionRate ?? 0; // Percentage rate
      } else if ("rate" in selectedCommission) {
        // Simplified structure - need to infer or fetch full data
        // For now, treat as percentage
        console.warn(
          "⚠️ Commission data structure incomplete. Missing commissionType, commissionRate, commissionValue"
        );
        console.warn(
          "⚠️ Please update CommissionOptions to include full commission master data"
        );
        commissionType = 0; // Default to percentage
        commission = selectedCommission.rate ?? 0;
      }
    }

    const selectedDiscount =
      availableDiscountsForService.find(
        (opt) =>
          String(opt.mappingId) === String(serviceForm.discountId) ||
          String(opt.id) === String(serviceForm.discountId) ||
          String(opt.id) === String(serviceForm.discount)
      ) ||
      DiscountOptions.find(
        (d) =>
          String(d.id) === String(serviceForm.discountId) ||
          String(d.id) === String(serviceForm.discount)
      );

    const discount =
      (selectedDiscount?.rate ?? parseFloat(serviceForm.discount)) || 0;

    const subtotal = rate * quantity;
    const discountAmount = subtotal * (discount / 100);
    const taxableAmount = subtotal - discountAmount;

    // Calculate total tax from all selected taxes
    const taxes = serviceForm.taxes || [];
    const totalTaxRate = taxes.reduce((sum, tax) => sum + tax.rate, 0);
    const taxAmount = taxableAmount * (totalTaxRate / 100);
    const totalAmount = taxableAmount + taxAmount;

    const serviceData = {
      id: editingService ? editingService.id : Date.now(),
      isAppointmentService: editingService?.isAppointmentService || false,
      invoiceServiceId:
        editingService?.invoiceServiceId ||
        editingService?.InvoiceServiceId ||
        null,
      serviceId: serviceForm.serviceId,
      serviceName: serviceForm.serviceName,
      providerId: serviceForm.providerId,
      providerName: serviceForm.provider,
      quantity: serviceForm.quantity,
      rate: rate.toFixed(2),
      discount: discount,
      discountId: serviceForm?.discountId || "",
      tax: totalTaxRate,
      taxes: serviceForm.taxes || [],
      commission: commission,
      commissionType: commissionType,
      serviceCommissionMappingId:
        resolvedCommissionMappingId || serviceForm.commissionId || "",
      commissionId:
        resolvedCommissionMappingId ||
        serviceForm.commissionId ||
        serviceForm.commission ||
        "",
      amount: totalAmount.toFixed(2),
      description: serviceForm.serviceDescription,
      // Add display fields for table
      discountDisplay: discount + "%",
      taxDisplay: totalTaxRate + "%",
    };

    if (editingService) {
      setServices(
        services.map((s) => (s.id === editingService.id ? serviceData : s))
      );
    } else {
      setServices([...services, serviceData]);
    }

    setShowModal(false);
    // Reset form
    setServiceForm({
      serviceName: "",
      serviceId: "",
      provider: "",
      providerId: "",
      taxes: [],
      rate: "",
      quantity: 1,
      commission: "0",
      commissionId: "",
      serviceCommissionMappingId: "",
      discount: "0",
      discountId: "",
      serviceDescription: "",
    });
  };

  const canSelectDiscountCommission = serviceForm.serviceId;
  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-100">
      <div
        className="max-w-5xl w-full bg-white rounded-lg shadow-xl mx-2 my-2 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 bg-(--primary2) text-white px-6 py-4 rounded-t-lg">
          <h3 className="text-base font-semibold">
            {editingService ? "Edit Service" : "Add New Service"}
          </h3>
          <div title="Close" onClick={() => setShowModal(false)}>
            <FaRegCircleXmark className="w-5 h-5 cursor-pointer opacity-90 hover:opacity-100 transition-opacity" />
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-5 text-sm">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Service Name*
              </label>
              <Select
                value={serviceForm?.serviceId}
                onChange={handleServiceSelect}
                loadOptions={loadServices}
                defaultOptions={
                  serviceForm?.serviceId
                    ? [
                        {
                          value: serviceForm.serviceId,
                          label: serviceForm.serviceName,
                          price: serviceForm.rate,
                          description: serviceForm.serviceDescription,
                        },
                      ]
                    : []
                }
                placeholder="Select Service"
                className="mt-1.5 w-full h-9 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-(--primary2) focus:border-(--primary2)"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Provider*
              </label>
              <Select
                key={serviceForm?.serviceId || "all-providers"}
                value={serviceForm?.providerId}
                loadOptions={loadProviders}
                defaultOptions={providerOptions.filter(
                  (provider) =>
                    String(provider.value) === String(serviceForm?.providerId)
                )}
                placeholder="Select Provider"
                onChange={(_value, selectedProvider) => {
                  setServiceForm((prev) => ({
                    ...prev,
                    provider: selectedProvider?.label || "",
                    providerId: selectedProvider?.value || "",
                  }));
                }}
                className="mt-1.5 w-full h-9 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-(--primary2) focus:border-(--primary2)"
              />
            </div>

            {/* ✅ Tax Selector - Filtered by parent service */}
            <div>
              <TaxSelector
                selectedTaxes={serviceForm?.taxes || []}
                onTaxesChange={handleTaxesChange}
                taxOptions={availableTaxesForService}
                label="Service Tax"
                disabled={!serviceForm.serviceId}
              />
              {!serviceForm.serviceId && (
                <p className="text-xs text-gray-500 mt-1">
                  Please select a service first
                </p>
              )}
              {serviceForm.serviceId &&
                availableTaxesForService.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">
                    No taxes are mapped to this service
                  </p>
                )}
            </div>

            <div className="flex items-center justify-between gap-5">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                  Rate*
                </label>
                <Input
                  type="number"
                  value={serviceForm.rate}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, rate: e.target.value })
                  }
                  placeholder="250.00"
                  className="mt-1.5 h-9 bg-gray-50"
                  step="0.01"
                  disabled
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                  Quantity
                </label>
                <div className="mt-1.5 inline-flex items-center rounded-md border border-gray-300 overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      setServiceForm({
                        ...serviceForm,
                        quantity: Math.max(1, serviceForm.quantity - 1),
                      })
                    }
                    className="w-10 h-9 flex items-center justify-center bg-gray-100 text-gray-600 text-xl hover:bg-gray-200 transition"
                  >
                    −
                  </button>
                  <Input
                    type="number"
                    value={serviceForm.quantity}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        quantity: parseInt(e.target.value) || 1,
                      })
                    }
                    min="1"
                    className="w-14 h-9 text-center text-lg font-medium border-0 ring-0 focus:ring-0 appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setServiceForm({
                        ...serviceForm,
                        quantity: serviceForm.quantity + 1,
                      })
                    }
                    className="w-10 h-9 flex items-center justify-center bg-gray-100 text-gray-600 text-xl hover:bg-gray-200 transition"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* ✅ Commission Selector - Filtered by sub-service */}
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Commission (%)
              </label>
              <select
                value={resolvedCommissionId || ""}
                onChange={(e) => {
                  const selectedCommission =
                    availableCommissionsForService.find(
                      (opt) => String(opt.id) === String(e.target.value)
                    );

                  setServiceForm((prev) => ({
                    ...prev,
                    commissionId: selectedCommission?.id || "",
                    serviceCommissionMappingId:
                      selectedCommission?.mappingId || "",
                    commission:
                      selectedCommission?.commissionRate ||
                      selectedCommission?.rate ||
                      0,
                  }));
                }}
                className="mt-1.5 w-full h-9 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-(--primary2) focus:border-(--primary2)"
                disabled={!canSelectDiscountCommission}
              >
                {availableCommissionsForService.map((opt) => (
                  <option
                    key={opt.id || opt.mappingId || "no-commission"}
                    value={opt.id || ""}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              {!canSelectDiscountCommission && (
                <p className="text-xs text-gray-500 mt-1">
                  Select service first
                </p>
              )}
            </div>

            {/* ✅ Discount Selector - Filtered by sub-service */}
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Discount (%)
              </label>
              <select
                value={serviceForm.discountId || ""}
                onChange={(e) => {
                  const selectedDiscount = availableDiscountsForService.find(
                    (opt) =>
                      String(opt.mappingId || "") === String(e.target.value)
                  );

                  setServiceForm((prev) => ({
                    ...prev,
                    discountId: selectedDiscount?.mappingId || "",
                    discount: selectedDiscount?.rate || 0,
                  }));
                }}
                className="mt-1.5 w-full h-9 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-(--primary2) focus:border-(--primary2)"
              >
                <option value="">Select Discount</option>

                {availableDiscountsForService.map((opt) => (
                  <option
                    key={opt.mappingId || opt.id}
                    value={opt.mappingId || ""}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              {!canSelectDiscountCommission && (
                <p className="text-xs text-gray-500 mt-1">
                  Select service first
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Service Description
            </label>
            <textarea
              value={serviceForm.serviceDescription}
              onChange={(e) =>
                setServiceForm({
                  ...serviceForm,
                  serviceDescription: e.target.value,
                })
              }
              placeholder="Service Description"
              className="mt-1.5 w-full px-3 py-2.5 border border-gray-300 rounded-md h-24 resize-none focus:outline-none focus:ring-1 focus:ring-(--primary2) focus:border-(--primary2)"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <Button
            type="button"
            onClick={() => setShowModal(false)}
            variant="outline"
            className={undefined}
            size={undefined}
            fullWidth={undefined}
            loading={undefined}
            icon={undefined}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSaveService}
            variant="danger"
            className={undefined}
            size={undefined}
            fullWidth={undefined}
            loading={undefined}
            icon={undefined}
          >
            {editingService ? "Update" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServiceModal;
