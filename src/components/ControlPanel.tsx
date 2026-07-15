import {
  PanelTop,
  Menu as MenuIcon,
  PanelLeft,
  PanelBottom,
  MousePointerClick,
  FileText,
  Image as ImageIcon,
  FileDown,
  Loader2,
  Globe,
  LayoutTemplate,
  XCircle,
  Sparkles,
} from "lucide-react";
import type { IgnoreOptions, SourceMode } from "../types";
import { cn } from "../utils/cn";

interface Props {
  sourceMode: SourceMode;
  setSourceMode: (m: SourceMode) => void;
  url: string;
  setUrl: (v: string) => void;
  onLoadUrl: () => void;
  urlLoading: boolean;

  ignore: IgnoreOptions;
  toggleIgnore: (k: keyof IgnoreOptions) => void;

  includeFrontMatter: boolean;
  setIncludeFrontMatter: (v: boolean) => void;

  pickMode: boolean;
  onTogglePick: () => void;
  selectedLabel: string | null;
  onClearSelection: () => void;

  isProcessing: boolean;
  processingLabel: string;
  processingPercent: number;

  onExportMarkdown: () => void;
  onCapture: (format: "png" | "pdf-multi" | "pdf-single") => void;
}

function Toggle({
  checked,
  onChange,
  icon,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition",
        checked
          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
          : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span className="flex items-center gap-2 font-medium">
        {icon}
        {label}
      </span>
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition",
          checked ? "bg-indigo-600" : "bg-slate-300"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
            checked ? "right-0.5" : "right-4"
          )}
        />
      </span>
    </button>
  );
}

export default function ControlPanel(props: Props) {
  const {
    sourceMode,
    setSourceMode,
    url,
    setUrl,
    onLoadUrl,
    urlLoading,
    ignore,
    toggleIgnore,
    includeFrontMatter,
    setIncludeFrontMatter,
    pickMode,
    onTogglePick,
    selectedLabel,
    onClearSelection,
    isProcessing,
    processingLabel,
    processingPercent,
    onExportMarkdown,
    onCapture,
  } = props;

  return (
    <aside className="flex w-full shrink-0 flex-col gap-5 border-slate-200 bg-white p-5 lg:w-[360px] lg:border-e lg:overflow-y-auto">
      {/* Source */}
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Globe className="h-4 w-4 text-indigo-600" /> مصدر الصفحة
        </h2>
        <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setSourceMode("demo")}
            className={cn(
              "rounded-lg py-1.5 text-sm font-medium transition",
              sourceMode === "demo" ? "bg-white text-indigo-700 shadow" : "text-slate-500"
            )}
          >
            صفحة تجريبية
          </button>
          <button
            onClick={() => setSourceMode("url")}
            className={cn(
              "rounded-lg py-1.5 text-sm font-medium transition",
              sourceMode === "url" ? "bg-white text-indigo-700 shadow" : "text-slate-500"
            )}
          >
            استيراد من رابط
          </button>
        </div>
        {sourceMode === "url" && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/article"
                dir="ltr"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-left focus:border-indigo-400 focus:outline-none"
              />
              <button
                onClick={onLoadUrl}
                disabled={urlLoading || !url.trim()}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {urlLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "جلب"}
              </button>
            </div>
            <p className="text-xs leading-5 text-slate-400">
              يتم الجلب عبر بروكسي CORS عام لأغراض العرض. لقطة الشاشة قد لا تعمل بدقة كاملة
              مع بعض المواقع الخارجية بسبب قيود المتصفح الأمنية على المحتوى الخارجي.
            </p>
          </div>
        )}
      </section>

      <hr className="border-slate-100" />

      {/* Ignore options */}
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
          <LayoutTemplate className="h-4 w-4 text-indigo-600" /> تجاهل عناصر الصفحة
        </h2>
        <div className="space-y-2">
          <Toggle
            checked={ignore.header}
            onChange={() => toggleIgnore("header")}
            icon={<PanelTop className="h-4 w-4" />}
            label="تجاهل الهيدر"
          />
          <Toggle
            checked={ignore.navbar}
            onChange={() => toggleIgnore("navbar")}
            icon={<MenuIcon className="h-4 w-4" />}
            label="تجاهل النافبار"
          />
          <Toggle
            checked={ignore.sidebar}
            onChange={() => toggleIgnore("sidebar")}
            icon={<PanelLeft className="h-4 w-4" />}
            label="تجاهل السايدبار"
          />
          <Toggle
            checked={ignore.footer}
            onChange={() => toggleIgnore("footer")}
            icon={<PanelBottom className="h-4 w-4" />}
            label="تجاهل الفوتر"
          />
        </div>
      </section>

      <hr className="border-slate-100" />

      {/* Element picker */}
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
          <MousePointerClick className="h-4 w-4 text-indigo-600" /> تحديد عنصر أو حاوية معيّنة
        </h2>
        <button
          onClick={onTogglePick}
          className={cn(
            "w-full rounded-xl border px-3 py-2.5 text-sm font-semibold transition",
            pickMode
              ? "border-amber-300 bg-amber-50 text-amber-700"
              : "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          )}
        >
          {pickMode ? "انقر على أي عنصر داخل المعاينة..." : "تفعيل أداة التحديد"}
        </button>
        {selectedLabel && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="truncate">
              العنصر المحدد: <code dir="ltr" className="text-indigo-600">{selectedLabel}</code>
            </span>
            <button onClick={onClearSelection} className="shrink-0 text-slate-400 hover:text-rose-500">
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      <hr className="border-slate-100" />

      {/* Markdown options */}
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Sparkles className="h-4 w-4 text-indigo-600" /> خيارات إضافية
        </h2>
        <Toggle
          checked={includeFrontMatter}
          onChange={() => setIncludeFrontMatter(!includeFrontMatter)}
          icon={<FileText className="h-4 w-4" />}
          label="إضافة بيانات وصفية (Front Matter)"
        />
      </section>

      <hr className="border-slate-100" />

      {/* Actions */}
      <section className="space-y-2">
        <h2 className="mb-1 text-sm font-bold text-slate-900">التصدير</h2>
        <button
          onClick={onExportMarkdown}
          disabled={isProcessing}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          <FileText className="h-4 w-4" /> تحويل إلى Markdown
        </button>
        <button
          onClick={() => onCapture("png")}
          disabled={isProcessing}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <ImageIcon className="h-4 w-4" /> لقطة شاشة كاملة (PNG)
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onCapture("pdf-multi")}
            disabled={isProcessing}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <FileDown className="h-4 w-4" /> PDF (صفحات A4)
          </button>
          <button
            onClick={() => onCapture("pdf-single")}
            disabled={isProcessing}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <FileDown className="h-4 w-4" /> PDF (صفحة واحدة)
          </button>
        </div>

        {isProcessing && (
          <div className="mt-3 space-y-1.5 rounded-xl border border-indigo-100 bg-indigo-50 p-3">
            <div className="flex items-center justify-between text-xs font-medium text-indigo-700">
              <span>{processingLabel}</span>
              <span>{processingPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-150"
                style={{ width: `${processingPercent}%` }}
              />
            </div>
          </div>
        )}
      </section>
    </aside>
  );
}
