import React, { useState } from "react";
import { FiPlus, FiX } from "react-icons/fi";

const InvoiceTotals = ({
  totals,
  additionalTaxes,
  onAdditionalTaxesChange,
  taxOptions,
}) => {
  const [showAddTax, setShowAddTax] = useState(false);

  const addAdditionalTax = (tax) => {
    const exists = additionalTaxes.find((t) => t.id === tax.value);
    if (!exists) {
      const newTax = {
        id: tax.value,
        name: tax.name,
        rate: tax.rate,
        label: tax.label,
      };
      onAdditionalTaxesChange([...additionalTaxes, newTax]);
    }
    setShowAddTax(false);
  };

  const removeAdditionalTax = (taxId) => {
    onAdditionalTaxesChange(additionalTaxes.filter((t) => t.id !== taxId));
  };

  const availableTaxes = taxOptions.filter(
    (tax) => !additionalTaxes.find((t) => t.id === tax.value)
  );

  const Row = ({ label, value, muted = false, strong = false }) => (
    <div className="flex px-4 py-1.5 justify-between items-center text-sm">
      <span className={muted ? "text-gray-500" : "text-gray-700"}>{label}</span>
      <span
        className={strong ? "font-semibold text-gray-900" : "text-gray-900"}
      >
        {value}
      </span>
    </div>
  );

  return (
    <div className="px-6 py-4">
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Invoice Summary
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          <Row label="Subtotal" value={`SAR ${totals.subtotal}`} />
          <Row
            label="Total Discount"
            value={
              <span className="text-red-600">-SAR {totals.totalDiscount}</span>
            }
          />
          <Row label="Taxable Amount" value={`SAR ${totals.taxableAmount}`} />
          <Row label="Service Tax" value={`SAR ${totals.totalServiceTax}`} />
        </div>

        {/* Additional Taxes Section */}
        {additionalTaxes.length > 0 && (
          <div className="border-t border-gray-100 bg-gray-50/60 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Additional Taxes
            </p>
            {additionalTaxes.map((tax) => {
              const taxAmount = (
                parseFloat(totals.taxableAmount) *
                (tax.rate / 100)
              ).toFixed(2);
              return (
                <div
                  key={tax.id}
                  className="flex justify-between items-center py-1 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => removeAdditionalTax(tax.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-gray-700">
                      {tax.name} ({tax.rate}%)
                    </span>
                  </div>
                  <span className="text-gray-900">SAR {taxAmount}</span>
                </div>
              );
            })}
            <div className="flex justify-between items-center pt-2 mt-1 border-t border-gray-200 font-semibold text-sm">
              <span>Additional Tax Total</span>
              <span>SAR {totals.totalAdditionalTax}</span>
            </div>
          </div>
        )}

        {/* Add Additional Tax Button */}
        <div className="border-t border-gray-100 px-4 py-2">
          {/* <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showAddTax}
                onChange={(e) => setShowAddTax(e.target.checked)}
                id="add-tax-checkbox"
                className="accent-(--primary-red)"
              />
              Add Additional Tax
            </label>

            {showAddTax && availableTaxes.length > 0 && (
              <div className="mt-2">
                <select
                  onChange={(e) => {
                    const selectedTax = taxOptions.find(
                      (t) => t.value === e.target.value
                    );
                    if (selectedTax) {
                      addAdditionalTax(selectedTax);
                    }
                  }}
                  value=""
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm h-9"
                >
                  <option value="">Select Tax to Add</option>
                  {availableTaxes.map((tax) => (
                    <option key={tax.value} value={tax.value}>
                      {tax.label}
                    </option>
                  ))}
                </select>
              </div>
            )} */}

          {showAddTax && availableTaxes.length === 0 && (
            <p className="text-xs text-gray-500 mt-2 italic">
              All available taxes have been added
            </p>
          )}
        </div>

        <Row label="Total Tax" value={`SAR ${totals.totalTax}`} strong />

        <div className="bg-(--primary-red) text-white flex px-4 py-2.5 justify-between items-center">
          <p className="text-sm font-semibold">Net Amount Payable</p>
          <p className="text-lg font-bold">SAR {totals.netAmount}</p>
        </div>
      </div>
    </div>
  );
};

export default InvoiceTotals;
