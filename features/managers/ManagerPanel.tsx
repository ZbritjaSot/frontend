"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Spinner } from "@/components/ui/Spinner";
import { fetchBizCompanyShops } from "@/features/branches/api";
import {
  deleteManager,
  fetchManagers,
  inviteManager,
  managersQueryKey,
  resendManagerInvite,
  updateManagerLocations,
  type BizManager,
} from "@/features/managers/api";
import { validationMessage } from "@/lib/api";
import { button, checkInput, fieldError, fieldLabel, input, offerStatusClass } from "@/lib/ui";
import type { CompanyShop } from "@/types";

const micro = "text-xs font-bold tracking-[0.08em] text-muted uppercase";

function locationLabel(isMain: boolean, city?: string | null): string {
  return `${isMain ? "Dyqani kryesor" : "Dega"}${city ? ` · ${city}` : ""}`;
}

export function LocationPicker({
  shops,
  value,
  onChange,
  disabled = false,
}: {
  shops: CompanyShop[];
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="m-0 grid gap-2 border-0 p-0" disabled={disabled}>
      <legend className={`${micro} mb-1 p-0`}>Lokacionet</legend>
      {shops.map((shop) => (
        <label key={shop.id} className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            className={checkInput}
            checked={value.includes(shop.id)}
            onChange={(event) =>
              onChange(
                event.target.checked ? [...value, shop.id] : value.filter((id) => id !== shop.id),
              )
            }
          />
          <span>
            {locationLabel(!shop.parent_id, shop.city)}
            {shop.address ? <span className="font-medium text-muted"> · {shop.address}</span> : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function ManagerRow({ manager, shops }: { manager: BizManager; shops: CompanyShop[] }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>(manager.locations.map((location) => location.id));
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => updateManagerLocations(manager.id, selected),
    onSuccess: async () => {
      setEditing(false);
      setError(null);
      await queryClient.invalidateQueries({ queryKey: managersQueryKey });
    },
    onError: (caught) => setError(validationMessage(caught, "Lokacionet nuk u ruajtën.")),
  });
  const resend = useMutation({
    mutationFn: () => resendManagerInvite(manager.id),
    onSuccess: () => {
      setError(null);
      setMessage("Ftesa u dërgua përsëri.");
    },
    onError: (caught) => setError(validationMessage(caught, "Ftesa nuk u dërgua.")),
  });
  const remove = useMutation({
    mutationFn: () => deleteManager(manager.id),
    onSuccess: async () => {
      setConfirmRemove(false);
      await queryClient.invalidateQueries({ queryKey: managersQueryKey });
    },
    onError: (caught) => {
      setConfirmRemove(false);
      setError(validationMessage(caught, "Menaxheri nuk u fshi."));
    },
  });

  return (
    <li className="border-t border-line py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="m-0 truncate font-semibold text-ink">{manager.name}</p>
          <p className="m-0 mt-0.5 truncate text-sm text-muted">{manager.email}</p>
        </div>
        {manager.invite_pending ? (
          <span className={`${offerStatusClass("pending")} mt-0! shrink-0 self-start!`}>Pret ftesën</span>
        ) : null}
      </div>
      {!editing ? (
        <p className="m-0 mt-2 text-sm leading-relaxed text-muted">
          {manager.locations.map((location) => locationLabel(location.is_main, location.city)).join(" · ")}
        </p>
      ) : (
        <div className="mt-3 grid gap-3">
          <LocationPicker shops={shops} value={selected} onChange={setSelected} disabled={save.isPending} />
          <div className="flex gap-2">
            <button
              type="button"
              className={button({ size: "sm" })}
              disabled={save.isPending || selected.length === 0}
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Duke ruajtur…" : "Ruaj"}
            </button>
            <button
              type="button"
              className={button({ variant: "secondary", size: "sm" })}
              disabled={save.isPending}
              onClick={() => {
                setEditing(false);
                setSelected(manager.locations.map((location) => location.id));
              }}
            >
              Anulo
            </button>
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!editing ? (
          <button type="button" className={button({ variant: "secondary", size: "sm" })} onClick={() => setEditing(true)}>
            Ndrysho lokacionet
          </button>
        ) : null}
        {manager.invite_pending ? (
          <button
            type="button"
            className={button({ variant: "secondary", size: "sm" })}
            disabled={resend.isPending}
            onClick={() => resend.mutate()}
          >
            Ridërgo ftesën
          </button>
        ) : null}
        <button
          type="button"
          className={button({ variant: "secondary", size: "sm" })}
          onClick={() => setConfirmRemove(true)}
        >
          Hiq
        </button>
      </div>
      {message ? (
        <p className="m-0 mt-2 text-sm font-semibold text-muted" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className={`${fieldError} mt-2`} role="alert">
          {error}
        </p>
      ) : null}
      <ConfirmModal
        open={confirmRemove}
        title="Hiq menaxherin"
        message={`${manager.name} nuk do të hyjë më në llogari dhe humbet qasjen te lokacionet.`}
        confirmLabel="Hiq"
        danger
        pending={remove.isPending}
        onConfirm={() => remove.mutate()}
        onClose={() => setConfirmRemove(false)}
      />
    </li>
  );
}

export function ManagerPanel() {
  const queryClient = useQueryClient();
  const managers = useQuery({ queryKey: managersQueryKey, queryFn: fetchManagers });
  const shops = useQuery({ queryKey: ["company-shops", "biz", "managers"], queryFn: fetchBizCompanyShops });
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [locations, setLocations] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const invite = useMutation({
    mutationFn: () => inviteManager({ name: name.trim(), email: email.trim(), location_ids: locations }),
    onSuccess: async () => {
      setName("");
      setEmail("");
      setLocations([]);
      setError(null);
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: managersQueryKey });
    },
    onError: (caught) => setError(validationMessage(caught, "Ftesa nuk u dërgua.")),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() === "" || email.trim() === "") {
      setError("Shkruaj emrin dhe emailin.");
      return;
    }
    if (locations.length === 0) {
      setError("Zgjidh të paktën një lokacion.");
      return;
    }
    invite.mutate();
  }

  if (managers.isPending || shops.isPending) {
    return <Spinner label="Duke ngarkuar menaxherët" />;
  }

  if (managers.isError || shops.isError) {
    return (
      <p className="m-0 py-5 text-sm text-muted">Menaxherët nuk u ngarkuan. Rifresko faqen.</p>
    );
  }

  const list = managers.data;
  const shopList = shops.data;

  return (
    <section className="py-5">
      <h2 className="m-0 text-lg font-bold text-ink">Menaxherët</h2>
      <p className="m-0 mt-1 text-sm leading-relaxed text-muted">
        Një menaxher hyn me emailin e vet dhe punon vetëm te lokacionet që ia cakton. Nuk ndryshon profilin e
        biznesit, nuk shton degë dhe nuk fton të tjerë.
      </p>

      {list.length > 0 ? (
        <ul className="m-0 mt-4 list-none p-0">
          {list.map((manager) => (
            <ManagerRow key={manager.id} manager={manager} shops={shopList} />
          ))}
        </ul>
      ) : (
        <p className="m-0 mt-4 text-sm text-muted">Ende nuk ke menaxherë.</p>
      )}

      {!open ? (
        <button type="button" className={`${button({ variant: "secondary" })} mt-4`} onClick={() => setOpen(true)}>
          Fto menaxher
        </button>
      ) : (
        <form className="mt-4 grid gap-4 border-t border-line pt-4" noValidate onSubmit={submit}>
          <label className={fieldLabel}>
            Emri
            <input className={input()} value={name} maxLength={255} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className={fieldLabel}>
            Email
            <input
              className={input()}
              type="email"
              autoComplete="off"
              value={email}
              maxLength={255}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <LocationPicker shops={shopList} value={locations} onChange={setLocations} disabled={invite.isPending} />
          {error ? (
            <p className={fieldError} role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <button type="submit" className={button()} disabled={invite.isPending}>
              {invite.isPending ? "Duke dërguar…" : "Dërgo ftesën"}
            </button>
            <button
              type="button"
              className={button({ variant: "secondary" })}
              disabled={invite.isPending}
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
            >
              Anulo
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
