"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { useRef, useState, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import {
  useDelegationByIdQuery,
  useDelegationPostMutation,
  useDelegationPutMutation,
} from "@/features/api/delegationApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useUserList } from "@/hooks/useUserList";
import * as yup from "yup";
import { useT } from "@/lib/i18n/useT";

const DelegationCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  console.log("ID", id);

  const isEditMode = Boolean(id);

  const delegationSchema = yup.object({
    fromUser: yup.mixed().required(t("workflow.delegation.validation.fromUserRequired")),
    toUser: yup.mixed().required(t("workflow.delegation.validation.toUserRequired")),
    startDate: yup.string().required(t("workflow.delegation.validation.startDateRequired")),
    endDate: yup
      .string()
      .required(t("workflow.delegation.validation.endDateRequired"))
      .test(
        "end-after-start",
        t("workflow.delegation.validation.endAfterStart"),
        function (value) {
          const { startDate } = this.parent;
          if (!value || !startDate) return true; 
          return new Date(value) > new Date(startDate);
        }
      ),
  });

  const {
    data: delegationByIdData,
    isLoading: isDelegationLoading,
    isFetching: isDelegationFetching,
  } = useDelegationByIdQuery(id, { skip: !isEditMode });

  const [delegationPost] = useDelegationPostMutation();
  const [delegationPut] = useDelegationPutMutation();

  const loadUsersOptions = useUserList();

  const delegationData = useMemo(
    () => delegationByIdData?.data ?? delegationByIdData ?? null,
    [delegationByIdData]
  );

  const initialFormValues = useMemo(() => {
    if (isEditMode && delegationData) {
      return {
        fromUser: delegationData.fromUserId,
        toUser: delegationData.toUserId,
        startDate: delegationData.startDate?.slice(0, 10),
        endDate: delegationData.endDate?.slice(0, 10),
        active: delegationData.isActive ? "1" : "2",
      };
    }

    return { active: "1" };
  }, [isEditMode, delegationData]);

  const delegationForm = useMemo(
    () => [
      {
        name: "fromUser",
        label: t("workflow.delegation.form.fromUser"),
        type: "asyncSelect",
        loadOptions: loadUsersOptions,
        placeholder: t("workflow.delegation.form.selectFromUser"),
        getOptionValue: (p) => p.id,
        getOptionLabel: (p) => p.userName,
        defaultOptions:
          isEditMode && delegationData
            ? [
                {
                  id: delegationData?.fromUserId,
                  userName: delegationData?.fromUserName,
                },
              ]
            : [],
        required: true,
        gridCols: 1,
      },
      {
        name: "toUser",
        label: t("workflow.delegation.form.toUser"),
        type: "asyncSelect",
        loadOptions: loadUsersOptions,
        placeholder: t("workflow.delegation.form.selectToUser"),
        getOptionValue: (p) => p.id,
        getOptionLabel: (p) => p.userName,
        defaultOptions:
          isEditMode && delegationData
            ? [
                {
                  id: delegationData?.toUserId,
                  userName: delegationData?.toUserName,
                },
              ]
            : [],
        required: true,
        gridCols: 1,
      },
      {
        name: "startDate",
        label: t("workflow.delegation.form.startDate"),
        type: "date",
        required: true,
        gridCols: 1,
      },
      {
        name: "endDate",
        label: t("workflow.delegation.form.endDate"),
        type: "date",
        required: true,
        gridCols: 1,
      },
      ...(isEditMode
        ? [
            {
              name: "active",
              label: t("workflow.delegation.form.active"),
              type: "radio",
              options: [
                { label: t("workflow.common.active"), value: "1" },
                { label: t("workflow.common.inactive"), value: "2" },
              ],
              gridCols: 1,
            },
          ]
        : []),
    ],
    [isEditMode, delegationData, t]
  );

  const isEditFormPending =
    isEditMode &&
    (isDelegationLoading || isDelegationFetching || !delegationData);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const formValues = formRef.current.getValues();

    const delegationPayload = {
      fromUserId: formValues.fromUser,
      toUserId: formValues.toUser,
      startDate: new Date(formValues.startDate).toISOString(),
      endDate: new Date(formValues.endDate).toISOString(),
      isActive: isEditMode ? formValues.active === "1" : true,
      isDelete: false,
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          id,
          ...delegationPayload,
        });

        await delegationPut({ id, payload }).unwrap();
      } else {
        const payload = buildCreatePayload(delegationPayload);

        await delegationPost({ payload }).unwrap();
      }

      router.push("/dashboard/dataApprovalDelegationMaster");
    } catch (error) {
      console.error("Error saving delegation:", error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/dataApprovalDelegationMaster"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>

        <Link
          href="/dashboard"
          className="my-5 flex items-center gap-2 group duration-300 hover:text-(--primary-red)"
        >
          <GiExitDoor className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1 w-5 h-5" />
          {t("workflow.common.exit")}
        </Link>
      </div>

      <div className="border-0 pt-0">
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode
                ? t("workflow.delegation.create.updateTitle")
                : t("workflow.delegation.create.createTitle")}
            </CardTitle>
            <CardDescription>
              {t("workflow.delegation.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {isEditFormPending ? (
              <div className="px-6 py-10 text-sm text-gray-500">
                {t("workflow.delegation.create.loading")}
              </div>
            ) : (
              <FormMaster
                key={isEditMode ? id : formKey}
                ref={formRef}
                fields={delegationForm}
                initialValues={initialFormValues}
                onSubmit={handleSubmit}
                validationSchema={delegationSchema}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => {
                          formRef.current?.reset();
                          setFormKey((key) => key + 1);
                        }}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/dataApprovalDelegationMaster")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("workflow.delegation.create.updateButton")
                        : t("workflow.delegation.create.saveButton")}
                    </Button>
                  </>
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DelegationCreatePage;
