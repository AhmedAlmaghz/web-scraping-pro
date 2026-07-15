import { useState, type RefObject } from "react";
import { Circle, MonitorSmartphone, ScanLine } from "lucide-react";
import type { Rect } from "../types";

interface Props {
  viewportRef: RefObject<HTMLDivElement | null>;
  pickMode: boolean;
  onElementPicked: (el: HTMLElement) => void;
  addressLabel: string;
  children: React.ReactNode;
  scanningLine: boolean;
}

function describeElement(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : "";
  const cls = el.classList.length ? `.${Array.from(el.classList)[0]}` : "";
  return `${tag}${id}${cls}`;
}

export default function PreviewPane({
  viewportRef,
  pickMode,
  onElementPicked,
  addressLabel,
  children,
  scanningLine,
}: Props) {
  const [hoverRect, setHoverRect] = useState<Rect | null>(null);
  const [hoverLabel, setHoverLabel] = useState("");

  function computeRect(target: HTMLElement): Rect | null {
    const wrapper = viewportRef.current;
    if (!wrapper) return null;
    const wrapperRect = wrapper.getBoundingClientRect();
    const elRect = target.getBoundingClientRect();
    return {
      top: elRect.top - wrapperRect.top + wrapper.scrollTop,
      left: elRect.left - wrapperRect.left + wrapper.scrollLeft,
      width: elRect.width,
      height: elRect.height,
    };
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!pickMode) return;
    const target = e.target as HTMLElement;
    if (target === viewportRef.current) {
      setHoverRect(null);
      return;
    }
    const rect = computeRect(target);
    setHoverRect(rect);
    setHoverLabel(describeElement(target));
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!pickMode) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.target as HTMLElement;
    if (target === viewportRef.current) return;
    onElementPicked(target);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-slate-100">
      {/* fake browser chrome */}
      <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex gap-1.5">
          <Circle className="h-3 w-3 fill-rose-400 text-rose-400" />
          <Circle className="h-3 w-3 fill-amber-400 text-amber-400" />
          <Circle className="h-3 w-3 fill-emerald-400 text-emerald-400" />
        </div>
        <div
          dir="ltr"
          className="flex flex-1 items-center gap-2 truncate rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500"
        >
          <MonitorSmartphone className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{addressLabel}</span>
        </div>
        {pickMode && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
            <ScanLine className="h-3.5 w-3.5" /> وضع التحديد نشط
          </span>
        )}
      </div>

      <div className="relative flex-1 overflow-hidden p-4">
        <div
          ref={viewportRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverRect(null)}
          onClickCapture={handleClick}
          className={`relative mx-auto h-full max-w-5xl overflow-y-auto rounded-lg bg-white shadow-xl ring-1 ring-slate-200 ${
            pickMode ? "cursor-crosshair" : ""
          }`}
          style={{ scrollBehavior: "auto" }}
        >
          {children}

          {hoverRect && pickMode && (
            <div
              className="pointer-events-none absolute z-40 rounded-sm border-2 border-indigo-500 bg-indigo-500/10 transition-all duration-75"
              style={{
                top: hoverRect.top,
                left: hoverRect.left,
                width: hoverRect.width,
                height: hoverRect.height,
              }}
            >
              <span className="absolute -top-6 right-0 whitespace-nowrap rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                {hoverLabel}
              </span>
            </div>
          )}

          {scanningLine && (
            <div className="pointer-events-none absolute inset-x-0 z-50 h-1 animate-[scan_1.1s_linear_infinite] bg-gradient-to-r from-transparent via-indigo-500 to-transparent shadow-[0_0_12px_2px_rgba(99,102,241,0.7)]" />
          )}
        </div>
      </div>
    </div>
  );
}
