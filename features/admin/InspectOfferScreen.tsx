"use client";

import { ArrowBackIcon } from "@/components/ui/icons";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { OfferBundleView } from "@/features/offers/OfferBundleView";
import { MailResends } from "@/features/admin/MailResends";
import { ADMIN_HIDDEN_HINT, useHiddenOfferActions } from "@/features/admin/AdminLiveOffers";
import { HiddenBadge } from "@/features/offers/HiddenBadge";
import {
  useAdminOfferBundle,
  useApproveOffer,
  useRejectOffer,
  useSubmitStaffOffer,
  useTakeDownOffer,
} from "@/hooks/useAdminOffers";
import { useMe } from "@/hooks/useAuth";
import { validationMessage } from "@/lib/api";
import { isEmployeeUser } from "@/lib/permissions";
import { safeNextPath } from "@/lib/safeNextPath";
import { formatDateShortSq } from "@/lib/format";
import { bundleDisplayTitle, isHiddenOffer, OFFER_STATUS_LABEL, publicBundlePath, OFFER_STATUS_HINT } from "@/features/offers/status";
import {
  button,
  fieldError,
  fieldLabel,
  input,
  offerStatusClass,
  pageTitle,
  panelLead,
} from "@/lib/ui";
import { Tooltip } from "@/components/ui/Tooltip";

type InspectOfferScreenProps = {
  id: string;
};

