// "use client";
// import React, {
//   useEffect,
//   useRef,
//   useMemo,
//   useState,
//   useCallback,
// } from "react";
// import { createPortal } from "react-dom";

// const PRIMARY = "#446986";
// const PRIMARY_HOVER = "#162B40";

// const normalize = (options = []) =>
//   options.map((o) => (typeof o === "string" ? { label: o, value: o } : o));

// const CustomSelect = ({
//   label,
//   name,
//   options = [],
//   register,
//   required,
//   error,
//   placeholder = "Select...",
//   setValue,
//   value,
//   onChange,
//   isMulti = false,
//   disabled = false,
// }) => {
//   const rootRef = useRef(null);
//   const dropdownRef = useRef(null);
//   const inputRef = useRef(null);

//   const [open, setOpen] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [portalStyle, setPortalStyle] = useState({});

//   const isSearchDisabled = name === "rowsPerPage";

//   const opts = useMemo(() => normalize(options), [options]);

//   const filteredOpts = useMemo(() => {
//     if (isSearchDisabled || !searchTerm.trim()) return opts;
//     const lower = searchTerm.toLowerCase();
//     return opts.filter((o) => o.label.toLowerCase().includes(lower));
//   }, [opts, searchTerm, isSearchDisabled]);

//   const selectedLabel = useMemo(() => {
//     if (isMulti && Array.isArray(value)) {
//       return value
//         .map((v) => {
//           const found = opts.find((o) => String(o.value) === String(v));
//           return found ? found.label : "";
//         })
//         .filter(Boolean)
//         .join(", ");
//     }
//     if (value !== undefined && value !== null && value !== "") {
//       const found = opts.find((o) => String(o.value) === String(value));
//       return found ? found.label : "";
//     }
//     return "";
//   }, [value, opts, isMulti]);

//   const computePortalStyle = useCallback(() => {
//     const rect = rootRef.current?.getBoundingClientRect();
//     if (!rect) return;
//     const spaceBelow = window.innerHeight - rect.bottom;
//     const spaceAbove = rect.top;
//     const dropdownHeight = 200;
//     const goUp = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
//     setPortalStyle({
//       position: "fixed",
//       width: isSearchDisabled ? "auto" : rect.width,
//       minWidth: rect.width,
//       left: rect.left,
//       zIndex: 99999,
//       ...(goUp
//         ? { bottom: window.innerHeight - rect.top }
//         : { top: rect.bottom }),
//     });
//   }, [isSearchDisabled]);

//   const closeDropdown = useCallback(() => {
//     setOpen(false);
//     setSearchTerm("");
//   }, []);

//   useEffect(() => {
//     if (!open) return;

//     const handleScrollOrResize = () => {
//       computePortalStyle();
//     };

//     window.addEventListener("scroll", handleScrollOrResize, true);
//     window.addEventListener("resize", handleScrollOrResize);

//     return () => {
//       window.removeEventListener("scroll", handleScrollOrResize, true);
//       window.removeEventListener("resize", handleScrollOrResize);
//     };
//   }, [open, computePortalStyle]);

//   useEffect(() => {
//     const handleOutsideClick = (e) => {
//       if (
//         rootRef.current &&
//         !rootRef.current.contains(e.target) &&
//         dropdownRef.current &&
//         !dropdownRef.current.contains(e.target)
//       ) {
//         closeDropdown();
//       }
//     };

//     document.addEventListener("mousedown", handleOutsideClick);
//     return () => document.removeEventListener("mousedown", handleOutsideClick);
//   }, [closeDropdown]);

//   const openDropdown = useCallback(() => {
//     computePortalStyle();
//     setOpen(true);
//     if (!isSearchDisabled) {
//       setTimeout(() => inputRef.current?.focus(), 0);
//     }
//   }, [computePortalStyle, isSearchDisabled]);

//   const handleToggle = () => {
//     if (disabled) return;
//     if (open) closeDropdown();
//     else openDropdown();
//   };

