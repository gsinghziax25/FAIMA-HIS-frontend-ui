// One stylesheet for every print artefact. All rules are namespaced with `pp-` so they cannot leak into (or be
// altered by) the app's Tailwind styles, and the very same string is injected into the isolated print frame, so
// what the clerk previews is what comes out of the printer. Physical sizes are in millimetres.

export const PRINT_CSS = `
.pp-root,.pp-root *{box-sizing:border-box}
.pp-root{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic","Noto Sans Arabic",Arial,sans-serif;color:#111;
  -webkit-print-color-adjust:exact;print-color-adjust:exact;line-height:1.25;background:#fff}
.pp-root bdi{unicode-bidi:isolate}
.pp-ar{font-family:Tahoma,"Noto Naskh Arabic","Noto Sans Arabic","Segoe UI",Arial,sans-serif;direction:rtl;unicode-bidi:isolate}
.pp-rtl{direction:rtl}
.pp-ellipsis{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pp-muted{color:#555}
.pp-photo{background:#e5e9ee;border:.2mm solid #9aa5b1;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#5a6673;font-weight:700}
.pp-photo img{width:100%;height:100%;object-fit:cover;display:block}

/* ---------- bilingual label ---------- */
.pp-bi{display:flex;justify-content:space-between;align-items:baseline;gap:2mm}
.pp-bi .pp-en{text-align:start}
.pp-bi .pp-ar{text-align:end}
.pp-bi.pp-single{display:block}

/* ---------- patient card (CR80 85.6 x 54 mm) ---------- */
.pp-card-side{width:85.6mm;height:54mm;display:flex;flex-direction:column;overflow:hidden;position:relative;
  background:#fff;border:.15mm solid #c3cbd4;page-break-after:always;break-after:page}
.pp-card-side:last-child{page-break-after:auto;break-after:auto}
.pp-card-side + .pp-card-side{margin-top:var(--pp-gap,0)}
.pp-card-head{flex:none;height:8mm;background:#1f4e79;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 3mm;gap:2mm}
.pp-card-head .pp-entity{font-size:8pt;font-weight:700;letter-spacing:.2pt}
.pp-card-head .pp-kind{font-size:6pt;text-align:end;line-height:1.1;opacity:.95}
.pp-card-main{flex:1;min-height:0;display:flex;gap:2.5mm;padding:2mm 3mm 0}
.pp-card-photo{width:19mm;height:24mm;flex:none;font-size:14pt}
.pp-card-id{flex:1;min-width:0}
.pp-card-name{font-size:8.5pt;font-weight:700;line-height:1.15;max-height:7.2mm;overflow:hidden}
.pp-card-name-ar{font-size:9pt;font-weight:700;line-height:1.2;margin-top:.6mm}
.pp-card-meta{margin-top:1.2mm;font-size:6.8pt;line-height:1.35}
.pp-card-meta b{font-weight:700}
.pp-card-foot{flex:none;height:15.5mm;display:flex;align-items:flex-end;gap:3mm;padding:0 3mm 1.8mm}
.pp-card-code{flex:1;min-width:0}
.pp-card-mrn{font-size:7pt;font-weight:700;letter-spacing:.3pt;margin-top:.5mm;text-align:center}
.pp-card-qr{width:13mm;height:13mm;flex:none}
.pp-card-qr svg{width:100%;height:100%;display:block}
.pp-card-back-body{flex:1;padding:2.5mm 3.5mm;font-size:6.6pt;line-height:1.35;display:flex;flex-direction:column;gap:1.6mm}
.pp-card-back-body h4{margin:0 0 .4mm;font-size:6.8pt;font-weight:700;color:#1f4e79;text-transform:uppercase;letter-spacing:.2pt}
.pp-card-back-body .pp-row{display:flex;justify-content:space-between;gap:2mm}
.pp-card-back-body .pp-instr{border-top:.15mm solid #c3cbd4;padding-top:1.4mm;color:#333}
.pp-card-strip{flex:none;height:6mm;background:#1f4e79;color:#fff;font-size:6pt;display:flex;align-items:center;justify-content:center;padding:0 3mm;text-align:center}

/* ---------- wristband (250 x 25 mm) ---------- */
.pp-band{width:250mm;height:25mm;display:flex;align-items:stretch;overflow:hidden;background:#fff;border:.15mm solid #9aa5b1;border-radius:3mm}
.pp-band-main{flex:1;min-width:0;display:flex;align-items:center;gap:4mm;padding:2mm 4mm}
.pp-band-name{flex:1.5;min-width:0}
.pp-band-name .pp-n-en{font-size:13pt;font-weight:800;line-height:1.1}
.pp-band-name .pp-n-ar{font-size:12.5pt;font-weight:700;line-height:1.25}
.pp-band-name .pp-ids{margin-top:1mm;font-size:8.5pt;display:flex;flex-wrap:wrap;gap:0 3.5mm;line-height:1.3}
.pp-band-name .pp-ids b{font-weight:800}
.pp-band-clin{width:40mm;flex:none;border:.25mm solid #111;height:19mm;padding:1mm 1.6mm;font-size:6.5pt;line-height:1.2;display:flex;flex-direction:column;justify-content:space-between}
.pp-band-clin .pp-line{border-bottom:.2mm solid #666;height:4.6mm}
.pp-band-clin .pp-blood{font-size:8pt;font-weight:800}
.pp-band-code{width:62mm;flex:none}
.pp-band-code .pp-mrn{margin-top:.6mm;font-size:8pt;font-weight:800;text-align:center;letter-spacing:.4pt}
.pp-band-tail{width:34mm;flex:none;border-inline-start:.3mm dashed #8a96a3;display:flex;align-items:center;justify-content:center;font-size:6pt;color:#8a96a3;text-align:center;padding:0 2mm}

/* ---------- specimen / patient label (50 x 25 mm) ---------- */
.pp-label{width:50mm;height:25mm;padding:1.4mm 1.8mm 1mm;display:flex;flex-direction:column;overflow:hidden;background:#fff;page-break-after:always;break-after:page}
.pp-label:last-child{page-break-after:auto;break-after:auto}
.pp-label + .pp-label{margin-top:var(--pp-gap,0)}
.pp-label .pp-l-en{font-size:7.4pt;font-weight:800;line-height:1.15;max-height:5.6mm;overflow:hidden}
.pp-label .pp-l-ar{font-size:7.4pt;font-weight:700;line-height:1.2}
.pp-label .pp-l-ids{display:flex;justify-content:space-between;gap:1mm;font-size:6.2pt;line-height:1.3;margin-top:.4mm}
.pp-label .pp-l-ids b{font-weight:800}
.pp-label .pp-l-code{margin-top:auto}
.pp-label .pp-l-mrn{font-size:6.4pt;font-weight:800;text-align:center;letter-spacing:.3pt;margin-top:.3mm}

/* ---------- A4 documents ---------- */
.pp-a4{width:var(--pp-a4-w,auto);padding:var(--pp-a4-pad,0);font-size:9.2pt;line-height:1.35;background:#fff}
.pp-page{page-break-after:always;break-after:page}
.pp-page:last-child{page-break-after:auto;break-after:auto}
.pp-page + .pp-page{margin-top:var(--pp-gap,0)}
.pp-doc-head{display:flex;justify-content:space-between;align-items:flex-start;gap:6mm;border-bottom:.6mm solid #1f4e79;padding-bottom:3mm;margin-bottom:4mm}
.pp-doc-head .pp-entity{font-size:13pt;font-weight:800;color:#1f4e79}
.pp-doc-head .pp-title{font-size:11pt;font-weight:700;margin-top:1mm}
.pp-doc-head .pp-code{width:56mm;flex:none}
.pp-doc-head .pp-code .pp-mrn{text-align:center;font-size:8pt;font-weight:800;margin-top:.6mm}
.pp-sec{margin-top:4mm;page-break-inside:avoid;break-inside:avoid}
.pp-sec-title{background:#e8eef5;border-inline-start:1.2mm solid #1f4e79;padding:1mm 2.5mm;font-weight:800;font-size:9.4pt;color:#1f4e79}
.pp-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.6mm 6mm;margin-top:2mm}
.pp-grid.pp-cols3{grid-template-columns:1fr 1fr 1fr}
.pp-grid .pp-span2{grid-column:span 2}
.pp-kv .pp-k{font-size:7.4pt;color:#555}
.pp-kv .pp-v{min-height:5.2mm;border-bottom:.2mm solid #999;font-weight:700;padding-top:.6mm;overflow-wrap:anywhere}
.pp-table{width:100%;border-collapse:collapse;margin-top:2mm;font-size:8.4pt}
.pp-table th,.pp-table td{border:.2mm solid #999;padding:1mm 1.6mm;text-align:start;vertical-align:top}
.pp-table th{background:#f1f4f8;font-weight:700;font-size:7.6pt}
.pp-sign-row{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:14mm;page-break-inside:avoid;break-inside:avoid}
.pp-sign-row.pp-cols3{grid-template-columns:1fr 1fr 1fr;gap:6mm}
.pp-sign{border-top:.3mm solid #111;padding-top:1.2mm;font-size:8pt}
.pp-sign .pp-date{margin-top:8mm}
.pp-foot{margin-top:6mm;font-size:7.2pt;color:#666;border-top:.2mm solid #bbb;padding-top:1.4mm;display:flex;justify-content:space-between;gap:4mm}
.pp-notice{margin-top:3mm;border:.25mm solid #888;padding:3mm;font-size:9pt;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.pp-notice.pp-ar{font-size:9.6pt;line-height:1.7}
.pp-notice-empty{margin-top:3mm;border:.25mm dashed #b45309;background:#fffbeb;color:#92400e;padding:3mm;font-size:9pt}
.pp-choice{display:flex;gap:10mm;margin-top:4mm;font-size:9.4pt;font-weight:700}
.pp-box{display:inline-block;width:4.2mm;height:4.2mm;border:.3mm solid #111;vertical-align:-1mm;margin-inline-end:1.6mm}
`;
