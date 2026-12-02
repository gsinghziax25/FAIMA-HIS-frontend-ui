"use client";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { FaUser, FaPhone, FaPlus } from "react-icons/fa";
import { FaRegCalendarAlt, FaRegCalendarPlus } from "react-icons/fa";
import { FiDroplet, FiEdit, FiMail } from "react-icons/fi";
import { BsGenderMale, BsHeartPulse } from "react-icons/bs";
import { MdOutlineBloodtype } from "react-icons/md";
import { FaTemperatureEmpty } from "react-icons/fa6";
import { TbTimeline } from "react-icons/tb";
import { RiWeightLine, RiRadioLine, RiDeleteBin6Line } from "react-icons/ri";
import { LuUserCog, LuScrollText } from "react-icons/lu";
import { PiCalendarStar } from "react-icons/pi";
import { IoMdMale } from "react-icons/io";
import { FaRegEnvelope } from "react-icons/fa";
import {
  InfoCard,
  SectionHeader,
  VitalRow,
} from "../constants";
import { use, useState } from "react";
import { useAppointmentByIdQuery } from "@/features/api/appointmentApi";
import { usePatientByIdQuery } from "@/features/api/patientApi";
import { formatDob } from "../../opdNurse/add/constants";
import Modal from "@/components/reuseableComponents/Modal";
import MedicalHistoryModal from "./Modals/medicalHistoryModal";
import PresentnessModal from "./Modals/presentnessModal";
import DiagnosedModal from "./Modals/diagnosedModal";
import PrescriptionModal from "./Modals/prescriptionModal";
import InvestigationModal from "./Modals/investigationModal";
import RadiologyModal from "./Modals/radiologyModal";
import FollowUpModal from "./Modals/followUpModal";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";
// import InfoCard from "@/components/reuseableComponents/InfoCard";

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function OpdPatientDetailPage({ params }) {
  const { id } = use(params);
  const t = useT("opd");
  const fmt = useLocaleFormat();
  const [isModalOpen, setIsModalOpen] = useState({
    medicalHistoryModal: false,
    presentnessModal: false,
    diagnosedModal: false,
    prescriptionModal: false,
    investigationModal: false,
    radiologyModal: false,
    followUpModal: false,
  });
  const { data: appointmentData } = useAppointmentByIdQuery(id);
  const patientId = appointmentData?.patientId;
  const { data: patientData } = usePatientByIdQuery(patientId, {
    skip: !patientId,
  });

  const patient = patientData?.data;
  console.log(patient);
  const fullName =
    `${patient?.title ?? ""} ${patient?.patientName ?? ""} ${patient?.patientMiddleName ?? ""} ${patient?.patientLastName ?? ""}`
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase());

  // Gender is stored as a number (0 Male / 1 Female / 2 Others); only the label is translated.
  const genderLabel = (g) => {
    if (g === 0) return t("consultView.page.gender.male");
    if (g === 1) return t("consultView.page.gender.female");
    if (g === 2) return t("consultView.page.gender.others");
    return "-";
  };

  // Sample values shown on this screen until the real clinical data is wired in.
  const sampleDate = (y, m, d) =>
    fmt.date(new Date(y, m - 1, d, 12).toISOString());
  const sampleDateTime = `${sampleDate(2025, 12, 24)}${
    fmt.lang === "ar" ? "،" : ","
  } ${new Date(2025, 11, 24, 16, 15).toLocaleTimeString(timeLocale(fmt.lang), {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}`;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-15 md:mt-18 pt-4 w-full">
      {/* Back */}
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/opdDoctor"
          className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform ltr:group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:rotate-180 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      {/* Page Title */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
        <div className="text-xl font-bold text-gray-800">{t("consultView.page.title")}</div>
      </div>

      <div className="mt-6 rounded-lg bg-white pb-5">
        <div
          className="bg-(--primary-hover) text-white py-6 px-6 rounded-t-lg flex flex-col lg:flex-row items-center
                 justify-between lg:justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-full p-3 flex-shrink-0">
              <FaUser className="w-10 h-10 text-red-600" />
            </div>
            <div>
              <h1 className="text-base font-semibold">{fullName}</h1>
              <p className="text-xs text-white/80">
                <bdi>#ID958</bdi>
              </p>
              <div className="text-xs text-white mt-3 flex flex-col lg:flex-row items-start lg:items-center gap-2 font-medium">
                <div className="flex items-center gap-2">
                  <FaPhone className="w-3 h-3" />
                  <bdi>{patient?.contactNumber}</bdi>
                </div>
                <span className="lg:block hidden opacity-50">|</span>
                <div className="flex items-center gap-2">
                  <FaRegCalendarAlt className="w-3 h-3" />
                  {t("consultView.page.lastVisited", {
                    date: sampleDate(2025, 12, 12),
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Basic Info Row ── */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex flex-col md:flex-row text-sm gap-3">
            {[
              {
                icon: FaRegCalendarAlt,
                label: t("consultView.page.basic.dob"),
                val: formatDob(patient?.dob || "--", fmt.lang),
              },
              {
                icon: FiDroplet,
                label: t("consultView.page.basic.bloodGroup"),
                val: patient?.bloodGroup || "--",
              },
              {
                icon: BsGenderMale,
                label: t("consultView.page.basic.gender"),
                val: genderLabel(patient?.gender ?? "--"),
              },
              {
                icon: FiMail,
                label: t("consultView.page.basic.email"),
                val: <bdi>{patient?.emailId}</bdi>,
              },
            ].map(({ icon: Icon, label, val }) => (
              <div
                key={label}
                className="p-3 border border-[#E5E5E5] rounded-lg w-full flex items-center gap-2"
              >
                <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F5F5F5] flex-shrink-0">
                  <Icon className="text-base text-red-500" />
                </div>
                <div>
                  <p className="font-normal">{label}</p>
                  <p className="text-xs text-[#747474]">{val}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col xl:flex-row items-start gap-4 p-4">
          {/* ── LEFT COLUMN ── */}
          <div className="flex flex-col gap-4 w-full xl:w-1/2">
            {/* Vital Signs */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 p-4 border-b border-gray-200">
                <MdOutlineBloodtype className="w-4 h-4 text-red-500" />
                <h1 className="md:text-xl text-lg font-semibold flex items-center gap-2">
                  {t("consultView.page.vitals.title")}
                </h1>
              </div>
              <div className="px-4 py-1">
                <VitalRow
                  icon={MdOutlineBloodtype}
                  title={t("consultView.page.vitals.bloodPressure")}
                  value={<bdi>100/67 mmHg</bdi>}
                  dotColor="#22c55e"
                />
                <VitalRow
                  icon={BsHeartPulse}
                  title={t("consultView.page.vitals.heartRate")}
                  value={<bdi>89 Bpm</bdi>}
                  dotColor="#f97316"
                />
                <VitalRow
                  icon={MdOutlineBloodtype}
                  title={t("consultView.page.vitals.spo2")}
                  value={<bdi>98 %</bdi>}
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaTemperatureEmpty}
                  title={t("consultView.page.vitals.temperature")}
                  value={<bdi>101 C</bdi>}
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={TbTimeline}
                  title={t("consultView.page.vitals.respiratoryRate")}
                  value={<bdi>24 rpm</bdi>}
                  dotColor="#f97316"
                />
                <VitalRow
                  icon={RiWeightLine}
                  title={t("consultView.page.vitals.weight")}
                  value={<bdi>100 kg</bdi>}
                  dotColor="#6b7280"
                />
              </div>
            </div>

            {/* Social History */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 p-4 border-b border-gray-200">
                <LuUserCog className="w-4 h-4 text-red-500" />

                <h1 className="md:text-xl text-lg font-semibold flex items-center gap-2">
                  {t("consultView.page.social.title")}
                </h1>
              </div>
              <div className="px-4 py-1">
                <VitalRow
                  icon={PiCalendarStar}
                  title={t("consultView.page.social.smoking")}
                  value="No"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={MdOutlineBloodtype}
                  title={t("consultView.page.social.smokingStatus")}
                  value="Never"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={IoMdMale}
                  title={t("consultView.page.social.alcohol")}
                  value="No"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.alcoholFrequency")}
                  value="Daily / Weekly / Monthly"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.exercise")}
                  value="None"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.diet")}
                  value="Vegetarian"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.occupation")}
                  value="Business"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.maritalStatus")}
                  value="Single"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.livingSituation")}
                  value="With Family"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.social.packYears")}
                  value={<bdi>5</bdi>}
                  dotColor="#6b7280"
                />
              </div>
            </div>

            {/* Physical Examination */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 p-4 border-b border-gray-200">
                <LuUserCog className="w-4 h-4 text-red-500" />
                <h1 className="md:text-xl text-lg font-semibold flex items-center gap-2">
                  {t("consultView.page.exam.title")}
                </h1>
              </div>
              <div className="px-4 py-1">
                <VitalRow
                  icon={MdOutlineBloodtype}
                  title={t("consultView.page.exam.assessmentType")}
                  value="Blood Pressure"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={BsHeartPulse}
                  title={t("consultView.page.exam.findings")}
                  value="Heart sounds normal"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={MdOutlineBloodtype}
                  title={t("consultView.page.exam.isNormal")}
                  value="Yes"
                  dotColor="#22c55e"
                />
                <VitalRow
                  icon={TbTimeline}
                  title={t("consultView.page.exam.abnormalFindings")}
                  value="Crepitations present in ..."
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={RiWeightLine}
                  title={t("consultView.page.exam.examinedBy")}
                  value="Doctor / Nurse Name"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegCalendarAlt}
                  title={t("consultView.page.exam.examinationTime")}
                  value={sampleDateTime}
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={RiWeightLine}
                  title={t("consultView.page.exam.isActive")}
                  value="Yes / No"
                  dotColor="#6b7280"
                />
              </div>
            </div>

            {/* Allergy */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 p-4 border-b border-gray-200">
                <LuUserCog className="w-4 h-4 text-red-500" />
                <h1 className="md:text-xl text-lg font-semibold flex items-center gap-2">
                  {t("consultView.page.allergy.title")}
                </h1>
              </div>
              <div className="px-4 py-1">
                <VitalRow
                  icon={PiCalendarStar}
                  title={t("consultView.page.allergy.allergenName")}
                  value="Dust, Pollen"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={MdOutlineBloodtype}
                  title={t("consultView.page.allergy.allergenType")}
                  value="Drug / Food / Environmental"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.allergy.reaction")}
                  value="Rash / Itching / Swelling"
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.allergy.severity")}
                  value="Mild"
                  dotColor="#f97316"
                />
                <VitalRow
                  icon={FaRegCalendarAlt}
                  title={t("consultView.page.allergy.onsetDate")}
                  value={sampleDate(2025, 1, 24)}
                  dotColor="#6b7280"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.allergy.verificationStatus")}
                  value="Clinically Verified"
                  dotColor="#22c55e"
                />
                <VitalRow
                  icon={FaRegEnvelope}
                  title={t("consultView.page.allergy.isActive")}
                  value="Yes"
                  dotColor="#22c55e"
                />
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="flex flex-col gap-4 w-full xl:w-1/2">
            {/* Medical History */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <SectionHeader
                icon={FaRegCalendarPlus}
                title={t("consultView.page.history.title")}
                onAdd={() =>
                  setIsModalOpen((prev) => ({
                    ...prev,
                    medicalHistoryModal: true,
                  }))
                }
              />
              <div className="p-4">
                <div className="flex flex-col gap-3">
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title={t("consultView.page.history.proceduresSurgeries")}
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title={t("consultView.page.history.allergies")}
                    value="Dust Pollen · Drug · Aspirin"
                    arrow
                  />
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title={t("consultView.page.history.medications")}
                    value={<bdi>Aspirin 500mg Ibuprofen</bdi>}
                    arrow
                  />
                </div>
              </div>
            </div>

            {/* Presentness */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <SectionHeader
                icon={LuScrollText}
                title={t("consultView.page.presentness")}
                onAdd={() =>
                  setIsModalOpen((prev) => ({
                    ...prev,
                    presentnessModal: true,
                  }))
                }
              />
              <div className="p-4">
                <div className="flex flex-col gap-3">
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Symptom 1"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Symptom 2"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                </div>
              </div>
            </div>

            {/* Diagnosed */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <SectionHeader
                icon={LuScrollText}
                title={t("consultView.page.diagnosed")}
                onAdd={() =>
                  setIsModalOpen((prev) => ({
                    ...prev,
                    diagnosedModal: true,
                  }))
                }
              />
              <div className="p-4">
                <div className="flex flex-col gap-3">
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Diagnosed 1"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Diagnosed 2"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                </div>
              </div>
            </div>

            {/* Prescription */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <SectionHeader
                icon={LuScrollText}
                title={t("consultView.page.prescription")}
                onAdd={() =>
                  setIsModalOpen((prev) => ({
                    ...prev,
                    prescriptionModal: true,
                  }))
                }
              />
              <div className="p-4">
                <div className="flex flex-col gap-3">
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Medicine 1"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Medicine 2"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                  <InfoCard
                    icon={MdOutlineBloodtype}
                    title="Medicine 3"
                    value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                    arrow
                  />
                </div>
              </div>
            </div>

            {/* Investigation */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <SectionHeader
                icon={LuScrollText}
                title={t("consultView.page.investigation")}
                onAdd={false}
              />
              <div className="p-4 flex flex-col gap-4">
                {/* Lab */}
                <div className="border border-gray-200 rounded-lg">
                  <SectionHeader
                    icon={LuScrollText}
                    title={t("consultView.page.lab")}
                    onAdd={() =>
                      setIsModalOpen((prev) => ({
                        ...prev,
                        investigationModal: true,
                      }))
                    }
                  />
                  <div className="p-4 flex flex-col gap-3">
                    <InfoCard
                      icon={MdOutlineBloodtype}
                      title="Test 1"
                      value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                      arrow
                    />
                    <InfoCard
                      icon={MdOutlineBloodtype}
                      title="Test 2"
                      value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                      arrow
                    />
                    <InfoCard
                      icon={MdOutlineBloodtype}
                      title="Test 3"
                      value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                      arrow
                    />
                  </div>
                </div>

                {/* Radiology */}
                <div className="border border-gray-200 rounded-lg">
                  <SectionHeader
                    icon={RiRadioLine}
                    title={t("consultView.page.radiology")}
                    onAdd={() =>
                      setIsModalOpen((prev) => ({
                        ...prev,
                        radiologyModal: true,
                      }))
                    }
                  />
                  <div className="p-4 flex flex-col gap-3">
                    <InfoCard
                      icon={MdOutlineBloodtype}
                      title={t("consultView.page.xray")}
                      value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                      arrow
                    />
                    <InfoCard
                      icon={MdOutlineBloodtype}
                      title={t("consultView.page.usg")}
                      value="Lorem ipsum dolor sit amet, consectetuer adipiscing elit..."
                      arrow
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Follow-up ── */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg mt-5 mb-5 mx-4">
          <div className="flex items-center justify-between border-b border-gray-200 p-6">
            <h1 className="md:text-xl text-lg font-semibold flex items-center gap-2">
              <LuScrollText className="w-4 h-4 text-red-500" />
              {t("consultView.page.followUp.title")}
            </h1>
            <button
              className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
              onClick={() =>
                setIsModalOpen((prev) => ({
                  ...prev,
                  followUpModal: true,
                }))
              }
            >
              <FaPlus className="w-3 h-3" />
              {t("common.add")}
            </button>
          </div>
          <div className="p-4">
            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    style={{ backgroundColor: "#446986" }}
                    className="text-white"
                  >
                    <th className="text-start p-3 font-medium">
                      {t("consultView.page.followUp.reason")} ↑
                    </th>
                    <th className="text-start p-3 font-medium">
                      {t("consultView.page.followUp.date")} ↑
                    </th>
                    <th className="text-start p-3 font-medium">
                      {t("consultView.page.followUp.instructions")} ↑
                    </th>
                    <th className="text-start p-3 font-medium">
                      {t("consultView.page.followUp.status")} ↑
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="p-3 text-gray-700">Follow-up check...</td>
                    <td className="p-3 text-gray-500">{sampleDate(2025, 12, 25)}</td>
                    <td className="p-3 text-gray-500">Take rest...</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">
                        Follow up
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen?.medicalHistoryModal && (
        <Modal
          title={t("consultView.page.modalTitles.medicalHistory", {
            item: t("consultView.page.history.proceduresSurgeries"),
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              medicalHistoryModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-[22px] !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <MedicalHistoryModal />
        </Modal>
      )}
      {isModalOpen?.presentnessModal && (
        <Modal
          title={t("consultView.page.modalTitles.presentness", {
            item: "Symptoms 1",
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              presentnessModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-[22px] !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <PresentnessModal />
        </Modal>
      )}
      {isModalOpen?.diagnosedModal && (
        <Modal
          title={t("consultView.page.modalTitles.diagnosed", {
            item: "Diagnosed 1",
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              diagnosedModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-[22px] !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <DiagnosedModal />
        </Modal>
      )}
      {isModalOpen?.prescriptionModal && (
        <Modal
          title={t("consultView.page.modalTitles.prescription", {
            item: "Medicine 1",
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              prescriptionModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-[22px] !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <PrescriptionModal />
        </Modal>
      )}
      {isModalOpen?.investigationModal && (
        <Modal
          title={t("consultView.page.modalTitles.lab", {
            item: "Test 1",
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              investigationModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-[22px] !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <InvestigationModal />
        </Modal>
      )}
      {isModalOpen?.radiologyModal && (
        <Modal
          title={t("consultView.page.modalTitles.radiology", {
            item: t("consultView.page.xray"),
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              radiologyModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-[22px] !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <RadiologyModal />
        </Modal>
      )}

      {isModalOpen?.followUpModal && (
        <Modal
          title={t("consultView.page.modalTitles.followUp", {
            item: "Lab Report",
          })}
          onClose={() =>
            setIsModalOpen((prev) => ({
              ...prev,
              followUpModal: false,
            }))
          }
          modalClass="max-w-[460px] sm:max-w-[620px] !p-0 rounded-2xl overflow-hidden"
          headerClass="bg-[#13263C] !text-white !px-5 !py-4 !mb-0 border-none"
          bodyClass="p-5"
          bgWhite={true}
        >
          <FollowUpModal />
        </Modal>
      )}
    </div>
  );
}