//   const handleInputChange = (e) => {
//     if (isSearchDisabled) return;
//     const val = e.target.value;
//     setSearchTerm(val);
//     if (!open) openDropdown();
//   };

//   const handleFieldClick = () => {
//     if (disabled) return;
//     if (isSearchDisabled) {
//       if (open) closeDropdown();
//       else openDropdown();
//       return;
//     }
//     if (!open) openDropdown();
//     inputRef.current?.focus();
//   };

//   const handleSelect = (opt) => {
//     if (disabled) return;
//     if (isMulti) {
//       const newValue = Array.isArray(value) ? [...value] : [];
//       const idx = newValue.indexOf(opt.value);
//       if (idx > -1) newValue.splice(idx, 1);
//       else newValue.push(opt.value);
//       setValue?.(name, newValue, { shouldValidate: true, shouldDirty: true });
//       onChange?.(newValue);
//       setSearchTerm("");
//       if (!isSearchDisabled) inputRef.current?.focus();
//     } else {
//       setValue?.(name, opt.value, { shouldValidate: true, shouldDirty: true });
//       onChange?.(opt.value);
//       closeDropdown();
//     }
//   };

//   const isSelected = (optValue) => {
//     if (isMulti) return Array.isArray(value) && value.includes(optValue);
//     return value === optValue;
//   };

//   const inputDisplayValue =
//     open && !isSearchDisabled ? searchTerm : selectedLabel;

//   const dropdownList = (
//     <ul
//       ref={dropdownRef}
//       style={{ ...portalStyle, boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", }}
//       className="bg-white rounded-lg border border-gray-300 max-h-56 overflow-auto scrollbarstyle"
//     >
//       {filteredOpts.length === 0 ? (
//         <li className="px-4 py-3 text-gray-400 text-sm select-none">
//           No results found
//         </li>
//       ) : (
//         filteredOpts.map((opt, idx) => {
//           const selected = isSelected(opt.value);
//           return (
//             <li
//               key={idx}
//               role="button"
//               onMouseDown={(e) => {
//                 e.preventDefault();
//                 handleSelect(opt);
//               }}
//               className={`px-4 py-2 cursor-pointer transition-colors flex items-center justify-between ${
//                 idx !== filteredOpts.length - 1 ? "mb-1" : ""
//               }`}
//               style={{
//                 background: selected ? PRIMARY : "white",
//                 color: selected ? "white" : PRIMARY_HOVER,
//               }}
//               onMouseEnter={(e) => {
//                 if (!selected) e.currentTarget.style.background = "#F3F7F9";
//               }}
//               onMouseLeave={(e) => {
//                 e.currentTarget.style.background = selected ? PRIMARY : "white";
//               }}
//             >
//               <HighlightMatch
//                 text={opt.label}
//                 query={isSearchDisabled ? "" : searchTerm}
//               />
//               {isMulti && selected && (
//                 <span className="text-white font-bold ml-2">✔</span>
//               )}
//             </li>
//           );
//         })
//       )}
//     </ul>
//   );

//   return (
//     <div
//       className={`relative ${isSearchDisabled ? "inline-flex" : ""}`}
//       ref={rootRef}
//     >
//       {label && (
//         <label className="block font-medium mb-2 md:text-sm lg:text-base">
//           {label} {required && <span className="text-red-500">*</span>}
//         </label>
//       )}
//       <div
//         className={`bg-gray-100 rounded-lg px-4 py-2 flex items-center gap-2 cursor-pointer border border-gray-400
//           ${disabled ? "opacity-60" : ""}
//           ${isSearchDisabled ? "w-auto" : "w-full"}`}
//         // style={{ border: `1px solid ${PRIMARY}` }}
//         onMouseDown={(e) => {
//           if (disabled) return;
//           handleFieldClick();
//         }}
//       >
//         {isSearchDisabled ? (
//           <span className="text-sm whitespace-nowrap select-none text-gray-900">
//             {selectedLabel || (
//               <span className="text-gray-500">{placeholder}</span>
//             )}
//           </span>
//         ) : (
//           <input
//             ref={inputRef}
//             type="text"
//             value={inputDisplayValue}
//             onChange={handleInputChange}
//             onFocus={() => {
//               if (!open) openDropdown();
//             }}
//             disabled={disabled}
//             placeholder={selectedLabel || placeholder}
//             className={`flex-1 bg-transparent outline-none text-sm min-w-0
//               ${disabled ? "cursor-not-allowed" : "cursor-text"}
//               ${!open && selectedLabel ? "text-gray-900" : ""}
//               ${!open && !selectedLabel ? "text-gray-500" : ""}
//               ${open && !searchTerm ? "text-gray-400" : "text-gray-900"}
//             `}
//             style={{ caretColor: PRIMARY }}
//             onClick={(e) => e.stopPropagation()}
//             autoComplete="off"
//           />
//         )}

