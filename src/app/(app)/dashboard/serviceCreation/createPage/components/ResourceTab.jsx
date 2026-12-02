// components/ResourceTab.jsx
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
import { useResourceLogic } from "../hooks/useResourceLogic";
import { IS_MANDATORY_OPTIONS } from "../configs/sharedFields";
import { useT } from "@/lib/i18n/useT";

const ResourceTab = React.memo(
  ({ serviceId, subServiceMasterByIdData, localUser }) => {
    const t = useT("service");
    const router = useRouter();
    const ServiceId = subServiceMasterByIdData?.data?.serviceId ?? null;

    const {
      formRef,
      formKey,
      resourceTypeOptions,
      resourceOptions,
      tableData,
      handleResourceTypeChange,
      handleSubmit,
    } = useResourceLogic({ serviceId, localUser, ServiceId });

    const subServiceName = subServiceMasterByIdData?.data?.subServiceName;

    const resourcesConfig = [
      {
        name: "resourceType",
        label: t("serviceCreationA.resource.fields.resourceType"),
        type: "select",
        required: true,
        placeholder: t("serviceCreationA.resource.fields.resourceTypePlaceholder"),
        gridCols: 1,
        options: resourceTypeOptions,
        onChange: handleResourceTypeChange,
      },
      {
        name: "resourceName",
        label: t("serviceCreationA.resource.fields.resourceName"),
        type: "select",
        required: true,
        placeholder: t("serviceCreationA.resource.fields.resourceNamePlaceholder"),
        gridCols: 1,
        options: resourceOptions,
      },
      {
        name: "isMendatory",
        label: t("serviceCreationA.resource.fields.isMandatory"),
        type: "radio",
        required: true,
        placeholder: t("serviceCreationA.resource.fields.resourceTypePlaceholder"),
        gridCols: 1,
        options: IS_MANDATORY_OPTIONS.map((o) => ({
          ...o,
          label: t(`common.${o.value}`, { defaultValue: o.label }),
        })),
        defaultValue: "yes",
      },
    ];

    const resourcesCols = [
      {
        header: t("serviceCreationA.resource.columns.resourceName"),
        accessor: "resourceName",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.resource.columns.resourceCode"),
        accessor: "resourceCode",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.resource.columns.resourceType"),
        accessor: "resourceType",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.resource.columns.description"),
        accessor: "description",
        sortable: true,
        columnSearchable: true,
      },
    ];

    return (
      <>
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">{t("serviceCreationA.resource.config.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationA.breadcrumb.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>{t("serviceCreationA.resource.config.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={resourcesConfig}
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
                    {t("serviceCreationA.resource.config.save")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>

        <Card className="pt-0 mt-8">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">
                {t("serviceCreationA.resource.list.title")}
              </span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationA.breadcrumb.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>{t("serviceCreationA.resource.config.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-4 pt-0">
            <DataTable
              data={tableData}
              columns={resourcesCols}
              height="auto"
              showSearchAndFilter={false}
            />
          </CardContent>
        </Card>
      </>
    );
  }
);

ResourceTab.displayName = "ResourceTab";
export default ResourceTab;
