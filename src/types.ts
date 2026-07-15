export type SourceMode = "demo" | "url";

export interface IgnoreOptions {
  header: boolean;
  navbar: boolean;
  sidebar: boolean;
  footer: boolean;
}

export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface SelectedTarget {
  el: HTMLElement;
  label: string;
}

export type ExportKind = "markdown" | "png" | "pdf-multi" | "pdf-single";

export interface ResultPayload {
  kind: ExportKind;
  filename: string;
  markdown?: string;
  imageUrl?: string;
  pdfBlob?: Blob;
  meta?: { width: number; height: number; pages?: number };
}

export interface ToastMsg {
  id: number;
  type: "success" | "error" | "info";
  text: string;
}

export interface LogEntry {
  id: number;
  time: string;
  action: string;
  status: "success" | "error";
  detail?: string;
}