//         <button
//           type="button"
//           tabIndex={-1}
//           disabled={disabled}
//           onMouseDown={(e) => {
//             e.preventDefault();
//             e.stopPropagation(); // <-- key fix, blocks wrapper onMouseDown
//             handleToggle();
//           }}
//           className="flex-shrink-0 focus:outline-none"
//           aria-label={open ? "Close dropdown" : "Open dropdown"}
//         >
//           <svg
//             className={`w-4 h-4 transform transition-transform duration-200 ${open ? "rotate-180" : ""}`}
//             viewBox="0 0 20 20"
//             fill={PRIMARY}
//             aria-hidden="true"
//           >
//             <path
//               fillRule="evenodd"
//               d="M5.23 7.21a.75.75 0 011.06.02L10 11.584l3.71-4.354a.75.75 0 111.14.976l-4.25 5a.75.75 0 01-1.14 0l-4.25-5a.75.75 0 01.02-1.06z"
//               clipRule="evenodd"
//             />
//           </svg>
//         </button>
//       </div>

//       {open &&
//         typeof document !== "undefined" &&
//         createPortal(dropdownList, document.body)}

//       {register && (
//         <input
//           type="hidden"
//           value={value ?? ""}
//           {...register(name, {
//             required: required ? `${label} is required` : false,
//           })}
//         />
//       )}

//       {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
//     </div>
//   );
// };

// const HighlightMatch = ({ text, query }) => {
//   if (!query.trim()) return <span>{text}</span>;
//   const idx = text.toLowerCase().indexOf(query.toLowerCase());
//   if (idx === -1) return <span>{text}</span>;
//   return (
//     <span>
//       {text.slice(0, idx)}
//       <mark className="bg-yellow-100 text-inherit font-semibold rounded-sm px-0">
//         {text.slice(idx, idx + query.length)}
//       </mark>
//       {text.slice(idx + query.length)}
//     </span>
//   );
// };

// export default CustomSelect;

"use client";

