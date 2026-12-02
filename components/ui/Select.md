# `Select` Component — Usage Guide

A single, unified dropdown component that replaces the deprecated `CustomSelect`.
It supports static options, client-side search, server-side search, async/paginated
remote data (e.g. RTK Query), single-select, multi-select, and React Hook Form
(`required` + error display) integration out of the box.

Location: `@/components/ui/Select`

---

## 1. Quick Start

### 1.1 Static options (most common case)

```jsx
<Select
  label="Assignment Type"
  name="assignmentType"
  register={register}
  required
  error={errors.assignmentType}
  options={[
    { label: "Primary", value: "Primary" },
    { label: "Secondary", value: "Secondary" },
  ]}
  value={watch("assignmentType")}
  onChange={(val) =>
    setValue("assignmentType", val, { shouldDirty: true, shouldValidate: true })
  }
/>
```

### 1.2 Multi-select (static options)

```jsx
<Select
  label="Days of Week"
  name="workDays"
  register={register}
  required
  error={errors.workDays}
  multiple
  options={dayOptions}
  value={watch("workDays")}
  onChange={(val) =>
    setValue("workDays", val, { shouldDirty: true, shouldValidate: true })
  }
/>
```

### 1.3 Async / remote / paginated options (RTK Query lazy hook)

```jsx
const [triggerGetPatients] = useLazyGetPatientsQuery();

const loadPatients = useCallback(async (search, page) => {
  const result = await triggerGetPatients({
    search,
    pageNumber: page,
    pageSize: 10,
  }).unwrap();

  return {
    options: result.data,       // raw objects, e.g. { id, patientName, ... }
    hasMore: result.hasNextPage,
  };
}, [triggerGetPatients]);

<Select
  label="Patient"
  name="patientId"
  register={register}
  required
  error={errors.patientId}
  loadOptions={loadPatients}
  getOptionValue={(p) => p.id}
  getOptionLabel={(p) => p.patientName}
  value={watch("patientId")}
  onChange={(val) =>
    setValue("patientId", val, { shouldDirty: true, shouldValidate: true })
  }
/>
```

---

## 2. Props Reference

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `Array<string \| {label, value, disabled?}>` | `[]` | Ignored when `loadOptions` is provided. |
| `value` | `string \| number \| array` | — | Controlled. Array when `multiple`/`isMulti` is true. |
| `onChange` | `(value, rawOption(s)) => void` | — | Second arg is the raw selected object(s) — useful when you need more than the id. |
| `placeholder` | `string` | `"Select an option"` | |
| `disabled` | `boolean` | `false` | |
| `searchable` | `boolean` | `true` | Set `false` to hide the search box (e.g. a fixed "rows per page" select). |
| `searchMode` | `"client" \| "server"` | `"client"` | `"server"` disables in-component filtering; you filter `options` yourself and use `onSearchChange`. Ignored when `loadOptions` is set (async mode always manages its own fetching). |
| `onSearchChange` | `(term) => void` | — | Legacy hook for `searchMode="server"`. |
| `multiple` / `isMulti` | `boolean` | `false` | Both are accepted; `isMulti` is the legacy alias kept for `CustomSelect`-style configs. |
| `loadOptions` | `(search, page) => Promise<Array \| {options, hasMore}>` | — | Presence of this prop switches the component into **async mode**. |
| `defaultOptions` | `Array<rawOption>` | `[]` | Seeds the option list/cache before the first fetch. **Critical for edit/pre-filled forms** — see §4. |
| `debounceMs` | `number` | `300` | Debounce delay before `loadOptions` fires on search. |
| `getOptionLabel` | `(rawOption) => string` | `option => option.label` | Required whenever your raw objects aren't already `{label, value}`. |
| `getOptionValue` | `(rawOption) => value` | `option => option.value` | Same as above. |
| `label` | `string` | — | Renders a `<label>` above the control. |
| `name` | `string` | — | Required (together with `register`) for RHF integration. |
| `register` | RHF `register` fn | — | Wires up a hidden input carrying validation. |
| `required` | `boolean` | `false` | Shows `*` next to label and enforces non-empty value via RHF's `validate`. |
| `error` | RHF field error object | — | Renders `error.message` below the control. |
| `noResultsText` | `string` | `"No options found"` | |
| `loading` / `isLoading` | `boolean` | `false` | Manual external loading flag (merges with internal async loading state). |
| `className` | `string` | `""` | Applied to the trigger element. |

---

## 3. Common Use Cases

### 3.1 Inside `FormMaster` field configs

`FormMaster` already wires two field `type`s to `Select`:

| `field.type` | Behavior |
|---|---|
| `"select"` | Static options, from `field.options`. Supports `field.isMulti`. |
| `"asyncSelect"` | Remote/paginated options via `field.loadOptions`. Supports `field.getOptionLabel`, `field.getOptionValue`, `field.defaultOptions`, `field.debounceMs`. |

```js
{
  name: "specialityId",
  label: "Speciality",
  type: "select",
  required: true,
  gridCols: 1,
  options: specialityOptions, // [{label, value}]
},
{
  name: "patientId",
  label: "Patient",
  type: "asyncSelect",
  required: true,
  gridCols: 2,
  loadOptions: loadPatients,
  getOptionValue: (p) => p.id,
  getOptionLabel: (p) => p.patientName,
}
```

### 3.2 Single-select with a fixed list

Use plain `"select"` — no `loadOptions` needed. Good for enums, statuses, small lookups (< ~100 items) that you already have in memory.

### 3.3 Remote search-as-you-type (large datasets)

Use `"asyncSelect"` whenever the option list can't reasonably be loaded all at once (patients, users, products, etc.). Typing debounces into a server call; scrolling near the bottom of the list fetches the next page automatically.

