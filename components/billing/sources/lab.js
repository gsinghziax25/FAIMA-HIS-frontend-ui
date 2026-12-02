import { useLinkTestSubServiceMutation } from "@/features/api/labWorkflowApi";
import { useOrderChargeFeed, useOrderChargeBilling } from "./orderCharges";

// Laboratory tests as a billing source. Each department bills through the same
// Invoice module (Invoice / InvoiceService / SubServiceMaster) with its own service
// category and invoice type, so a laboratory invoice and a radiology invoice stay
// separate documents - the way Epic/Cerner post charges per department/revenue category.
const labSource = {
  key: "lab",
  invoice: {
    serviceName: "LABORATORY Service",
    serviceCode: "LAB",
    invoiceTypeName: "Laboratory",
    remarks: "Laboratory charges",
    description: "Auto-created to bill laboratory tests.",
  },
  // One invoice per generate run (not split by appointment).
  invoicePer: "run",
  // Row actions this source supports in the panel (a lab charge can be repriced when the test
  // had no price; to drop a test, cancel the order - there is no standalone void here).
  capabilities: { reprice: true, void: false },
  successKey: "labBilling.success.lab",

  // Unbilled lab charges (a panel such as CBC is ONE charge at the panel price).
  useUnbilled(scope) {
    return useOrderChargeFeed("LabOrder", scope);
  },

  useActions() {
    const markCharges = useOrderChargeBilling();
    const [linkTestSubService] = useLinkTestSubServiceMutation();
    return {
      // Chargemaster link persisted back onto the test master (provisioned once).
      linkSubService: async (line, subServiceId) => {
        if (line.masterId) await linkTestSubService({ testId: line.masterId, subServiceId }).unwrap();
      },
      markBilled: markCharges,
    };
  },

  // Invoice lines for the selected rows.
  toLines(chosen) {
    return chosen.map((i) => {
      const price = Number(i.price) || 0;
      return {
        id: i.id,
        masterId: i.masterId,
        masterKey: i.masterId || i.id,
        subServiceId: i.subServiceId,
        subServiceCode: `LAB-${i.masterId || i.id}`.slice(0, 40),
        subServiceName: i.name,
        remarks: i.name,
        quantity: 1,
        unitPrice: price,
        amount: price,
      };
    });
  },
};

export default labSource;
