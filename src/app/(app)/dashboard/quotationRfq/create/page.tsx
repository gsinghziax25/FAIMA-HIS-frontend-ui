"use client";

import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useGetAllInventoryItemsQuery,
  useGetAllInventoryVendorMasterQuery,
} from "@/features/api/inventoryApi";
import { useGetIndentMastersQuery } from "@/features/api/inventoryTransactionsApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { GoArrowLeft } from "react-icons/go";
import { getQuotationRfqCreationForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const DRAFT_KEY = "quotation-rfq-draft";
const SUBMISSIONS_KEY = "quotation-rfq-submissions";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getRecords = (response: any) => {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const createQuotationNumber = () => {
  const date = getToday().replaceAll("-", "");
  return `QTN-${date}-${Date.now().toString().slice(-5)}`;
};

export default function QuotationRfqCreation() {
  const router = useRouter();
  const t: any = useT("stock");
  const formRef = useRef<any>(null);
  const [initialValues, setInitialValues] = useState<Record<string, any>>({});

  const { data: indentResponse } = useGetIndentMastersQuery({});
  const { data: vendorResponse } = useGetAllInventoryVendorMasterQuery({});
  const { data: itemResponse } = useGetAllInventoryItemsQuery({});

  const indentOptions = useMemo(
    () =>
      getRecords(indentResponse).map((indent: any) => ({
        label: indent.indentNo || indent.indentNumber || indent.id,
        value: indent.id,
      })),
    [indentResponse]
  );

  const vendorOptions = useMemo(
    () =>
      getRecords(vendorResponse).map((vendor: any) => ({
        label: vendor.vendorName || vendor.name || vendor.id,
        value: vendor.id,
      })),
    [vendorResponse]
  );

  const manufacturerOptions = useMemo(() => {
    const names = getRecords(itemResponse)
      .map((item: any) => item.manufacturerName || item.manufacturer)
      .filter(Boolean);

    return [...new Set<string>(names)].map((name) => ({
      label: name,
      value: name,
    }));
  }, [itemResponse]);

  const paymentTermOptions = useMemo(() => {
    const terms = [
      "Advance",
      "Cash on Delivery",
      "15 Days",
      "30 Days",
      "45 Days",
      "60 Days",
    ];

    getRecords(vendorResponse).forEach((vendor: any) => {
      if (Number(vendor.creditDays) > 0)
        terms.push(`${vendor.creditDays} Days`);
    });

    // value stays the English term (stored with the submission); only the label is translated
    return [...new Set(terms)].map((term) => {
      const days = /^(d+) Days$/.exec(term);
      return {
        label: days
          ? t("quotationRfq.create.paymentTerms.days", { count: Number(days[1]) })
          : t(`quotationRfq.create.paymentTerms.${keySlug(term)}`, {
              defaultValue: term,
            }),
        value: term,
      };
    });
  }, [vendorResponse, t]);

  const quotationRfqForm = useMemo(
    () =>
      getQuotationRfqCreationForm({
        t,
        indentOptions,
        vendorOptions,
        manufacturerOptions,
        paymentTermOptions,
      }),
    [t, indentOptions, manufacturerOptions, paymentTermOptions, vendorOptions]
  );

  useEffect(() => {
    const defaults = {
      quotationNo: createQuotationNumber(),
      quotationDate: getToday(),
    };

    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      setInitialValues(draft ? JSON.parse(draft) : defaults);
    } catch {
      setInitialValues(defaults);
    }
  }, []);

  const handleSaveDraft = () => {
    const values = formRef.current?.getValues();
    localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    handleApiSuccess(t("quotationRfq.create.messages.draftSaved"));
  };

  const handleReset = () => {
    localStorage.removeItem(DRAFT_KEY);
    const defaults = {
      quotationNo: createQuotationNumber(),
      quotationDate: getToday(),
      indentId: "",
      vendorId: "",
      validUntil: "",
      paymentTerms: "",
      manufacturer: "",
      dispatchDate: "",
    };
    setInitialValues(defaults);
    formRef.current?.setValues(defaults);
  };

  const handleSubmit = async () => {
    const isValid = await formRef.current?.validate();
    if (!isValid) return;

    const values = formRef.current?.getValues();

    if (values.validUntil < values.quotationDate) {
      handleApiError(t("quotationRfq.create.validation.validUntilBeforeDate"));
      return;
    }

    if (values.dispatchDate < values.quotationDate) {
      handleApiError(t("quotationRfq.create.validation.dispatchBeforeDate"));
      return;
    }

    const selectedIndent = indentOptions.find(
      (option: any) => String(option.value) === String(values.indentId)
    );
    const selectedVendor = vendorOptions.find(
      (option: any) => String(option.value) === String(values.vendorId)
    );
    const quotation = {
      ...values,
      indentNumber: selectedIndent?.label || "",
      vendorName: selectedVendor?.label || "",
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem(SUBMISSIONS_KEY) || "[]"
      );
      localStorage.setItem(
        SUBMISSIONS_KEY,
        JSON.stringify([...existing, quotation])
      );
      localStorage.removeItem(DRAFT_KEY);
      handleApiSuccess(t("quotationRfq.create.messages.submitted"));
      router.push("/dashboard/quotationRfq");
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/quotationRfq"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{t("quotationRfq.create.title")}</CardTitle>
            <CardDescription>
              {t("quotationRfq.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              ref={formRef}
              fields={quotationRfqForm}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={handleSaveDraft}
                  >
                    {t("quotationRfq.create.saveDraft")}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleReset}>
                    {t("common.reset")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/quotationRfq")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {t("quotationRfq.create.submit")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
