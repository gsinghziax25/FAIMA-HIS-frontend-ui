// Sidebar.jsx
import {
  Phone,
  Mail,
  Droplet,
  Globe,
  IdCard,
  AlertTriangle,
  CalendarPlus,
  ClipboardPlus,
  ListChecks,
  FolderOpen,
  StickyNote,
} from "lucide-react";

import { fullName, formatPhone, val } from "@/utils/Patientformatters";
import { Avatar, SidebarListItem, StatusBadge } from "./Patientbits";
import { useT } from "@/lib/i18n/useT";
import { usePatientOptions } from "../usePatientOptions";

const SidebarRow = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-2.5">
    <Icon className="size-4 shrink-0 text-red-500" />
    <span className="truncate">{children}</span>
  </div>
);

const Sidebar = ({ patient }) => {
  const t = useT("patient");
  const options = usePatientOptions();
  const age =
    patient?.age != null && patient.age !== ""
      ? t("common.years", { count: patient.age })
      : val(patient?.age);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-6">
        <div className="flex flex-col items-center text-center">
          <Avatar src={patient?.patientImageUrl} name={fullName(patient)} />
          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            {fullName(patient)}
          </h2>
          <p className="text-sm text-semibold text-gray-600">
            <bdi>{patient?.mrnNumber}</bdi>
          </p>
          <p className="text-sm text-slate-500">
            {t("detail.sidebar.ageGender", {
              age,
              gender: options.genderText(patient?.gender),
            })}
          </p>
          <div className="mt-2">
            <StatusBadge active={!!patient?.isActive} />
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
          <SidebarRow icon={Phone}>
            <bdi>{formatPhone(patient?.contactNumber)}</bdi>
          </SidebarRow>
          <SidebarRow icon={Mail}>
            <bdi>{val(patient?.emailId)}</bdi>
          </SidebarRow>
          <SidebarRow icon={Droplet}>{val(patient?.bloodGroup)}</SidebarRow>
          <SidebarRow icon={Globe}>{val(patient?.nationalityName)}</SidebarRow>
          <div>
            <SidebarRow icon={IdCard}>
              <bdi>{val(patient?.nationalIdOrPassport)}</bdi>
            </SidebarRow>
            <p className="ps-6 text-xs text-slate-400">
              {t("detail.sidebar.nationalId")}
            </p>
          </div>
        </div>
      </div>

      {/* <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="mb-2 text-sm font-semibold text-slate-800">
          Quick Actions
        </h3>
        <div className="space-y-0.5">
          <SidebarListItem icon={CalendarPlus}>
            Schedule Appointment
          </SidebarListItem>
          <SidebarListItem icon={ClipboardPlus}>Add New Visit</SidebarListItem>
          <SidebarListItem icon={ListChecks}>View Appointments</SidebarListItem>
          <SidebarListItem icon={FolderOpen}>View Documents</SidebarListItem>
          <SidebarListItem icon={StickyNote}>Add Note</SidebarListItem>
        </div>
      </div> */}

      <div className="rounded-xl border border-red-100 bg-white p-5">
        <div className="mb-2 flex items-center gap-2 text-red-500">
          <AlertTriangle className="size-4" />
          <h3 className="text-sm font-semibold">
            {t("detail.sidebar.emergencyContact")}
          </h3>
        </div>
        {patient?.emergencyContactPerson ? (
          <div className="text-sm text-slate-600">
            <p className="font-medium text-slate-800">
              {patient.emergencyContactPerson}
            </p>
            <p>
              <bdi>{formatPhone(patient.emergencyContactNumber)}</bdi>
            </p>
            {/* <p className="text-slate-400">
              {val(patient.emergencyContactRelationship)}
            </p> */}
          </div>
        ) : (
          <div className="text-sm">
            <p className="font-medium text-slate-700">
              {t("detail.sidebar.notProvided")}
            </p>
            <p className="text-slate-400">
              {t("detail.sidebar.noEmergencyDetails")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
