"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import ClinicTypeMaster from "@/components/masters/clinic-type/page";
import LocationMaster from "@/components/masters/location/page";
import ProviderAvailabilityMaster from "@/components/masters/provider-availability/page";
import ProviderType from "@/components/masters/provider-type/page";
import ProviderMaster from "@/components/masters/provider/page";
import ResourceTypeMaster from "@/components/masters/resource-type/page";
import ResourceMaster from "@/components/masters/resource/page";
import ServiceResourceMappingMaster from "@/components/masters/service-resource-mapping/page";
import ServiceMaster from "@/components/masters/service/page";
import SpecialityTimingMaster from "@/components/masters/speciality-timing/page";
import SpecialityMaster from "@/components/masters/speciality/page";
import SubServiceMaster from "@/components/masters/sub-service/page";

// const fields = [
//   { label: "Patient Name", name: "name", type: "text", required: true },
//   { label: "Email", name: "email", type: "email" },
//   { label: "Age", name: "age", type: "number" },
//   {
//     label: "Gender",
//     name: "gender",
//     type: "radio",
//     required: true,
//     options: [
//       { label: "Male", value: "male" },
//       { label: "Female", value: "female" },
//     ],
//   },
//   {
//     label: "Department",
//     name: "dept",
//     type: "select",
//     required: true,
//     options: [
//       { label: "Cardiology", value: "cardiology" },
//       { label: "Neurology", value: "neuro" },
//       { label: "Dermatology", value: "derma" },
//     ],
//   },
// ];

export default function AddPatient() {
  const handleSubmit = (data) => {
    console.log("Submitted ✅", data);
    alert("Form Submitted ✅ Check console");
  };

  return (
    <div className="w-full mt-10    min-h-[calc(100vh-80px)]  mt-18">
      {/* <h1 className="text-2xl font-bold mb-6">Add Patient</h1> */}
      {/* <FormMaster fields={fields} onSubmit={handleSubmit} /> */}
      <ClinicTypeMaster />
      <LocationMaster />
      <ProviderType />
      <SpecialityMaster />
      <ServiceMaster />
      <ResourceTypeMaster />
      <ProviderMaster />
      <ProviderAvailabilityMaster />
      <SpecialityTimingMaster />
      <ServiceResourceMappingMaster />
      <SubServiceMaster />
      <ResourceMaster />
    </div>
  );
}
