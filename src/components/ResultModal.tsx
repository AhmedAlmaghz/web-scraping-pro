import { useState } from "react";
import { X, Copy, Check, Download, FileText, Image as ImageIcon } from "lucide-react";
import type { ResultPayload } from "../types";
import { downloadMarkdown, triggerDownload } from "../utils/markdownConverter";

export default function ResultModal({
  result,
  onClose,
}: {
  result: ResultPayload;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!result.markdown) return;
    await navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function handleDownload() {
    if (result.kind === "markdown" && result.markdown) {
      downloadMarkdown(result.markdown, result.filename);
    } else if (result.imageUrl && result.kind === "png") {
      const a = document.createElement("a");
      a.href = result.imageUrl;
      a.download = result.filename;
      a.click();
    } else if (result.pdfBlob) {
      triggerDownload(result.pdfBlob, result.filename);
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            {result.kind === "markdown" ? (
              <FileText className="h-5 w-5 text-indigo-600" />
            ) : (
              <ImageIcon className="h-5 w-5 text-indigo-600" />
            )}
            {result.kind === "markdown" && "معاينة ملف Markdown"}
            {result.kind === "png" && "معاينة لقطة الشاشة الكاملة"}
            {(result.kind === "pdf-multi" || result.kind === "pdf-single") && "تم إنشاء ملف PDF"}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-5">
          {result.kind === "markdown" && (
            <pre
              dir="ltr"
              className="max-h-[55vh] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 text-left text-xs leading-6 text-slate-700"
            >
              {result.markdown}
            </pre>
          )}
          {result.kind === "png" && result.imageUrl && (
            <div className="rounded-xl border border-slate-200 bg-white p-2">
              <img src={result.imageUrl} alt="لقطة الشاشة" className="w-full rounded-lg" />
            </div>
          )}
          {(result.kind === "pdf-multi" || result.kind === "pdf-single") && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center">
              <FileText className="h-10 w-10 text-indigo-500" />
              <p className="font-semibold text-slate-700">تم إنشاء ملف PDF بنجاح</p>
              {result.meta?.pages && (
                <p className="text-sm text-slate-400">عدد الصفحات: {result.meta.pages}</p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <div className="text-xs text-slate-400">
            {result.meta && `الأبعاد: ${result.meta.width}×${result.meta.height}px`}
          </div>
          <div className="flex gap-2">
            {result.kind === "markdown" && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                {copied ? "تم النسخ" : "نسخ النص"}
              </button>
            )}
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" /> تحميل الملف
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
