// Prints a chunk of HTML in an isolated, invisible iframe. No popup (so popup blockers cannot swallow it), and the
// print document carries only the print stylesheet, never the app's styles.
import { PRINT_CSS } from "./printStyles";
import { buildPrintDocument, pageCssFor } from "./printUtils";

const waitForImages = (doc, timeoutMs = 4000) =>
  Promise.race([
    Promise.all(
      Array.from(doc.images || []).map((img) =>
        img.complete ? null : new Promise((resolve) => { img.onload = resolve; img.onerror = resolve; })
      )
    ),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);

export async function printHtml({ html, title, documentType, language }) {
  if (typeof document === "undefined") return;
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = iframe.contentDocument;
  doc.open();
  doc.write(
    buildPrintDocument({
      title,
      bodyHtml: html,
      css: PRINT_CSS,
      pageCss: pageCssFor(documentType),
      dir: language === "ar" ? "rtl" : "ltr",
    })
  );
  doc.close();

  await waitForImages(doc);
  // Give the engine one frame to lay the document out before the print dialog snapshots it.
  await new Promise((resolve) => setTimeout(resolve, 150));

  const cleanup = () => setTimeout(() => iframe.parentNode && iframe.parentNode.removeChild(iframe), 500);
  win.addEventListener("afterprint", cleanup, { once: true });
  setTimeout(cleanup, 120000); // safety net if afterprint never fires
  win.focus();
  win.print();
}
