import React, { useState } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";

const TaxSelector = ({ 
  selectedTaxes = [], 
  onTaxesChange, 
  taxOptions = [],
  label,
  disabled = false,
}: any) => {
  const t = useT("billing");
  const [showTaxDropdown, setShowTaxDropdown] = useState(false);

  // ✅ Replace instead of add
  const selectTax = (tax) => {
    const newTax = {
      id: tax.value,
      name: tax.name,
      rate: tax.rate,
      label: tax.label,
    };

    onTaxesChange([newTax]); // only ONE tax
    setShowTaxDropdown(false);
  };

  const removeTax = () => {
    if (!disabled) {
      onTaxesChange([]); // clear selection
    }
  };

  const selectedTax = selectedTaxes[0]; // only one

  return (
    <div>
      <label className="font-medium mb-2 block">
        {label ?? t("invoiceComponentsB.taxSelector.label")}
      </label>

      {/* Selected Tax */}
      {selectedTax && (
        <div
          className={`flex items-center justify-between bg-gray-50 p-2 rounded border ${
            disabled ? "opacity-60" : ""
          }`}
        >
          <span className="text-sm">
            {selectedTax.name} ({selectedTax.rate}%)
          </span>

          {!disabled && (
            <button
              type="button"
              onClick={removeTax}
              className="text-red-500 hover:text-red-700"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Total Tax */}
      {selectedTax && (
        <div className="text-sm font-semibold mt-2 mb-2 text-gray-700 bg-blue-50 p-2 rounded">
          {t("invoiceComponentsB.taxSelector.taxRate")}: <bdi>{selectedTax.rate}%</bdi>
        </div>
      )}

      {/* Dropdown */}
      {!disabled && (
        <div className="relative">
          {!selectedTax && taxOptions.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowTaxDropdown(!showTaxDropdown)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md text-start text-sm hover:bg-gray-50 flex items-center justify-between"
              >
                <span className="text-gray-500">{t("invoiceComponentsB.taxSelector.selectTax")}</span>
                <FiPlus className="w-4 h-4" />
              </button>

              {showTaxDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {taxOptions.map((tax) => (
                    <button
                      key={tax.value}
                      type="button"
                      onClick={() => selectTax(tax)}
                      className="w-full px-4 py-2 text-start text-sm hover:bg-gray-100 border-b last:border-b-0"
                    >
                      {tax.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {!selectedTax && taxOptions.length === 0 && (
            <div className="text-sm text-gray-500 italic p-2 bg-gray-50 rounded">
              {t("invoiceComponentsB.taxSelector.noTaxes")}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaxSelector;