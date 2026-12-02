"use client";

import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import * as Popover from "@radix-ui/react-popover";
import { useT } from "@/lib/i18n/useT";

/**
 * Accessible searchable / multi-select / async Select component.
 *
 * ------------------------------------------------------------------
 * BACKWARD COMPATIBLE USAGE (unchanged from the original component)
 * ------------------------------------------------------------------
 *
 * <Select
 *   options={userOptions}                 // [{ label, value, disabled? }]
 *   value={selectedUser}
 *   onChange={(value) => setSelectedUser(value)}
 *   searchMode="server"
 *   onSearchChange={(searchValue) => setSearchTerm(searchValue)}
 *   loading={isFetching}
 *   placeholder="Select user"
 *   searchPlaceholder="Search users..."
 * />
 *
 * ------------------------------------------------------------------
 * NEW: ASYNC / PAGINATED / MULTI-SELECT USAGE
 * ------------------------------------------------------------------
 *
 * loadOptions receives (searchTerm, page) and must return either:
 *   - a plain array of options (treated as a single, non-paginated page), or
 *   - { options: [...], hasMore: boolean }
 *
 * Example adapter for a paginated REST response shaped like:
 *   { data: [...], pageNumber, pageSize, totalPages, hasNextPage }
 *
 * const loadPatients = async (search, page) => {
 *   const res = await fetch(
 *     `/api/patients?search=${encodeURIComponent(search)}&page=${page}&pageSize=10`
 *   );
 *   const json = await res.json();
 *   return {
 *     options: json.data,
 *     hasMore: json.hasNextPage,
 *   };
 * };
 *
 * <Select
 *   multiple
 *   value={selectedPatientIds}                 // array of ids
 *   onChange={(values) => setSelectedPatientIds(values)}
 *   loadOptions={loadPatients}
 *   getOptionLabel={(p) => p.patientName}
 *   getOptionValue={(p) => p.id}
 *   placeholder="Select patients"
 *   searchPlaceholder="Search patients..."
 *   debounceMs={300}
 * />
 *
 * Notes:
 * - `defaultOptions` seeds the list before the first fetch (e.g. recently
 *   used items), and also seeds the label cache so selected chips can
 *   render immediately even before the dropdown is opened.
 * - Selected option labels are cached internally (by value) so chips keep
 *   their label even after a new search replaces the visible option list.
 * - For very large remote datasets, pagination via `loadOptions` keeps the
 *   rendered list small; if you need to render thousands of items at once
 *   client-side, pair this component with a windowing library rather than
 *   rendering the full list.
 */

const noop = () => {};

const defaultGetOptionLabel = (option) => option?.label;
const defaultGetOptionValue = (option) => option?.value;
const normalizeOptions = (value) => (Array.isArray(value) ? value : []);

