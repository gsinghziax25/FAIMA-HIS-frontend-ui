"use client";

import { Package, PhoneCall, Users } from "lucide-react";
import { useDirection } from "@/context/DirectionContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import { AiFillAppstore } from "react-icons/ai";
import { IoSettingsOutline } from "react-icons/io5";
import { RiTestTubeLine } from "react-icons/ri";
import { TbUrgent } from "react-icons/tb";
import { FaBed, FaRegCalendarCheck } from "react-icons/fa";
import { MdOutlineLaptopChromebook } from "react-icons/md";
import { MdOutlineInventory2 } from "react-icons/md";
import { FaClipboardUser } from "react-icons/fa6";
import { GiMasterOfArms } from "react-icons/gi";
import {
  FaFileInvoiceDollar,
  FaRegCalendarPlus,
  FaUsers,
} from "react-icons/fa6";
import { MdDisabledVisible } from "react-icons/md";
import { FaCalendarAlt } from "react-icons/fa";
import { useSidebar } from "@/components/ui/sidebar"; // Make sure this import exists
import { cn } from "@/lib/utils";
import { showAlert } from "@/utils/sweetalert";
import Image from "next/image";
import { MdAddHomeWork } from "react-icons/md";
import { FaFileSignature } from "react-icons/fa6";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import React from "react";
import { ChevronDown } from "lucide-react";
import { MdManageAccounts } from "react-icons/md";
import { FaUserTie } from "react-icons/fa6";
import { RiUserCommunityLine } from "react-icons/ri";
import { RiUserShared2Line } from "react-icons/ri";
import { HiOutlineUserGroup } from "react-icons/hi";
import { CgMenuCake } from "react-icons/cg";
import { CgMenuGridO } from "react-icons/cg";
import { BiFoodMenu } from "react-icons/bi";
import { TbMenuOrder } from "react-icons/tb";
import { BiLocationPlus } from "react-icons/bi";
import { FaHospitalUser } from "react-icons/fa";
import { RiHospitalLine } from "react-icons/ri";
import { LiaHospitalAltSolid } from "react-icons/lia";
import { FaRegHospital } from "react-icons/fa6";
import { MdOutlineAddLocationAlt } from "react-icons/md";
import { RiMapPinUserLine } from "react-icons/ri";
import { RiUserLocationLine } from "react-icons/ri";
import { MdOutlineSupervisedUserCircle } from "react-icons/md";

const translations = {
  en: {
    dashboard: "Dashboard",
    application: "Users Dashboard",
    radiologist: "Radiologist",
    patient: "Patient",
    customLogInfo: "Customers Info",
    doctor: "Patients",
    nurse: "Nurse",
    frontDesk: "Device",
    locked: "Locked",
    settings: "Settings",
    labManagement: "Test Orders",
    emergencyManagemant: "Emergency Cases",
    IcuManagement: "Bed Monitoring",
    pharmacist: "Inventory",
    accountant: "Invoices",
    receptionist: "Appointments",
    pathologist: "Pathologist",
    testQue: "Test Queue",
    insurance: "Insurance Claims",
    claims: "All Claims",
    opd: "Doctors & Schedules",
    employees: "Employees",
    radiology: "Assigned Patients",
    visitor: "Visitor Management",
    appointment: "Appointments",
  },
  ar: {
    dashboard: "لوحة التحكم",
    application: "لوحة المستخدمين",
    radiologist: "المنتجات",
    patient: "معلومات المكالمة",
    customLogInfo: "معلومات العملاء",
    doctor: "تفاصيل تسجيل دخول العميل",
    nurse: "واجهة برمجة التطبيقات للطلبات",
    frontDesk: "تحليل المكالمات",
    locked: "مغلق",
    settings: "إعداد",
    labManagement: "طلبات الاختبارات",
    emergencyManagemant: "حالات الطوارئ",
    pharmacist: "المخزون",
    accountant: "المحاسب",
    receptionist: "المواعيد",
    testQue: "قائمة انتظار الاختبارات",
    pathologist: "أخصائي علم الأمراض",
    insurance: "مطالبات التأمين",
    claims: "جميع المطالبات",
    opd: "الأطباء والجداول",
    employees: "الموظفون",
    radiology: "المرضى المخصصون",
    visitor: "إدارة الزوار",
    appointment: "المواعيد",
  },
};

