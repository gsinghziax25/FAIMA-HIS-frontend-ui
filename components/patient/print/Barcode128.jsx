"use client";

// Code 128 barcode rendered as a scalable SVG (JsBarcode). Encodes the MRN = HL7 FHIR Patient.identifier.
// Props: { value: string, heightMm?: number, className?: string }
// The SVG is stretched to its container width (preserveAspectRatio="none") so the bars always fill the
// space the layout gives them; keep the container >= ~40 mm for a 17-character MRN so one module stays
// scannable (>= 0.2 mm). The human-readable text is rendered by the caller, not by the barcode.
import React, { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

export default function Barcode128({ value, heightMm = 8, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !value) return;
    try {
      JsBarcode(svg, String(value), {
        format: "CODE128",
        displayValue: false,
        margin: 0,
        width: 2,
        height: 60,
      });
      const w = svg.getAttribute("width");
      const h = svg.getAttribute("height");
      if (w && h && !svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${parseFloat(w)} ${parseFloat(h)}`);
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.style.width = "100%";
      svg.style.height = `${heightMm}mm`;
      svg.style.display = "block";
    } catch {
      // Value not encodable in Code 128 (non-ASCII). Leave the SVG empty rather than print a wrong barcode.
      while (svg.firstChild) svg.removeChild(svg.firstChild);
    }
  }, [value, heightMm]);

  if (!value) return null;
  return <svg ref={ref} className={className} role="img" aria-label={`Barcode ${value}`} shapeRendering="crispEdges" />;
}
