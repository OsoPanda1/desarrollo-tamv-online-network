"use client";

import { useState, type ChangeEvent } from "react";
import { FORUM_ATTACHMENT_MIME_TYPES, FORUM_LIMITS } from "@/lib/forum/policy";

export type PendingFile = { filename: string; mimeType: string; dataBase64: string; size: number };
export type PublicAttachment = { id?: string; filename: string; mimeType: string; byteSize: number };

const ACCEPT = ".png,.jpg,.jpeg,.webp,.pdf,.txt,.md";
const EXTENSION_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  pdf: "application/pdf",
  txt: "text/plain",
  md: "text/markdown",
};

// Some browsers report an empty type for .md files. The server still checks the bytes.
function declaredType(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_TYPES[extension] ?? "";
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      if (comma < 0) reject(new Error("No fue posible leer el archivo."));
      else resolve(result.slice(comma + 1));
    };
    reader.onerror = () => reject(new Error("No fue posible leer el archivo."));
    reader.readAsDataURL(file);
  });
}

/**
 * Chooses files for a topic or reply. Limits mirror the server policy so most
 * mistakes are explained before upload; the server still checks every file.
 */
export function AttachmentPicker({
  value,
  onChange,
  disabled,
}: {
  value: PendingFile[];
  onChange: (files: PendingFile[]) => void;
  disabled?: boolean;
}) {
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const list = event.target.files;
    const picked: File[] = list ? Array.from(list) : [];
    event.target.value = "";
    if (picked.length === 0) return;
    setError("");
    if (value.length + picked.length > FORUM_LIMITS.attachmentsPerPost) {
      setError(`Puedes adjuntar hasta ${FORUM_LIMITS.attachmentsPerPost} archivos por publicación.`);
      return;
    }
    const allowed: string[] = [...FORUM_ATTACHMENT_MIME_TYPES];
    for (const file of picked) {
      if (!allowed.includes(declaredType(file))) {
        setError(`"${file.name}" no es un tipo permitido (PNG, JPG, WEBP, PDF, TXT o Markdown).`);
        return;
      }
      if (file.size === 0 || file.size > FORUM_LIMITS.attachmentMaxBytes) {
        setError(`"${file.name}" debe pesar entre 1 byte y ${FORUM_LIMITS.attachmentMaxBytes / 1024 / 1024} MB.`);
        return;
      }
    }
    const total = [...value, ...picked.map((file) => ({ size: file.size }))].reduce((sum, file) => sum + file.size, 0);
    if (total > FORUM_LIMITS.attachmentsTotalMaxBytes) {
      setError(`Los archivos no pueden superar ${FORUM_LIMITS.attachmentsTotalMaxBytes / 1024 / 1024} MB en total.`);
      return;
    }
    setReading(true);
    try {
      const encoded: PendingFile[] = [];
      for (const file of picked) {
        encoded.push({ filename: file.name, mimeType: declaredType(file), dataBase64: await readAsBase64(file), size: file.size });
      }
      onChange([...value, ...encoded]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible leer los archivos.");
    } finally {
      setReading(false);
    }
  }

  return <div className="grid gap-2 text-sm">
    <label className="grid gap-1">
      <span className="font-medium">Adjuntar archivos (opcional)</span>
      <input
        className="text-xs file:mr-3 file:rounded-full file:border file:border-border file:bg-background file:px-3 file:py-1"
        type="file"
        multiple
        accept={ACCEPT}
        disabled={disabled || reading || value.length >= FORUM_LIMITS.attachmentsPerPost}
        onChange={(event) => void handleFiles(event)}
      />
    </label>
    <p className="text-xs text-muted-foreground">
      Hasta {FORUM_LIMITS.attachmentsPerPost} archivos, {FORUM_LIMITS.attachmentMaxBytes / 1024 / 1024} MB cada uno. Tipos: PNG, JPG, WEBP, PDF, TXT y Markdown. Son públicos.
    </p>
    {reading && <p className="text-xs text-muted-foreground" role="status">Preparando archivos…</p>}
    {error && <p className="text-xs text-red-900" role="alert">{error}</p>}
    {value.length > 0 && <ul className="flex flex-wrap gap-2">
      {value.map((file, index) => <li className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs" key={`${file.filename}-${index}`}>
        <span>{file.filename} · {formatSize(file.size)}</span>
        <button className="underline underline-offset-4 disabled:opacity-60" type="button" disabled={disabled} onClick={() => onChange(value.filter((_, position) => position !== index))}>Quitar</button>
      </li>)}
    </ul>}
  </div>;
}

/** Download links for stored attachments. Each link points at the server route that re-checks visibility. */
export function AttachmentList({ attachments }: { attachments?: PublicAttachment[] }) {
  if (!attachments || attachments.length === 0) return null;
  return <ul aria-label="Archivos adjuntos" className="mt-3 flex flex-wrap gap-2">
    {attachments.map((file, index) => <li key={file.id ?? `${file.filename}-${index}`}>
      {file.id
        ? <a className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs underline underline-offset-4" href={`/api/forum/attachments/${file.id}`} download={file.filename}>
            {file.filename} · {formatSize(file.byteSize)}
          </a>
        : <span className="inline-flex rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{file.filename} · {formatSize(file.byteSize)}</span>}
    </li>)}
  </ul>;
}
