import { useLinkStudySubServiceMutation } from "@/features/api/radiologyApi";
import { useOrderChargeFeed, useOrderChargeBilling } from "./orderCharges";

// Radiology studies as a billing source (own service category + invoice type).
const radSource = {
  key: "rad",
  invoice: {
    serviceName: "RADIOLOGY Service",
    serviceCode: "RAD",
    invoiceTypeName: "Radiology",
    remarks: "Radiology charges",
    description: "Auto-created to bill imaging studies.",
  },
  invoicePer: "run",
  capabilities: { reprice: true, void: false },
  successKey: "labBilling.success.rad",

  useUnbilled(scope) {
    return useOrderChargeFeed("RadiologyOrder", scope);
  },

  useActions() {
    const markCharges = useOrderChargeBilling();
    const [linkStudySubService] = useLinkStudySubServiceMutation();
    return {
      linkSubService: async (line, subServiceId) => {
        if (line.masterId) await linkStudySubService({ studyId: line.masterId, subServiceId }).unwrap();
      },
      markBilled: markCharges,
    };
  },

  toLines(chosen) {
    return chosen.map((i) => {
      const price = Number(i.price) || 0;
      return {
        id: i.id,
        masterId: i.masterId,
        masterKey: i.masterId || i.id,
        subServiceId: i.subServiceId,
        subServiceCode: `RAD-${i.masterId || i.id}`.slice(0, 40),
        subServiceName: i.name,
        remarks: i.name,
        quantity: 1,
        unitPrice: price,
        amount: price,
      };
    });
  },
};

export default radSource;