### 3.4 Multi-select with chips

Pass `multiple` (or `isMulti`). Selected items render as removable chips in the trigger; `Backspace` on an empty search box removes the last chip; a "clear all" (×) button appears once something is selected.

### 3.5 Disabling search (e.g. "Rows per page")

```jsx
<Select
  searchable={false}
  options={[10, 25, 50, 100].map((n) => ({ label: String(n), value: n }))}
  value={pageSize}
  onChange={setPageSize}
/>
```

---

## 4. Guidelines & Gotchas

These are lessons learned migrating off `CustomSelect` — read this section before wiring up a new async field.

### 4.1 `defaultOptions` must match your accessors' shape — not `{label, value}`

If you supply custom `getOptionValue`/`getOptionLabel` (which you must for async fields backed by raw API objects), **`defaultOptions` has to use that same raw shape**, not a pre-normalized `{label, value}` pair.

```js
// ❌ WRONG — accessors expect p.id / p.patientName, this object has neither
getOptionValue: (p) => p.id,
getOptionLabel: (p) => p.patientName,
defaultOptions: [{ label: mappingData.patientName, value: mappingData.patientId }]

// ✅ CORRECT — same shape the accessors expect
getOptionValue: (p) => p.id,
getOptionLabel: (p) => p.patientName,
defaultOptions: [{ id: mappingData.patientId, patientName: mappingData.patientName }]
```

**Why it matters:** every option — whether from `loadOptions` or `defaultOptions` — is normalized through the same `getOptionValue`/`getOptionLabel` calls. A shape mismatch silently produces `{ value: undefined, label: undefined }`, and the selected chip/trigger falls back to showing the raw id instead of a label.

### 4.2 Always seed `defaultOptions` for edit/pre-filled forms

In async mode, the option list is empty until the dropdown is opened (that's what makes it "lazy"). If a field already has a value when the form mounts (edit mode), that value's label won't exist anywhere yet unless you seed it:

```js
defaultOptions:
  isEditMode && mappingData
    ? [{ id: mappingData.patientId, patientName: mappingData.patientName }]
    : [],
```

Prefer denormalized fields already present on your "get by id" response (e.g. `mappingData.patientName`) over waiting on a paginated list call — it's simpler and doesn't depend on which page the record happens to be on.

### 4.3 Static `"select"` fields can lose the selected option too

If your static `options` list is filtered (e.g. `.filter(p => p.isActive)`), a record that's since been deactivated will disappear from the list — even though it's still the current value. Pass a `selectedOption` alongside the field config and have `FormMaster` merge it back in if it's missing:

```js
{
  name: "providerId",
  type: "select",
  options: providerOptions, // active-only
  selectedOption: isEditMode && mappingData
    ? { label: mappingData.providerName, value: mappingData.providerId }
    : undefined,
}
```

### 4.4 `required` validation reads the live value, not a stale prop

`Select`'s hidden input uses RHF's `validate(v)` (receiving RHF's live internal value) rather than closing over the `value` prop directly. Don't refactor this into a `required: true` shorthand rule keyed off the outer `value` prop — that reintroduces a stale-closure bug where validation can lag one `setValue()` behind.

### 4.5 Don't derive "what's selected" from a `ref` alone

Internally, `Select` keeps a `Map` cache of previously-seen options (`optionsCache`) so chips/labels survive after a new search replaces the visible list. The *current* render's `displayOptions` array is always authoritative and up to date; the cache is only a fallback for values that have scrolled out of view. If you're extending this component, always check the live `displayOptions` first and fall back to the cache — reading only the cache (a `ref`) can show stale/placeholder data for one extra render, since mutating a `ref` doesn't trigger a re-render.

### 4.6 `multiple` vs `isMulti`

Both props work identically (`isMulti` is a legacy alias). Prefer `multiple` in new code; `isMulti` exists purely so old `CustomSelect`-style field configs keep working without edits.

### 4.7 Async mode ignores `searchMode`

Once `loadOptions` is provided, `Select` always manages its own fetching/debouncing — `searchMode="server"` and `onSearchChange` are legacy props that only apply when `loadOptions` is absent. Don't try to combine `loadOptions` with manual `onSearchChange` filtering.

### 4.8 Performance: `getOptionLabel`/`getOptionValue` should be stable

Prefer defining these as top-level functions or memoized with `useCallback` in the parent rather than inline arrow functions recreated every render — they're dependencies of several internal `useMemo`/`useEffect` hooks, and unstable references cause unnecessary recomputation (though not incorrect behavior, since options are still re-derived each render if needed).

---

## 5. Migration Checklist (CustomSelect → Select)

- [ ] Swap import: `CustomSelect` → `Select`.
- [ ] Rename `setValue` prop usage — `Select` takes `onChange` only; call `setValue()` yourself inside it.
- [ ] For any field previously using `isMulti`, no change needed — still supported.
- [ ] For any field that needs remote data, add `type: "asyncSelect"` with `loadOptions`, `getOptionValue`, `getOptionLabel`.
- [ ] For edit-mode forms, add `defaultOptions` (async) or `selectedOption` (static) using the raw-object/label-value shape matching your accessors — see §4.1–4.3.
- [ ] Confirm `required`/error display renders identically (no config change needed — same `field.required`/`errors[field.name]` wiring as before).

---

## 6. Known Non-Goals

- **Windowing/virtualization**: not built in. For remote datasets this is fine (pagination keeps the DOM list small); for very large **static** `options` arrays (thousands of items), pair `Select` with a windowing library instead.
- **Grouped options** (option categories/headers): not currently supported — all options render as a flat list.
- **Async validation** (e.g. "check if this value still exists server-side"): out of scope; `required` only checks for presence, not remote validity.