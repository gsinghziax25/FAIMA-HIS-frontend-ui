"use client";
import { useState, use } from "react";
import Link from "next/link";
import { RxCross2 } from "react-icons/rx";
import { QRCode } from "react-qr-code";
import { useT } from "@/lib/i18n/useT";

const AppointmentDetailPage = ({ params }) => {
  const { id } = use(params);
  const t = useT("dashboard");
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
      appointmentDateTime: "2025-10-22 10:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Confirmed",
      age: 35,
      gender: "Male",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A+",
      dob: "1990-05-12",
      email: "johndoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 11:30 AM",
      department: "Dermatology",
      doctor: "Dr. Kapoor",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 12:15 PM",
      department: "ENT",
      doctor: "Dr. Nair",
      status: "Cancelled",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 02:00 PM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 03:00 PM",
      department: "Neurology",
      doctor: "Dr. Joshi",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 04:00 PM",
      department: "Orthopedic",
      doctor: "Dr. Patel",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 05:15 PM",
      department: "General",
      doctor: "Dr. Khan",
      status: "Cancelled",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
      appointmentDateTime: "2025-10-22 06:30 PM",
      department: "Pediatrics",
      doctor: "Dr. Das",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 9,
      name: "John Doe",
      appointmentDateTime: "2025-10-22 10:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 10,
      name: "Rita Sharma",
      appointmentDateTime: "2025-10-22 11:30 AM",
      department: "Dermatology",
      doctor: "Dr. Kapoor",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 11,
      name: "Arjun Patel",
      appointmentDateTime: "2025-10-22 12:15 PM",
      department: "ENT",
      doctor: "Dr. Nair",
      status: "Cancelled",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 12,
      name: "Priya Singh",
      appointmentDateTime: "2025-10-22 02:00 PM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 13,
      name: "Mohit Verma",
      appointmentDateTime: "2025-10-22 03:00 PM",
      department: "Neurology",
      doctor: "Dr. Joshi",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 14,
      name: "Neha Gupta",
      appointmentDateTime: "2025-10-22 04:00 PM",
      department: "Orthopedic",
      doctor: "Dr. Patel",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 15,
      name: "Vikas Rao",
      appointmentDateTime: "2025-10-22 05:15 PM",
      department: "General",
      doctor: "Dr. Khan",
      status: "Cancelled",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 16,
      name: "Deepak Mehta",
      appointmentDateTime: "2025-10-22 06:30 PM",
      department: "Pediatrics",
      doctor: "Dr. Das",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 101,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 102,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 103,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 104,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 105,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 106,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 107,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 108,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 109,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 110,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 111,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 112,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 113,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 201,
      name: "Aman Tiwari",
      appointmentDateTime: "2025-09-15 02:30 PM",
      department: "Neurology",
      doctor: "Dr. Joshi",
      status: "Cancelled",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
      allergies: "Lorem ipsum dolor sit amet",
      remark: "Lorem ipsum dolor sit amet",
      tap: "Health Life Insurance",
      tpa_id: "******999",
      tap_validity: "01/31/2026",
      national_id: "000033",
    },
    {
      id: 202,
      name: "Sneha Reddy",
      appointmentDateTime: "2025-09-14 01:00 PM",
      department: "Orthopedic",
      doctor: "Dr. Patel",
      status: "Confirmed",
      age: 35,
      gender: "Female",
      phone: "9876543210",
      maritalStatus: "Married",
      bloodGroup: "A-",
      dob: "1990-05-12",
      email: "ritadoe@example.com",
      address: "123 Main Street,",
      guardian: "Mr. Doe Sr.",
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
    return <div>{t("receptionist.detail.notFound")}</div>;
  }

  return (
    <div className="p-5    min-h-[calc(100vh-80px)]  mt-18">
      <div className="mt-5 flex items-center justify-between pb-4 border-b border-gray-200 mb-3">
        <div className="text-2xl">{t("receptionist.detail.title")}</div>
        <div className="">
          <Link
            href="/dashboard/receptionist"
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
              alt={t("receptionist.detail.photoAlt")}
            />
            <h1 className="text-2xl font-medium mb-2 mt-3">{patient.name}</h1>
            <p>
              <bdi>#{patient.id}</bdi>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6  px-8">
            <div>
              <strong>{t("receptionist.detail.guardianName")}</strong> {patient.age}
            </div>
            <div>
              <strong>{t("receptionist.detail.gender")}</strong> {patient.gender}
            </div>
            <div>
              <strong>{t("receptionist.detail.phone")}</strong>{" "}
              <bdi>{patient.phone}</bdi>
            </div>
            <div>
              <strong>{t("receptionist.detail.maritalStatus")}</strong>{" "}
              {patient.address}
            </div>
            <div>
              <strong>{t("receptionist.detail.bloodGroup")}</strong>{" "}
              {patient.address}
            </div>
            <div>
              <strong>{t("receptionist.detail.dob")}</strong>{" "}
              {patient.guardian}
            </div>
            <div>
              <strong>{t("receptionist.detail.email")}</strong>{" "}
              <bdi>{patient.address}</bdi>
            </div>
            <div>
              <strong>{t("receptionist.detail.address")}</strong> {patient.address}
            </div>
          </div>
          <div className="flex flex-col items-center gap-4 my-8">
            <QRCode value={qrValue} size={200} />
          </div>
          <div className="mt-5 bg-gray-300  p-8 ">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div>
                <strong>{t("receptionist.detail.allergies")}</strong>{" "}
                {patient.allergies}
              </div>
              <div>
                <strong>{t("receptionist.detail.remark")}</strong> {patient.remark}
              </div>
              <div>
                <strong>{t("receptionist.detail.tap")}</strong> {patient.tap}
              </div>
              <div>
                <strong>{t("receptionist.detail.tpaId")}</strong>{" "}
                <bdi>{patient.tpa_id}</bdi>
              </div>
              <div>
                <strong>{t("receptionist.detail.tapValidity")}</strong>{" "}
                <bdi>{patient.tap_validity}</bdi>
              </div>
              <div>
                <strong>{t("receptionist.detail.nationalId")}</strong>{" "}
                <bdi>{patient.national_id}</bdi>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full mt-2 lg:w-[60%]">
          <div className="pb-4 border-b border-gray-200 mb-3 ">
            <div className="text-xl">{t("receptionist.detail.reasonForVisit")}</div>
          </div>
          <div className="text-[#747474]">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolore
            facilis nemo nihil minima nostrum iure inventore voluptatibus totam
            eaque. Reiciendis minima praesentium, ea odit ut vero doloribus
            possimus ratione. Repudiandae! A labore commodi tempore deleniti,
            atque laboriosam quaerat aspernatur sed, reprehenderit, velit illo
            distinctio suscipit necessitatibus. Consectetur tempora possimus,
            nostrum voluptatem est vel, neque nemo ipsum corporis debitis id
            assumenda! Necessitatibus sequi quod deleniti neque debitis minima
            odit perspiciatis, eum ipsa quae tempora earum pariatur ad, ratim
            iste distinctio veniam!
          </div>

          <div className="pb-4 border-b border-gray-200 mb-3 mt-10">
            <div className="text-xl">{t("receptionist.detail.appointmentNotes")}</div>
          </div>
          <div className="text-[#747474]">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolore
            facilis nemo nihil minima nostrum iure inventore voluptatibus totam
            eaque. Reiciendis minima praesentium, ea odit ut vero doloribus
            possimus ratione. Repudiandae! A labore commodi tempore deleniti,
            atque laboriosam quaerat aspernatur sed, reprehenderit, velit illo
            distinctio suscipit necessitatibus. Consectetur tempora possimus,
            nostrum voluptatem est vel, neque nemo ipsum corporis debitis id
            assumenda! Necessitatibus sequi quod deleniti neque debitis minima
            odit perspiciatis, eum ipsa quae tempora earum pariatur ad, ratim
            iste distinctio veniam!
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetailPage;
