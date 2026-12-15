"use client";

import { useState } from "react";
import { DownloadOutlinedIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/Toast";
import { apiFetch, validationMessage } from "@/lib/api";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** "Mollë të kuqe" → "molle-te-kuqe", matching the name the API suggests. */
function fileBase(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "foto";
}

/** Small corner button over a picture that saves the full-size file to the computer. */
export function DownloadImageButton({ path, name, label }: { path: string; name: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  async function download() {
    setBusy(true);
    try {
      // Fetched rather than linked: the endpoint needs the session cookie and our origin.
      const file = await apiFetch<Blob>(path, { auth: true, responseType: "blob" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileBase(name)}.${EXTENSIONS[file.type] ?? "jpg"}`;
      link.click();
      // Revoked on a later tick so the browser has started reading it.
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (caught) {
      showToast(validationMessage(caught, "Fotoja nuk u shkarkua. Provo përsëri."), { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy}
      aria-label={label}
      title="Shkarko"
      className="absolute right-1.5 bottom-1.5 grid size-8 cursor-pointer place-items-center rounded-full bg-black/65 text-white hover:bg-black/85 disabled:cursor-wait disabled:opacity-60"
      onClick={() => void download()}
    >
      <DownloadOutlinedIcon sx={{ fontSize: 18 }} />
    </button>
  );
}
