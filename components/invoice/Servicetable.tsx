import { Button } from "@/components/ui/button";
import { FiPlus, FiShoppingBag } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { getServiceColumns } from "./constants";
import { Input } from "../ui/input";
import { useEffect } from "react";
import { MdEdit, MdDelete } from "react-icons/md";
import { useT } from "@/lib/i18n/useT";

const ServiceTable = ({
  services,
  onAddService,
  onEditService,
  onDeleteService,
  appointmentResponse,
  isAppointmentBooked,
  servicesDataByAppointment,
  setServices,
  providerRes,
}) => {
  const t = useT("billing");
  console.log(servicesDataByAppointment, "servicesDataByAppointment");

  const appointmentProviderName =
    providerRes?.providerName || providerRes?.data?.providerName || "";

  useEffect(() => {
    if (
      isAppointmentBooked &&
      servicesDataByAppointment &&
      appointmentProviderName
    ) {
      const taxMaster = servicesDataByAppointment?.serviceTax?.taxMaster;
      const initialService = {
        id: servicesDataByAppointment?.id || "appointment-service",
        isAppointmentService: true,
        invoiceServiceId: null,
        serviceId: servicesDataByAppointment?.id || "",
        serviceName: servicesDataByAppointment?.subServiceName || "",
        providerId: appointmentResponse?.providerId || "",
        providerName: appointmentProviderName,
        quantity: 1,
        rate: String(servicesDataByAppointment?.price || 0),
        serviceAmount: servicesDataByAppointment?.price || 0,
        amount: String(servicesDataByAppointment?.price || 0),
        discount: 0,
        discountId: "",
        discountMappingId: "",
        discountAmount: 0,
        commission: 0,
        commissionId: "",
        serviceCommissionMappingId: "",
        commissionAmount: 0,
        taxes: taxMaster
          ? [
              {
                id: taxMaster.id,
                taxId: taxMaster.id,
                invoiceTaxId: "",
                name: taxMaster.taxName,
                label: `${taxMaster.taxName} (${taxMaster.taxRate}%)`,
                rate: taxMaster.taxRate,
              },
            ]
          : [],
        taxAmount: 0,
        description:
          servicesDataByAppointment?.remarks ||
          servicesDataByAppointment?.description ||
          "",
      };

      if (services.length === 0) {
        setServices([initialService]);
      }
    }
  }, [
    isAppointmentBooked,
    servicesDataByAppointment,
    appointmentProviderName,
    services.length,
    setServices,
    appointmentResponse,
  ]);

  const onQuantityChange = (id: any, newQty: number) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const rateVal = parseFloat(s.rate) || 0;
          return {
            ...s,
            quantity: newQty,
            amount: String(rateVal * newQty),
          };
        }
        return s;
      })
    );
  };

  const appointmentColumns = [
    {
      header: t("invoiceComponentsB.serviceTable.serviceName"),
      accessor: "serviceName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("invoiceComponentsB.serviceTable.providerName"),
      accessor: "providerName",
    },
    {
      header: t("invoiceComponentsB.serviceTable.quantity"),
      accessor: "quantity",
      sortable: true,
      columnSearchable: true,
      render: (row, { onQuantityChange }) => {
        const currentQty = row.quantity || 1;

        return (
          <div className="flex items-center">
            <button
              type="button"
              onClick={() =>
                onQuantityChange(row.id, Math.max(1, currentQty - 1))
              }
              className="w-10 h-9 flex items-center justify-center bg-gray-100 text-gray-600 text-xl hover:bg-gray-200 transition"
            >
              −
            </button>

            <Input
              type="number"
              value={currentQty}
              onChange={(e) =>
                onQuantityChange(row.id, parseInt(e.target.value, 10) || 1)
              }
              min="1"
              className="w-14 h-9 text-center text-lg font-medium border-0 ring-0 focus:ring-0 appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <button
              type="button"
              onClick={() => onQuantityChange(row.id, currentQty + 1)}
              className="w-10 h-9 flex items-center justify-center bg-gray-100 text-gray-600 text-xl hover:bg-gray-200 transition"
            >
              +
            </button>
          </div>
        );
      },
    },
    {
      header: t("invoiceComponentsB.serviceTable.rate"),
      accessor: "rateDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("invoiceComponentsB.serviceTable.discount"),
      accessor: "discountDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("invoiceComponentsB.serviceTable.tax"),
      accessor: "taxDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("invoiceComponentsB.serviceTable.amount"),
      accessor: "amountDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("invoiceComponentsB.serviceTable.edit"),
      render: (row: { id: any }) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onEditService(row);
          }}
          className="text-blue-600 hover:text-blue-800 cursor-pointer"
        >
          <MdEdit className="w-5 h-5" />
        </button>
      ),
    },
    {
      header: t("invoiceComponentsB.serviceTable.delete"),
      render: (row: { id: any }) => (
        <button
          type="button"
          onClick={() => onDeleteService(row.id)}
          className="text-red-600 hover:text-red-800 cursor-pointer"
        >
          <MdDelete className="w-5 h-5" />
        </button>
      ),
    },
  ];

  const tableData = services.map((s) => {
    const taxRate = s.taxes?.[0]?.rate || 0;
    const taxName =
      s.taxes?.[0]?.name || t("invoiceComponentsB.serviceTable.taxFallback");
    return {
      ...s,
      rateDisplay: s.rate ? `SAR ${s.rate}` : "",
      discountDisplay:
        s.discount !== undefined && s.discount !== null
          ? `${s.discount}%`
          : "0%",
      taxDisplay: s.taxes?.[0] ? `${taxName} (${taxRate}%)` : "",
      amountDisplay: s.rate
        ? `SAR ${(parseFloat(s.rate) * s.quantity).toFixed(2)}`
        : "",
    };
  });

  const serviceTableData = services || [];
  const columns = getServiceColumns(onEditService, onDeleteService, t);

  const getCommissionInfo = (service: any) => {
    const commissionEntry =
      service?.commissions?.[0] ||
      service?.serviceCommissions?.[0] ||
      service?.commission?.[0] ||
      null;

    return {
      // mapping id
      serviceCommissionMappingId:
        service?.serviceCommissionMappingId ||
        commissionEntry?.serviceCommissionMappingId ||
        commissionEntry?.serviceCommissionMapping?.id ||
        commissionEntry?.mappingId ||
        commissionEntry?.commissionMappingId ||
        "",

      // actual commission table row id
      commissionId: service?.commissionId || commissionEntry?.id || "",

      commissionAmount:
        service?.commissionAmount ??
        commissionEntry?.invoiceServiceCommissionAmount ??
        commissionEntry?.commissionAmount ??
        0,

      commission:
        service?.commission ??
        commissionEntry?.commissionRate ??
        commissionEntry?.commissionValue ??
        commissionEntry?.commissionAmount ??
        0,

      commissionType:
        commissionEntry?.commissionType ?? service?.commissionType,
    };
  };

  const getDiscountInfo = (service: any) => {
    const discountEntry =
      service?.discounts?.[0] ||
      service?.serviceDiscounts?.[0] ||
      service?.discount?.[0] ||
      null;

    return {
      discountId:
        service?.discountId ||
        discountEntry?.serviceDiscountMappingId ||
        discountEntry?.serviceDiscountMapping?.id ||
        discountEntry?.mappingId ||
        discountEntry?.discountMappingId ||
        discountEntry?.id ||
        "",
      discountAmount:
        service?.discountAmount ??
        discountEntry?.invoiceServiceDiscountAmount ??
        discountEntry?.discountAmount ??
        0,
      discount:
        service?.discount ??
        discountEntry?.discountRate ??
        discountEntry?.discountValue ??
        discountEntry?.discountAmount ??
        0,
    };
  };

  const formattedServices = serviceTableData?.map((service, index) => {
    return {
      ...service,

      serviceId:
        service?.serviceId ||
        service?.subServiceId ||
        service?.invoiceSubServiceId ||
        "",
      invoiceServiceId:
        service?.invoiceServiceId || service?.InvoiceServiceId || null,

      ...getCommissionInfo(service),
      ...getDiscountInfo(service),

      indexDisplay: index + 1,

      serviceName:
        service?.subServiceName ||
        service?.serviceName ||
        t("invoiceComponentsB.serviceTable.na"),

      quantity: service?.quantity || 0,

      rateDisplay: service?.rate
        ? `SAR ${service.rate}`
        : service?.serviceAmount
        ? `SAR ${service.serviceAmount}`
        : t("invoiceComponentsB.serviceTable.na"),

      discountDisplay: (() => {
        if (Array.isArray(service?.discount) && service.discount.length > 0) {
          const discountItem = service.discount[0];

          return `${
            discountItem?.discountRate ||
            discountItem?.invoiceServiceDiscountAmount ||
            0
          }%`;
        }

        if (service?.discount !== undefined && service?.discount !== null) {
          return `${service?.discount}%`;
        }

        return "0%";
      })(),

      taxDisplay:
        service?.taxes && service.taxes.length > 0
          ? service.taxes.map((t) => `${t.name} (${t.rate}%)`).join(", ") +
            ` = ${service.taxes.reduce((sum, t) => sum + t.rate, 0)}%`
          : service?.taxAmount || `${service?.tax || 0}%`,

      amountDisplay: service?.amount
        ? `SAR ${service.amount}`
        : service?.totalAmount
        ? `SAR ${service.totalAmount}`
        : service?.serviceAmount
        ? `SAR ${service.serviceAmount}`
        : t("invoiceComponentsB.serviceTable.na"),
    };
  });

  const serviceCount = (isAppointmentBooked ? tableData : formattedServices)
    ?.length;

  return (
    <div className="border-b border-gray-200">
      <div className="flex items-center justify-between px-6 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-md bg-(--primary-light) text-(--primary2)">
            <FiShoppingBag className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-semibold text-gray-800">
            {t("invoiceComponentsB.serviceTable.title")}
          </h3>
          {serviceCount > 0 && (
            <span className="text-xs font-medium text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">
              {serviceCount}
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="danger"
          onClick={onAddService}
          className={undefined}
          size="sm"
          fullWidth={undefined}
          loading={undefined}
          icon={undefined}
        >
          <FiPlus className="w-4 h-4" />{" "}
          {t("invoiceComponentsB.serviceTable.addNew")}
        </Button>
      </div>

      <div className="px-6 pb-4">
        {isAppointmentBooked ? (
          <DataTable
            columns={appointmentColumns}
            data={tableData}
            showSearchAndFilter={false}
            height="auto"
            cardShow="true"
            notfound={undefined}
            variant={undefined}
            onFilteredDataChange={undefined}
            paginatedData={undefined}
            onSearchChange={undefined}
            extraProps={{ onQuantityChange }}
          />
        ) : formattedServices?.length > 0 ? (
          <DataTable
            columns={columns}
            showSearchAndFilter={false}
            data={formattedServices}
            height="auto"
            cardShow="true"
            notfound={undefined}
            variant={undefined}
            onFilteredDataChange={undefined}
            paginatedData={undefined}
            onSearchChange={undefined}
          />
        ) : (
          <div className="text-center py-6 border border-dashed border-gray-300 rounded-lg bg-gray-50/50">
            <FiShoppingBag className="w-5 h-5 text-gray-300 mx-auto mb-1.5" />
            <p className="text-sm font-medium text-gray-500">
              {t("invoiceComponentsB.serviceTable.emptyTitle")}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {t("invoiceComponentsB.serviceTable.emptyHint")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceTable;