import React, {
  useEffect,
  useRef,
  useMemo,
  useState,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import { useT } from "@/lib/i18n/useT";

const PRIMARY = "#446986";
const PRIMARY_HOVER = "#162B40";

const normalize = (options = []) =>
  options.map((o) => (typeof o === "string" ? { label: o, value: o } : o));

const CustomSelect = ({
  label,
  name,
  options = [],
  register,
  required,
  error,
  placeholder,
  setValue,
  value,
  onChange,
  isMulti = false,
  disabled = false,
}) => {
  const t = useT("shell");
  placeholder = placeholder ?? t("select.placeholder");
  const rootRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Stores references for every visible option.
  const optionRefs = useRef([]);

  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [portalStyle, setPortalStyle] = useState({});

  // -1 means no option is currently highlighted.
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const isSearchDisabled = name === "rowsPerPage";

  const opts = useMemo(() => normalize(options), [options]);

  const filteredOpts = useMemo(() => {
    if (isSearchDisabled || !searchTerm.trim()) {
      return opts;
    }

    const lower = searchTerm.toLowerCase();

    return opts.filter((option) => option.label.toLowerCase().includes(lower));
  }, [opts, searchTerm, isSearchDisabled]);

  const selectedLabel = useMemo(() => {
    if (isMulti && Array.isArray(value)) {
      return value
        .map((currentValue) => {
          const found = opts.find(
            (option) => String(option.value) === String(currentValue)
          );

          return found ? found.label : "";
        })
        .filter(Boolean)
        .join(", ");
    }

    if (value !== undefined && value !== null && value !== "") {
      const found = opts.find(
        (option) => String(option.value) === String(value)
      );
      return found ? found.label : "";
    }
    return "";
  }, [value, opts, isMulti]);

  const computePortalStyle = useCallback(() => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const dropdownHeight = 200;
    const goUp = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
    setPortalStyle({
      position: "fixed",
      width: isSearchDisabled ? "auto" : rect.width,
      minWidth: rect.width,
      left: rect.left,
      zIndex: 99999,
      ...(goUp
        ? {
            bottom: window.innerHeight - rect.top,
          }
        : {
            top: rect.bottom,
          }),
    });
  }, [isSearchDisabled]);

  const closeDropdown = useCallback(() => {
    setOpen(false);
    setSearchTerm("");
    setHighlightedIndex(-1);
  }, []);

  /*
   * Find the selected option's index inside
   * the currently visible options.
   */
  const getSelectedIndex = useCallback(() => {
    if (isMulti) {
      return -1;
    }

    return filteredOpts.findIndex(
      (option) => String(option.value) === String(value)
    );
  }, [filteredOpts, value, isMulti]);

  const openDropdown = useCallback(() => {
    if (disabled) return;

    computePortalStyle();

    /*
     * Case 2:
     * If an option is already selected,
     * highlight it when opening.
     *
     * Case 1:
     * No selection -> keep -1 until ArrowDown/ArrowUp.
     */
    const selectedIndex = getSelectedIndex();

    setHighlightedIndex(selectedIndex);
    setOpen(true);

    if (!isSearchDisabled) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [disabled, computePortalStyle, getSelectedIndex, isSearchDisabled]);

  const handleToggle = () => {
    if (disabled) return;

    if (open) {
      closeDropdown();
    } else {
      openDropdown();
    }
  };

  const handleInputChange = (event) => {
    if (isSearchDisabled) return;

    const nextSearchTerm = event.target.value;

    setSearchTerm(nextSearchTerm);

    /*
     * Reset keyboard highlight whenever search changes.
     * After filtering, ArrowDown starts from first result.
     */
    setHighlightedIndex(-1);

    if (!open) {
      openDropdown();
    }
  };

  const handleFieldClick = () => {
    if (disabled) return;

    if (isSearchDisabled) {
      if (open) {
        closeDropdown();
      } else {
        openDropdown();
      }
      return;
    }

    if (!open) {
      openDropdown();
    }

    inputRef.current?.focus();
  };

  const handleSelect = useCallback(
    (option) => {
      if (disabled) return;

      if (isMulti) {
        const newValue = Array.isArray(value) ? [...value] : [];

        const index = newValue.findIndex(
          (currentValue) => String(currentValue) === String(option.value)
        );

        if (index > -1) {
          newValue.splice(index, 1);
        } else {
          newValue.push(option.value);
        }

        setValue?.(name, newValue, {
          shouldValidate: true,
          shouldDirty: true,
        });

        onChange?.(newValue);
        setSearchTerm("");

        if (!isSearchDisabled) {
          inputRef.current?.focus();
        }
      } else {
        setValue?.(name, option.value, {
          shouldValidate: true,
          shouldDirty: true,
        });

        onChange?.(option.value);
        closeDropdown();
      }
    },
    [
      disabled,
      isMulti,
      value,
      setValue,
      name,
      onChange,
      isSearchDisabled,
      closeDropdown,
    ]
  );

  /*
   * Keyboard Navigation
   */
  const handleKeyDown = useCallback(
    (event) => {
      if (disabled) return;

      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault();

          /*
           * Native-like behavior:
           * Closed dropdown + ArrowDown opens dropdown.
           */
          if (!open) {
            openDropdown();
            return;
          }

          if (filteredOpts.length === 0) return;

          setHighlightedIndex((currentIndex) => {
            // No current highlight -> first option.
            if (currentIndex === -1) {
              return 0;
            }

            // Do not go beyond last option.
            return Math.min(currentIndex + 1, filteredOpts.length - 1);
          });

          break;
        }

        case "ArrowUp": {
          event.preventDefault();

          if (!open) {
            openDropdown();
            return;
          }

          if (filteredOpts.length === 0) return;
          setHighlightedIndex((currentIndex) => {
            /*
             * If nothing is highlighted and ArrowUp
             * is pressed, start from the last option.
             */
            if (currentIndex === -1) {
              return filteredOpts.length - 1;
            }

            // Do not go above first option.
            return Math.max(currentIndex - 1, 0);
          });

          break;
        }

        case "Enter": {
          if (!open) {
            event.preventDefault();
            openDropdown();
            return;
          }

          if (highlightedIndex >= 0 && highlightedIndex < filteredOpts.length) {
            event.preventDefault();

            handleSelect(filteredOpts[highlightedIndex]);
          }

          break;
        }

        case "Escape": {
          if (open) {
            event.preventDefault();
            event.stopPropagation();

            closeDropdown();

            /*
             * Return keyboard focus to the field.
             */
            setTimeout(() => {
              inputRef.current?.focus();
            }, 0);
          }

          break;
        }

        default:
          break;
      }
    },
    [disabled, open, openDropdown, closeDropdown, filteredOpts, highlightedIndex, handleSelect,]
  );

  /*
   * Automatically scroll highlighted option into view.
   */
  useEffect(() => {
    if (!open || highlightedIndex < 0) { return; }

    const highlightedElement = optionRefs.current[highlightedIndex];

    highlightedElement?.scrollIntoView({
      block: "nearest",
    });
  }, [highlightedIndex, open]);

  /*
   * Reset option refs whenever filtered options change.
   */
  useEffect(() => {
    optionRefs.current = optionRefs.current.slice(0, filteredOpts.length);
  }, [filteredOpts.length]);

  /*
   * Update dropdown position on scroll/resize.
   */
  useEffect(() => {
    if (!open) return;

    const handleScrollOrResize = () => {
      computePortalStyle();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, computePortalStyle]);

  /*
   * Outside click handling.
   */
  useEffect(() => {
    const handleOutsideClick = (event) => {
      const clickedInsideRoot = rootRef.current?.contains(event.target);

      const clickedInsideDropdown = dropdownRef.current?.contains(event.target);

      if (!clickedInsideRoot && !clickedInsideDropdown) {
        closeDropdown();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [closeDropdown]);

  const isSelected = (optionValue) => {
    if (isMulti) {
      return (
        Array.isArray(value) &&
        value.some(
          (currentValue) => String(currentValue) === String(optionValue)
        )
      );
    }

    return String(value) === String(optionValue);
  };

  const inputDisplayValue =
    open && !isSearchDisabled ? searchTerm : selectedLabel;

  const dropdownList = (
    <ul
      ref={dropdownRef}
      role="listbox"
      style={{
        ...portalStyle,
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
      }}
      className="bg-white rounded-lg border border-gray-300 max-h-56 overflow-auto scrollbarstyle"
    >
      {filteredOpts.length === 0 ? (
        <li className="px-4 py-3 text-gray-400 text-sm select-none"
        >
          {t("select.noResults")}
        </li>
      ) : (
        filteredOpts.map((option, index) => {
          const selected = isSelected(option.value);

          const highlighted = index === highlightedIndex;

          return (
            <li
              key={`${option.value}-${index}`}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              role="option"
              aria-selected={selected}
              onMouseDown={(event) => {
                event.preventDefault();

                handleSelect(option);
              }}
              /*
               * Mouse hover updates keyboard highlight too.
               */
              onMouseEnter={() => {
                setHighlightedIndex(index);
              }}
              className={`px-4 py-2 cursor-pointer transition-colors flex items-center justify-between
                ${index !== filteredOpts.length - 1 ? "mb-1" : ""}
              `}
              style={{
                background: selected
                  ? PRIMARY
                  : highlighted
                    ? "#D6E3EC"
                    : "white",

                color: selected ? "white" : PRIMARY_HOVER,
                outline: highlighted && !selected ? `` : "none",
                outlineOffset: "-1px",
              }}
            >
              <HighlightMatch
                text={option.label}
                query={isSearchDisabled ? "" : searchTerm}
              />

              {isMulti && selected && (
                <span className="text-white font-bold ms-2">✔</span>
              )}
            </li>
          );
        })
      )}
    </ul>
  );

  return (
    <div
      ref={rootRef}
      className={`relative ${isSearchDisabled ? "inline-flex" : ""}`}
      /*
       * Required because rowsPerPage has no input.
       */
      tabIndex={isSearchDisabled && !disabled ? 0 : undefined}
      onKeyDown={isSearchDisabled ? handleKeyDown : undefined}
    >
      {label && (
        <label className="block font-medium mb-2 md:text-sm lg:text-base">
          {label}

          {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className={`bg-gray-100 rounded-lg px-4 py-2 flex items-center gap-2 cursor-pointer border border-gray-400
          ${disabled ? "opacity-60" : ""}
          ${isSearchDisabled ? "w-auto" : "w-full"}
        `}
        onMouseDown={() => {
          if (disabled) return;
          handleFieldClick();
        }}
      >
        {isSearchDisabled ? (
          <span className="text-sm whitespace-nowrap select-none text-gray-900">
            {selectedLabel || (
              <span className="text-gray-500">{placeholder}</span>
            )}
          </span>
        ) : (
          <input
            ref={inputRef}
            type="text"
            value={inputDisplayValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (!open) {
                openDropdown();
              }
            }}
            disabled={disabled}
            placeholder={selectedLabel || placeholder}
            className={`flex-1 bg-transparent outline-none text-sm min-w-0
              ${disabled ? "cursor-not-allowed" : "cursor-text"}
              ${!open && selectedLabel ? "text-gray-900" : ""}
              ${!open && !selectedLabel ? "text-gray-500" : ""}
              ${open && !searchTerm ? "text-gray-400" : "text-gray-900"}
            `}
            style={{
              caretColor: PRIMARY,
            }}
            onClick={(event) => {
              event.stopPropagation();
            }}
            autoComplete="off"
            aria-expanded={open}
            aria-haspopup="listbox"
          />
        )}

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={(event) => {
            event.preventDefault();
            event.stopPropagation();

            handleToggle();
          }}
          className="shrink-0 focus:outline-none"
          aria-label={open ? t("select.closeDropdown") : t("select.openDropdown")}
        >
          <svg
            className={`w-4 h-4 transform transition-transform duration-200
              ${open ? "rotate-180" : ""}
            `}
            viewBox="0 0 20 20"
            fill={PRIMARY}
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.584l3.71-4.354a.75.75 0 111.14.976l-4.25 5a.75.75 0 01-1.14 0l-4.25-5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {open &&
        typeof document !== "undefined" &&
        createPortal(dropdownList, document.body)}

      {register && (
        <input
          type="hidden"
          value={value ?? ""}
          {...register(name, {
            required: required ? t("form.required", { label }) : false,
          })}
        />
      )}

      {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
    </div>
  );
};

const HighlightMatch = ({ text, query }) => {
  if (!query.trim()) {
    return <span>{text}</span>;
  }

  const index = text.toLowerCase().indexOf(query.toLowerCase());

  if (index === -1) {
    return <span>{text}</span>;
  }

  return (
    <span>
      {text.slice(0, index)}
      <mark className="bg-yellow-100 text-inherit font-semibold rounded-sm px-0">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </span>
  );
};

export default CustomSelect;
