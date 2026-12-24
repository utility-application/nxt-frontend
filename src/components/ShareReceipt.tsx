"use client";

import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, LoaderCircle, Share2 } from "lucide-react";
import Button from "@/components/ui/Button";

type Format = "pdf" | "image";

type Props = { targetId: string; fileName: string; title: string };

async function snapshot(node: HTMLElement, format: Format) {
  const { toJpeg, toPng } = await import("html-to-image");
  const options = {
    cacheBust: true,
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    filter: (child: HTMLElement) => child.dataset?.shareHide === undefined,
  };
  return format === "pdf"
    ? toJpeg(node, { ...options, pixelRatio: 2, quality: 0.9 })
    : toPng(node, { ...options, pixelRatio: 3 });
}

async function toPdf(dataUrl: string, node: HTMLElement) {
  const { jsPDF } = await import("jspdf");
  const { width, height } = node.getBoundingClientRect();
  const margin = 24;
  const pdf = new jsPDF({ unit: "pt", format: [width + margin * 2, height + margin * 2] });
  pdf.addImage(dataUrl, "JPEG", margin, margin, width, height);
  return pdf.output("blob");
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function deliver(file: File, title: string) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  download(file);
}

export default function ShareReceipt({ targetId, fileName, title }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState<Format | null>(null);
  const [error, setError] = useState<string | null>(null);

  function open() {
    setError(null);
    dialog.current?.showModal();
  }

  function close() {
    if (!busy) dialog.current?.close();
  }

  async function share(format: Format) {
    const node = document.getElementById(targetId);
    if (!node) return;
    setBusy(format);
    setError(null);
    try {
      const dataUrl = await snapshot(node, format);
      const file =
        format === "image"
          ? new File([await (await fetch(dataUrl)).blob()], `${fileName}.png`, { type: "image/png" })
          : new File([await toPdf(dataUrl, node)], `${fileName}.pdf`, { type: "application/pdf" });
      await deliver(file, title);
      dialog.current?.close();
    } catch {
      setError("We couldn’t create the receipt. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  const option = "w-full justify-center rounded-control";

  return (
    <>
      <Button block onClick={open}>
        <Share2 aria-hidden className="size-4" />
        Share receipt
      </Button>

      <dialog
        ref={dialog}
        aria-labelledby="share-receipt-title"
        onCancel={event => busy && event.preventDefault()}
        onClick={event => event.target === event.currentTarget && close()}
        className="m-auto w-[min(20rem,calc(100%-2.5rem))] rounded-card bg-surface p-5 text-fg shadow-float backdrop:bg-black/50 backdrop:backdrop-blur-[2px]"
      >
        <h2 id="share-receipt-title" className="mb-4 text-center text-lead font-semibold">
          Share receipt
        </h2>
        <div className="grid gap-2.5">
          <Button variant="soft" className={option} disabled={busy !== null} onClick={() => share("pdf")}>
            {busy === "pdf" ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <FileText aria-hidden className="size-4" />
            )}
            {busy === "pdf" ? "Preparing PDF…" : "PDF"}
          </Button>
          <Button variant="soft" className={option} disabled={busy !== null} onClick={() => share("image")}>
            {busy === "image" ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <ImageIcon aria-hidden className="size-4" />
            )}
            {busy === "image" ? "Preparing image…" : "Image"}
          </Button>
          <Button variant="ghost" className={option} disabled={busy !== null} onClick={close}>
            Cancel
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-center text-small text-danger">
            {error}
          </p>
        )}
      </dialog>
    </>
  );
}
