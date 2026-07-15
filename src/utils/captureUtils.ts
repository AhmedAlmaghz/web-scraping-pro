import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import type { IgnoreOptions } from "../types";
import { buildExcludedSelectorList } from "./markdownConverter";

export interface CaptureProgressCallback {
  (percent: number, label: string): void;
}

/** Smoothly animates the scrollTop of a container from 0 to max, giving visual feedback
 * that the whole page (top to bottom) is being scanned before the final full snapshot
 * is generated. This is purely cosmetic/UX; the actual image is produced afterwards via
 * a full-height DOM clone so nothing is missed regardless of the animation. */
async function simulateFullScroll(container: HTMLElement, onProgress?: CaptureProgressCallback) {
  const maxScroll = container.scrollHeight - container.clientHeight;
  if (maxScroll <= 4) {
    onProgress?.(45, "الصفحة قصيرة، لا حاجة للتمرير...");
    return;
  }
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    container.scrollTop = (maxScroll * i) / steps;
    const pct = 5 + Math.round((i / steps) * 40); // 5% -> 45%
    onProgress?.(pct, `جاري التمرير عبر الصفحة... (${Math.round((i / steps) * 100)}%)`);
    await new Promise((r) => setTimeout(r, 18));
  }
  container.scrollTop = 0;
  await new Promise((r) => setTimeout(r, 80));
}

function temporarilyHideExcluded(root: HTMLElement, options: IgnoreOptions): () => void {
  const selectors = buildExcludedSelectorList(options);
  if (!selectors.length) return () => {};
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(selectors.join(",")));
  const previous = nodes.map((n) => n.style.display);
  nodes.forEach((n) => (n.style.display = "none"));
  return () => {
    nodes.forEach((n, i) => (n.style.display = previous[i]));
  };
}

export interface FullPageCaptureResult {
  canvas: HTMLCanvasElement;
}

/**
 * Captures the FULL content of `target` (regardless of its current visible/scrolled
 * area) into a single canvas image, honoring the ignore options by hiding matched
 * sections beforehand.
 */
export async function captureFullElement(
  target: HTMLElement,
  ignore: IgnoreOptions,
  onProgress?: CaptureProgressCallback
): Promise<FullPageCaptureResult> {
  onProgress?.(2, "تجهيز الصفحة للالتقاط...");
  const restore = temporarilyHideExcluded(target, ignore);

  try {
    await simulateFullScroll(target, onProgress);

    onProgress?.(55, "جاري إنشاء صورة كاملة للصفحة...");
    const canvas = await html2canvas(target, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      scale: Math.min(2, window.devicePixelRatio || 1.5),
      scrollX: 0,
      scrollY: 0,
      windowWidth: target.scrollWidth,
      onclone: (_doc, el) => {
        el.style.maxHeight = "none";
        el.style.height = "auto";
        el.style.overflow = "visible";
        (el as HTMLElement).scrollTop = 0;
      },
    });
    onProgress?.(95, "جاري إنهاء المعالجة...");
    return { canvas };
  } finally {
    restore();
  }
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("تعذر إنشاء الصورة"));
    }, "image/png");
  });
}

/** Builds a multi-page A4 PDF by slicing the tall canvas into page-sized chunks. */
export function canvasToMultiPagePdf(canvas: HTMLCanvasElement): Blob {
  const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgWidthPt = pageWidth;
  const scale = imgWidthPt / canvas.width;
  const imgHeightPt = canvas.height * scale;

  const pageHeightPx = pageHeight / scale;
  let renderedPx = 0;
  let pageIndex = 0;

  while (renderedPx < canvas.height) {
    const sliceHeightPx = Math.min(pageHeightPx, canvas.height - renderedPx);
    const sliceCanvas = document.createElement("canvas");
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeightPx;
    const ctx = sliceCanvas.getContext("2d")!;
    ctx.drawImage(
      canvas,
      0,
      renderedPx,
      canvas.width,
      sliceHeightPx,
      0,
      0,
      canvas.width,
      sliceHeightPx
    );
    const sliceData = sliceCanvas.toDataURL("image/jpeg", 0.92);
    if (pageIndex > 0) pdf.addPage();
    pdf.addImage(sliceData, "JPEG", 0, 0, imgWidthPt, sliceHeightPx * scale);
    renderedPx += sliceHeightPx;
    pageIndex++;
  }

  void imgHeightPt;
  return pdf.output("blob");
}

/** Builds a single continuous-page PDF matching the full screenshot's aspect ratio. */
export function canvasToSinglePagePdf(canvas: HTMLCanvasElement): Blob {
  const widthPt = 595.28; // A4 width in pt
  const scale = widthPt / canvas.width;
  const heightPt = canvas.height * scale;
  const pdf = new jsPDF({ unit: "pt", format: [widthPt, heightPt], orientation: "portrait" });
  const imgData = canvas.toDataURL("image/jpeg", 0.92);
  pdf.addImage(imgData, "JPEG", 0, 0, widthPt, heightPt);
  return pdf.output("blob");
}
