"use client";

// Building blocks shared by the two A4 documents (registration form, consent form).
import React from "react";
import Barcode128 from "./Barcode128";
import { formatDateTime } from "./printUtils";

export function DocHeader({ entityName, title, mrn }) {
  return (
    <div className="pp-doc-head">
      <div style={{ minWidth: 0 }}>
        <div className="pp-entity">{entityName}</div>
        <div className="pp-title">{title}</div>
      </div>
      {mrn ? (
        <div className="pp-code">
          <Barcode128 value={mrn} heightMm={10} />
          <div className="pp-mrn"><bdi>{mrn}</bdi></div>
        </div>
      ) : null}
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <div className="pp-sec">
      <div className="pp-sec-title">{title}</div>
      {children}
    </div>
  );
}

/** Label (bilingual node) + value with a write-on line, so unfilled fields can be completed by hand. */
export function KV({ label, value, span2 = false }) {
  return (
    <div className={`pp-kv${span2 ? " pp-span2" : ""}`}>
      <div className="pp-k">{label}</div>
      <div className="pp-v">{value === undefined || value === null || value === "" ? " " : value}</div>
    </div>
  );
}

export function PrintedFooter({ left, printedByLabel }) {
  return (
    <div className="pp-foot">
      <span>{left}</span>
      <span>
        {printedByLabel} <bdi>{formatDateTime(new Date().toISOString())}</bdi>
      </span>
    </div>
  );
}
