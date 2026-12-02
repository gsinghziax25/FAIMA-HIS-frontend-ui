"use client";
import { useState, use } from "react";
import Link from "next/link";
import { RxCross2 } from "react-icons/rx";
import { MdOutlinePrint } from "react-icons/md";
import DataTable from "@/components/reuseableComponents/DataTable";
import { QRCode } from "react-qr-code";
import { useT } from "@/lib/i18n/useT";

const PatientDetailPage = ({ params }) => {
  const t = useT("dashboard");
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
  const patientData = [
    {
      id: 1,
      name: "John Doe",
      age: 32,
      gender: "Male",
      phone: "9876543210",
      guardian: "Jane Doe",
      address: "New Delhi",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 2,
      name: "Rita Sharma",
      age: 28,
      gender: "Female",
      phone: "9123456780",
      guardian: "Amit Sharma",
      address: "Mumbai",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 3,
      name: "Arjun Patel",
      age: 45,
      gender: "Male",
      phone: "9822112233",
      guardian: "Seema Patel",
      address: "Ahmedabad",
      dead: "Yes",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 4,
      name: "Priya Singh",
      age: 36,
      gender: "Female",
      phone: "9090909090",
      guardian: "Raj Singh",
      address: "Jaipur",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 5,
      name: "Mohit Verma",
      age: 39,
      gender: "Male",
      phone: "9812345678",
      guardian: "Sunita Verma",
      address: "Lucknow",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 6,
      name: "Neha Gupta",
      age: 29,
      gender: "Female",
      phone: "9876500000",
      guardian: "Vijay Gupta",
      address: "Chandigarh",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 7,
      name: "Vikas Rao",
      age: 41,
      gender: "Male",
      phone: "9812312312",
      guardian: "Kiran Rao",
      address: "Hyderabad",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 8,
      name: "Deepak Mehta",
      age: 50,
      gender: "Male",
      phone: "9898989898",
      guardian: "Sita Mehta",
      address: "Pune",
      dead: "Yes",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 9,
      name: "Anjali Das",
      age: 35,
      gender: "Female",
      phone: "9091919191",
      guardian: "Arun Das",
      address: "Kolkata",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 10,
      name: "Sameer Khan",
      age: 27,
      gender: "Male",
      phone: "9222222222",
      guardian: "Rehana Khan",
      address: "Bhopal",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 11,
      name: "Rohit Yadav",
      age: 33,
      gender: "Male",
      phone: "9111111111",
      guardian: "Suman Yadav",
      address: "Patna",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 12,
      name: "Kavita Joshi",
      age: 42,
      gender: "Female",
      phone: "9333333333",
      guardian: "Nilesh Joshi",
      address: "Indore",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 13,
      name: "Harish Nair",
      age: 38,
      gender: "Male",
      phone: "9444444444",
      guardian: "Rekha Nair",
      address: "Kochi",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 14,
      name: "Sonal Kapoor",
      age: 31,
      gender: "Female",
      phone: "9555555555",
      guardian: "Anil Kapoor",
      address: "Delhi",
      dead: "No",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
  ];

  const patient = patientData.find((p) => p.id === parseInt(id));

  if (!patient) {
    return <div>{t("allPatients.detail.notFound")}</div>;
  }
  // Example table columns and mock data
  const OPDColumns = [
    ["opd_no", "opdNo"],
    ["case_id", "caseId"],
    ["date", "date"],
    ["opd_checkup_id", "opdCheckupId"],
    ["doctor_name", "doctorName"],
    ["symptoms", "symptoms"],
    ["findings", "findings"],
  ].map(([accessor, key]) => ({
    header: t(`allPatients.detail.columns.${key}`),
    accessor,
  }));
  const OPDData = [
    {
      opd_no: 101,
      case_id: "C001",
      date: "2025-10-17",
      opd_checkup_id: "OPD1001",
      doctor_name: "Dr. A",
      symptoms: "Fever",
      findings: "Flu",
    },
    {
      opd_no: 102,
      case_id: "C002",
      date: "2025-10-18",
      opd_checkup_id: "OPD1002",
      doctor_name: "Dr. B",
      symptoms: "Cough",
      findings: "Cold",
    },
  ];

  const IPDColumns = [
    ["ipd_no", "ipdNo"],
    ["case_id", "caseId"],
    ["date", "date"],
    ["doctor_name", "doctorName"],
    ["symptoms", "symptoms"],
    ["findings", "findings"],
  ].map(([accessor, key]) => ({
    header: t(`allPatients.detail.columns.${key}`),
    accessor,
  }));
  const IPDData = [
    {
      ipd_no: 201,
      case_id: "IC001",
      date: "2025-10-15",
      doctor_name: "Dr. X",
      symptoms: "Chest Pain",
      findings: "Angina",
    },
  ];
  const RadiologyColumns = [
    ["bill_no", "billNo"],
    ["case_id", "caseId"],
    ["date", "date"],
    ["amount", "amount"],
    ["discount", "discount"],
    ["tax", "tax"],
    ["net_amount", "netAmount"],
    ["paid_amount", "paidAmount"],
    ["balance_amount", "balanceAmount"],
  ].map(([accessor, key]) => ({
    header: t(`allPatients.detail.columns.${key}`),
    accessor,
  }));
  const RadiologyData = [
    {
      bill_no: 301,
      case_id: "RC001",
      date: "2025-10-16",
      amount: "500",
      discount: 50,
      tax: 25,
      net_amount: 475,
      paid_amount: 475,
      balance_amount: 0,
    },
  ];

  const PathologyColumns = RadiologyColumns;
  const PathologyData = [
    {
      bill_no: 401,
      case_id: "PC001",
      date: "2025-10-16",
      amount: 200,
      discount: 20,
      tax: 10,
      net_amount: 190,
      paid_amount: 190,
      balance_amount: 0,
    },
  ];

  const PharmacyColumns = RadiologyColumns;
  const PharmacyData = [
    {
      bill_no: 501,
      case_id: "PHC001",
      date: "2025-10-17",
      amount: 150,
      discount: 0,
      tax: 15,
      net_amount: 165,
      paid_amount: 165,
      balance_amount: 0,
    },
  ];
  return (
    <div className="p-5">
      <div className="mt-5 flex items-center justify-between pb-4 border-b border-gray-200 mb-3">
        <div className="text-2xl">{t("allPatients.detail.title")}</div>
        <div className="">
          <Link
            href="/dashboard/allPatients"
            className=""
            aria-label={t("common.close")}
          >
            <RxCross2 className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full p-1" />
          </Link>
        </div>
      </div>

      <div className="mt-5 flex flex-col lg:flex-row gap-5 items-start ">
        <div className="mt-2 bg-gray-100 w-full lg:w-[40%] ">
          <div className=" flex flex-col items-center  p-8 pb-0">
            <img
              src="/images/default-thumbnail.png"
              className="w-20 h-20 rounded-full border border-[#162B40]"
              alt={t("allPatients.detail.photoAlt")}
            />
            <h1 className="text-2xl font-medium mb-2 mt-3">{patient.name}</h1>
            <p>
              <bdi>#{patient.id}</bdi>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6  px-8">
            <div>
              <strong>{t("allPatients.detail.fields.age")}:</strong> {patient.age}
            </div>
            <div>
              <strong>{t("allPatients.detail.fields.gender")}:</strong> {patient.gender}
            </div>
            <div>
              <strong>{t("allPatients.detail.fields.phone")}:</strong>{" "}
              <bdi>{patient.phone}</bdi>
            </div>
            <div>
              <strong>{t("allPatients.detail.fields.guardian")}:</strong> {patient.guardian}
            </div>
            <div>
              <strong>{t("allPatients.detail.fields.address")}:</strong> {patient.address}
            </div>
            <div>
              <strong>{t("allPatients.detail.fields.dead")}:</strong> {patient.dead}
            </div>
          </div>
          <div className="flex flex-col items-center gap-4 my-8">
            <QRCode value={qrValue} size={200} />
          </div>
          <div className="mt-5 bg-gray-300  p-8 ">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div>
                <strong>{t("allPatients.detail.fields.allergies")}:</strong> {patient.allergies}
              </div>
              <div>
                <strong>{t("allPatients.detail.fields.remark")}:</strong> {patient.remark}
              </div>
              <div>
                <strong>{t("allPatients.detail.fields.tap")}:</strong> {patient.tap}
              </div>
              <div>
                <strong>{t("allPatients.detail.fields.tpaId")}:</strong>{" "}
                <bdi>{patient.tpa_id}</bdi>
              </div>
              <div>
                <strong>{t("allPatients.detail.fields.tapValidity")}:</strong>{" "}
                <bdi>{patient.tap_validity}</bdi>
              </div>
              <div>
                <strong>{t("allPatients.detail.fields.nationalId")}:</strong>{" "}
                <bdi>{patient.national_id}</bdi>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full mt-2 lg:w-[60%]">
          <div className="pb-4 border-b border-gray-200 mb-3 flex items-center justify-between ">
            <div className="text-xl">{t("allPatients.detail.visitReport")}</div>
            <div className="">
              <MdOutlinePrint
                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full p-1 cursor-pointer"
                aria-label={t("common.print")}
              />
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-4 mt-8 text-2xl">{t("allPatients.detail.sections.opd")}</p>
            <div className="">
              <DataTable height="auto" columns={OPDColumns} data={OPDData} />
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-4 mt-8 text-2xl">{t("allPatients.detail.sections.ipd")}</p>
            <div className="">
              <DataTable height="auto" columns={IPDColumns} data={IPDData} />
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-4 mt-8 text-2xl">{t("allPatients.detail.sections.radiology")}</p>
            <div className="">
              <DataTable
                height="auto"
                columns={RadiologyColumns}
                data={RadiologyData}
              />
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-4 mt-8 text-2xl">{t("allPatients.detail.sections.pathology")}</p>
            <div className="">
              <DataTable
                height="auto"
                columns={PathologyColumns}
                data={PathologyData}
              />
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-4 mt-8 text-2xl">{t("allPatients.detail.sections.pharmacy")}</p>
            <div className="">
              <DataTable
                height="auto"
                columns={PharmacyColumns}
                data={PharmacyData}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailPage;