const Spinner = ({ className = "h-4 w-4 text-gray-400" }) => (
  <svg
    className={`animate-spin ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    />
  </svg>
);

const RemoveIcon = () => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-3 w-3"
    aria-hidden="true"
  >
    <path
      d="M6 6l8 8M14 6l-8 8"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const Select = ({
  options = [],
  value,
  onChange,
  placeholder,
  disabled = false,
  showClearButton = true,
  noResultsText,
  searchPlaceholder,

  searchMode = "client",
  onSearchChange,

  loading = false,
  isLoading,

  className = "",

  multiple = false,
  isMulti,
  searchable = true,
  loadOptions,
  defaultOptions = [],
  debounceMs = 300,
  getOptionLabel = defaultGetOptionLabel,
  getOptionValue = defaultGetOptionValue,
  label,
  labelAdornment,
  name,
  register,
  required = false,
  error,
}) => {
  const t = useT("shell");
  placeholder = placeholder ?? t("select.placeholderOption");
  noResultsText = noResultsText ?? t("select.noOptions");
  searchPlaceholder = searchPlaceholder ?? t("select.searchPlaceholder");
  const isMultiple = isMulti ?? multiple;
  const isAsync = typeof loadOptions === "function";
  const effectiveExternalLoading = isLoading ?? loading ?? false;

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const searchInputRef = useRef(null);
  const optionRefs = useRef(new Map());
  const optionsCache = useRef(new Map());

  const generatedId = useId();
  const triggerId = `${generatedId}-trigger`;
  const listboxId = `${generatedId}-listbox`;

  const [asyncOptions, setAsyncOptions] = useState(() =>
    normalizeOptions(defaultOptions)
  );
  const [asyncPage, setAsyncPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingInitial, setIsFetchingInitial] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    const normalizedDefaultOptions = normalizeOptions(defaultOptions);
    if (normalizedDefaultOptions.length === 0) return;

    setAsyncOptions((prev) => {
      const existingValues = new Set(prev.map((o) => getOptionValue(o)));
      const newOnes = normalizedDefaultOptions.filter(
        (o) => !existingValues.has(getOptionValue(o))
      );
      return newOnes.length ? [...prev, ...newOnes] : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultOptions]);

  const loadOptionsRef = useRef(loadOptions);
  useEffect(() => {
    loadOptionsRef.current = loadOptions;
  }, [loadOptions]);

  const requestIdRef = useRef(0);

  const runLoadOptions = useCallback(async (searchTerm, pageNum, append) => {
    const fn = loadOptionsRef.current;
    if (typeof fn !== "function") return;

    const requestId = ++requestIdRef.current;

    if (append) setIsFetchingMore(true);
    else setIsFetchingInitial(true);
    setFetchError(null);

    try {
      const result = await fn(searchTerm, pageNum);
      if (requestId !== requestIdRef.current) return;

      const nextOptions = normalizeOptions(
        Array.isArray(result) ? result : result?.options
      );
      const nextHasMore = Array.isArray(result)
        ? false
        : Boolean(result?.hasMore);

      setAsyncOptions((prev) =>
        append ? [...prev, ...nextOptions] : nextOptions
      );
      setHasMore(nextHasMore);
      setAsyncPage(pageNum);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      // `true` = no message from the loader; the translated fallback is resolved at render.
      setFetchError(err?.message || true);
      if (!append) setAsyncOptions([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsFetchingInitial(false);
        setIsFetchingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAsync || !open) return undefined;
    const handle = setTimeout(() => {
      runLoadOptions(search, 1, false);
    }, debounceMs);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, open, isAsync, debounceMs]);

  const retryFetch = useCallback(() => {
    runLoadOptions(search, 1, false);
  }, [runLoadOptions, search]);

  const handleListScroll = useCallback(
    (event) => {
      if (
        !isAsync ||
        !hasMore ||
        isFetchingMore ||
        isFetchingInitial ||
        fetchError
      )
        return;
      const el = event.currentTarget;
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
      if (nearBottom) runLoadOptions(search, asyncPage + 1, true);
    },
    [
      isAsync,
      hasMore,
      isFetchingMore,
      isFetchingInitial,
      fetchError,
      runLoadOptions,
      search,
      asyncPage,
    ]
  );

  const sourceOptions = useMemo(() => {
    const normalizedOptions = normalizeOptions(
      isAsync ? asyncOptions : options
    );
    if (isAsync) return normalizedOptions;
    if (searchMode === "server") return normalizedOptions;
    if (!searchable) return normalizedOptions;

    const normalizedSearch = search.trim().toLocaleLowerCase();
    if (!normalizedSearch) return normalizedOptions;

    return normalizedOptions.filter((option) =>
      String(getOptionLabel(option) ?? "")
        .toLocaleLowerCase()
        .includes(normalizedSearch)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAsync, asyncOptions, searchMode, options, search, searchable]);

  const displayOptions = useMemo(
    () =>
      sourceOptions.map((option) => ({
        value: getOptionValue(option),
        label: getOptionLabel(option),
        disabled: Boolean(option?.isActive === false || option?.disabled),
        raw: option,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sourceOptions]
  );

  useEffect(() => {
    displayOptions.forEach((item) => {
      optionsCache.current.set(item.value, item);
    });
  }, [displayOptions]);

  const selectedValues = useMemo(() => {
    if (isMultiple) return Array.isArray(value) ? value : [];
    return value === undefined || value === null || value === "" ? [] : [value];
  }, [isMultiple, value]);

  const selectedOptionsForDisplay = useMemo(() => {
    return selectedValues.map((val) => {
      // 1) Prefer the option from the currently-loaded list — always fresh.
      const fromCurrent = displayOptions.find((item) => item.value === val);
      if (fromCurrent) return fromCurrent;

      // 2) Fall back to a previously-seen option (e.g. filtered out by a new search).
      const fromCache = optionsCache.current.get(val);
      if (fromCache) return fromCache;

      // 3) Last resort — render the raw value so the UI never crashes.
      return { value: val, label: String(val), disabled: false };
    });
  }, [selectedValues, displayOptions]);

  const selectedOption = isMultiple
    ? null
    : selectedOptionsForDisplay[0] ?? null;

  const handleSearchChange = useCallback(
    (event) => {
      const searchValue = event.target.value.replace(/^\s+/, "");
      if (isAsync && searchValue !== search) {
        requestIdRef.current += 1;
        setIsFetchingInitial(true);
        setHighlightedIndex(-1);
      }
      setSearch(searchValue);
      if (!isAsync && searchMode === "server") onSearchChange?.(searchValue);
    },
    [isAsync, search, searchMode, onSearchChange]
  );

  const getOptionId = useCallback(
    (index) => `${generatedId}-option-${index}`,
    [generatedId]
  );
  const getFirstEnabledIndex = useCallback(
    (items) => items.findIndex((item) => !item.disabled),
    []
  );
  const getSelectedIndex = useCallback(
    (items) =>
      items.findIndex(
        (item) => selectedValues.includes(item.value) && !item.disabled
      ),
    [selectedValues]
  );

  const handleOpenChange = useCallback(
    (nextOpen) => {
      if (disabled) return;
      setOpen(nextOpen);
      if (!nextOpen) {
        setSearch("");
        setHighlightedIndex(-1);
      }
    },
    [disabled]
  );

  useEffect(() => {
    if (!open) return;
    const selectedIndex = getSelectedIndex(displayOptions);
    if (selectedIndex !== -1) {
      setHighlightedIndex(selectedIndex);
      return;
    }
    setHighlightedIndex(getFirstEnabledIndex(displayOptions));
  }, [open, displayOptions, getFirstEnabledIndex, getSelectedIndex]);

  useEffect(() => {
    if (!open) return;
    if (displayOptions.length === 0) {
      setHighlightedIndex(-1);
      return;
    }
    setHighlightedIndex((currentIndex) => {
      const current = displayOptions[currentIndex];
      if (current && !current.disabled) return currentIndex;
      return getFirstEnabledIndex(displayOptions);
    });
  }, [displayOptions, open, getFirstEnabledIndex]);

  useEffect(() => {
    if (highlightedIndex < 0) return;
    const node = optionRefs.current.get(highlightedIndex);
    node?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex]);

  const selectOption = useCallback(
    (item) => {
      if (!item || item.disabled) return;

      if (isMultiple) {
        const exists = selectedValues.includes(item.value);
        const nextValues = exists
          ? selectedValues.filter((v) => v !== item.value)
          : [...selectedValues, item.value];

        const nextRawOptions = nextValues
          .map((v) => optionsCache.current.get(v)?.raw)
          .filter((raw) => raw !== undefined);

        onChange?.(nextValues, nextRawOptions);
        searchInputRef.current?.focus();
      } else {
        onChange?.(item.value, item.raw);
        setOpen(false);
        setSearch("");
        setHighlightedIndex(-1);
      }
    },
    [isMultiple, selectedValues, onChange]
  );

  const removeValue = useCallback(
    (val) => {
      const nextValues = selectedValues.filter((v) => v !== val);
      const nextRawOptions = nextValues
        .map((v) => optionsCache.current.get(v)?.raw)
        .filter((raw) => raw !== undefined);
      onChange?.(nextValues, nextRawOptions);
    },
    [selectedValues, onChange]
  );

  const clearAll = useCallback(() => {
    onChange?.(isMultiple ? [] : "", isMultiple ? [] : null);
  }, [isMultiple, onChange]);

  const moveHighlight = useCallback(
    (direction) => {
      if (displayOptions.length === 0) return;
      setHighlightedIndex((currentIndex) => {
        let nextIndex = currentIndex;
        for (let attempt = 0; attempt < displayOptions.length; attempt += 1) {
          nextIndex += direction;
          if (nextIndex >= displayOptions.length) nextIndex = 0;
          if (nextIndex < 0) nextIndex = displayOptions.length - 1;
          if (!displayOptions[nextIndex]?.disabled) return nextIndex;
        }
        return currentIndex;
      });
    },
    [displayOptions]
  );

  const handleKeyDown = useCallback(
    (event) => {
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          moveHighlight(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          moveHighlight(-1);
          break;
        case "Enter":
          event.preventDefault();
          if (highlightedIndex >= 0)
            selectOption(displayOptions[highlightedIndex]);
          break;
        case "Escape":
          event.preventDefault();
          setOpen(false);
          break;
        case "Home":
          event.preventDefault();
          setHighlightedIndex(getFirstEnabledIndex(displayOptions));
          break;
        case "End":
          event.preventDefault();
          for (let index = displayOptions.length - 1; index >= 0; index -= 1) {
            if (!displayOptions[index]?.disabled) {
              setHighlightedIndex(index);
              break;
            }
          }
          break;
        case "Backspace":
          if (isMultiple && search === "" && selectedValues.length > 0) {
            event.preventDefault();
            removeValue(selectedValues[selectedValues.length - 1]);
          }
          break;
        default:
          break;
      }
    },
    [
      displayOptions,
      getFirstEnabledIndex,
      highlightedIndex,
      moveHighlight,
      selectOption,
      isMultiple,
      search,
      selectedValues,
      removeValue,
    ]
  );

  const activeDescendant =
    highlightedIndex >= 0 ? getOptionId(highlightedIndex) : undefined;
  const showInitialLoading = isFetchingInitial || effectiveExternalLoading;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={triggerId}
          className="block font-medium mb-2 md:text-sm lg:text-base"
        >
          {label}
          {required && <span className="text-red-500">*</span>}
          {labelAdornment}
        </label>
      )}

      <Popover.Root open={open} onOpenChange={handleOpenChange}>
        {isMultiple ? (
          <Popover.Trigger asChild>
            <div
              id={triggerId}
              role="combobox"
              tabIndex={disabled ? -1 : 0}
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={open ? listboxId : undefined}
              aria-disabled={disabled || undefined}
              onKeyDown={(event) => {
                if (disabled) return;
                if (
                  event.key === "Enter" ||
                  event.key === " " ||
                  event.key === "ArrowDown"
                ) {
                  event.preventDefault();
                  handleOpenChange(true);
                }
              }}
              className={`flex min-h-10 w-full flex-wrap items-center gap-1 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-start text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 ${
                disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              } ${className}`}
            >
              {selectedOptionsForDisplay.length === 0 ? (
                <span className="px-1 text-gray-500">{placeholder}</span>
              ) : (
                selectedOptionsForDisplay.map((item) => (
                  <span
                    key={item.value}
                    className="flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-900"
                  >
                    <span className="max-w-32 truncate">{item.label}</span>
                    {!disabled && (
                      <button
                        type="button"
                        aria-label={t("select.remove", { label: item.label })}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeValue(item.value);
                        }}
                        className="rounded-full p-0.5 text-blue-700 outline-none hover:bg-blue-100 focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <RemoveIcon />
                      </button>
                    )}
                  </span>
                ))
              )}

              <span className="ms-auto flex shrink-0 items-center gap-1 ps-1">
                {showInitialLoading && (
                  <Spinner className="h-3.5 w-3.5 text-gray-400" />
                )}
                {showClearButton && selectedOptionsForDisplay.length > 0 && !disabled && (
                  <button
                    type="button"
                    aria-label={t("select.clearSelected")}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      event.stopPropagation();
                      clearAll();
                    }}
                    className="rounded p-0.5 text-gray-400 outline-none hover:bg-gray-100 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <RemoveIcon />
                  </button>
                )}
                <span aria-hidden="true" className="text-gray-500">
                  ▾
                </span>
              </span>
            </div>
          </Popover.Trigger>
        ) : (
          <div className="relative w-full">
            <Popover.Trigger asChild>
              <button
                id={triggerId}
                type="button"
                disabled={disabled}
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listboxId : undefined}
                className={`flex min-h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-start text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
              >
                <span
                  className={`min-w-0 flex-1 truncate ${
                    showClearButton && selectedValues.length > 0 && !disabled ? "pe-8" : ""
                  }`}
                >
                  {selectedOption?.label ?? placeholder}
                </span>
                <span
                  aria-hidden="true"
                  className="ms-2 shrink-0 text-gray-500"
                >
                  {showInitialLoading ? <Spinner /> : "▾"}
                </span>
              </button>
            </Popover.Trigger>
            {showClearButton && selectedValues.length > 0 && !disabled && (
              <button
                type="button"
                aria-label={t("select.clearSelection")}
                title={t("select.clearSelection")}
                onClick={() => {
                  clearAll();
                  handleOpenChange(false);
                  document.getElementById(triggerId)?.focus();
                }}
                className="absolute end-8 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 outline-none hover:bg-gray-100 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <RemoveIcon />
              </button>
            )}
          </div>
        )}

        <Popover.Portal>
          <Popover.Content
            sideOffset={4}
            align="start"
            style={{ width: "var(--radix-popover-trigger-width)" }}
            className="z-[100001] w-full rounded-md border border-gray-200 bg-white p-1 shadow-lg outline-none"
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              requestAnimationFrame(() => {
                searchInputRef.current?.focus();
              });
            }}
            onCloseAutoFocus={noop}
          >
            {searchable && (
              <div className="border-b border-gray-200 p-1">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  placeholder={searchPlaceholder}
                  autoComplete="off"
                  aria-label={searchPlaceholder}
                  aria-controls={listboxId}
                  aria-activedescendant={activeDescendant}
                  onChange={handleSearchChange}
                  onKeyDown={handleKeyDown}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-gray-400 hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
                />
              </div>
            )}

            <div
              id={listboxId}
              role="listbox"
              aria-multiselectable={isMultiple || undefined}
              aria-labelledby={triggerId}
              onKeyDown={handleKeyDown}
              onScroll={handleListScroll}
              onWheel={(event) => {
                event.stopPropagation();
                // Filtered pages may be shorter than the list viewport, so
                // scrolling down must also load more without a native scroll event.
                if (event.deltaY > 0) handleListScroll(event);
              }}
              className="mt-1 max-h-64 overflow-y-auto overscroll-contain"
            >
              {showInitialLoading ? (
                <div className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-gray-500">
                  <Spinner />
                  <span>{t("select.loading")}</span>
                </div>
              ) : fetchError ? (
                <div className="flex flex-col items-center gap-2 px-3 py-6 text-center text-sm text-gray-500">
                  <span>
                    {fetchError === true ? t("select.loadFailed") : fetchError}
                  </span>
                  <button
                    type="button"
                    onClick={retryFetch}
                    className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Retry
                  </button>
                </div>
              ) : displayOptions.length === 0 ? (
                <div
                  role="status"
                  className="px-3 py-6 text-center text-sm text-gray-500"
                >
                  {noResultsText}
                </div>
              ) : (
                <>
                  {displayOptions.map((item, index) => (
                    <SelectOption
                      key={item.value}
                      option={item}
                      index={index}
                      optionId={getOptionId(index)}
                      selected={selectedValues.includes(item.value)}
                      highlighted={index === highlightedIndex}
                      registerOption={(node) => {
                        if (node) optionRefs.current.set(index, node);
                        else optionRefs.current.delete(index);
                      }}
                      onHighlight={setHighlightedIndex}
                      onSelect={selectOption}
                    />
                  ))}

                  {isFetchingMore && (
                    <div className="flex items-center justify-center gap-2 px-3 py-2 text-xs text-gray-500">
                      <Spinner className="h-3.5 w-3.5" />
                      <span>{t("select.loadingMore")}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {/* --- RHF integration: hidden field carries `required` validation --- */}
      {register && name && (
        <input
          type="hidden"
          tabIndex={-1}
          aria-hidden="true"
          value={isMultiple ? JSON.stringify(value ?? []) : value ?? ""}
          {...register(name, {
            validate: (v) => {
              if (!required) return true;
              if (Array.isArray(v)) {
                return (
                  v.length > 0 ||
                  t("form.required", { label: label || t("form.thisField") })
                );
              }
              return (
                (v !== undefined && v !== null && v !== "") ||
                t("form.required", { label: label || t("form.thisField") })
              );
            },
          })}
        />
      )}

      {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
    </div>
  );
};

const SelectOption = memo(function SelectOption({
  option,
  index,
  optionId,
  selected,
  highlighted,
  registerOption,
  onHighlight,
  onSelect,
}) {
  const handleMouseMove = useCallback(() => {
    if (!option.disabled) onHighlight(index);
  }, [index, onHighlight, option.disabled]);

  const handleMouseDown = useCallback((event) => {
    event.preventDefault();
  }, []);

  const handleClick = useCallback(() => {
    onSelect(option);
  }, [onSelect, option]);

  return (
    <div
      ref={registerOption}
      id={optionId}
      role="option"
      aria-selected={selected}
      aria-disabled={
        option.disabled || option.isActive === false ? true : undefined
      }
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onClick={option.disabled ? undefined : handleClick}
      className={`flex cursor-pointer select-none items-center justify-between rounded-sm px-3 py-2 text-sm
        ${highlighted ? "bg-gray-300/50 text-gray-900" : " text-gray-900"}
        ${selected ? "font-medium" : "font-normal"}
        ${option.disabled ? "cursor-not-allowed opacity-50" : ""}
      `}
    >
      <span className="truncate">{option.label}</span>
      {selected && (
        <span aria-hidden="true" className="ms-3 shrink-0">
          ✓
        </span>
      )}
    </div>
  );
});

export default Select;