export function AppSidebar() {
  const { direction } = useDirection();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const isRtl = direction === "rtl";
  const language = isRtl ? "ar" : "en";
  const t = translations[language];
  const { state } = useSidebar();

  if (!user) return null;

  const role = user?.userData?.user?.role;

  const modulePermissions = {
    dashboard: true,
    radiologist: role === "radiologist",
    patient: role === "patient",
    doctor: role === "Doctor",
    nurse: role === "nurse",
    frontDesk: role === "front-desk",
    module7: role === "pharmacist",
    accountant: role === "accountant",
    receptionist: role === "Back Office",
    serviceCreation: role === "Back Office",
    registerForm: role === "Back Office",
    receptionistDashboard: role === "Back Office",
    appointment: role === "Back Office",
    masterForm: role === "Back Office",
    masteruser: role === "Back Office",
    transactions: role === "Back Office",
    tools: role === "Back Office",
    configMaster: role === "Back Office",
    patient: role === "Back Office",
    speciality: role === "Back Office",
    opd: role === "Back Office",
    pathologist: role === "pathologist",
    labManagement: role === "labManagement",
    emergencyManagemant: role === "emergencyManagemant",
    IcuManagement: role === "IcuManagement",
    pharmacist: role === "pharmacist",
    insurance: role === "insurance",
    claims: role === "claims",
    // opd: role === "opd",
    hr: role === "hr",
    radiology: role === "radiology",
    ipd: role === "ipd",
    billing: role === "billing",
    visitor: role === "visitor",
    // settings: true,
  };

  const items = [
    // ==================== DASHBOARD ====================
    {
      title: t.dashboard,
      url: "/dashboard",
      icon: AiFillAppstore,
      key: "dashboard",
    },

    // ==================== MASTER DATA ====================
    {
      title: "Masters",
      url: null,
      key: "masteruser",
      icon: GiMasterOfArms,
      children: [
        // 1. Organization Master
        {
          title: "Organization Master",
          url: null,
          key: "organizationMaster",
          icon: FaHospitalUser,
          children: [
            {
              title: "Tenant Creation",
              url: "/dashboard/tenant",
              icon: FaHospitalUser,
              key: "tenantCreation",
              activePaths: [
                "/dashboard/tenant",
                "/dashboard/tenant/create",
                "/dashboard/tenant/edit",
              ],
            },
            {
              title: "Entity Creation",
              url: "/dashboard/entity",
              icon: BiLocationPlus,
              key: "entityCreation",
              activePaths: [
                "/dashboard/entity",
                "/dashboard/entity/create",
                "/dashboard/entity/edit",
              ],
            },
            {
              title: "Clinic Type Creation",
              url: "/dashboard/clinicTypeMaster",
              icon: LiaHospitalAltSolid,
              key: "clinicTypeCreation",
              activePaths: [
                "/dashboard/clinicTypeMaster",
                "/dashboard/clinicTypeMaster/create",
                "/dashboard/clinicTypeMaster/edit",
              ],
            },
            {
              title: "Location Master",
              url: null,
              key: "locationMaster",
              icon: FaRegHospital,
              children: [
                {
                  title: "Location Creation",
                  url: "/dashboard/locationCreation",
                  icon: MdOutlineAddLocationAlt,
                  key: "locationCreation",
                  activePaths: [
                    "/dashboard/locationCreation",
                    "/dashboard/locationCreation/create",
                    "/dashboard/locationCreation/edit",
                  ],
                },
                {
                  title: "Location Mapping",
                  url: "/dashboard/locationMappingCreation",
                  icon: RiUserLocationLine,
                  key: "mappingCreation",
                  activePaths: [
                    "/dashboard/locationMappingCreation",
                    "/dashboard/locationMappingCreation/create",
                    "/dashboard/locationMappingCreation/edit",
                  ],
                },
              ],
            },
          ],
        },

        // 2. User & Access Master
        {
          title: "User & Access Master",
          url: null,
          key: "userAccessMaster",
          icon: FaUserTie,
          children: [
            {
              title: "User Creation",
              url: "/dashboard/users",
              icon: Users,
              key: "userCreation",
              activePaths: [
                "/dashboard/users",
                "/dashboard/users/create",
                "/dashboard/users/edit",
              ],
            },
            {
              title: "Role Management",
              url: null,
              key: "role-creation",
              icon: RiUserCommunityLine,
              children: [
                {
                  title: "Role Creation",
                  url: "/dashboard/roles",
                  icon: RiUserShared2Line,
                  key: "roleCreation",
                  activePaths: [
                    "/dashboard/roles",
                    "/dashboard/roles/create",
                    "/dashboard/roles/edit",
                  ],
                },
                {
                  title: "User Role Mapping",
                  url: "/dashboard/userRoleMapping",
                  icon: HiOutlineUserGroup,
                  key: "userRoleMapping",
                  activePaths: [
                    "/dashboard/userRoleMapping",
                    "/dashboard/userRoleMapping/create",
                    "/dashboard/userRoleMapping/edit",
                  ],
                },
              ],
            },
            {
              title: "Menu Management",
              url: null,
              key: "menuMaster",
              icon: CgMenuGridO,
              children: [
                {
                  title: "Menu Creation",
                  url: "/dashboard/menus",
                  icon: CgMenuCake,
                  key: "menuCreation",
                  activePaths: [
                    "/dashboard/menus",
                    "/dashboard/menus/create",
                    "/dashboard/menus/edit",
                  ],
                },
                {
                  title: "Role Menu Mapping",
                  url: "/dashboard/menuRoleMapping",
                  icon: BiFoodMenu,
                  key: "menuRoleMapping",
                  activePaths: [
                    "/dashboard/menuRoleMapping",
                    "/dashboard/menuRoleMapping/create",
                    "/dashboard/menuRoleMapping/edit",
                  ],
                },
                {
                  title: "User Role Menu Mapping",
                  url: "/dashboard/userMenuRoleMapping",
                  icon: TbMenuOrder,
                  key: "userMenuRoleMapping",
                  activePaths: [
                    "/dashboard/userMenuRoleMapping",
                    "/dashboard/userMenuRoleMapping/create",
                    "/dashboard/userMenuRoleMapping/edit",
                  ],
                },
              ],
            },
          ],
        },

        // 3. Geographic Master
        {
          title: "Geographic Master",
          url: null,
          key: "geoGraphic",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Country Creation",
              url: "/dashboard/countryCreation",
              icon: Users,
              key: "countryCreation",
              activePaths: [
                "/dashboard/countryCreation",
                "/dashboard/countryCreation/create",
                "/dashboard/countryCreation/edit",
              ],
            },
            {
              title: "State Creation",
              url: "/dashboard/stateCreation",
              icon: Users,
              key: "stateCreation",
              activePaths: [
                "/dashboard/stateCreation",
                "/dashboard/stateCreation/create",
                "/dashboard/stateCreation/edit",
              ],
            },
            {
              title: "City Creation",
              url: "/dashboard/cityCreation",
              icon: Users,
              key: "cityCreation",
              activePaths: [
                "/dashboard/cityCreation",
                "/dashboard/cityCreation/create",
                "/dashboard/cityCreation/edit",
              ],
            },
            {
              title: "Area Creation",
              url: "/dashboard/areaCreation",
              icon: Users,
              key: "areaCreation",
              activePaths: [
                "/dashboard/areaCreation",
                "/dashboard/areaCreation/create",
                "/dashboard/areaCreation/edit",
              ],
            },
            {
              title: "Residency Creation",
              url: "/dashboard/residenceCreation",
              icon: Users,
              key: "residencyCreation",
              activePaths: [
                "/dashboard/residenceCreation",
                "/dashboard/residenceCreation/create",
                "/dashboard/residenceCreation/edit",
              ],
            },
          ],
        },

        // 4. Provider Master
        {
          title: "Provider Master",
          url: null,
          key: "provider",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Provider Creation",
              url: "/dashboard/doctorCreation",
              icon: Users,
              key: "providerCreation",
              activePaths: [
                "/dashboard/doctorCreation",
                "/dashboard/doctorCreation/create",
                "/dashboard/doctorCreation/edit",
              ],
            },
            {
              title: "Provider Type Creation",
              url: "/dashboard/doctorTypeCreation",
              icon: Users,
              key: "providerTypeCreation",
              activePaths: [
                "/dashboard/doctorTypeCreation",
                "/dashboard/doctorTypeCreation/create",
                "/dashboard/doctorTypeCreation/edit",
              ],
            },
            {
              title: "Provider Availability",
              url: "/dashboard/providerAvailabilityCreation",
              icon: Users,
              key: "providerAvailabilityCreation",
              activePaths: [
                "/dashboard/providerAvailabilityCreation",
                "/dashboard/providerAvailabilityCreation/create",
                "/dashboard/providerAvailabilityCreation/edit",
              ],
            },
          ],
        },

        // 5. Service Master
        {
          title: "Service Master",
          url: null,
          key: "serviceMaster",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Speciality Creation",
              url: "/dashboard/specialityCreation",
              icon: Users,
              key: "specialityCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/specialityCreation",
                "/dashboard/specialityCreation/create",
                "/dashboard/specialityCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Service Type Creation",
              url: "/dashboard/serviceTypeCreation",
              icon: Users,
              key: "serviceTypeCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/serviceTypeCreation",
                "/dashboard/serviceTypeCreation/create",
                "/dashboard/serviceTypeCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Service Creation",
              url: "/dashboard/serviceCreation",
              icon: Users,
              key: "serviceCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/serviceCreation",
                "/dashboard/serviceCreation/create",
                "/dashboard/serviceCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Resource Mapping",
              url: null,
              key: "serviceResourceMapping",
              icon: FaCalendarAlt,
              children: [
                {
                  title: "Resource Mapping Creation",
                  url: "/dashboard/resourceMapper",
                  icon: Users,
                  key: "resourceMapper",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/resourceMapper",
                    "/dashboard/resourceMapper/create",
                    "/dashboard/resourceMapper/edit", // optional: if you have edit pages
                  ],
                },
                {
                  title: "Resource Mapper",
                  url: "/dashboard/resourceMappingCreation",
                  icon: Users,
                  key: "resourceMappingCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/resourceMappingCreation",
                    "/dashboard/resourceMappingCreation/create",
                    "/dashboard/resourceMappingCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Commission Mapping",
              url: null,
              key: "serviceCommissionMapping",
              icon: FaCalendarAlt,
              children: [
                {
                  title: "Commission Creation",
                  url: "/dashboard/commissionCreation",
                  icon: Users,
                  key: "commissionCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/commissionCreation",
                    "/dashboard/commissionCreation/create",
                    "/dashboard/commissionCreation/edit", // optional: if you have edit pages
                  ],
                },
                {
                  title: "Commission Mapper",
                  url: "/dashboard/commissionMapperCreation",
                  icon: Users,
                  key: "commissionMapper",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/commissionMapperCreation",
                    "/dashboard/commissionMapperCreation/create",
                    "/dashboard/commissionMapperCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Discount Mapping",
              url: null,
              key: "serviceDiscountMapping",
              icon: FaCalendarAlt,
              children: [
                {
                  title: "Discount Creation",
                  url: "/dashboard/discountCreation",
                  icon: Users,
                  key: "discountCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/discountCreation",
                    "/dashboard/discountCreation/create",
                    "/dashboard/discountCreation/edit", // optional: if you have edit pages
                  ],
                },
                {
                  title: "Discount Mapper",
                  url: "/dashboard/discountMapperCreation",
                  icon: Users,
                  key: "discountMapper",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/discountMapperCreation",
                    "/dashboard/discountMapperCreation/create",
                    "/dashboard/discountMapperCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Policy Mapping",
              url: null,
              key: "servicePolicyMapping",
              icon: FaCalendarAlt,
              children: [
                {
                  title: "Policy Creation",
                  url: "/dashboard/policyCreation",
                  icon: Users,
                  key: "policyCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/policyCreation",
                    "/dashboard/policyCreation/create",
                    "/dashboard/policyCreation/edit", // optional: if you have edit pages
                  ],
                },
                // {
                //     title: "Policy Mapper",
                //     url: "/dashboard/policyMapper",
                //     icon: Users,
                //     key: "policyMapper",
                //     activePaths: [                              // NEW: these paths will also make it active
                //         "/dashboard/policyMapper",
                //         "/dashboard/policyMapper/create",
                //         "/dashboard/policyMapper/edit",                // optional: if you have edit pages
                //     ],
                // }
              ],
            },
            {
              title: "Provider Commission Mapping",
              url: null,
              key: "providerCommissionMapping",
              icon: FaCalendarAlt,
              children: [
                {
                  title: "Provider Commission Creation",
                  url: "/dashboard/providerCommissionCreation",
                  icon: Users,
                  key: "providerCommissionCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/providerCommissionCreation",
                    "/dashboard/providerCommissionCreation/create",
                    "/dashboard/providerCommissionCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Provider Discount Mapping",
              url: null,
              key: "providerDiscountMapping",
              icon: FaCalendarAlt,
              children: [
                {
                  title: "Provider Discount Creation",
                  url: "/dashboard/providerDiscountCreation",
                  icon: Users,
                  key: "providerDiscountCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/providerDiscountCreation",
                    "/dashboard/providerDiscountCreation/create",
                    "/dashboard/providerDiscountCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
          ],
        },
        {
          title: "Tax Master",
          url: null,
          key: "tax",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Tax Creation",
              url: "/dashboard/taxCreation",
              icon: Users,
              key: "taxCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/taxCreation",
                "/dashboard/taxCreation/create",
                "/dashboard/taxCreation/edit", // optional: if you have edit pages
              ],
            },
          ],
        },

        {
          title: "Financial Master",
          url: null,
          key: "financial",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Financial Creation",
              url: "/dashboard/financialCreation",
              icon: Users,
              key: "financialCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/financialCreation",
                "/dashboard/financialCreation/create",
                "/dashboard/financialCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Invoice Format Creation",
              url: "/dashboard/invoiceformatCreation",
              icon: Users,
              key: "invoiceformatCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/invoiceformatCreation",
                "/dashboard/invoiceformatCreation/create",
                "/dashboard/invoiceformatCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Invoice Sequence Creation",
              url: "/dashboard/invoiceSequenceCreation",
              icon: Users,
              key: "invoiceSequenceCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/invoiceSequenceCreation",
                "/dashboard/invoiceSequenceCreation/create",
                "/dashboard/invoiceSequenceCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Invoice Type Creation",
              url: "/dashboard/invoiceTypeCreation",
              icon: Users,
              key: "invoiceTypeCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/invoiceTypeCreation",
                "/dashboard/invoiceTypeCreation/create",
                "/dashboard/invoiceTypeCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Voucher Type Creation",
              url: "/dashboard/voucherTypeCreation",
              icon: Users,
              key: "voucherTypeCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/voucherTypeCreation",
                "/dashboard/voucherTypeCreation/create",
                "/dashboard/voucherTypeCreation/edit", // optional: if you have edit pages
              ],
            },
          ],
        },
        {
          title: "GeoGraphic Master",
          url: null,
          key: "geoGraphic",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Area Creation",
              url: "/dashboard/areaCreation",
              icon: Users,
              key: "areaCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/areaCreation",
                "/dashboard/areaCreation/create",
                "/dashboard/areaCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "City Creation",
              url: "/dashboard/cityCreation",
              icon: Users,
              key: "cityCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/cityCreation",
                "/dashboard/cityCreation/create",
                "/dashboard/cityCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Residency Creation",
              url: "/dashboard/residenceCreation",
              icon: Users,
              key: "residencyCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/residenceCreation",
                "/dashboard/residenceCreation/create",
                "/dashboard/residenceCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "State Creation",
              url: "/dashboard/stateCreation",
              icon: Users,
              key: "stateCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/stateCreation",
                "/dashboard/stateCreation/create",
                "/dashboard/stateCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Country Creation",
              url: "/dashboard/countryCreation",
              icon: Users,
              key: "countryCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/countryCreation",
                "/dashboard/countryCreation/create",
                "/dashboard/countryCreation/edit", // optional: if you have edit pages
              ],
            },
          ],
        },

        {
          title: "OPD Master",
          url: null,
          key: "opdMasterCreations",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Diagnosis Master",
              url: null,
              icon: Users,
              key: "diagnosisMaster",
              children: [
                {
                  title: "Diagnosis Creation",
                  url: "/dashboard/diagnosisCreation",
                  icon: Users,
                  key: "diagnosisCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/diagnosisCreation",
                    "/dashboard/diagnosisCreation/create",
                    "/dashboard/diagnosisCreation/edit", // optional: if you have edit pages
                  ],
                },
                {
                  title: "Diagnosis Mapper",
                  url: "/dashboard/diagnosisMapperCreation",
                  icon: Users,
                  key: "diagnosisMapperCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/diagnosisMapperCreation",
                    "/dashboard/diagnosisMapperCreation/create",
                    "/dashboard/diagnosisMapperCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Investigation Master",
              url: null,
              icon: Users,
              key: "investigationMaster",
              children: [
                {
                  title: "Investigation Creation",
                  url: "/dashboard/investigationCreation",
                  icon: Users,
                  key: "investigationCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/investigationCreation",
                    "/dashboard/investigationCreation/create",
                    "/dashboard/investigationCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Medicine Master",
              url: null,
              icon: Users,
              key: "medicineMaster",
              children: [
                {
                  title: "Medicine Creation",
                  url: "/dashboard/medicineCreation",
                  icon: Users,
                  key: "medicineCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/medicineCreation",
                    "/dashboard/medicineCreation/create",
                    "/dashboard/medicineCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Procedure Master",
              url: null,
              icon: Users,
              key: "procedureMaster",
              children: [
                {
                  title: "Procedure Creation",
                  url: "/dashboard/procedureCreation",
                  icon: Users,
                  key: "procedureCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/procedureCreation",
                    "/dashboard/procedureCreation/create",
                    "/dashboard/procedureCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Visit Status Master",
              url: null,
              icon: Users,
              key: "visitStatusMaster",
              children: [
                {
                  title: "Visit Status Creation",
                  url: "/dashboard/visitStatusCreation",
                  icon: Users,
                  key: "visitStatusCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/visitStatusCreation",
                    "/dashboard/visitStatusCreation/create",
                    "/dashboard/visitStatusCreation/edit", // optional: if you have edit pages
                  ],
                },
                {
                  title: "OP Visit Creation",
                  url: "/dashboard/opVisitCreation",
                  icon: Users,
                  key: "opVisitCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/opVisitCreation",
                    "/dashboard/opVisitCreation/create",
                    "/dashboard/opVisitCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
            {
              title: "Vital Type Master",
              url: null,
              icon: Users,
              key: "vitalTypeMaster",
              children: [
                {
                  title: "Vital Type Creation",
                  url: "/dashboard/vitalTypeCreation",
                  icon: Users,
                  key: "vitalTypeCreation",
                  activePaths: [
                    // NEW: these paths will also make it active
                    "/dashboard/vitalTypeCreation",
                    "/dashboard/vitalTypeCreation/create",
                    "/dashboard/vitalTypeCreation/edit", // optional: if you have edit pages
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    {
      title: "Transactions",
      url: null,
      key: "transactions",
      icon: GiMasterOfArms,
      children: [
        {
          title: "Appointment",
          url: null,
          key: "appointmentTransactions",
          icon: FaUsers,
          children: [
            {
              title: "Appointment Creation",
              url: "/dashboard/appointmentCreation",
              icon: Users,
              key: "appointmentCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/appointmentCreation",
                "/dashboard/appointmentCreation/create",
                "/dashboard/appointmentCreation/edit",
                "/dashboard/appointmentCreation/addNew",
                "/dashboard/appointmentCreation/addNew/create",
                "/dashboard/appointmentCreation/addNew/docDetails",
              ],
            },
          ],
        },
        {
          title: "OPD Module",
          url: null,
          key: "opd",
          icon: FaCalendarAlt,
          children: [
            {
              title: "Nurse Station",
              url: "/dashboard/opdNurse",
              icon: Users,
              key: "opdNurse",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/opdNurse",
                "/dashboard/opdNurse/create",
                "/dashboard/opdNurse/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Doctor Station",
              url: "/dashboard/opdDoctor",
              icon: Users,
              key: "opdDoctor",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/opdDoctor",
                "/dashboard/opdDoctor/create",
                "/dashboard/opdDoctor/edit", // optional: if you have edit pages
              ],
            },
          ],
        },
        {
          title: "Invoice",
          url: null,
          key: "InvoiceTransactions",
          icon: FaUsers,
          children: [
            {
              title: "Invoice Creation",
              url: "/dashboard/invoiceCreation",
              icon: Users,
              key: "invoiceCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/invoiceCreation",
                "/dashboard/invoiceCreation/create",
                "/dashboard/invoiceCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Invoice Return",
              url: "/dashboard/invoiceReturn",
              icon: Users,
              key: "invoiceReturn",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/invoiceReturn",
                "/dashboard/invoiceReturn/create",
                "/dashboard/invoiceReturn/edit", // optional: if you have edit pages
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Tools",
      url: null,
      key: "tools",
      icon: GiMasterOfArms,
      children: [
        {
          title: "Approval Module",
          url: null,
          key: "approvalModule",
          icon: FaUsers,
          children: [
            {
              title: "Approval Creation",
              url: "/dashboard/receptionist/approvalCreation",
              icon: Users,
              key: "approvalCreation",
            },
            {
              title: "Delegation Creation",
              url: "/dashboard/receptionist/delegationCreation",
              icon: Users,
              key: "delegationCreation",
            },
            {
              title: "Matrix Creation",
              url: "/dashboard/receptionist/matrixCreation",
              icon: Users,
              key: "matrixCreation",
            },
            {
              title: "Request Creation",
              url: "/dashboard/receptionist/requestCreation",
              icon: Users,
              key: "requestCreation",
            },
          ],
        },
      ],
    },
    {
      title: "Config Master",
      url: null,
      key: "configMaster",
      icon: GiMasterOfArms,
      children: [
        {
          title: "Configuration Master",
          url: null,
          key: "configurationMaster",
          icon: FaUsers,
          children: [
            {
              title: "Configuration Creation",
              url: "/dashboard/configCreation",
              icon: Users,
              key: "configurationCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/configCreation",
                "/dashboard/configCreation/create",
                "/dashboard/configCreation/edit", // optional: if you have edit pages
              ],
            },
            {
              title: "Configuration Type Creation",
              url: "/dashboard/configTypeCreation",
              icon: Users,
              key: "configurationTypeCreation",
              activePaths: [
                // NEW: these paths will also make it active
                "/dashboard/configTypeCreation",
                "/dashboard/configTypeCreation/create",
                "/dashboard/configTypeCreation/edit", // optional: if you have edit pages
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Patient Module",
      url: null,
      key: "patient",
      icon: FaCalendarAlt,
      children: [
        {
          title: "Patient Creation",
          url: "/dashboard/patientCreation",
          icon: Users,
          key: "patientCreation",
          activePaths: [
            // NEW: these paths will also make it active
            "/dashboard/patientCreation",
            "/dashboard/patientCreation/create",
            "/dashboard/patientCreation/edit", // optional: if you have edit pages
          ],
        },
      ],
    },

    // {
    //     title: "Service Creation",
    //     url: "/dashboard/receptionist/serviceCreation",
    //     icon: MdAddHomeWork,
    //     key: "serviceCreation",
    // },
    // {
    //     title: "Register Form",
    //     url: "/dashboard/receptionist/patRegisterForm",
    //     icon: FaFileSignature,
    //     key: "registerForm",
    // },
    {
      title: t.testQue,
      url: "/dashboard/pathologist",
      icon: RiTestTubeLine,
      key: "pathologist",
    },
    {
      title: t.insurance,
      url: "/dashboard/insurance",
      icon: FaRegCalendarPlus,
      key: "insurance",
    },
    {
      title: t.claims,
      url: "/dashboard/claims",
      icon: FaRegCalendarCheck,
      key: "claims",
    },
    // {
    //     title: t.opd,
    //     url: "/dashboard/opd",
    //     icon: Users,
    //     key: "opd",
    // },
    {
      title: t.employees,
      url: "/dashboard/employees",
      icon: FaUsers,
      key: "hr",
    },
    {
      title: t.radiology,
      url: "/dashboard/patients",
      icon: FaClipboardUser,
      key: "radiology",
    },
    {
      title: t.doctor,
      url: "/dashboard/allPatients",
      icon: Users,
      key: "ipd",
    },
    {
      title: t.accountant,
      url: "/dashboard/accountant",
      icon: FaFileInvoiceDollar,
      key: "billing",
    },
    {
      title: t.visitor,
      url: "/dashboard/visitor",
      icon: MdDisabledVisible,
      key: "visitor",
    },
    {
      title: t.settings,
      url: "/dashboard/settings",
      icon: IoSettingsOutline,
      key: "settings",
    },
  ];

  // NEW: Find the active path to the current pathname
  // const getActivePath = () => {
  //     let activePath = [];
  //     const findPath = (items, path = []) => {
  //         for (const item of items) {
  //             const currentPath = [...path, item.key];
  //             if (item.url && pathname === item.url) {
  //                 activePath = currentPath;
  //                 return true;
  //             }
  //             if (item.children && findPath(item.children, currentPath)) {
  //                 return true;
  //             }
  //         }
  //         return false;
  //     };
  //     findPath(items);
  //     return activePath;
  // };
  const isActive = (item) => {
    // If item has activePaths defined, check if current pathname starts with or exactly matches any
    if (item.activePaths) {
      return item.activePaths.some(
        (path) => pathname.startsWith(path) || pathname === path
      );
    }

    // Fallback: exact match on url
    if (item.url && pathname === item.url) return true;

    // Check children recursively
    if (item.children) {
      return item.children.some(isActive);
    }

    return false;
  };
  const getActivePath = () => {
    let activePath = [];

    const findPath = (items, path = []) => {
      for (const item of items) {
        const currentPath = [...path, item.key];

        if (isActive(item)) {
          activePath = currentPath;

          if (item.children) {
            // Try to go deeper if any child is active
            if (findPath(item.children, currentPath)) {
              return true;
            }
          }
          return true;
        }

        if (item.children && findPath(item.children, currentPath)) {
          return true;
        }
      }
      return false;
    };

    findPath(items);
    return activePath;
  };
  const activePath = getActivePath();

  // Check if item or any descendant is active
  // const isActive = (item) => {
  //     if (item.url && pathname === item.url) return true;
  //     if (item.children) return item.children.some(isActive);
  //     return false;
  // };

  // Recursive render
  const renderMenuItem = (item, depth = 0, activePath = []) => {
    const hasChildren = Array.isArray(item.children);
    const active = isActive(item);

    // Common styles for alignment
    const triggerContent = (
      <div className="flex items-center gap-3 flex-1  min-w-0">
        {item.icon && <item.icon className="w-4 h-4 flex-shrink-0" />}
        <span className="text-sm font-medium truncate w-29" title={item.title}>
          {item.title}
        </span>
      </div>
    );
    if (!hasChildren) {
      return (
        <SidebarMenuItem key={item.key} className="mb-1">
          <SidebarMenuButton
            asChild
            className={cn(
              "w-full justify-start gap-3 text-sm font-medium py-[14px] px-[16px] rounded-[7px] transition-all mb-1",
              active
                ? "bg-[#ED1B24] text-white hover:bg-[#ED1B24] hover:text-white"
                : "text-gray-600 hover:bg-[#ED1B24]/10 hover:text-[#ED1B24]",
              depth > 0 && "pl-3"
            )}
          >
            <Link href={item.url || "#"}>
              {item.icon && <item.icon className="w-4 h-4 flex-shrink-0" />}
              <span className="truncate">{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    }

    const nextOpen = activePath[activePath.indexOf(item.key) + 1];
    const defaultChildValue = nextOpen || undefined;

    return (
      <AccordionItem value={item.key} key={item.key} className="border-b-0">
        <AccordionTrigger
          className={cn(
            "px-4 py-2 hover:no-underline rounded-[7px] transition-all group mb-1",
            "hover:bg-gray-200",
            "data-[state=open]:bg-[#ED1B24]/10 data-[state=open]:text-[#ED1B24] data-[state=open]:font-semibold",
            "data-[state=open]:hover:bg-[#ED1B24]/10 data-[state=open]:hover:text-[#ED1B24]",
            depth === 0 ? "px-3 " : "px-2"
          )}
        >
          {triggerContent}
          <ChevronDown className="w-4 h-4 shrink-0 transition-transform duration-200 " />
        </AccordionTrigger>

        <AccordionContent className="pb-2 ">
          <div
            className={cn(
              "pl-2 border-l border-dotted transition-all duration-300 border-red-600"
            )}
          >
            <Accordion
              type="single"
              collapsible
              defaultValue={defaultChildValue}
            >
              {item.children.map((child) => (
                <AccordionItem
                  value={child.key}
                  key={child.key}
                  className="border-b-0 px-0 "
                >
                  {renderMenuItem(child, depth + 1, activePath)}
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </AccordionContent>
      </AccordionItem>
    );
  };

  return (
    <Sidebar
      className="p-0 rounded-0"
      style={{ zIndex: "100" }}
      collapsible="icon"
      variant="floating"
      side={isRtl ? "right" : "left"}
      dir={direction}
    >
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <div className="flex justify-center mb-5">
                <h2
                  style={{ fontSize: "1.5rem", color: "#162B40" }}
                  className="mb-5"
                >
                  <div className="text-lg font-bold">
                    <Link href="/dashboard">
                      <Image
                        src="/images/logo.png"
                        alt="Logo"
                        width={104} // same as before
                        height={40} // same as before
                        className="object-contain"
                      />
                    </Link>
                  </div>
                </h2>
              </div>
              <SidebarMenu className="px-3 space-y-1 h-full max-h-[calc(100vh-150px)] overflow-y-auto scrollbarstyle">
                <Accordion
                  type="single"
                  collapsible
                  defaultValue={activePath[0] || undefined}
                  className="w-full"
                >
                  {items
                    .filter((item) => modulePermissions[item.key])
                    .map((item) => (
                      <div key={item.key}>
                        {renderMenuItem(item, 0, activePath)}
                      </div>
                    ))}
                </Accordion>
              </SidebarMenu>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
