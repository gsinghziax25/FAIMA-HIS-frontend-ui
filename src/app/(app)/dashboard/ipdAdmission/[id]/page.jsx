import React from "react";
import AdmissionDetails from "./AdmissionDetails";

const page = async ({ params }) => {
  const { id } = await params;

  return (
    <AdmissionDetails id={id} />
  );
};

export default page;
