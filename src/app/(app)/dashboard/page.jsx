// app/dashboard/page.jsx
"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import DoctorComponent from "@/components/dashboardComponents/DoctorComponent";
import AdminDashboard from "@/components/dashboardComponents/AdminDashboard";
import ReceptionistComponent from "@/components/dashboardComponents/ReceptionistComponent";
import NurseComponent from "@/components/dashboardComponents/NurseComponent";
import CRMDashboard from "../../crm/dashboard/page";

const UsersDashboardPage = () => {
  const { user } = useAuth(); // Get current user from redux/context

  if (!user) return null; // Optionally, show loader here
  const role = user?.userData?.user?.role;
  console.log(role, "role1234567");

  return (
    <div className="pt-20 bg-[#F0F0F0] min-h-screen p-4">
      {/* <h1 className="text-2xl font-bold mb-4">Dashboard</h1> */}
      {role === "Doctor" && (
        <>
          <DoctorComponent />
        </>
      )}
      {role === "Nurse" && (
        <>
          <NurseComponent />
        </>
      )}
      {/* 
      {role === "front-desk" && (
        <>
          <FrontDesk />
        </>
      )} */}
      {role === "CRM" && (
        <>
          <CRMDashboard />
        </>
      )}
      {role === "Admin" && (
        <>
          <AdminDashboard />
        </>
      )}
      {role === "Receptionist" && (
        <>
          <ReceptionistComponent />
        </>
      )}
      {/* {role === "labManagement" && (
        <>
          <LabManagementComponent />
        </>
      )}
      {role === "patient" && (
        <>
          <PatientComponent />
        </>
      )}
      {role === "emergencyManagemant" && (
        <>
          <EmergencyManagemantComponent />
        </>
      )}
      {role === "IcuManagement" && (
        <>
          <IcuManagementComponent />
        </>
      )}
      {role === "pharmacist" && (
        <>
          <PharmacistComponent />
        </>
      )}
      {role === "accountant" && (
        <>
          <AccountantComponent />
        </>
      )}
      {role === "pathologist" && (
        <>
          <PathologistComponent />
        </>
      )}
      {role === "insurance" && (
        <>
          <InsuranceComponent />
        </>
      )}
      {role === "claims" && (
        <>
          <ClaimsComponent />
        </>
      )}
      {role === "opd" && (
        <>
          <OpdComponent />
        </>
      )}
      {role === "hr" && (
        <>
          <HrComponent />
        </>
      )}
      {role === "radiology" && (
        <>
          <RadiologyComponent />
        </>
      )}
      {role === "ipd" && (
        <>
          <IpdComponent />
        </>
      )}
      {role === "billing" && (
        <>
          <BillingComponent />
        </>
      )}

      {role === "visitor" && (
        <>
          <VisitoComponent />
        </>
      )} */}
      {role === "Back Office" && (
        <>
          <AdminDashboard />
        </>
      )}
      {/* Fallback - Show AdminDashboard for unhandled roles */}
      {!["admin", "Doctor", "Back Office"].includes(role) && (
        <>{/* <AdminDashboard /> */}</>
      )}
    </div>
  );
};

export default UsersDashboardPage;
