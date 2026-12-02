// "use client";
// import FormMaster from "@/components/formbuilder/FormMaster";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import React, { useRef, useState, useEffect } from "react";
// import Link from "next/link";
// import { GoArrowLeft } from "react-icons/go";
// import { useRouter } from "next/navigation";
// import { useSearchParams } from "next/navigation";
// import {
//   useDoctorByIdQuery,
//   useDoctorTypeQuery,
//   useCreateDoctorMutation,
//   useUpdateDoctorMutation,
// } from "@/features/api/doctorApi";
// import { getStoredUser } from "@/utils/jwt";
// import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
// import {
//   doctorCreationForm,
//   getExperienceYearsSelectValue,
// } from "../constants";
// import { useT } from "@/lib/i18n/useT";

// const DoctorCreatePage = () => {
//   const t = useT("provider");
//   const router = useRouter();
//   const form3Ref = useRef(null);
//   const [form3Key, setForm3Key] = useState(0);
//   const searchParams = useSearchParams();
//   const id = searchParams.get("providerId");
//   const { data: doctorType } = useDoctorTypeQuery();
//   const { data: doctorById } = useDoctorByIdQuery({ id }, { skip: !id });
//   const { data: speciality } = useSpecialityMasterQuery({
//     PageNumber: 1,
//     pageSize: 41,
//   });
//   const [createDoctor, { isLoading: isCreating }] = useCreateDoctorMutation();
//   const [updateDoctor, { isLoading: isUpdating }] = useUpdateDoctorMutation();
//   const isEditMode = Boolean(id);
//   const rawData =
//     typeof window !== "undefined" ? localStorage.getItem("hisuser") : null;
//   const localoUser = rawData ? JSON.parse(rawData) : null;
//   const doctorByIdData = doctorById?.data;

//   const doctorTypeOptions =
//     doctorType?.data
//       ?.filter((t) => t.isActive === true)
//       ?.map((e) => ({
//         label: e.providerTypeName, // 👈 visible name
//         value: e.id, // 👈 stored value
//       })) || [];

//   const specialityOptions =
//     speciality?.data
//       ?.filter((t) => t.isActive === true)
//       ?.map((e) => ({
//         label: e.specialityName,
//         value: e.id,
//       })) || [];

//   // Force re-render when data is loaded in edit mode
//   useEffect(() => {
//     if (isEditMode && doctorByIdData) {
//       setForm3Key((prev) => prev + 1);
//     }
//   }, [isEditMode, doctorByIdData]);

//   const formFields = doctorCreationForm(
//     doctorTypeOptions,
//     specialityOptions,
//     isEditMode,
//     t
//   );

//   const handleTab3Submit = async () => {
//     const valid = await form3Ref.current?.validate();
//     if (!valid) return;

//     const payload = form3Ref.current.getValues();

//     try {
//       // Get logged-in user ID from localStorage
//       const storedUser = getStoredUser();
//       const currentUserId = storedUser?.userData?.user?.id || null;
//       const currentDateTime = new Date().toISOString();

//       // Build API payload based on backend schema
//       const doctorData = {
//         providerCode: payload.code,
//         providerName: payload.doctorName,
//         providerTypeId: payload.doctor_type,
//         description: payload.description || "",
//         qualification: payload.qualification || "",
//         designation: payload.designation || "",
//         experienceYears: parseInt(payload.experienceYears) || 0,
//         specialization: payload.specialization || "",
//         registrationNumber: payload.registrationNumber || "",
//         contactNumber: String(payload.contactNumber || ""),
//         email: payload.email || "",
//         address: payload.address || "",
//         dateOfBirth: payload.dateOfBirth || null,
//         gender: payload.gender || "",
//         profileImageUrl: payload.profileImageUrl || "",
//         languagesSpoken: Array.isArray(payload.languagesSpoken)
//           ? payload.languagesSpoken.join(", ")
//           : payload.languagesSpoken || "",
//         awards: payload.awards || "",
//         memberships: payload.memberships || "",
//         educationDetails: payload.educationDetails || "",
//         publications: payload.publications || "",
//         summary: payload.summary || "",
//         isActive: payload.isActive === "yes",
//         isDelete: payload.isDelete === "yes",
//         tenantId: localoUser?.userData?.user?.tenantId,
//         entityId: localoUser?.userData?.user?.selectedEntityId,
//       };

//       if (isEditMode) {
//         // Update existing doctor - include existing data + modify fields
//         const updatePayload = {
//           ...doctorByIdData, // Include all existing fields from backend
//           ...doctorData, // Override with updated fields
//           id: id, // Ensure ID is included
//           modifyBy: currentUserId,
//           modifyOn: currentDateTime,
//         };

