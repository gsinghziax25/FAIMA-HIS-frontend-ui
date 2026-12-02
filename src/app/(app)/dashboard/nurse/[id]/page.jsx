"use client";
import { useState, use } from "react";
import Link from "next/link";
import { RxCross2 } from "react-icons/rx";
import { MdOutlinePrint } from "react-icons/md";
import DataTable from "@/components/reuseableComponents/DataTable";
import { QRCode } from "react-qr-code";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const PatientDetailPage = ({ params }) => {
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const { id } = use(params);
  const [qrValue, setQrValue] = useState(generateRandomString());

  function generateRandomString(length = 10) {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // You can fetch patient data from API or local array
  const nowLabel = new Date().toLocaleString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const patientData = [
    {
      id: 1,
      name: "John Doe",
      age: 32,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 2,
      name: "Rita Sharma",
      age: 28,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
    {
      id: 3,
      name: "Arjun Patel",
      age: 45,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 4,
      name: "Priya Singh",
      age: 36,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
    {
      id: 5,
      name: "Mohit Verma",
      age: 39,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 6,
      name: "Neha Gupta",
      age: 29,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
    {
      id: 7,
      name: "Vikas Rao",
      age: 41,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 8,
      name: "Deepak Mehta",
      age: 50,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
    {
      id: 9,
      name: "Anjali Das",
      age: 35,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 10,
      name: "Sameer Khan",
      age: 27,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
    {
      id: 11,
      name: "Rohit Yadav",
      age: 33,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 12,
      name: "Kavita Joshi",
      age: 42,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
    {
      id: 13,
      name: "Harish Nair",
      age: 38,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "pending",
    },
    {
      id: 14,
      name: "Sonal Kapoor",
      age: 31,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
      status: "complete",
    },
  ];

  const patient = patientData.find((p) => p.id === parseInt(id));

  if (!patient) {
    return <div>{t("nurse.detail.notFound")}</div>;
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="mt-5 flex items-center justify-between pb-4 border-b border-gray-200 mb-3">
        <div className="text-2xl">{t("nurse.detail.title")}</div>
        <div className="">
          <Link href="/dashboard/nurse" className="">
            <RxCross2
              className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full p-1"
              aria-label={t("common.close")}
            />
          </Link>
        </div>
      </div>

      <div className="mt-5 flex flex-col lg:flex-row gap-5 items-start ">
        <div className="mt-2 bg-gray-100 w-full lg:w-[40%] ">
          <div className=" flex flex-col items-center  p-8 pb-0">
            <img
              src="/images/default-thumbnail.png"
              className="w-20 h-20 rounded-full border border-[#162B40]"
              alt={t("nurse.detail.photoAlt")}
            />
            <h1 className="text-2xl font-medium mb-2 mt-3">{patient.name}</h1>
            <p>
              <bdi>#{patient.id}</bdi>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6  px-8">
            <div>
              <strong>{t("nurse.detail.labels.age")}:</strong> <bdi>{patient.age}</bdi>
            </div>
            <div>
              <strong>{t("nurse.detail.labels.gender")}:</strong> {t(`nurse.gender.${keySlug(patient.gender)}`, { defaultValue: patient.gender })}
            </div>
            <div>
              <strong>{t("nurse.detail.labels.roomNo")}:</strong> {patient.room}
            </div>
            <div>
              <strong>{t("nurse.detail.labels.consultantDoctor")}:</strong> {patient.doctor}
            </div>
            <div>
              <strong>{t("nurse.detail.labels.date")}:</strong> <bdi>{patient.date}</bdi>
            </div>
            <div>
              <strong>{t("nurse.detail.labels.diagnose")}:</strong> {patient.diagnose}
            </div>
          </div>
          <div className="flex flex-col items-center gap-4 my-8">
            <QRCode value={qrValue} size={200} />
          </div>
          <div className="mt-5 bg-gray-300  p-8 ">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div>
                <strong>{t("nurse.detail.labels.allergies")}:</strong> {patient.allergies}
              </div>
              <div>
                <strong>{t("nurse.detail.labels.remark")}:</strong> {patient.remark}
              </div>
              <div>
                <strong>{t("nurse.detail.labels.tap")}:</strong> {patient.tap}
              </div>
              <div>
                <strong>{t("nurse.detail.labels.tpaId")}:</strong> <bdi>{patient.tpa_id}</bdi>
              </div>
              <div>
                <strong>{t("nurse.detail.labels.tapValidity")}:</strong> <bdi>{patient.tap_validity}</bdi>
              </div>
              <div>
                <strong>{t("nurse.detail.labels.nationalId")}:</strong> <bdi>{patient.national_id}</bdi>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full mt-2 lg:w-[60%]">
          <div className="pb-4 border-b border-gray-200 mb-3 flex items-center justify-between ">
            <div className="text-xl">{t("nurse.detail.patientInfo")}</div>
            <div className="">
              <MdOutlinePrint className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full p-1 cursor-pointer" />
            </div>
          </div>

          <div className="mt-6">
            <div className="text-xl">{t("nurse.detail.symptoms")}</div>
            <p className="mt-3 text-[#747474]">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sunt
              eaque numquam animi, rem quis porro possimus atque quibusdam totam
              neque accusantium voluptate exercitationem dolores fugiat, minus,
              in tempore. Nesciunt, esse. Dolorum possimus, tenetur cum
              doloremque velit minus{" "}
            </p>
          </div>

          <div className="mt-6">
            <div className="text-xl">{t("nurse.detail.diagnosis")}</div>
            <p className="mt-3 text-[#747474]">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sunt
              eaque numquam animi, rem quis porro possimus atque quibusdam totam
              neque accusantium voluptate exercitationem dolores fugiat, minus,
              in tempore. Nesciunt, esse. Dolorum possimus, tenetur rem s neque
              sequi cum doloremque velit minus{" "}
            </p>
          </div>
          <div className="mt-6">
            <div className="text-xl">{t("nurse.detail.medicines")}</div>
            <p className="mt-3 text-[#747474]">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. <br />
              Sunt eaque numquam animi, rem quis porro possimus atque quibusdam
              totam neque exercitationem . <br />
              Dolorum possimus, tenetur rem vel nulla ea sint earum, eveniet
              ducimus omnis natus neque sequi cum doloremque velit minus{" "}
            </p>
          </div>
          <div className="mt-6">
            <div className="text-xl">{t("common.notes")}</div>
            <p className="mt-3 text-[#747474]">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sunt
              eaque numquam animi, rem quis porro possimus atque quibusdam totam
              neque accusantium voluptate exercitationem dolores fugiat, minus,
              in tempore. Nesciunt, esse. Dolorum possimus, tenetur rem vel
              nulla ea sint earum, eveniet ducimus omnis natus neque sequi cum
              doloremque velit minus{" "}
            </p>
          </div>

          <div className="mt-6">
            <div className="text-xl flex items-center gap-2">
              {t("nurse.detail.status")}:{" "}
              <p
                className={`text-[#747474] ${patient.status === "Completed" ? "text-green-400" : "text-red-400"} `}
              >
                {t(`nurse.status.${keySlug(patient.status)}`, {
                  defaultValue: patient.status,
                })}{" "}
              </p>{" "}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailPage;
