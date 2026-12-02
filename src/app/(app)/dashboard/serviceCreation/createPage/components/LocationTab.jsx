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
import { useLocationLogic } from "../hooks/useLocationLogic";
import { useT } from "@/lib/i18n/useT";

const LocationTab = React.memo(
  ({
    serviceId,
    subServiceMasterByIdData,
    localUser,
    resolvedSpecialityId,
    doctorBySubServiceOptions,
  }) => {
    const t = useT("service");
    const router = useRouter();

    const {
      formRef,
      formKey,
      handleSubmit,
      locationAsyncOptions,
      handleDocotorChange,
      tableDataBySpeciality
    } = useLocationLogic({
      serviceId,
      resolvedSpecialityId,
      localUser,
      router,
    });

    const subServiceName = subServiceMasterByIdData?.data?.subServiceName;

    const locationConfig = [
      {
        name: "doctor",
        label: t("serviceCreationA.location.fields.doctor"),
        type: "select",
        required: true,
        placeholder: t("serviceCreationA.location.fields.doctorPlaceholder"),
        gridCols: 1,
        options: doctorBySubServiceOptions,
        onChange: handleDocotorChange,
      },
      {
        name: "locationId",
        label: t("serviceCreationA.location.fields.location"),
        type: "asyncSelect",
        required: true,
        loadOptions: locationAsyncOptions,
        getOptionValue: (p) => p.id,
        getOptionLabel: (p) => p.locationName,
        placeholder: t("serviceCreationA.location.fields.locationPlaceholder"),
        gridCols: 1,
      },
      // {
      //   name: "clinic",
      //   label: "Clinic Type",
      //   type: "select",
      //   required: true,
      //   placeholder: "Enter Clinic Type",
      //   gridCols: 1,
      //   options: clinicTypesOptions,
      //   onChange: handleClinicChange,
      // },
      {
        type: "datetime",
        name: "fromDate",
        label: t("serviceCreationA.location.fields.startDateTime"),
        required: true,
        gridCols: 1,
      },
      {
        type: "datetime",
        name: "toDate",
        label: t("serviceCreationA.location.fields.endDateTime"),
        required: true,
        gridCols: 1,
      },
    ];

    const locationCols = [
      {
        header: t("serviceCreationA.location.columns.doctorName"),
        accessor: "providerName",
        sortable: true,
      },
      {
        header: t("serviceCreationA.location.columns.locationName"),
        accessor: "locationName",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.location.columns.clinicType"),
        accessor: "clinicType",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.location.columns.fromDateTime"),
        accessor: "fromDate",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.location.columns.toDateTime"),
        accessor: "toDate",
        sortable: true,
        columnSearchable: true,
      },
    ];

    return (
      <>
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">{t("serviceCreationA.location.config.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationA.breadcrumb.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>{t("serviceCreationA.location.config.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={locationConfig}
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
                    {t("serviceCreationA.location.config.save")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>

        <Card className="pt-0 mt-8">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">{t("serviceCreationA.location.list.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationA.breadcrumb.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>{t("serviceCreationA.location.config.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-4 pt-0">
            <DataTable
              data={tableDataBySpeciality}
              columns={locationCols}
              height="500px"
              showSearchAndFilter={false}
            />
          </CardContent>
        </Card>
      </>
    );
  }
);

LocationTab.displayName = "LocationTab";
export default LocationTab;
