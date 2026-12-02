"use client";

import React, { useRef, useState } from "react";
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
import { useT } from "@/lib/i18n/useT";

const PatRegisterFormPage = () => {
  const t = useT("dashboard");
  // Form refs
  const formInfoRef = useRef(null);
  const formAddressRef = useRef(null);

  // Keys to force re-render/reset if needed
  const [formInfoKey, setFormInfoKey] = useState(0);
  const [formAddressKey, setFormAddressKey] = useState(0);

  // -----------------------------------------
  // 🔹 TAB 1: PATIENT INFORMATION
  // -----------------------------------------
  const patientInfoFields = [
    {
      name: "title",
      label: t("receptionist.register.fields.salutation"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectSalutation"),
      required: true,
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.salutation.mr"),
          value: "mr",
        },
        {
          label: t("receptionist.register.options.salutation.mrs"),
          value: "mrs",
        },
      ],
    },
    {
      name: "first_name",
      label: t("receptionist.register.fields.firstName"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterFirstName"),
      required: true,
      gridCols: 1,
    },
    {
      name: "middle_name",
      label: t("receptionist.register.fields.middleName"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterMiddleName"),
      gridCols: 1,
    },
    {
      name: "profile_image",
      label: t("receptionist.register.fields.photo"),
      type: "file",
      placeholder: t("receptionist.register.placeholders.uploadPhoto"),
      gridCols: 1,
      required: false,
    },
    {
      name: "last_name",
      label: t("receptionist.register.fields.lastName"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterLastName"),
      gridCols: 1,
    },

    {
      name: "dob",
      label: t("receptionist.register.fields.dob"),
      type: "date",
      placeholder: t("receptionist.register.placeholders.enterDob"),
      required: true,
      gridCols: 1,
    },
    {
      name: "age",
      label: t("receptionist.register.fields.age"),
      type: "float",
      placeholder: t("receptionist.register.placeholders.enterAge"),
      required: true,
      gridCols: 1,
    },
    {
      name: "gender",
      label: t("receptionist.register.fields.gender"),
      type: "select",
      required: true,
      placeholder: t("receptionist.register.placeholders.selectGender"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.gender.male"),
          value: "male",
        },
        {
          label: t("receptionist.register.options.gender.female"),
          value: "female",
        },
        {
          label: t("receptionist.register.options.gender.other"),
          value: "other",
        },
        { label: t("receptionist.register.options.gender.na"), value: "na" },
      ],
    },
    {
      name: "marital_status",
      label: t("receptionist.register.fields.maritalStatus"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectMaritalStatus"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.marital.married"),
          value: "married",
        },
        {
          label: t("receptionist.register.options.marital.unmarried"),
          value: "unmarried",
        },
        {
          label: t("receptionist.register.options.marital.divorced"),
          value: "divorced",
        },
        {
          label: t("receptionist.register.options.marital.widowed"),
          value: "widowed",
        },
      ],
    },
    {
      name: "nationality",
      label: t("receptionist.register.fields.nationality"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterNationality"),
      gridCols: 1,
    },

    // Employment Details
    {
      name: "employmentType",
      label: t("receptionist.register.fields.employmentType"),
      type: "select",
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.employment.employed"),
          value: "employed",
        },
        {
          label: t("receptionist.register.options.employment.unemployed"),
          value: "unemployed",
        },
        {
          label: t("receptionist.register.options.employment.self_employed"),
          value: "self_employed",
        },
        {
          label: t("receptionist.register.options.employment.business_owner"),
          value: "business_owner",
        },
        {
          label: t("receptionist.register.options.employment.student"),
          value: "student",
        },
        {
          label: t("receptionist.register.options.employment.retired"),
          value: "retired",
        },
        {
          label: t("receptionist.register.options.employment.homemaker"),
          value: "homemaker",
        },
        {
          label: t("receptionist.register.options.employment.freelancer"),
          value: "freelancer",
        },
        {
          label: t("receptionist.register.options.employment.daily_wage"),
          value: "daily_wage",
        },
        {
          label: t("receptionist.register.options.employment.contract_worker"),
          value: "contract_worker",
        },
        {
          label: t("receptionist.register.options.employment.govt_employee"),
          value: "govt_employee",
        },
        {
          label: t("receptionist.register.options.employment.private_employee"),
          value: "private_employee",
        },
        {
          label: t("receptionist.register.options.employment.other"),
          value: "other",
        },
      ],
    },
    {
      name: "working_status",
      label: t("receptionist.register.fields.workingStatus"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectWorkingStatus"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.working.active"),
          value: "active",
        },
        {
          label: t("receptionist.register.options.working.not_working"),
          value: "not_working",
        },
        {
          label: t("receptionist.register.options.working.on_leave"),
          value: "on_leave",
        },
        {
          label: t("receptionist.register.options.working.sick_leave"),
          value: "sick_leave",
        },
        {
          label: t("receptionist.register.options.working.maternity_leave"),
          value: "maternity_leave",
        },
        {
          label: t("receptionist.register.options.working.part_time"),
          value: "part_time",
        },
        {
          label: t("receptionist.register.options.working.full_time"),
          value: "full_time",
        },
        {
          label: t("receptionist.register.options.working.contract"),
          value: "contract",
        },
        {
          label: t("receptionist.register.options.working.seasonal"),
          value: "seasonal",
        },
        {
          label: t("receptionist.register.options.working.temporary"),
          value: "temporary",
        },
        {
          label: t("receptionist.register.options.working.terminated"),
          value: "terminated",
        },
        {
          label: t("receptionist.register.options.working.retired"),
          value: "retired",
        },
        {
          label: t("receptionist.register.options.working.other"),
          value: "other",
        },
      ],
    },

    // Extra Important Fields
    {
      name: "emergency_contact",
      label: t("receptionist.register.fields.emergencyContact"),
      type: "text",
      placeholder: t(
        "receptionist.register.placeholders.enterEmergencyContact"
      ),
      gridCols: 1,
    },
    {
      name: "emergency_phone",
      label: t("receptionist.register.fields.emergencyPhone"),
      type: "number",
      placeholder: t("receptionist.register.placeholders.enterEmergencyPhone"),
      required: true,
      gridCols: 1,
    },
    {
      name: "blood_group",
      label: t("receptionist.register.fields.bloodGroup"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterBloodGroup"),
      required: true,
      gridCols: 1,
    },
    {
      name: "religion",
      label: t("receptionist.register.fields.religion"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterReligion"),
      gridCols: 1,
    },

    // Identification Details
    {
      name: "document_type",
      label: t("receptionist.register.fields.documentType"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectDocumentType"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.document.aadhar"),
          value: "aadhar",
        },
        {
          label: t("receptionist.register.options.document.passport"),
          value: "passport",
        },
        {
          label: t("receptionist.register.options.document.driving_license"),
          value: "driving_license",
        },
        {
          label: t("receptionist.register.options.document.national_id"),
          value: "national_id",
        },
        {
          label: t("receptionist.register.options.document.other"),
          value: "other",
        },
      ],
    },
    {
      name: "document_number",
      label: t("receptionist.register.fields.documentNumber"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterDocumentNumber"),
      gridCols: 1,
    },
    {
      name: "residency_type",
      label: t("receptionist.register.fields.residencyType"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterResidencyType"),
      gridCols: 1,
    },
    {
      name: "patient_address",
      label: t("receptionist.register.fields.notes"),
      type: "textarea",
      placeholder: t("receptionist.register.placeholders.enterNotes"),
      gridCols: 3,
    },
  ];

  // -----------------------------------------
  // 🔹 TAB 2: PATIENT ADDRESS & CONTACT
  // -----------------------------------------
  const patientAddressFields = [
    {
      name: "contact_number",
      label: t("receptionist.register.fields.mobile"),
      type: "number",
      placeholder: t("receptionist.register.placeholders.enterMobile"),
      required: true,
      gridCols: 1,
    },
    {
      name: "landline",
      label: t("receptionist.register.fields.landline"),
      type: "number",
      placeholder: t("receptionist.register.placeholders.enterLandline"),
      gridCols: 1,
    },
    {
      name: "email",
      label: t("receptionist.register.fields.email"),
      type: "email",
      placeholder: t("receptionist.register.placeholders.enterEmail"),
      gridCols: 1,
    },

    {
      name: "address",
      label: t("receptionist.register.fields.building"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterBuilding"),
      gridCols: 1,
    },
    {
      name: "street",
      label: t("receptionist.register.fields.street"),
      type: "text",
      placeholder: t("receptionist.register.placeholders.enterStreet"),
      gridCols: 1,
    },
    {
      name: "city",
      label: t("receptionist.register.fields.city"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectCity"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.sample.city", { n: 1 }),
          value: "city1",
        },
        {
          label: t("receptionist.register.options.sample.city", { n: 2 }),
          value: "city2",
        },
      ],
    },
    {
      name: "area",
      label: t("receptionist.register.fields.area"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectArea"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.sample.area", { n: 1 }),
          value: "area1",
        },
        {
          label: t("receptionist.register.options.sample.area", { n: 2 }),
          value: "area2",
        },
      ],
    },
    {
      name: "county",
      label: t("receptionist.register.fields.county"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectCounty"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.sample.country", { n: 1 }),
          value: "Country1",
        },
        {
          label: t("receptionist.register.options.sample.country", { n: 2 }),
          value: "Country2",
        },
      ],
    },
    {
      name: "state",
      label: t("receptionist.register.fields.state"),
      type: "select",
      placeholder: t("receptionist.register.placeholders.selectState"),
      gridCols: 1,
      options: [
        {
          label: t("receptionist.register.options.sample.state", { n: 1 }),
          value: "State1",
        },
        {
          label: t("receptionist.register.options.sample.state", { n: 2 }),
          value: "State2",
        },
      ],
    },
    {
      name: "pin",
      label: t("receptionist.register.fields.pin"),
      type: "number",
      placeholder: t("receptionist.register.placeholders.enterPin"),
      gridCols: 1,
    },
  ];

  // Final submit handler - validates both forms
  const handleSavePatient = async () => {
    const validInfo = await formInfoRef.current?.validate();
    const validAddress = await formAddressRef.current?.validate();

    if (!validInfo || !validAddress) {
      handleApiError(t("receptionist.register.validation"));
      return;
    }

    // Collect data from both forms
    const infoData = formInfoRef.current?.getValues();
    const addressData = formAddressRef.current?.getValues();

    console.log("Patient Information:", infoData);
    console.log("Patient Address & Contact:", addressData);

    // Reset forms or show success
    setFormInfoKey((prev) => prev + 1);
    setFormAddressKey((prev) => prev + 1);

    handleApiSuccess(t("receptionist.register.success"));
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-72px)] mt-18 w-full">
      <Card className="border-0 shadow-lg pt-0">
        {/* Header */}
        <CardHeader className="bg-primary text-white rounded-t-lg p-6">
          <div className="flex gap-3 items-center">
            <div className="bg-(--primary2) p-3 rounded-full">
              <FaUserInjured className="w-9 h-9" />
            </div>
            <div>
              <CardTitle className="text-xl 2xl:text-2xl">
                {t("receptionist.register.title")}
              </CardTitle>
              <CardDescription className="text-white/80">
                {t("receptionist.register.subtitle")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {/* Tabs */}
        <CardContent className="pt-0">
          <Tabs defaultValue="info" className="w-full">
            <TabsList className=" mb-3">
              <TabsTrigger value="info" className="text-lg">
                {t("receptionist.register.tabs.info")}
              </TabsTrigger>
              <TabsTrigger value="address" className="text-lg">
                {t("receptionist.register.tabs.address")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info">
              <FormMaster
                key={formInfoKey}
                ref={formInfoRef}
                fields={patientInfoFields}
                title=""
              />
            </TabsContent>

            <TabsContent value="address">
              <FormMaster
                key={formAddressKey}
                ref={formAddressRef}
                fields={patientAddressFields}
                title=""
              />
            </TabsContent>
          </Tabs>

          {/* Fixed Save Button at Bottom */}
          <div className="mt-8 flex justify-end gap-3 border-t pt-4">
            <Button
              variant="outline"
              onClick={() => {
                formInfoRef.current?.reset();
                formAddressRef.current?.reset();
              }}
            >
              {t("receptionist.register.resetAll")}
            </Button>
            <Button onClick={handleSavePatient}>
              {t("receptionist.register.save")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatRegisterFormPage;
