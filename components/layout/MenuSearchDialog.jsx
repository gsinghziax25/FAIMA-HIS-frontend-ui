"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "../ui/Dialog";
import { useGetMenusQuery } from "@/features/api/authApi";

function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export function MenuSearchDialog({
  open,
  onOpenChange,
  allowedIds, // Set of menuIds the user canRead
  parentIds, // Set of menuIds that have children (not navigable)
  getIcon,
  resolveUrl, // (apiMenu) => url
}) {
  const router = useRouter();
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const term = useDebounced(query.trim());
  const enabled = term.length >= 2;

  const { data, isFetching } = useGetMenusQuery(
    { pageNumber: 1, pageSize: 20, searchTerm: term },
    { skip: !enabled }
  );

  const results = useMemo(() => {
    if (!enabled) return [];
    return (data?.data ?? [])
      .filter((m) => allowedIds.has(m.menuId) && !parentIds.has(m.menuId))
      .map((m) => ({
        id: m.menuId,
        title: isArabic ? m.menuNameArabic || m.menuName : m.menuName,
        parent: isArabic
          ? m.parentMenuNameArabic || m.parentMenuName
          : m.parentMenuName,
        url: resolveUrl(m),
        Icon: getIcon(m.menuName),
      }));
  }, [data, enabled, allowedIds, parentIds, isArabic, getIcon, resolveUrl]);

  useEffect(() => setActive(0), [results]);
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const go = (item) => {
    if (!item?.url) return;
    onOpenChange(false);
    router.push(item.url);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      go(results[active]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        overlayClassName="bg-black/20 backdrop-blur-sm"
        className={cn(
          "top-[20%] translate-y-0 max-w-xl gap-0 p-0",
          "bg-white/40 backdrop-blur-2xl backdrop-saturate-150",
          "border border-white/50 shadow-[0_8px_32px_rgba(31,38,135,0.25)]"
        )}
      >
        <DialogTitle className="sr-only">Search menus</DialogTitle>

        <div className="flex items-center gap-3 border-b border-white/40 px-4 py-3">
          <Search className="h-5 w-5 text-gray-600" />
          <input
            autoFocus
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search menus..."
            className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500"
          />
          {isFetching && <Loader2 className="h-4 w-4 animate-spin text-gray-600" />}
        </div>

        <ul className="max-h-80 overflow-y-auto p-2">
          {!enabled && (
            <li className="px-3 py-6 text-center text-sm text-gray-600">
              Type at least 2 characters
            </li>
          )}
          {enabled && !isFetching && results.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-gray-600">
              No menus found
            </li>
          )}
          {results.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => go(item)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm transition",
                  i === active
                    ? "bg-[#ED1B24]/15 text-[#ED1B24]"
                    : "text-gray-800 hover:bg-white/50"
                )}
              >
                <item.Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate" dir="auto">
                  {item.title}
                  {item.parent && (
                    <span className="ms-2 text-xs text-gray-500">{item.parent}</span>
                  )}
                </span>
                {i === active && <CornerDownLeft className="h-3.5 w-3.5" />}
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}