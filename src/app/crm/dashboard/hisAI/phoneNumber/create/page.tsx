"use client";
import DataTable from "@/components/reuseableComponents/DataTable";
import Modal from "@/components/reuseableComponents/Modal";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { Country } from "country-state-city";
import { getPhoneNumberList } from "../constants";
import { useMemo, useState } from "react";
import {
  useAvailablePhoneNumberQuery,
  useGetConfigEnumsQuery,
  usePurchasePhoneNumberMutation,
} from "@/features/api/aiApi";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

type AvailablePhoneNumber = {
  phone_number: string;
  friendly_name: string;
  type: string;
  price: number;
};

type PhoneNumberRow = {
  phoneNumber: string;
  friendlyName: string;
  type: string;
  price: number;
};

export default function PhoneNumberCreation() {
  const t = useT("crm");
  const router = useRouter();
  const [selectedCountry, setSelectedCountry] = useState("US");
  const [numberTypeFilter, setNumberTypeFilter] = useState("local");
  const [selectedPhone, setSelectedPhone] = useState<PhoneNumberRow | null>(
    null
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { data: configEnums, isLoading: areEnumsLoading } =
    useGetConfigEnumsQuery({});

  const [purchasePhoneNumber, { isLoading: isPurchasing }] =
    usePurchasePhoneNumberMutation();

  const countryOptions = useMemo(
    () =>
      Country.getAllCountries().map((country) => ({
        label: `${country.flag} ${country.name}`,
        value: country.isoCode,
      })),
    []
  );

  const phoneNumberTypeOptions = useMemo(
    () =>
      (Array.isArray(configEnums?.PhoneNumberType)
        ? configEnums.PhoneNumberType
        : []
      ).map((option) => ({
        label: t(`hisAIB.numberType.${keySlug(option.name)}`, {
          defaultValue: option.name.replaceAll("_", " "),
        }),
        value: option.value,
      })),
    [configEnums, t]
  );

  const apiFilters = useMemo(
    () => ({
      country: selectedCountry?.toLowerCase(),
      number_type: numberTypeFilter?.toLowerCase(),
    }),
    [numberTypeFilter, selectedCountry]
  );

  const columns = useMemo(
    () =>
      getPhoneNumberList(
        selectedPhone?.phoneNumber,
        (row: PhoneNumberRow) => setSelectedPhone(row),
        t
      ),
    [selectedPhone?.phoneNumber, t]
  );
  const {
    data: getAvailablePhoneNumbers,
    isLoading,
    isFetching,
    refetch: refetchAvailablePhoneNumbers,
  } = useAvailablePhoneNumberQuery(
    { ...apiFilters, ...searchPagination },

    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = useMemo(
    () =>
      (getAvailablePhoneNumbers?.items ?? []).map(
        (phoneNumber: AvailablePhoneNumber) => ({
          phoneNumber: phoneNumber.phone_number,
          type: phoneNumber.type,
          price: phoneNumber.price,
        })
      ),
    [getAvailablePhoneNumbers]
  );

  const handleCountryChange = (isoCode: string) => {
    if (isoCode === selectedCountry) {
      refetchAvailablePhoneNumbers();
    }
    setSelectedCountry(isoCode);
    setSelectedPhone(null);
  };

  const handleOpenConfirmation = () => {
    if (!selectedPhone) {
      handleApiError(t("hisAIB.phoneCreate.selectOne"));
      return;
    }
    setShowConfirmModal(true);
  };

  const handlePurchase = async () => {
    if (!selectedPhone) return;

    try {
      await purchasePhoneNumber({
        phone_number: selectedPhone.phoneNumber,
      }).unwrap();
      handleApiSuccess(t("hisAIB.phoneCreate.purchased"));
      setShowConfirmModal(false);
      router.push("/crm/dashboard/hisAI/phoneNumber");
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <div>
      <div className="flex gap-3 justify-between items-center">
        <p
          onClick={() => router.back()}
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </p>
      </div>
      <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
        {t("hisAIB.phoneCreate.title")}
      </h1>
      <div className="grid grid-cols-5 gap-4 mt-10">
        <Select
          label={t("hisAIB.phoneCreate.selectCountry")}
          name="country"
          options={countryOptions}
          value={selectedCountry}
          onChange={handleCountryChange}
          loading={isFetching}
        />
        <Select
          label={t("hisAIB.phoneCreate.numberType")}
          name="country"
          options={phoneNumberTypeOptions}
          value={numberTypeFilter}
          onChange={setNumberTypeFilter}
          loading={isFetching}
        />
      </div>

      <div className="overflow-x-auto mt-6">
        <DataTable
          height="auto"
          columns={columns}
          data={tableData}
          notfound={
            isLoading || isFetching ? t("hisAIB.phoneCreate.loadingNumbers") : undefined
          }
          showSearchAndFilter={false}
          showGlobalSearch={false}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(getAvailablePhoneNumbers)}
        />
      </div>

      <div className="mt-1 flex justify-end">
        <Button
          variant="danger"
          disabled={!selectedPhone || isLoading || isFetching}
          onClick={handleOpenConfirmation}
        >
          {t("hisAIB.phoneCreate.continue")}
        </Button>
      </div>

      {showConfirmModal && selectedPhone && (
        <Modal
          title={t("hisAIB.phoneCreate.confirmTitle")}
          bgWhite="true"
          modalClass="sm:max-w-lg"
          onClose={() => !isPurchasing && setShowConfirmModal(false)}
        >
          <div className="space-y-5">
            <p className="text-sm text-gray-600">
              {t("hisAIB.phoneCreate.confirmBody")}
            </p>

            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs text-gray-500">
                {t("hisAIB.phoneCreate.selectedNumber")}
              </p>
              <p className="mt-1 text-xl font-semibold text-[#14293d]">
                <bdi>
                  {selectedPhone.friendlyName || selectedPhone.phoneNumber}
                </bdi>
              </p>
              {selectedPhone.friendlyName !== selectedPhone.phoneNumber && (
                <p className="mt-1 text-sm text-gray-600">
                  <bdi>{selectedPhone.phoneNumber}</bdi>
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-gray-200 pt-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">
                    {t("hisAIB.phoneCreate.type")}
                  </p>
                  <p className="mt-1 capitalize text-gray-800">
                    {selectedPhone.type
                      ? t(`hisAIB.numberType.${keySlug(selectedPhone.type)}`, {
                          defaultValue: selectedPhone.type,
                        })
                      : selectedPhone.type}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">
                    {t("hisAIB.phoneCreate.price")}
                  </p>
                  <p className="mt-1 font-semibold text-gray-800">
                    <bdi>${selectedPhone.price.toFixed(2)}</bdi>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                variant="outline"
                disabled={isPurchasing}
                onClick={() => setShowConfirmModal(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="danger"
                loading={isPurchasing}
                disabled={isPurchasing}
                onClick={handlePurchase}
              >
                {isPurchasing
                  ? t("hisAIB.phoneCreate.purchasing")
                  : t("hisAIB.phoneCreate.confirmPurchase")}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