export function InspectOfferScreen({ id }: InspectOfferScreenProps) {
  const router = useRouter();
  const params = useSearchParams();
  const requestedBack = safeNextPath(params.get("back"), "", ["/admin"]);
  const { data: bundle, isLoading, isError, error } = useAdminOfferBundle(id);
  const { data: me } = useMe();
  const isEmployee = isEmployeeUser(me);
  const approveMutation = useApproveOffer();
  const rejectMutation = useRejectOffer();
  const submitMutation = useSubmitStaffOffer();
  const takeDownMutation = useTakeDownOffer();
  const { showToast } = useToast();
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [confirmTakeDown, setConfirmTakeDown] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [takeDownReason, setTakeDownReason] = useState("");
  const hiddenActions = useHiddenOfferActions({
    onDeleted: () => router.replace("/admin/offers?status=hidden"),
  });

  if (isLoading) {
    return <Spinner label="Duke ngarkuar fletushkën" />;
  }

  if (isError || !bundle) {
    return (
      <div className="max-w-[40rem]">
        <p className={panelLead}>
          {validationMessage(error, "Fletushka nuk u gjet.")}
        </p>
        <Link href="/admin/offers" className={button({ variant: "secondary" })}>
          <ArrowBackIcon fontSize="small" />
          Në pritje
        </Link>
      </div>
    );
  }

  const isHidden = isHiddenOffer(bundle);
  // Hidden items can only be restored or deleted; approving/taking down waits until restore.
  const isPending = !isHidden && bundle.status === "pending";
  const isApproved = !isHidden && bundle.status === "approved";
  const backHref =
    requestedBack ||
    (isHidden
      ? "/admin/offers?status=hidden"
      : isApproved
        ? "/admin/offers?status=approved"
        : "/admin/offers");
  const backLabel = requestedBack
    ? "Kthehu"
    : isHidden
      ? "Fshehur"
      : isApproved
        ? "Aktive"
        : "Në pritje";
  // An employee needs a colleague's approval for their own flyer, and cannot edit what is live.
  const canApprove = isPending && !(isEmployee && bundle.created_by === me?.id);
  const canResubmit =
    isEmployee && !isHidden && bundle.status === "draft" && bundle.created_by === me?.id;
  const canEdit = !isEmployee || (!isHidden && bundle.status !== "approved");
  const editHref = requestedBack
    ? `/admin/offers/${bundle.id}/edit?back=${encodeURIComponent(requestedBack)}`
    : `/admin/offers/${bundle.id}/edit`;

  function onReject() {
    setActionError(null);
    rejectMutation.mutate(
      { id, reason: rejectReason.trim() },
      {
        onSuccess: () => {
          setConfirmReject(false);
          setRejectReason("");
          showToast("Fletushka u kthye për ndryshim.");
        },
        onError: (caught) => setActionError(validationMessage(caught, "Nuk mundëm ta kthejmë fletushkën.")),
      },
    );
  }

  function onResubmit() {
    setActionError(null);
    submitMutation.mutate(
      { id },
      {
        onSuccess: () => showToast("Fletushka u dërgua për shqyrtim."),
        onError: (caught) => setActionError(validationMessage(caught, "Nuk mundëm ta dërgojmë fletushkën.")),
      },
    );
  }

  async function onApprove() {
    setActionError(null);
    try {
      await approveMutation.mutateAsync(bundle!.id);
      setConfirmApprove(false);
      const path = publicBundlePath(bundle!);
      showToast("U aprovua", {
        tone: "success",
        action: path
          ? { label: "Shiko në faqe", onClick: () => window.open(path, "_blank", "noopener,noreferrer") }
          : undefined,
      });
      router.replace("/admin/offers");
    } catch (err) {
      const message = validationMessage(err, "Nuk mundëm ta aprovojmë fletushkën.");
      setActionError(message);
      showToast(message, { tone: "error" });
      setConfirmApprove(false);
    }
  }

  function closeTakeDown() {
    if (takeDownMutation.isPending) {
      return;
    }
    setConfirmTakeDown(false);
    setTakeDownReason("");
  }

  async function onTakeDown() {
    const note = takeDownReason.trim();
    if (note === "") {
      setActionError("Shkruaj arsyen.");
      return;
    }
    setActionError(null);
    try {
      await takeDownMutation.mutateAsync({
        id: bundle!.id,
        reason: note,
      });
      setConfirmTakeDown(false);
      setTakeDownReason("");
      showToast("U hoq nga faqja", { tone: "success" });
      router.replace("/admin/offers?status=approved");
    } catch (err) {
      const message = validationMessage(err, "Nuk mundëm ta heqim fletushkën.");
      setActionError(message);
      showToast(message, { tone: "error" });
      setConfirmTakeDown(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="grid min-w-0 grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-x-1.5">
          <Link
            href={backHref}
            className="col-span-2 grid grid-cols-subgrid items-center text-sm font-semibold text-muted no-underline hover:text-ink"
          >
            <ArrowBackIcon fontSize="small" />
            <span>{backLabel}</span>
          </Link>
          <div className="col-start-2 mt-3 flex flex-wrap items-center gap-3">
            <h1 className={`${pageTitle} mb-0!`}>{bundleDisplayTitle(bundle)}</h1>
            <Tooltip content={OFFER_STATUS_HINT[bundle.status]}>
              <span
                className={`${offerStatusClass(bundle.status)} mt-0! self-center!`}
              >
                {OFFER_STATUS_LABEL[bundle.status]}
              </span>
            </Tooltip>
            {isHidden ? <HiddenBadge hint={ADMIN_HIDDEN_HINT} /> : null}
          </div>
          <p className="col-start-2 m-0 mt-2 text-sm text-muted">
            {bundle.business?.name ?? "Biznes"}
            {" · "}
            {formatDateShortSq(bundle.starts_at)} →{" "}
            {formatDateShortSq(bundle.expires_at)}
            {" · "}
            {bundle.items?.length ?? bundle.items_count ?? 0}{" "}
            {(bundle.items?.length ?? bundle.items_count ?? 0) === 1
              ? "produkt"
              : "produkte"}
          </p>
          {bundle.creator ? (
            <p className="m-0 mt-1 text-sm text-muted">Krijuar nga {bundle.creator.name}</p>
          ) : null}
          {isHidden && bundle.hidden_at ? (
            <p className="col-start-2 m-0 mt-1 text-sm font-semibold text-muted">
              U fsheh më {formatDateShortSq(bundle.hidden_at)}
              {bundle.hidden_by ? ` nga ${bundle.hidden_by.name || bundle.hidden_by.email}` : ""}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {canEdit ? (
            <Link href={editHref} className={button({ variant: "secondary" })}>
              Ndrysho
            </Link>
          ) : null}
          {isHidden && !isEmployee ? (
            <>
              <button
                type="button"
                className={button()}
                disabled={hiddenActions.busy}
                onClick={() => hiddenActions.askRestore(bundle)}
              >
                Rikthe
              </button>
              <button
                type="button"
                className={button({ variant: "danger" })}
                disabled={hiddenActions.busy}
                onClick={() => hiddenActions.askDelete(bundle)}
              >
                Fshi përgjithmonë
              </button>
            </>
          ) : null}
          {canApprove ? (
            <button
              type="button"
              className={button()}
              disabled={approveMutation.isPending}
              aria-busy={approveMutation.isPending}
              onClick={() => setConfirmApprove(true)}
            >
              Aprovo
            </button>
          ) : null}
          {canApprove ? (
            <button
              type="button"
              className={button({ variant: "secondary" })}
              disabled={rejectMutation.isPending}
              onClick={() => {
                setActionError(null);
                setConfirmReject(true);
              }}
            >
              Ktheje për ndryshim
            </button>
          ) : null}
          {canResubmit ? (
            <button
              type="button"
              className={button()}
              disabled={submitMutation.isPending}
              aria-busy={submitMutation.isPending}
              onClick={onResubmit}
            >
              Dërgo për shqyrtim
            </button>
          ) : null}
          {isApproved ? (
            <button
              type="button"
              className={button({ variant: "danger" })}
              disabled={takeDownMutation.isPending}
              aria-busy={takeDownMutation.isPending}
              onClick={() => {
                setActionError(null);
                setConfirmTakeDown(true);
              }}
            >
              Hiq nga faqja
            </button>
          ) : null}
        </div>
      </div>


      {actionError ? (
        <p className={fieldError} role="alert">
          {actionError}
        </p>
      ) : null}

      <OfferBundleView
        bundle={bundle}
        showHeading={false}
        imageDownloadPath={`/admin/offer-bundles/${bundle.id}`}
      />

      {!isEmployee && (bundle.status === "approved" || bundle.status === "taken_down") ? (
        <div className="mt-8 max-w-xl">
          <MailResends
            offerBundleId={bundle.id}
            templates={bundle.status === "approved" ? ["approved"] : ["taken_down"]}
          />
        </div>
      ) : null}

      {hiddenActions.modals}

      <ConfirmModal
        open={confirmApprove}
        title="Aprovo fletushkën"
        message={`Aprovo “${bundleDisplayTitle(bundle)}”? Dalin në faqen publike.`}
        confirmLabel="Aprovo"
        cancelLabel="Anulo"
        pending={approveMutation.isPending}
        onConfirm={onApprove}
        onClose={() => {
          if (!approveMutation.isPending) {
            setConfirmApprove(false);
          }
        }}
      />

      <Modal
        open={confirmReject}
        title="Ktheje për ndryshim"
        onClose={() => {
          if (!rejectMutation.isPending) {
            setConfirmReject(false);
          }
        }}
        footer={
          <>
            <button
              type="button"
              className={button({ variant: "secondary" })}
              disabled={rejectMutation.isPending}
              onClick={() => setConfirmReject(false)}
            >
              Anulo
            </button>
            <button
              type="button"
              className={button()}
              disabled={rejectMutation.isPending || rejectReason.trim().length < 3}
              aria-busy={rejectMutation.isPending}
              onClick={onReject}
            >
              {rejectMutation.isPending ? "Duke dërguar…" : "Ktheje"}
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <p className="m-0 text-sm leading-relaxed text-muted">
            Kthehet te skicat dhe autori e ndryshon e dërgon përsëri. Biznesi merr email me arsyen.
          </p>
          <label className={fieldLabel}>
            <span>Arsye</span>
            <textarea
              className={`${input({ multiline: true })} h-[calc(1.5em*4+1.4rem)] resize-none overflow-y-auto leading-normal`}
              rows={4}
              value={rejectReason}
              maxLength={1000}
              disabled={rejectMutation.isPending}
              placeholder="Çfarë duhet ndryshuar…"
              onChange={(event) => setRejectReason(event.target.value)}
            />
          </label>
        </div>
      </Modal>

      <Modal
        open={confirmTakeDown}
        title="Hiq nga faqja"
        onClose={closeTakeDown}
        footer={
          <>
            <button
              type="button"
              className={button({ variant: "secondary" })}
              disabled={takeDownMutation.isPending}
              onClick={closeTakeDown}
            >
              Anulo
            </button>
            <button
              type="button"
              className={button({ variant: "danger" })}
              disabled={takeDownMutation.isPending || takeDownReason.trim() === ""}
              aria-busy={takeDownMutation.isPending}
              onClick={onTakeDown}
            >
              {takeDownMutation.isPending ? "Duke u hequr…" : "Hiq"}
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <p className="m-0 text-sm leading-relaxed text-muted">
            Hiq “{bundleDisplayTitle(bundle)}” nga faqja publike? Biznesi merr email me
            arsyen.
          </p>
          <label className={fieldLabel}>
            <span>Arsye</span>
            <textarea
              className={`${input({ multiline: true })} h-[calc(1.5em*4+1.4rem)] resize-none overflow-y-auto leading-normal`}
              rows={4}
              value={takeDownReason}
              maxLength={1000}
              disabled={takeDownMutation.isPending}
              placeholder="Pse hiqet…"
              onChange={(event) => setTakeDownReason(event.target.value)}
            />
          </label>
        </div>
      </Modal>
    </>
  );
}
