"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { FlagOutlinedIcon } from "@/components/ui/icons";
import { reportOfferPrice } from "@/features/offers/api";
import { validationMessage } from "@/lib/api";
import { button, input } from "@/lib/ui";
import { PRICE_REPORT_MAX, priceReportSchema } from "@/schemas/priceReport";

type ReportPriceButtonProps = {
  offerId: string;
  offerName: string;
  className?: string;
};

export function ReportPriceButton({ offerId, offerName, className = "" }: ReportPriceButtonProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { showToast } = useToast();
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // The modal focuses its own surface on open; move focus into the field right after.
  useEffect(() => {
    if (!open) {
      return;
    }
    const frame = window.requestAnimationFrame(() => textareaRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function close() {
    if (pending) {
      return;
    }
    setOpen(false);
    setError(null);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = priceReportSchema.safeParse({ message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Kontrollo mesazhin.");
      return;
    }
    setError(null);
    setPending(true);
    try {
      await reportOfferPrice(offerId, parsed.data.message);
      setOpen(false);
      setMessage("");
      showToast("Faleminderit! Raporti u dërgua dhe do ta shqyrtojmë.", { tone: "success" });
    } catch (caught) {
      setError(validationMessage(caught, "Raporti nuk u dërgua. Provo përsëri."));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-transparent px-1 text-sm font-bold text-ink underline-offset-4 hover:underline ${className}`}
        onClick={() => setOpen(true)}
      >
        <FlagOutlinedIcon sx={{ fontSize: 18 }} aria-hidden />
        Raporto çmimin
      </button>
      <Modal
        open={open}
        title="Raporto çmimin"
        size="md"
        onClose={close}
        footer={
          <>
            <button type="button" className={button({ variant: "secondary" })} onClick={close} disabled={pending}>
              Anulo
            </button>
            <button
              type="submit"
              form={`${fieldId}-form`}
              className={button()}
              disabled={pending}
              aria-busy={pending}
            >
              {pending ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner label="Duke u dërguar" size="sm" block={false} tone="onAccent" />
                  Duke u dërguar…
                </span>
              ) : (
                "Dërgo raportin"
              )}
            </button>
          </>
        }
      >
        <form id={`${fieldId}-form`} className="grid gap-3" onSubmit={onSubmit} noValidate>
          <p className="m-0 text-sm leading-relaxed text-muted" id={hintId}>
            Çmimi i <span className="font-semibold text-ink">{offerName}</span> duket gabim ose i dyshimtë? Na trego çfarë
            pe, p.sh. çmimin në dyqan. Raporti është anonim.
          </p>
          <label htmlFor={fieldId} className="text-sm font-bold">
            Mesazhi
          </label>
          <textarea
            ref={textareaRef}
            id={fieldId}
            name="message"
            value={message}
            maxLength={PRICE_REPORT_MAX}
            disabled={pending}
            placeholder="P.sh. Në raft kushton 2.49 €, jo 1.49 €."
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            aria-invalid={error ? true : undefined}
            className={`${input({ size: "lg", multiline: true })} min-h-32 resize-y leading-relaxed`}
            onChange={(event) => {
              setMessage(event.target.value);
              setError(null);
            }}
          />
          <div className="flex items-start justify-between gap-3 text-sm">
            {error ? (
              <p id={errorId} className="m-0 font-semibold text-danger" role="alert">
                {error}
              </p>
            ) : (
              <span />
            )}
            <span className="shrink-0 text-muted tabular-nums">
              {message.length}/{PRICE_REPORT_MAX}
            </span>
          </div>
        </form>
      </Modal>
    </>
  );
}
