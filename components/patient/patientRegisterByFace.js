const patientRegisterByFace = async ({
  firstName,
  lastName,
  entityId,
  patientId,
  phoneNumber,
  email,
  imageBase64,
}) => {
  const response = await fetch(
    "http://192.168.2.38:5000/api/HIS/user-registration/",
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        entity_id: entityId,
        patient_id: patientId,
        phone_number: phoneNumber,
        email,
        image: imageBase64,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Patient registration failed");
  }

  return response.json();
};

export default patientRegisterByFace;