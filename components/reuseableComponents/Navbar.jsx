"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { useDirection } from "@/context/DirectionContext";
import { useRouter } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useAuth } from "@/hooks/useAuth";
import { CiGlobe, CiSearch } from "react-icons/ci";
import { IoIosNotificationsOutline } from "react-icons/io";
import { RxCrossCircled } from "react-icons/rx";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { AiOutlineLogout } from "react-icons/ai";
import { BiLogOutCircle } from "react-icons/bi";
import { confirmAction, handleApiInfo } from "@/utils/alertServices";
import { MdOutlineAccessTime } from "react-icons/md";
import { PiHospitalBold, PiHospitalLight } from "react-icons/pi";
import { FaRegHospital } from "react-icons/fa6";
import useVoiceCommands from "@/hooks/useVoiceCommands";
import VoiceCommandButtonCompact from "@/components/VoiceCommandButtonCompact";


export default function Navbar({ autoLogout }) {
  const { direction, setDirection } = useDirection();
  const { isLoggedIn, user, logout } = useAuth();
  const router = useRouter();
  // Prevent hydration mismatch
  const [mounted, setMounted] = useState(false);
  const { remainingTime, isWarning } = autoLogout || {};
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const wrapperRef = useRef(null);
  const [language, setLanguage] = useState("en");
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const inputRef = useRef(null);

  // Voice command setup - Comprehensive menu navigation
  const voiceCommandsMap = {
    // Dashboard & Main
    dashboard: useCallback(() => router.push("/dashboard"), [router]),
    home: useCallback(() => router.push("/dashboard"), [router]),

    // Patient Module
    "patient registration": useCallback(
      () => router.push("/dashboard/patientCreation/create"),
      [router]
    ),
    "open patient registration": useCallback(
      () => router.push("/dashboard/patientCreation/create"),
      [router]
    ),
    "new patient": useCallback(
      () => router.push("/dashboard/patientCreation/create"),
      [router]
    ),
    "register patient": useCallback(
      () => router.push("/dashboard/patientCreation/create"),
      [router]
    ),
    "patient form": useCallback(
      () => router.push("/dashboard/receptionist/patRegisterForm"),
      [router]
    ),
    "all patients": useCallback(
      () => router.push("/dashboard/allPatients"),
      [router]
    ),
    "open patients list": useCallback(
      () => router.push("/dashboard/allPatients"),
      [router]
    ),
    patients: useCallback(
      () => router.push("/dashboard/allPatients"),
      [router]
    ),
    "view patients": useCallback(
      () => router.push("/dashboard/allPatients"),
      [router]
    ),

    // Appointments
    appointments: useCallback(
      () => router.push("/dashboard/allAppointments"),
      [router]
    ),
    "open appointments": useCallback(
      () => router.push("/dashboard/allAppointments"),
      [router]
    ),
    "new appointment": useCallback(
      () => router.push("/dashboard/appointmentCreation/create"),
      [router]
    ),
    "create appointment": useCallback(
      () => router.push("/dashboard/appointmentCreation/create"),
      [router]
    ),
    "appointment creation": useCallback(
      () => router.push("/dashboard/appointmentCreation"),
      [router]
    ),

    // OPD Module
    "nurse station": useCallback(
      () => router.push("/dashboard/opdNurse"),
      [router]
    ),
    "doctor station": useCallback(
      () => router.push("/dashboard/opdDoctor"),
      [router]
    ),
    "opd nurse": useCallback(
      () => router.push("/dashboard/opdNurse"),
      [router]
    ),
    "opd doctor": useCallback(
      () => router.push("/dashboard/opdDoctor"),
      [router]
    ),

    // Invoice & Billing
    invoice: useCallback(
      () => router.push("/dashboard/invoiceCreation"),
      [router]
    ),
    "invoice creation": useCallback(
      () => router.push("/dashboard/invoiceCreation"),
      [router]
    ),
    "new invoice": useCallback(
      () => router.push("/dashboard/invoiceCreation/create"),
      [router]
    ),
    billing: useCallback(() => router.push("/dashboard/accountant"), [router]),
    accountant: useCallback(
      () => router.push("/dashboard/accountant"),
      [router]
    ),

    // Masters - Organization
    "tenant creation": useCallback(
      () => router.push("/dashboard/tenant"),
      [router]
    ),
    "entity creation": useCallback(
      () => router.push("/dashboard/entity"),
      [router]
    ),
    "clinic type": useCallback(
      () => router.push("/dashboard/clinicTypeMaster"),
      [router]
    ),
    "location creation": useCallback(
      () => router.push("/dashboard/locationCreation"),
      [router]
    ),
    "location mapping": useCallback(
      () => router.push("/dashboard/locationMappingCreation"),
      [router]
    ),

    // Masters - Users & Access
    "user creation": useCallback(
      () => router.push("/dashboard/users"),
      [router]
    ),
    users: useCallback(() => router.push("/dashboard/users"), [router]),
    "role creation": useCallback(
      () => router.push("/dashboard/roles"),
      [router]
    ),
    "user role mapping": useCallback(
      () => router.push("/dashboard/userRoleMapping"),
      [router]
    ),
    "menu creation": useCallback(
      () => router.push("/dashboard/menus"),
      [router]
    ),
    "menu role mapping": useCallback(
      () => router.push("/dashboard/menuRoleMapping"),
      [router]
    ),

    // Masters - Geographic
    "country creation": useCallback(
      () => router.push("/dashboard/countryCreation"),
      [router]
    ),
    "state creation": useCallback(
      () => router.push("/dashboard/stateCreation"),
      [router]
    ),
    "city creation": useCallback(
      () => router.push("/dashboard/cityCreation"),
      [router]
    ),
    "area creation": useCallback(
      () => router.push("/dashboard/areaCreation"),
      [router]
    ),
    "residency creation": useCallback(
      () => router.push("/dashboard/residenceCreation"),
      [router]
    ),

    // Masters - Provider
    "provider creation": useCallback(
      () => router.push("/dashboard/doctorCreation"),
      [router]
    ),
    "doctor creation": useCallback(
      () => router.push("/dashboard/doctorCreation"),
      [router]
    ),
    "provider type": useCallback(
      () => router.push("/dashboard/doctorTypeCreation"),
      [router]
    ),
    "provider availability": useCallback(
      () => router.push("/dashboard/providerAvailabilityCreation"),
      [router]
    ),

    // Masters - Service
    "speciality creation": useCallback(
      () => router.push("/dashboard/specialityCreation"),
      [router]
    ),
    speciality: useCallback(
      () => router.push("/dashboard/specialityCreation"),
      [router]
    ),
    "service type creation": useCallback(
      () => router.push("/dashboard/serviceTypeCreation"),
      [router]
    ),
    "service creation": useCallback(
      () => router.push("/dashboard/serviceCreation"),
      [router]
    ),
    "resource mapping": useCallback(
      () => router.push("/dashboard/resourceMapper"),
      [router]
    ),
    "discount creation": useCallback(
      () => router.push("/dashboard/discountCreation"),
      [router]
    ),
    "discount mapping": useCallback(
      () => router.push("/dashboard/discountMapperCreation"),
      [router]
    ),
    "commission creation": useCallback(
      () => router.push("/dashboard/commissionCreation"),
      [router]
    ),
    "commission mapping": useCallback(
      () => router.push("/dashboard/commissionMapperCreation"),
      [router]
    ),

    // Masters - Financial & Pricing
    "policy creation": useCallback(
      () => router.push("/dashboard/policyCreation"),
      [router]
    ),
    "tax creation": useCallback(
      () => router.push("/dashboard/taxCreation"),
      [router]
    ),
    "financial creation": useCallback(
      () => router.push("/dashboard/financialCreation"),
      [router]
    ),
    "invoice format": useCallback(
      () => router.push("/dashboard/invoiceformatCreation"),
      [router]
    ),
    "invoice sequence": useCallback(
      () => router.push("/dashboard/invoiceSequenceCreation"),
      [router]
    ),
    "invoice type": useCallback(
      () => router.push("/dashboard/invoiceTypeCreation"),
      [router]
    ),
    "voucher type": useCallback(
      () => router.push("/dashboard/voucherTypeCreation"),
      [router]
    ),

    // Masters - Clinical
    "diagnosis creation": useCallback(
      () => router.push("/dashboard/diagnosisCreation"),
      [router]
    ),
    diagnosis: useCallback(
      () => router.push("/dashboard/diagnosisCreation"),
      [router]
    ),
    "investigation creation": useCallback(
      () => router.push("/dashboard/investigationCreation"),
      [router]
    ),
    investigation: useCallback(
      () => router.push("/dashboard/investigationCreation"),
      [router]
    ),
    "medicine creation": useCallback(
      () => router.push("/dashboard/medicineCreation"),
      [router]
    ),
    medicine: useCallback(
      () => router.push("/dashboard/medicineCreation"),
      [router]
    ),
    "procedure creation": useCallback(
      () => router.push("/dashboard/procedureCreation"),
      [router]
    ),
    procedure: useCallback(
      () => router.push("/dashboard/procedureCreation"),
      [router]
    ),
    "visit status": useCallback(
      () => router.push("/dashboard/visitStatusCreation"),
      [router]
    ),
    "vital type": useCallback(
      () => router.push("/dashboard/vitalTypeCreation"),
      [router]
    ),

    // Other Modules
    pathologist: useCallback(
      () => router.push("/dashboard/pathologist"),
      [router]
    ),
    "test queue": useCallback(
      () => router.push("/dashboard/pathologist"),
      [router]
    ),
    insurance: useCallback(() => router.push("/dashboard/insurance"), [router]),
    claims: useCallback(() => router.push("/dashboard/claims"), [router]),
    "insurance claims": useCallback(
      () => router.push("/dashboard/claims"),
      [router]
    ),
    employees: useCallback(() => router.push("/dashboard/employees"), [router]),
    "assigned patients": useCallback(
      () => router.push("/dashboard/patients"),
      [router]
    ),
    radiology: useCallback(() => router.push("/dashboard/patients"), [router]),
    "visitor management": useCallback(
      () => router.push("/dashboard/visitor"),
      [router]
    ),
    visitor: useCallback(() => router.push("/dashboard/visitor"), [router]),

    // Configuration & Tools
    configuration: useCallback(
      () => router.push("/dashboard/configCreation"),
      [router]
    ),
    "configuration type": useCallback(
      () => router.push("/dashboard/configTypeCreation"),
      [router]
    ),
    "approval creation": useCallback(
      () => router.push("/dashboard/receptionist/approvalCreation"),
      [router]
    ),
    delegation: useCallback(
      () => router.push("/dashboard/receptionist/delegationCreation"),
      [router]
    ),
    "matrix creation": useCallback(
      () => router.push("/dashboard/receptionist/matrixCreation"),
      [router]
    ),
    "request creation": useCallback(
      () => router.push("/dashboard/receptionist/requestCreation"),
      [router]
    ),
    settings: useCallback(() => router.push("/dashboard/settings"), [router]),
  };

  const { isListening, transcript, error, startListening, stopListening } =
    useVoiceCommands(voiceCommandsMap);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setText("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    setLanguage(direction === "rtl" ? "ar" : "en");
  }, [direction]);

  const tx = useT("shell");
  const handleLanguageToggle = () => {
    if (language === "en") {
      setDirection("rtl");
    } else {
      setDirection("ltr");
    }
  };

  if (!mounted) return null;

  const handleLogout = async () => {
    const result = await confirmAction({
      titleKey: tx("navbar.logoutTitle"),
      textKey: tx("navbar.logoutConfirm"),
      icon: "question",
      confirmColor: "#ea1e21",
    });

    if (!result.isConfirmed) return;
    localStorage.removeItem("hisuser");
    handleApiInfo({ en: tx("navbar.logoutSuccess"), ar: tx("navbar.logoutSuccess") });
    logout();
  };
  function convertUtcToLocal(utcString) {
    if (!utcString) return "";

    // Remove extra wrapping quotes if present
    utcString = utcString.replace(/^"|"$/g, "");

    // Trim to milliseconds
    utcString = utcString.replace(/\.(\d{3})\d*Z$/, ".$1Z");

    const date = new Date(utcString);
    return isNaN(date) ? tx("navbar.invalidDate") : date.toLocaleString();
  }

  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white text-gray-800 p-4 shadow-md">
      <div
        className={`  ${
          isLoggedIn ? "" : "max-w-7xl mx-auto"
        } flex items-center justify-end md:justify-between`}
      >
        <div
          className="hidden md:flex justify-end w-full items-center gap-4"
        >
          {isLoggedIn ? (
            <>
              {/* <div ref={wrapperRef} className="relative">
                      {!open && (
                        <div
                          onClick={() => setOpen(true)}
                          className="cursor-pointer p-2 rounded-full bg-gray-200 inline-flex items-center justify-center hover:bg-gray-300"
                        >
                          <CiSearch className="w-6 h-6" />
                        </div>
                      )}

                      {open && (
                        <div className="relative">
                          <input
                            type="text"
                            ref={inputRef}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            autoFocus
                            className="rounded-full px-10 py-2 bg-[#D9D9D9] ring-2 ring-[#D9D9D9] 
                                                        focus:outline-none focus:ring-(--primary) transition-shadow pr-10"
                            placeholder="Search..."
                          />

                          <CiSearch className="absolute top-[10px] left-3 w-5 h-5 text-gray-600" />

                          {text && (
                            <div className="  ">
                              <RxCrossCircled
                                onClick={() => {
                                  setText("");
                                  inputRef.current?.focus();
                                }}
                                className="absolute top-[10px] hover:scale-[1.2] transition transition-all duration-200 right-3 w-5 h-5 text-gray-700 cursor-pointer hover:text-black "
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div> */}
              <div className="relative">
                <button
                  onClick={handleLanguageToggle}
                  className="px-3 py-2 cursor-pointer text-white rounded-full transition-colors flex items-center gap-1 buttonclasscss"
                >
                  {language === "en" ? (
                    <>
                      <CiGlobe className="w-6 h-6" />
                      عربي
                    </>
                  ) : (
                    <>
                      En
                      <CiGlobe className="w-6 h-6" />
                    </>
                  )}
                </button>
              </div>
              {/* Voice Command Button */}
              <VoiceCommandButtonCompact
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                transcript={transcript}
                error={error}
              />
            </>
          ) : (
            <></>
          )}
          {isLoggedIn ? (
            // <>
            //   {" "}
            //   {user?.userData?.user?.role === "Admin" ? (
            //     <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 border border-[#07788C]">
            //       <img
            //         src={
            //           user?.profile?.avatar
            //             ? `${baseUrl}${user.profile.avatar}`
            //             : "/images/default-thumbnail.png"
            //         }
            //         alt={tx("navbar.avatarAlt")}
            //         className="w-full h-full object-cover rounded-full"
            //       />
            //     </div>
            //   ) : (
            //     <>
            //       {isWarning && (
            //         <div className="px-3 py-1 bg-red-100 text-red-700 rounded-lg font-semibold  text-red-500">
            //           🔒 {tx("navbar.autoLogout", { seconds: remainingTime })}
            //         </div>
            //       )}

            //       <div>
            //         <div className="cursor-pointer">
            //           <IoIosNotificationsOutline className="w-5 h-5" />
            //         </div>
            //       </div>

            //       <div className="w-[1px] h-[20px] bg-gray-400"></div>
            //       <div className="flex items-center gap-2">
            //         <div className="">
            //           <MdOutlineAccessTime className="w-6 h-6 text-(--primary-red)" />
            //         </div>
            //         <div className="">
            //           {user?.userData?.lastLoginTime
            //             ? (() => {
            //                 const dt = convertUtcToLocal(
            //                   user.userData.lastLoginTime,
            //                 );

            //                 const [date, ...timeParts] = dt.split(" ");
            //                 const time = timeParts.join(" ");

            //                 return (
            //                   <>
            //                     <div className="text-xs text-black">
            //                       Last Login Time
            //                     </div>
            //                     <div className="text-[12px]">{time}</div>
            //                   </>
            //                 );
            //               })()
            //             : ""}
            //         </div>
            //       </div>

            //       <div className="w-[1px] h-[20px] bg-gray-400"></div>
            //       <div className="flex items-center gap-2">
            //         <div className="flex items-center gap-2">
            //           <div className="">
            //             <FaRegHospital className="w-6 h-6 text-(--primary-red)" />
            //           </div>
            //           <div className="">
            //             <p className="text-xs font-semibold text-black">
            //               Entity:
            //             </p>
            //             <p className="text-[10px]">
            //               {user?.userData?.user?.entityName}
            //             </p>
            //           </div>
            //         </div>

            //         <div className="w-[1px] h-[20px] bg-gray-400"></div>
            //         <div className="flex items-center gap-2">
            //           <div className="">
            //             <PiHospitalBold className="w-6 h-6 text-(--primary-red)" />
            //           </div>
            //           <div className="">
            //             <p className="text-xs font-semibold text-black">
            //               Tenant:
            //             </p>
            //             <p className="text-[10px]">
            //               {user?.userData?.user?.tenantName}
            //             </p>
            //           </div>
            //         </div>
            //       </div>
            //       <div className="w-[1px] h-[20px] bg-gray-400"></div>

            //       <div className="flex gap-2 items-center">
            //         <div className="">
            //           <p className="text-sm">
            //             {user?.userData?.user?.firstname}
            //           </p>
            //           <p className="text-[9px]">{user?.userData?.user?.role}</p>
            //         </div>
            //         <DropdownMenu>
            //           <DropdownMenuTrigger asChild>
            //             <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 border border-(--primary-red) cursor-pointer relative">
            //               <img
            //                 src={
            //                   user?.profile?.avatar
            //                     ? `${baseUrl}${user.profile.avatar}`
            //                     : "/images/default-thumbnail.png"
            //                 }
            //                 alt={tx("navbar.avatarAlt")}
            //                 className="w-full h-full object-cover rounded-full"
            //               />

            //               <div
            //                 className={`absolute top-0 end-0 w-2 h-2 ${isWarning ? "bg-red-500" : "bg-green-500"}  rounded-full`}
            //               ></div>
            //             </div>
            //           </DropdownMenuTrigger>

            //           <DropdownMenuContent className="w-48" align="end">
            //             <div className="text-center flex flex-col items-center justify-center py-3 border rounded-lg bg-[#446885] text-white m-1 overflow-hidden">
            //               <img
            //                 src={
            //                   user?.profile?.avatar
            //                     ? `${baseUrl}${user.profile.avatar}`
            //                     : "/images/default-thumbnail.png"
            //                 }
            //                 alt={tx("navbar.avatarAlt")}
            //                 className="object-cover rounded-full cursor-pointer w-10 h-10 border border-white "
            //               />
            //               <DropdownMenuLabel
            //                 className="mx-3 mt-1 truncate w-full max-w-[180px]"
            //                 title={user?.userData?.user?.firstname}
            //               >
            //                 {user?.userData?.user?.firstname} <br />
            //                 Role: <strong> {user?.userData?.user?.role}</strong>
            //               </DropdownMenuLabel>
            //             </div>
            //             {/* <DropdownMenuSeparator /> */}
            //             {/* <DropdownMenuItem>Profile</DropdownMenuItem>
            //             <DropdownMenuItem>Settings</DropdownMenuItem> */}
            //             <DropdownMenuSeparator />
            //             <DropdownMenuItem
            //               className="cursor-pointer data-[highlighted]:bg-[#FFD4D5]
            //                                             data-[highlighted]:text-[var(--sideButtonbg-color)]"
            //               onClick={handleLogout}
            //             >
            //               {language === "en" ? (
            //                 <BiLogOutCircle className="w-4 h-4 data-[highlighted]:text-[var(--sideButtonbg-color)]" />
            //               ) : (
            //                 <AiOutlineLogout className="w-4 h-4 data-[highlighted]:text-[var(--sideButtonbg-color)]" />
            //               )}
            //               {language === "en" ? "Log out" : "تسجيل الخروج"}
            //             </DropdownMenuItem>
            //           </DropdownMenuContent>
            //         </DropdownMenu>
            //       </div>
            //     </>
            //   )}
            // </>
            <>
              {isWarning && (
                <div className="px-3 py-1 bg-red-100 text-red-700 rounded-lg font-semibold  text-red-500">
                  🔒 {tx("navbar.autoLogout", { seconds: remainingTime })}
                </div>
              )}

              <div>
                <div className="cursor-pointer">
                  <IoIosNotificationsOutline className="w-5 h-5" />
                </div>
              </div>

              <div className="w-[1px] h-[20px] bg-gray-400"></div>
              <div className="flex items-center gap-2">
                <div className="">
                  <MdOutlineAccessTime className="w-6 h-6 text-(--primary-red)" />
                </div>
                <div className="">
                  {user?.userData?.lastLoginTime
                    ? (() => {
                        const dt = convertUtcToLocal(
                          user.userData.lastLoginTime
                        );

                        const [date, ...timeParts] = dt.split(" ");
                        const time = timeParts.join(" ");

                        return (
                          <>
                            <div className="text-xs text-black">
                              {tx("navbar.lastLogin")}
                            </div>
                            <div className="text-[12px]">{time}</div>
                          </>
                        );
                      })()
                    : ""}
                </div>
              </div>

              <div className="w-[1px] h-[20px] bg-gray-400"></div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <div className="">
                    <FaRegHospital className="w-6 h-6 text-(--primary-red)" />
                  </div>
                  <div className="">
                    <p className="text-xs font-semibold text-black">{tx("navbar.entity")}</p>
                    <p className="text-[10px]">
                      {user?.userData?.user?.entityName}
                    </p>
                  </div>
                </div>

                <div className="w-[1px] h-[20px] bg-gray-400"></div>
                <div className="flex items-center gap-2">
                  <div className="">
                    <PiHospitalBold className="w-6 h-6 text-(--primary-red)" />
                  </div>
                  <div className="">
                    <p className="text-xs font-semibold text-black">{tx("navbar.tenant")}</p>
                    <p className="text-[10px]">
                      {user?.userData?.user?.tenantName}
                    </p>
                  </div>
                </div>
              </div>
              <div className="w-[1px] h-[20px] bg-gray-400"></div>

              <div className="flex gap-2 items-center">
                <div className="">
                  <p className="text-sm">{user?.userData?.user?.firstname}</p>
                  <p className="text-[9px]">{user?.userData?.user?.role}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 border border-(--primary-red) cursor-pointer relative">
                      <img
                        src={
                          user?.profile?.avatar
                            ? `${baseUrl}${user.profile.avatar}`
                            : "/images/default-thumbnail.png"
                        }
                        alt={tx("navbar.avatarAlt")}
                        className="w-full h-full object-cover rounded-full"
                      />

                      <div
                        className={`absolute top-0 end-0 w-2 h-2 ${
                          isWarning ? "bg-red-500" : "bg-green-500"
                        }  rounded-full`}
                      ></div>
                    </div>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent className="w-48" align="end">
                    <div className="text-center flex flex-col items-center justify-center py-3 border rounded-lg bg-[#446885] text-white m-1 overflow-hidden">
                      <img
                        src={
                          user?.profile?.avatar
                            ? `${baseUrl}${user.profile.avatar}`
                            : "/images/default-thumbnail.png"
                        }
                        alt={tx("navbar.avatarAlt")}
                        className="object-cover rounded-full cursor-pointer w-10 h-10 border border-white "
                      />
                      <DropdownMenuLabel
                        className="mx-3 mt-1 truncate w-full max-w-[180px]"
                        title={user?.userData?.user?.firstname}
                      >
                        {user?.userData?.user?.firstname} <br />
                        {tx("navbar.role")} <strong> {user?.userData?.user?.role}</strong>
                      </DropdownMenuLabel>
                    </div>
                    {/* <DropdownMenuSeparator /> */}
                    {/* <DropdownMenuItem>Profile</DropdownMenuItem>
                        <DropdownMenuItem>Settings</DropdownMenuItem> */}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="cursor-pointer data-[highlighted]:bg-[#FFD4D5]
                                                        data-[highlighted]:text-[var(--sideButtonbg-color)]"
                      onClick={handleLogout}
                    >
                      {language === "en" ? (
                        <BiLogOutCircle className="w-4 h-4 data-[highlighted]:text-[var(--sideButtonbg-color)]" />
                      ) : (
                        <AiOutlineLogout className="w-4 h-4 data-[highlighted]:text-[var(--sideButtonbg-color)]" />
                      )}
                      {tx("navbar.logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </>
          ) : (
            <></>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden ">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden mt-4   space-y-2 text-start"
        >
          {isLoggedIn ? (
            <>
              <div className="px-4">
                <Link
                  href={
                    user?.userData?.user?.role === "Admin"
                      ? "/superAdmin"
                      : "/dashboard"
                  }
                  className="block  py-2 hover:bg-gray-100 rounded"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {user?.userData?.user?.role === "Admin"
                    ? tx("navbar.adminDashboard")
                    : tx("navbar.dashboard")}
                </Link>
                {/* <button
                                    onClick={handleLogout}
                                    className=" text-white bg-red-500 hover:bg-red-600 px-4 py-2 cursor-pointer rounded"
                                >
                                    {t.logout}
                                </button> */}
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="block px-4 py-2 hover:bg-gray-100 rounded"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {tx("navbar.login")}
            </Link>
          )}

          <div className="px-4">
            <button
              onClick={() => handleLanguageToggle()}
              className="w-full transition px-2 py-2 cursor-pointer text-white buttonclasscss rounded-lg transition-colors flex justify-center gap-2"
            >
              {language === "en" ? (
                <>
                  <CiGlobe className="w-6 h-6" />
                  عربي
                </>
              ) : (
                <>
                  En
                  <CiGlobe className="w-6 h-6" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
