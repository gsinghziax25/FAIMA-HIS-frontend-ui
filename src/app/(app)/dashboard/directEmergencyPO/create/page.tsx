/* eslint-disable react-hooks/rules-of-hooks */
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
import { useRef } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { getStockTransferCreationForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

export default function DirectEmergencyPO() {
  const t = useT("stock");
  const formRef = useRef(null);
  const directEmergencyForm = getStockTransferCreationForm(t);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      {/* Header */}
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/directEmergencyPO"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0 ">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {/* {isEditMode ? "Update Entity" : "Entity Creation"} */}
              {t("directEmergencyPO.create.title")}
            </CardTitle>

            <CardDescription>
              {t("directEmergencyPO.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {/* {isEditDataLoading ? (
              <div className="px-6 py-8 text-sm text-gray-500">Loading...</div>
            ) : ( */}
            <FormMaster
              //   key={isEditMode ? `${id}-${entityByIdData?.id}` : formKey}
              ref={formRef}
              fields={directEmergencyForm}
              //   initialValues={
              //     isEditMode && entityByIdData
              //       ? {
              //           entityName: entityByIdData.entityName,
              //           tenantId: entityByIdData.tenantId,
              //           entityType: entityByIdData.entityType,
              //           isActive: toBool(entityByIdData.isActive),
              //           isDelete: toBool(entityByIdData.isDelete),
              //         }
              //       : {
              //           entityName: "",
              //           tenantId: null,
              //           entityType: "",
              //           isActive: true, // ← create mode default
              //           isDelete: false, // ← create mode default
              //         }
              //   }
              //   onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  {/* {!isEditMode && ( */}
                  <Button
                    type="button"
                    variant="dangerOutline"
                    //   onClick={() => formRef.current?.reset()}
                  >
                    {t("directEmergencyPO.create.saveDraft")}
                  </Button>
                  {/* )} */}

                  <Button
                    type="button"
                    variant="outline"
                    // onClick={() => router.push("/dashboard/entity")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {/* {isEditMode ? "Update Entity" : "Save Entity"} */}
                    {t("directEmergencyPO.create.submitQuotation")}
                  </Button>
                </>
              }
            />
            {/* )} */}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
