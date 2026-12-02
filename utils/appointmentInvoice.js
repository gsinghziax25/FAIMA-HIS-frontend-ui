export function hasAppointmentInvoice(row) {
  const invoice = row?.__raw?.invoice || row?.invoice;
  return Boolean(invoice?.id || invoice?.invoiceId || invoice?.invoiceNo || row?.invoiceId || row?.__raw?.invoiceId);
}

export function prepareAppointmentInvoice(row) {
  const appointment = row.__raw || row;
  sessionStorage.setItem("appointmentResponse", JSON.stringify({
    ...appointment,
    id: row.id,
    patientId: row.patientId || appointment.patientId || appointment.patient?.id,
    providerId: row.providerId || appointment.providerId || appointment.provider?.id,
    serviceId: row.serviceId || appointment.serviceId || appointment.service?.id,
    subServiceId: row.subServiceId || appointment.subServiceId || appointment.subService?.id,
    specialityId: row.specialityId || appointment.specialityId || appointment.speciality?.id,
    locationId: row.locationId || appointment.locationId || appointment.location?.id,
  }));
  sessionStorage.setItem("isAppointmentBooked", "true");
}
