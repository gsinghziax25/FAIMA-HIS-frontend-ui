"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FormMaster from "@/components/formbuilder/FormMaster";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { FaUserInjured } from "react-icons/fa6";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";
import {
  usePatientByIdQuery,
  usePatientPostMutation,
  usePatientPutMutation,
  usePatientAddressByPatientIdQuery,
  usePatientAddressPostMutation,
  usePatientAddressPutMutation,
} from "@/features/api/patientApi";
import { getStoredUser } from "@/utils/jwt";
import {
  getAddressFields,
  getPatientInfoFields,
  pickAddressFormValues,
  pickPatientFormValues,
} from "../constants";

const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";
const DEFAULT_GUID = "a1111111-1111-1111-1111-111111111111";

const toIsoDate = (date) =>
  date ? new Date(date).toISOString() : new Date().toISOString();

const hasFormValues = (values = {}) =>
  Object.values(values).some((value) => value !== "" && value !== null);

const PatientCreatePage = () => {
  const t = useT("dashboard");
  const { direction } = useDirection();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const formInfoRef = useRef(null);
  const formCorrespondenceRef = useRef(null);
  const formPermanentRef = useRef(null);

  const [isSameAsCorrespondence, setIsSameAsCorrespondence] = useState(false);
  const [activeTab, setActiveTab] = useState("info");

  const { data: patientData } = usePatientByIdQuery(id, { skip: !id });
  const { data: addressData } = usePatientAddressByPatientIdQuery(id, {
    skip: !id,
  });
  const [patientPost] = usePatientPostMutation();
  const [patientPut] = usePatientPutMutation();
  const [addressPost] = usePatientAddressPostMutation();
  const [addressPut] = usePatientAddressPutMutation();

  const patientInfoFields = useMemo(() => getPatientInfoFields(t), [t]);
  const addressFields = useMemo(() => getAddressFields(t), [t]);

  const userContext = useMemo(() => {
    const user = getStoredUser()?.userData;
    return {
      userId: user?.id || DEFAULT_GUID,
      tenantId: user?.tenantId || DEFAULT_GUID,
      entityId: user?.entityId || DEFAULT_GUID,
    };
  }, []);

  useEffect(() => {
    if (isEditMode && patientData?.data) {
      formInfoRef.current?.setValues(pickPatientFormValues(patientData.data));
    }
  }, [isEditMode, patientData]);

  useEffect(() => {
    if (isEditMode && addressData?.data) {
      const getAddressByType = (type) =>
        addressData.data.find((address) => address.addressType === type);

      formCorrespondenceRef.current?.setValues(
        pickAddressFormValues(getAddressByType(0))
      );
      formPermanentRef.current?.setValues(
        pickAddressFormValues(getAddressByType(1))
      );
    }
  }, [isEditMode, addressData]);

  const handleSameAddressToggle = (checked) => {
    setIsSameAsCorrespondence(checked);
    if (checked) {
      const corrValues = formCorrespondenceRef.current?.getValues() || {};
      formPermanentRef.current?.setValues(corrValues);
    }
  };

  const handleCorrespondenceChange = () => {
    if (isSameAsCorrespondence) {
      const corrValues = formCorrespondenceRef.current?.getValues() || {};
      formPermanentRef.current?.setValues(corrValues);
    }
  };

  const getAuditFields = () => ({
    createdBy: userContext.userId,
    createdOn: new Date().toISOString(),
    modifyBy: userContext.userId,
    modifyOn: new Date().toISOString(),
    tenantId: userContext.tenantId,
    entityId: userContext.entityId,
    isDelete: false,
    isActive: true,
  });

  const buildPatientPayload = (infoData) => ({
    ...getAuditFields(),
    id: isEditMode ? id : EMPTY_GUID,
    title: infoData.title || "",
    patientName: infoData.patientName || "",
    patientMiddleName: infoData.patientMiddleName || "",
    patientLastName: infoData.patientLastName || "",
    dob: toIsoDate(infoData.dob),
    age: Number(infoData.age) || 0,
    nationalityId: infoData.nationalityId || EMPTY_GUID,
    residencyId: infoData.residencyId || EMPTY_GUID,
    maritalStatus: Number(infoData.maritalStatus) || 0,
    gender: Number(infoData.gender) || 0,
    contactNumber: Number(infoData.contactNumber) || 0,
    emailId: infoData.emailId || "",
    religion: infoData.religion || "",
    cityLocal: infoData.cityLocal || "",
  });

  const buildAddressPayload = (
    data,
    addressType,
    patientId,
    existingAddress
  ) => ({
    ...getAuditFields(),
    id: existingAddress?.id || EMPTY_GUID,
    patientId,
    addressType,
    address1: data.address1 || "",
    address2: data.address2 || "",
    address3: "",
    address4: "",
    address5: "",
    countryId: data.countryId || EMPTY_GUID,
    stateId: data.stateId || EMPTY_GUID,
    cityId: data.cityId || EMPTY_GUID,
    areaId: data.areaId || EMPTY_GUID,
    postCode: Number(data.postCode) || 0,
    contactNumber1: Number(data.contactNumber1) || 0,
    emailId1: data.emailId1 || "",
    payBy: "",
    employmentType: 0,
  });

  const saveAddress = async (data, addressType, patientId) => {
    if (!hasFormValues(data)) return;

    const existingAddress = addressData?.data?.find(
      (address) => address.addressType === addressType
    );
    const payload = buildAddressPayload(
      data,
      addressType,
      patientId,
      existingAddress
    );
    const mutation = isEditMode && existingAddress ? addressPut : addressPost;

    await mutation(payload).unwrap();
  };

  const handleSavePatient = async () => {
    const validInfo = await formInfoRef.current?.validate();
    if (!validInfo) {
      setActiveTab("info");
      handleApiError(t("patientMaster.create.requiredFieldsMissing"));
      return;
    }

    const infoData = formInfoRef.current?.getValues();
    const correspondenceData = formCorrespondenceRef.current?.getValues();
    const permanentData = formPermanentRef.current?.getValues();

    try {
      const patientPayload = buildPatientPayload(infoData);
      const patientResult = await (isEditMode ? patientPut : patientPost)(
        patientPayload
      ).unwrap();

      const patientId = patientResult?.data?.id || id;
      await saveAddress(correspondenceData, 0, patientId);
      await saveAddress(permanentData, 1, patientId);

      handleApiSuccess(
        isEditMode
          ? t("patientMaster.create.updated")
          : t("patientMaster.create.created")
      );
      router.push("/dashboard/patientMaster");
    } catch (error) {
      console.error("Error saving patient:", error);
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-72px)] mt-18 w-full">
      <Card className="border-0 shadow-lg pt-0">
        <CardHeader className="bg-(--primary) text-white rounded-t-lg p-6">
          <div className="flex gap-3 items-center justify-between">
            <div className="flex gap-3 items-center">
              <div className="bg-(--primary2) p-3 rounded-full">
                <FaUserInjured className="w-9 h-9" />
              </div>
              <div>
                <CardTitle className="text-xl 2xl:text-2xl">
                  {isEditMode
                    ? t("patientMaster.create.editTitle")
                    : t("patientMaster.create.addTitle")}
                </CardTitle>
                <CardDescription className="text-white/80">
                  {isEditMode
                    ? t("patientMaster.create.editSubtitle")
                    : t("patientMaster.create.addSubtitle")}
                </CardDescription>
              </div>
            </div>
            <Link href="/dashboard/patientMaster">
              <Button
                variant="dangerOutline"
                className="flex items-center gap-2"
              >
                <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
                {t("common.back")}
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
            dir={direction}
          >
            <TabsList className="mb-6">
              <TabsTrigger value="info" className="text-lg">
                {t("patientMaster.create.tabs.info")}
              </TabsTrigger>
              <TabsTrigger value="address" className="text-lg">
                {t("patientMaster.create.tabs.address")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info">
              <FormMaster
                ref={formInfoRef}
                fields={patientInfoFields}
                title=""
              />
            </TabsContent>

            <TabsContent value="address">
              <h3 className="text-lg font-semibold mb-4">
                {t("patientMaster.create.correspondenceAddress")}
              </h3>
              <FormMaster
                ref={formCorrespondenceRef}
                fields={addressFields}
                onChange={handleCorrespondenceChange}
                title=""
              />

              <div className="my-6 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="sameAddress"
                  checked={isSameAsCorrespondence}
                  onChange={(e) => handleSameAddressToggle(e.target.checked)}
                  className="w-5 h-5 text-primary rounded focus:ring-primary cursor-pointer accent-primary"
                />
                <label
                  htmlFor="sameAddress"
                  className="text-base font-medium cursor-pointer select-none"
                >
                  {t("patientMaster.create.sameAsCorrespondence")}
                </label>
              </div>

              <h3 className="text-lg font-semibold mb-4">
                {t("patientMaster.create.permanentAddress")}
              </h3>
              <FormMaster
                ref={formPermanentRef}
                fields={addressFields}
                title=""
              />
            </TabsContent>
          </Tabs>

          <div className="mt-8 flex gap-4 justify-end items-center border-t pt-4">
            <Button
              variant="dangerOutline"
              onClick={() => router.push("/dashboard/patientMaster")}
            >
              {t("common.cancel")}
            </Button>
            <Button onClick={handleSavePatient}>
              {isEditMode
                ? t("patientMaster.create.update")
                : t("patientMaster.create.save")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientCreatePage;
