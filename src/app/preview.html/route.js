const fields = [
  ["sellerName", "Seller Name"],
  ["vatNumber", "VAT Number"],
  ["invoiceDate", "Invoice Date"],
  ["invoiceTotal", "Invoice Total"],
  ["vatAmount", "VAT Amount"],
];

const escapeHtml = (value) =>
  String(value ?? "—")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const details = fields
    .map(
      ([key, label]) => `
        <div class="row">
          <dt>${label}</dt>
          <dd>${escapeHtml(searchParams.get(key) || "—")}</dd>
        </div>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Invoice Details</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        padding: 40px 16px;
        background: #f1f5f9;
        color: #0f172a;
        font-family: Arial, sans-serif;
      }
      .invoice {
        width: 100%;
        max-width: 440px;
        margin: 0 auto;
        overflow: hidden;
        border-radius: 18px;
        background: #fff;
        box-shadow: 0 12px 35px rgba(15, 23, 42, 0.14);
      }
      header { padding: 28px 24px; background: #1e3553; color: #fff; }
      header p {
        margin: 0;
        color: #bfdbfe;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 2px;
        text-transform: uppercase;
      }
      h1 { margin: 8px 0 0; font-size: 26px; }
      dl { margin: 0; padding: 0 24px; }
      .row { padding: 17px 0; border-bottom: 1px solid #e2e8f0; }
      .row:last-child { border-bottom: 0; }
      dt { color: #64748b; font-size: 13px; font-weight: 600; }
      dd {
        margin: 6px 0 0;
        overflow-wrap: anywhere;
        font-size: 16px;
        font-weight: 700;
      }
      footer {
        padding: 16px 24px;
        background: #f8fafc;
        color: #64748b;
        text-align: center;
        font-size: 12px;
      }
    </style>
  </head>
  <body>
    <article class="invoice">
      <header>
        <p>Tax Invoice</p>
        <h1>Invoice Details</h1>
      </header>
      <dl>${details}</dl>
      <footer>This invoice was generated electronically.</footer>
    </article>
  </body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
