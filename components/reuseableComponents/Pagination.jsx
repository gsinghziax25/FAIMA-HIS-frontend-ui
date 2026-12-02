"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";


export default function Pagination({ page = 1, totalPages = 1, onPrev = () => { }, onNext = () => { }, onPage = () => { } }) {
    const t = useT("shell");
    const pages = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);


    return (
        <div className="flex items-center gap-2 ">
            <Button variant="dangerOutline" onClick={onPrev} disabled={page === 1}>{t("pagination.previous")}</Button>
            {pages.map(p => (
                <Button variant="dangerOutline" key={p} onClick={() => onPage(p)} className={`px-3 py-1 rounded ${p === page ? 'bg-(--primary-red) text-white' : 'border'}`}>
                    {p}
                </Button>
            ))}
            <Button variant="dangerOutline" onClick={onNext} disabled={page === totalPages}>{t("pagination.next")}</Button>
        </div>
    );
}