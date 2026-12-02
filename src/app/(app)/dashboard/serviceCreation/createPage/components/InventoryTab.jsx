"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FiChevronRight } from "react-icons/fi";
import FormMaster from "@/components/formbuilder/FormMaster";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useInventoryLogic } from "../hooks/useInventoryLogic";
import { useItemMasterList } from "@/hooks/useAsyncOptions/useItemMasterList";
import { useT } from "@/lib/i18n/useT";

const InventoryTab = React.memo(
  ({ serviceId, subServiceMasterByIdData, localUser }) => {
    const t = useT("service");
    const router = useRouter();

    const { formRef, formKey, handleSubmit, serviceItemTableData } =
      useInventoryLogic({ serviceId, localUser });

    const subServiceName = subServiceMasterByIdData?.data?.subServiceName;
    const itemList = useItemMasterList();

    const inventoryConfig = [
      {
        name: "inventoryItemId",
        label: t("serviceCreationB.inventory.form.consumable"),
        type: "asyncSelect",
        required: true,
        placeholder: t("serviceCreationB.inventory.form.consumablePlaceholder"),
        gridCols: 1,
        loadOptions: itemList,
        getOptionValue: (p) => p.id,
        getOptionLabel: (p) => p.itemName || "-",
      },
      {
        name: "quantity",
        label: t("serviceCreationB.inventory.form.quantity"),
        type: "number",
        required: true,
        placeholder: t("serviceCreationB.inventory.form.quantityPlaceholder"),
        gridCols: 1,
      },
    ];

    const inventoryCols = [
      {
        header: t("serviceCreationB.inventory.columns.itemName"),
        accessor: "itemName",
        sortable: true,
        render: (row) => (
          <div className="py-1.5">
            <p >{row?.itemName}</p>
          </div>
        )
      },
      {
        header: t("serviceCreationB.inventory.columns.quantity"),
        accessor: "quantity",
        sortable: true,
      },
      {
        header: t("serviceCreationB.inventory.columns.isActive"),
        accessor: "isActive",
        sortable: true,
        render: (row) => (row.isActive ? t("common.yes") : t("common.no")),
      },
    ];

    return (
      <>
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">{t("serviceCreationB.inventory.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationB.common.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>
              {t("serviceCreationB.inventory.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={inventoryConfig}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => formRef.current?.reset()}
                  >
                    {t("common.reset")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/serviceCreation")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {t("serviceCreationB.inventory.addButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>

        <Card className="pt-0 mt-8">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">{t("serviceCreationB.inventory.listTitle")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationB.common.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>
              {t("serviceCreationB.inventory.listDescription")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <DataTable
              data={serviceItemTableData}
              columns={inventoryCols}
              height="500px"
              showSearchAndFilter={false}
            />
          </CardContent>
        </Card>
      </>
    );
  }
);

InventoryTab.displayName = "InventoryTab";
export default InventoryTab;
