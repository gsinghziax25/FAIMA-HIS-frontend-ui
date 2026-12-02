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
import { FiChevronRight, } from "react-icons/fi";
import FormMaster from "@/components/formbuilder/FormMaster";
import DataTable from "@/components/reuseableComponents/DataTable";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { useDoctorLogic } from "../hooks/useDoctorLogic";
import { DAY_OF_WEEK_OPTIONS } from "../configs/sharedFields";
import { useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const DoctorTab = React.memo(
  ({ serviceId, editDoctorConfigId, subServiceMasterByIdData, localUser, resolvedSpecialityId }) => {
    const t = useT("service");
    const router = useRouter();
    const [editAvailabilityById, setEditAvailabilityById] = useState(false);

    const {
      form5Ref,
      form6Ref,
      form7Ref,
      doctorConfigFormKey,
      form6Key,
      form7Key,
      selectDoctor,
      setSelectDoctor,
      discountLimitsRef,
      serviceCommissionOptions,
      serviceDiscountOptions,
      doctorsOptions,
      doctorBySubServiceOptions,
      providerDiscountTableData,
      providerCommissionTableData,
      isDoctorConfigEditMode,
      doctorsData,
      handleTab5Submit,
      handleTab6Submit,
      handleTab7Submit,
      handleAddDoctor,
      handleServiceCommissionChange,
      handleServiceDiscountChange,
      doctorBySpecialityOptions,
      doctorAvailabilityList,
    } = useDoctorLogic({
      serviceId,
      editDoctorConfigId,
      subServiceMasterByIdData,
      localUser,
      router,
      editAvailabilityById,
      resolvedSpecialityId,
    });

    const subServiceName = subServiceMasterByIdData?.data?.subServiceName;

    // Doctor availability form config
    const doctorConfig = [
      {
        type: "datetime",
        name: "startTime",
        label: t("serviceCreationA.doctor.fields.startDateTime"),
        required: true,
        gridCols: 1,
      },
      {
        type: "datetime",
        name: "endTime",
        label: t("serviceCreationA.doctor.fields.endDateTime"),
        required: true,
        gridCols: 1,
      },
      {
        name: "duration",
        label: t("serviceCreationA.doctor.fields.duration"),
        type: "number",
        required: true,
        placeholder: t("serviceCreationA.doctor.fields.durationPlaceholder"),
        gridCols: 1,
      },
      {
        name: "dayOfWeek",
        label: t("serviceCreationA.doctor.fields.dayOfWeek"),
        type: "select",
        required: true,
        placeholder: t("serviceCreationA.doctor.fields.dayOfWeekPlaceholder"),
        gridCols: 1,
        options: DAY_OF_WEEK_OPTIONS.map((o) => ({
          ...o,
          label: t(`serviceCreationA.doctor.days.${keySlug(o.label)}`, { defaultValue: o.label }),
        })),
        isMulti: true,
      },
    ];

    // Doctor commission form config
    const commissionDoctorConfig = [
      {
        name: "providerId",
        label: t("serviceCreationA.doctor.fields.doctor"),
        type: "select",
        required: true,
        gridCols: 1,
        options: doctorBySubServiceOptions,
        placeholder: t("serviceCreationA.doctor.fields.doctorPlaceholder"),
      },
      {
        name: "serviceCommissionMappingId",
        label: t("serviceCreationA.doctor.fields.serviceCommission"),
        type: "select",
        required: true,
        options: serviceCommissionOptions,
        gridCols: 1,
        onChange: handleServiceCommissionChange,
      },
      {
        name: "commissionRate",
        label: t("serviceCreationA.doctor.fields.commissionRate"),
        type: "rangedNumber",
        required: true,
        gridCols: 1,
        // max: () => commissionLimitsRef.current.rate, min: () => 0,
      },
      {
        name: "commissionValue",
        label: t("serviceCreationA.doctor.fields.commissionValue"),
        type: "rangedNumber",
        required: true,
        gridCols: 1,
        // max: () => commissionLimitsRef.current.amount, min: () => 0,
      },
      {
        name: "maxCommissionAmount",
        label: t("serviceCreationA.doctor.fields.maxCommissionAmount"),
        type: "rangedNumber",
        required: true,
        gridCols: 1,
        // max: () => commissionLimitsRef.current.max, min: () => 0,
      },
      {
        name: "minCommissionAmount",
        label: t("serviceCreationA.doctor.fields.minCommissionAmount"),
        type: "rangedNumber",
        required: true,
        gridCols: 1,
        // min: () => 0, max: () => commissionLimitsRef.current.max,
      },
    ];

    // Doctor discount form config
    const discountDoctorConfig = [
      {
        name: "providerId",
        label: t("serviceCreationA.doctor.fields.doctor"),
        type: "select",
        required: true,
        gridCols: 1,
        options: doctorBySubServiceOptions,
        placeholder: t("serviceCreationA.doctor.fields.doctorPlaceholder"),
      },
      {
        name: "selectDiscount",
        label: t("serviceCreationA.doctor.fields.selectDiscount"),
        type: "select",
        required: true,
        gridCols: 1,
        options: serviceDiscountOptions,
        placeholder: t("serviceCreationA.doctor.fields.selectDiscountPlaceholder"),
        onChange: handleServiceDiscountChange,
      },
      {
        name: "discountAmount",
        label: t("serviceCreationA.doctor.fields.discountAmount"),
        type: "rangedNumber",
        required: true,
        placeholder: t("serviceCreationA.doctor.fields.discountAmountPlaceholder"),
        gridCols: 1,
        // min: () => 0, max: () => discountLimitsRef.current.discountAmount,
      },
      {
        name: "discountRate",
        label: t("serviceCreationA.doctor.fields.discountRate"),
        type: "rangedNumber",
        required: true,
        placeholder: t("serviceCreationA.doctor.fields.discountRatePlaceholder"),
        gridCols: 1,
        // min: () => 0, max: () => discountLimitsRef.current.discountRate,
      },
    ];

    // Doctor Availability column
    const doctorConfigCols = [
      {
        header: t("serviceCreationA.doctor.columns.doctorName"),
        accessor: "doctorName",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.daysOfWeek"),
        accessor: "dayOfWeek",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.startDateTime"),
        accessor: "startTime",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.endDateTime"),
        accessor: "endTime",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.duration"),
        accessor: "duration",
        sortable: true,
        columnSearchable: true,
      },
    ];

    const providerCommissionCols = [
      {
        header: t("serviceCreationA.doctor.columns.doctor"),
        accessor: "providerName",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.commissionName"),
        accessor: "commissionDisplayName",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.commissionRate"),
        accessor: "commissionRate",
        sortable: true,
        columnSearchable: true,
        render: (row) =>
          row.commissionRate != null ? <bdi>{row.commissionRate}%</bdi> : "-",
      },
      {
        header: t("serviceCreationA.doctor.columns.maxCommissionAmount"),
        accessor: "maxCommissionAmount",
        sortable: true,
        columnSearchable: true,
      },
      {
        header: t("serviceCreationA.doctor.columns.minCommissionAmount"),
        accessor: "minCommissionAmount",
        sortable: true,
        columnSearchable: true,
      },
    ];

    const providerDiscountCols = [
      { header: t("serviceCreationA.doctor.columns.doctor"), accessor: "providerName" },
      { header: t("serviceCreationA.doctor.columns.discount"), accessor: "discountDisplayName" },
      {
        header: t("serviceCreationA.doctor.columns.type"),
        accessor: "discountType",
        render: (row) =>
          row.discountType === 0
            ? t("serviceCreationA.doctor.discountType.percentage")
            : t("serviceCreationA.doctor.discountType.fixed"),
      },
      { header: t("serviceCreationA.doctor.columns.amount"), accessor: "discountAmount" },
    ];

    return (
      <>
        {/* Doctor Selector */}
        <div className="mb-8 flex gap-2 flex-col justify-start">
          <h1 className="text-lg font-semibold">{t("serviceCreationA.doctor.selectFirst")}</h1>
          <div className="inline-flex">
            <CustomSelect
              options={doctorBySpecialityOptions}
              value={selectDoctor}
              onChange={(value) => setSelectDoctor(value)}
              placeholder={t("serviceCreationA.doctor.fields.doctorPlaceholder")}
            />
          </div>
        </div>

        {/* Doctor Availability Form */}
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle
              className={`text-2xl flex items-center gap-2 text-primary font-medium ${
                isDoctorConfigEditMode ? "justify-between gap-3" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold">{t("serviceCreationA.doctor.config.title")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span>{t("serviceCreationA.breadcrumb.service")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span className="text-(--primary-red) capitalize">
                  {subServiceName}
                </span>
                {selectDoctor && (
                  <>
                    <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                    <span className="text-(--primary-red) capitalize">
                      {doctorsData?.data?.find((d) => d.id === selectDoctor)
                        ?.providerName || t("serviceCreationA.doctor.unknownDoctor")}
                    </span>
                  </>
                )}
              </div>
              {isDoctorConfigEditMode && (
                <Button
                  type="button"
                  variant="danger"
                  onClick={handleAddDoctor}
                >
                  {t("serviceCreationA.doctor.config.addDoctor")}
                </Button>
              )}
            </CardTitle>
            <CardDescription>{t("serviceCreationA.doctor.config.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={doctorConfigFormKey}
              ref={form5Ref}
              fields={doctorConfig}
              onSubmit={handleTab5Submit}
              initialValues={{
                duration:
                  subServiceMasterByIdData?.data?.estimatedDurationMin || "",
              }}
              title=""
              actions={
                <>
                  {!isDoctorConfigEditMode && form5Ref.current && (
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => form5Ref.current?.reset()}
                    >
                      {t("common.reset")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/serviceCreation")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isDoctorConfigEditMode
                      ? t("serviceCreationA.doctor.config.updateDoctor")
                      : t("serviceCreationA.doctor.config.saveDoctor")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>

        {/* Doctor Config List Table */}
        <Card className="pt-0 mt-8">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
              <span className="font-semibold">{t("serviceCreationA.doctor.configList.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationA.breadcrumb.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">
                {subServiceName}
              </span>
            </CardTitle>
            <CardDescription>{t("serviceCreationA.doctor.config.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-4 pt-0">
            <DataTable
              // data={doctorConfigData}
              data={doctorAvailabilityList}
              columns={doctorConfigCols}
              height="500px"
              showSearchAndFilter={false}
            />
          </CardContent>
        </Card>

        <>
          {/* Commission Config Form */}
          <Card className="pt-0 mt-8">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
                <span className="font-semibold">
                  {t("serviceCreationA.doctor.commissionConfig.title")}
                </span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span>{t("serviceCreationA.breadcrumb.service")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span className="text-(--primary-red) capitalize">
                  {subServiceName}
                </span>
                {selectDoctor && (
                  <>
                    <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                    <span className="text-(--primary-red) capitalize">
                      {doctorsData?.data?.find((d) => d.id === selectDoctor)
                        ?.providerName || t("serviceCreationA.doctor.unknownDoctor")}
                    </span>
                  </>
                )}
              </CardTitle>
              <CardDescription>
                {t("serviceCreationA.doctor.commissionConfig.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form6Key}
                ref={form6Ref}
                fields={commissionDoctorConfig}
                onSubmit={handleTab6Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => form6Ref.current?.reset()}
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
                      {t("serviceCreationA.doctor.commissionConfig.save")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>

          {/* Commission Table */}
          <Card className="pt-0 mt-8">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
                <span className="font-semibold">{t("serviceCreationA.doctor.commissionList.title")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span>{t("serviceCreationA.breadcrumb.service")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span className="text-(--primary-red) capitalize">
                  {subServiceName}
                </span>
              </CardTitle>
              <CardDescription>
                {t("serviceCreationA.doctor.commissionList.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pt-0">
              <DataTable
                data={providerCommissionTableData}
                columns={providerCommissionCols}
                height="auto"
                showSearchAndFilter={false}
              />
            </CardContent>
          </Card>

          {/* Discount Config Form */}
          <Card className="pt-0 mt-8">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
                <span className="font-semibold">
                  {t("serviceCreationA.doctor.discountConfig.title")}
                </span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span>{t("serviceCreationA.breadcrumb.service")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span className="text-(--primary-red) capitalize">
                  {subServiceName}
                </span>
                {selectDoctor && (
                  <>
                    <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                    <span className="text-(--primary-red) capitalize">
                      {doctorsData?.data?.find((d) => d.id === selectDoctor)
                        ?.providerName || t("serviceCreationA.doctor.unknownDoctor")}
                    </span>
                  </>
                )}
              </CardTitle>
              <CardDescription>
                {t("serviceCreationA.doctor.discountConfig.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form7Key}
                ref={form7Ref}
                fields={discountDoctorConfig}
                onSubmit={handleTab7Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => form7Ref.current?.reset()}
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
                      {t("serviceCreationA.doctor.discountConfig.save")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>

          {/* Provider Discount Table */}
          <Card className="pt-0 mt-8">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
                <span className="font-semibold">{t("serviceCreationA.doctor.discountList.title")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span>{t("serviceCreationA.breadcrumb.service")}</span>
                <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                <span className="text-(--primary-red) capitalize">
                  {subServiceName}
                </span>
              </CardTitle>
              <CardDescription>
                {t("serviceCreationA.doctor.discountList.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pt-0">
              <DataTable
                data={providerDiscountTableData}
                columns={providerDiscountCols}
                height="auto"
                showSearchAndFilter={false}
              />
            </CardContent>
          </Card>
        </>
      </>
    );
  }
);

DoctorTab.displayName = "DoctorTab";
export default DoctorTab;
