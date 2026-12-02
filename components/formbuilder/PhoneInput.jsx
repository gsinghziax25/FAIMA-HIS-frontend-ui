// "use client";

// import React from "react";
// import { Input } from "@/components/ui/input";

// const defaultCountryCodes = [
//   { label: "🇮🇳 +91 (India)", value: "+91" },
//   { label: "🇸🇦 +966 (Saudi Arabia)", value: "+966" },
//   { label: "🇺🇸 +1 (USA)", value: "+1" },
//   { label: "🇬🇧 +44 (UK)", value: "+44" },
// ];

// const PhoneInput = ({
//   label = "Phone",
//   name,
//   codeName,
//   register,
//   setValue,
//   watch,
//   required = false,
//   error,
//   onBlur,
//   countryCodes = defaultCountryCodes,
//   maxLength = 10,
// }) => {
//   const handleInput = (e) => {
//     let value = e.target.value;

//     value = value.replace(/[^0-9]/g, "");
//     value = value.slice(0, maxLength);

//     e.target.value = value;

//     if (error) {
//       setValue(name, value, { shouldValidate: true });
//     }
//   };

//   return (
//     <div className="space-y-1">
//       <label className="text-sm font-medium">
//         {label}
//         {required && <span className="text-red-500"> *</span>}
//       </label>

//       <div className="flex items-center border border-gray-400 rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-[#446986]">

//         {/* Country Code */}
//         <select
//           {...register(codeName, {
//             required: required ? "Country code required" : false,
//           })}
//           className="bg-gray-50 border-r px-2 py-2 text-sm outline-none min-w-20"
//         >
//           {countryCodes.map((c) => (
//             <option key={c.value} value={c.value}>
//               {c.label}
//             </option>
//           ))}
//         </select>

//         {/* Phone Input */}
//         <Input
//           type="tel"
//           placeholder="Enter number"
//           className="border-0 focus:ring-0"
//           {...register(name, {
//             required: required ? `${label} is required` : false,
//             pattern: {
//               value: new RegExp(`^[0-9]{${maxLength}}$`),
//               message: `${label} must be ${maxLength} digits`,
//             },
//             onBlur,
//           })}
//           onInput={handleInput}
//         />
//       </div>

//       {error && (
//         <p className="text-red-500 text-xs mt-1">{error.message}</p>
//       )}
//     </div>
//   );
// };

// export default PhoneInput;

"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";

// Per-country digit rules: value -> required digit count
const COUNTRY_DIGIT_RULES = {
  "+91": 10,   // India
  "+966": 9,   // Saudi Arabia
  "+1": 10,    // USA
  "+44": 10,   // UK
};

const defaultCountryCodes = [
  { label: "🇮🇳 +91 ", value: "+91" },
  { label: "🇸🇦 +966 ", value: "+966" },
  { label: "🇺🇸 +1", value: "+1" },
];

const PhoneInput = ({
  label: labelProp,

  // react hook form props
  name,
  codeName,
  register,
  setValue,
  watch,
  error,

  // controlled mode props
  value,
  codeValue,
  onChange,
  onCodeChange,

  required = false,
  onBlur,
  countryCodes = defaultCountryCodes,
  maxLength,  // optional override; if not provided, derived from country code
}) => {
  const t = useT("shell");
  const label = labelProp ?? t("phoneInput.label");
  const countryName = (code) =>
    t(`phoneInput.countries.${String(code).replace("+", "c")}`, { defaultValue: code });

  const selectedCode =
    watch?.(codeName) ??
    codeValue ??
    "+91";

  // Derive the required digit count from the selected country code
  const requiredDigits = maxLength ?? COUNTRY_DIGIT_RULES[selectedCode] ?? 10;

  const numberValue =
    watch?.(name) ??
    value ??
    "";

  const handleInput = (e) => {
    let number = e.target.value;

    // allow only digits
    number = number.replace(/\D/g, "");

    // limit to requiredDigits
    if (number.length > requiredDigits) {
      number = number.slice(0, requiredDigits);
    }

    // react-hook-form mode
    if (setValue && name) {
      setValue(name, number, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    // controlled mode
    if (onChange) {
      onChange(number);
    }

    // update UI value
    e.target.value = number;
  };

  const handleCodeChange = (e) => {
    const code = e.target.value;

    if (setValue && codeName) {
      // Reset the phone number when the country changes so old length is cleared
      setValue(codeName, code, { shouldDirty: true });
      if (name) {
        setValue(name, "", { shouldValidate: false, shouldDirty: true });
      }
    }

    if (onCodeChange) {
      onCodeChange(code);
    }
  };

  return (
    <div className="space-y-1">

      <label className="text-sm font-medium">
        {label}
        {required && (
          <span className="text-red-500"> *</span>
        )}
      </label>

      <div className="flex items-center border border-gray-400 rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-[#446986]">

        {/* country code */}
        <select
          value={selectedCode}
          onChange={handleCodeChange}

          {...(register
            ? register(codeName, {
              required: required ? t("phoneInput.countryRequired") : false,
            })
            : {})}

          className="bg-gray-50 border-e px-2 py-2 text-sm outline-none min-w-20"
        >
          {countryCodes.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        {/* number input — maxLength & placeholder update with country */}
        <Input
          type="tel"
          dir="ltr"
          placeholder={t("phoneInput.placeholder", { digits: requiredDigits })}
          value={numberValue}
          onInput={handleInput}
          maxLength={requiredDigits}

          {...(register
            ? register(name, {
              required: required ? t("form.required", { label }) : false,

              validate: (val) => {
                if (!val && required) return t("form.required", { label });

                if (val) {
                  // Re-derive digit count at validation time using current watched code
                  const currentCode = selectedCode;
                  const digits = maxLength ?? COUNTRY_DIGIT_RULES[currentCode] ?? 10;
                  if (val.length !== digits) {
                    return t("phoneInput.mustBeExact", {
                      label,
                      digits,
                      country: countryName(currentCode),
                    });
                  }
                }

                return true;
              },

              onBlur,
            })
            : {})}

          className="border-0 focus:ring-0"
        />

      </div>

      {error && (
        <p className="text-red-600 text-sm mt-1">
          {error.message}
        </p>
      )}

    </div>
  );

};

export default PhoneInput;