//         await updateDoctor({ id, data: updatePayload }).unwrap();
//       } else {
//         // Create new doctor - include created fields
//         const createPayload = {
//           ...doctorData,
//           createdBy: currentUserId,
//           createdOn: currentDateTime,
//         };

//         await createDoctor(createPayload).unwrap();
//       }

//       router.push("/dashboard/doctorCreation");
//     } catch (error) {}
//   };
//   return (
//     <>
//       <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
//         <div className="flex gap-3 justify-between items-center">
//           <Link
//             href="/dashboard/doctorCreation"
//             className="my-5 group flex items-center gap-2
//                              duration-300
//                             hover:text-(--primary-red)"
//           >
//             <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
//             {t("common.back")}
//           </Link>
//         </div>
//         {/* <h1 className="text-2xl font-bold mb-6">Doctor Form</h1> */}

//         <div className="border-0 shadow-lg pt-0 ">
//           <Card className="border-2 border-primary shadow-lg pt-0">
//             <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
//               <CardTitle className="text-2xl">
//                 {isEditMode
//                   ? t("doctorCreation.create.updateTitle")
//                   : t("doctorCreation.create.createTitle")}
//               </CardTitle>

//               <CardDescription>
//                 {t("doctorCreation.create.description")}
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="px-0">
//               <FormMaster
//                 key={form3Key}
//                 ref={form3Ref}
//                 fields={formFields}
//                 initialValues={
//                   isEditMode && doctorByIdData
//                     ? {
//                         doctorName: doctorByIdData.providerName,
//                         doctor_type: doctorByIdData.providerTypeId,
//                         code: doctorByIdData.providerCode,
//                         isActive: doctorByIdData.isActive ? "yes" : "no",
//                         isDelete: doctorByIdData.isDelete ? "yes" : "no",
//                         description: doctorByIdData.description,
//                         qualification: doctorByIdData.qualification,
//                         designation: doctorByIdData.designation,
//                         experienceYears: getExperienceYearsSelectValue(
//                           doctorByIdData.experienceYears
//                         ),
//                         specialization: doctorByIdData.specialization,
//                         registrationNumber: doctorByIdData.registrationNumber,
//                         contactNumber: doctorByIdData.contactNumber,
//                         email: doctorByIdData.email,
//                         address: doctorByIdData.address,
//                         dateOfBirth: doctorByIdData.dateOfBirth
//                           ? doctorByIdData.dateOfBirth.split("T")[0]
//                           : "",
//                         gender: doctorByIdData.gender?.toLowerCase(),
//                         profileImageUrl: doctorByIdData.profileImageUrl,
//                         languagesSpoken: doctorByIdData.languagesSpoken
//                           ? typeof doctorByIdData.languagesSpoken === "string"
//                             ? doctorByIdData.languagesSpoken
//                                 .split(",")
//                                 .map((s) => s.trim())
//                             : doctorByIdData.languagesSpoken
//                           : [],
//                         awards: doctorByIdData.awards,
//                         memberships: doctorByIdData.memberships,
//                         educationDetails: doctorByIdData.educationDetails,
//                         publications: doctorByIdData.publications,
//                         summary: doctorByIdData.summary,
//                       }
//                     : {
//                         isActive: "yes",
//                         isDelete: "no",
//                       }
//                 }
//                 onSubmit={handleTab3Submit}
//                 title=""
//                 actions={
//                   <>
//                     <Button
//                       type="button"
//                       variant="dangerOutline"
//                       onClick={() => {
//                         form3Ref.current?.reset();
//                         setForm3Key((prev) => prev + 1);
//                       }}
//                     >
//                       {t("common.reset")}
//                     </Button>

//                     <Button
//                       type="button"
//                       variant="outline"
//                       onClick={() => router.push("/dashboard/doctorCreation")}
//                     >
//                       {t("common.cancel")}
//                     </Button>
//                     <Button
//                       type="submit"
//                       variant="danger"
//                       disabled={isCreating || isUpdating}
//                     >
//                       {isCreating || isUpdating
//                         ? isEditMode
//                           ? t("doctorCreation.create.updating")
//                           : t("doctorCreation.create.creating")
//                         : isEditMode
//                         ? t("doctorCreation.create.updateButton")
//                         : t("doctorCreation.create.saveButton")}
//                     </Button>
//                   </>
//                 }
//               />
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </>
//   );
// };

// export default DoctorCreatePage;

import React from "react";
import ProviderCreation from "./ProviderCreation";

const page = () => {
  return (
    <div>
      <ProviderCreation />
    </div>
  );
};

export default page;
