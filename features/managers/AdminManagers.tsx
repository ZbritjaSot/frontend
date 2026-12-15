"use client";

import { AdminTableSkeleton, LocationPickerSkeleton } from "@/features/admin/adminSkeletons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { AddOutlinedIcon, DeleteOutlinedIcon } from "@/components/ui/icons";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CellLabel, dataCell, dataRowCard } from "@/components/ui/DataRow";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { SelectField } from "@/components/ui/SelectField";
import { TableSearch } from "@/components/ui/TableSearch";
import { Tooltip } from "@/components/ui/Tooltip";
import { useActiveStores } from "@/hooks/useAdminOffers";
import { LocationPicker } from "@/features/managers/ManagerPanel";
import {
  adminDeleteManager,
  adminInviteManager,
  adminManagersQueryKey,
  adminResendManagerInvite,
  adminUpdateManagerLocations,
  fetchAdminCompanyShops,
  fetchAdminManagers,
  type BizManager,
} from "@/features/managers/api";
import { validationMessage } from "@/lib/api";
import { button, fieldError, fieldLabel, iconButton, input, pageTitle, panelLead } from "@/lib/ui";

const PER_PAGE = 15;

function locationsLabel(manager: BizManager): string {
  return manager.locations
    .map((location) => `${location.is_main ? "Kryesor" : "Dega"}${location.city ? ` · ${location.city}` : ""}`)
    .join(" · ");
}

function managerError(error: unknown, fallback: string): string {
  const message = validationMessage(error, fallback);
  if (message === "This email is already taken.") {
    return "Ky email është i zënë.";
  }
  if (message === "You have reached the limit of managers.") {
    return "Ky biznes ka arritur kufirin e menaxherëve.";
  }
  return message;
}

export function AdminManagers() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");
  const [inviting, setInviting] = useState(false);
  const [companyId, setCompanyId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [locations, setLocations] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [editing, setEditing] = useState<BizManager | null>(null);
  const [editLocations, setEditLocations] = useState<string[]>([]);
  const [removing, setRemoving] = useState<BizManager | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const managers = useQuery({
    queryKey: [...adminManagersQueryKey, page, q],
    queryFn: () => fetchAdminManagers(page, q),
    placeholderData: (previous) => previous,
  });
  const stores = useActiveStores();
  const companies = (stores.data ?? []).filter((store) => store.parent_id === null);

  const inviteShops = useQuery({
    queryKey: ["admin", "company-shops", companyId],
    queryFn: () => fetchAdminCompanyShops(companyId),
    enabled: inviting && companyId !== "",
  });
  const editShops = useQuery({
    queryKey: ["admin", "company-shops", editing?.company?.id],
    queryFn: () => fetchAdminCompanyShops(editing!.company!.id),
    enabled: editing?.company !== undefined,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = query.trim();
      setQ((current) => {
        if (current !== next) {
          setPage(1);
        }
        return next;
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: adminManagersQueryKey });

  const invite = useMutation({
    mutationFn: () => adminInviteManager(companyId, { name: name.trim(), email: email.trim(), location_ids: locations }),
    onSuccess: async () => {
      closeInvite();
      setNotice("Ftesa u dërgua.");
      await refresh();
    },
    onError: (caught) => setFormError(managerError(caught, "Ftesa nuk u dërgua.")),
  });
  const save = useMutation({
    mutationFn: () => adminUpdateManagerLocations(editing!.id, editLocations),
    onSuccess: async () => {
      setEditing(null);
      await refresh();
    },
    onError: (caught) => setFormError(managerError(caught, "Lokacionet nuk u ruajtën.")),
  });
  const resend = useMutation({
    mutationFn: (id: string) => adminResendManagerInvite(id),
    onSuccess: () => setNotice("Ftesa u dërgua përsëri."),
    onError: (caught) => setNotice(managerError(caught, "Ftesa nuk u dërgua.")),
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminDeleteManager(id),
    onSuccess: async () => {
      setRemoving(null);
      await refresh();
    },
  });

  function closeInvite() {
    setInviting(false);
    setCompanyId("");
    setName("");
    setEmail("");
    setLocations([]);
    setFormError(null);
  }

  function onInvite(event: FormEvent) {
    event.preventDefault();
    if (companyId === "" || name.trim() === "" || email.trim() === "") {
      setFormError("Zgjidh biznesin dhe shkruaj emrin e emailin.");
      return;
    }
    if (locations.length === 0) {
      setFormError("Zgjidh të paktën një lokacion.");
      return;
    }
    setFormError(null);
    invite.mutate();
  }

  const rows = managers.data?.data ?? [];
  const lastPage = managers.data?.meta?.last_page;
  if (lastPage !== undefined && page > lastPage) {
    setPage(lastPage);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className={`${pageTitle} mb-0!`}>Menaxherët</h1>
        <button className={button()} type="button" onClick={() => setInviting(true)}>
          <AddOutlinedIcon fontSize="small" />
          Shto menaxher
        </button>
      </div>
      <p className={`${panelLead} -mt-2 mb-4`}>
        Menaxherët i ftojnë bizneset vetë. Këtu i sheh të gjithë, i cakton lokacionet, ridërgon ftesën ose i heq kur
        biznesi kërkon ndihmë.
      </p>
      {notice ? (
        <p className="m-0 mb-3 text-sm font-semibold text-muted" role="status">
          {notice}
        </p>
      ) : null}

      {managers.isLoading ? (
        <AdminTableSkeleton label="Duke ngarkuar menaxherët" columns={3} rows={6} />
      ) : managers.isError ? (
        <p className={panelLead}>{validationMessage(managers.error, "Nuk mundëm t’i ngarkojmë menaxherët.")}</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line">
          <TableSearch value={query} onChange={setQuery} label="Kërko emrin ose emailin" />
          {rows.length === 0 ? (
            <p className="m-0 px-4 py-6 text-sm leading-relaxed text-muted">
              {q === "" ? "Ende pa menaxherë." : "Nuk u gjet asnjë menaxher."}
            </p>
          ) : (
            <ul className="m-0 list-none p-0">
              {rows.map((manager) => (
                <li key={manager.id} className="border-b border-line last:border-b-0">
                  <div className={`grid items-center gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:gap-x-4 ${dataRowCard}`}>
                    <div className={`min-w-0 ${dataCell.titleFull}`}>
                      <p className={`m-0 truncate text-base font-semibold ${dataCell.titleText}`}>{manager.name}</p>
                      <p className="m-0 truncate text-sm text-muted">{manager.email}</p>
                    </div>
                    <p className={`m-0 truncate text-sm font-semibold ${dataCell.meta}`}>
                      <CellLabel>Biznesi</CellLabel>
                      {manager.company?.name ?? "—"}
                    </p>
                    <p className={`m-0 flex flex-wrap items-center gap-2 text-sm text-muted ${dataCell.meta}`}>
                      <span>{locationsLabel(manager)}</span>
                      {manager.invite_pending ? (
                        <span className="rounded-full border border-line bg-sunken px-2.5 py-1 font-semibold text-ink">
                          Pret ftesën
                        </span>
                      ) : null}
                    </p>
                    <div className={`flex items-center gap-1.5 md:border-l md:border-line md:pl-4 ${dataCell.actions}`}>
                      <button
                        className={button({ variant: "secondary", size: "sm" })}
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setEditLocations(manager.locations.map((location) => location.id));
                          setEditing(manager);
                        }}
                      >
                        Lokacionet
                      </button>
                      {manager.invite_pending ? (
                        <button
                          className={button({ variant: "secondary", size: "sm" })}
                          type="button"
                          disabled={resend.isPending}
                          onClick={() => resend.mutate(manager.id)}
                        >
                          Ridërgo
                        </button>
                      ) : null}
                      <Tooltip content="Hiq menaxherin">
                        <button
                          className={iconButton}
                          type="button"
                          aria-label={`Hiq ${manager.name}`}
                          onClick={() => setRemoving(manager)}
                        >
                          <DeleteOutlinedIcon fontSize="small" className="text-danger!" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            page={page}
            lastPage={lastPage ?? 1}
            total={managers.data?.meta?.total ?? rows.length}
            perPage={PER_PAGE}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        open={inviting}
        title="Shto menaxher"
        size="md"
        onClose={() => {
          if (!invite.isPending) {
            closeInvite();
          }
        }}
        footer={
          <>
            <button className={button({ variant: "secondary" })} type="button" disabled={invite.isPending} onClick={closeInvite}>
              Anulo
            </button>
            <button className={button()} type="submit" form="admin-manager-form" disabled={invite.isPending} aria-busy={invite.isPending}>
              {invite.isPending ? "Duke dërguar…" : "Dërgo ftesën"}
            </button>
          </>
        }
      >
        <form id="admin-manager-form" className="grid gap-4" noValidate onSubmit={onInvite}>
          {formError ? (
            <p className={fieldError} role="alert">
              {formError}
            </p>
          ) : null}
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold text-ink">Biznesi</span>
            <SelectField
              value={companyId}
              searchable
              aria-label="Biznesi"
              placeholder="Zgjidh biznesin"
              options={companies.map((company) => ({ value: company.id, label: company.name, logoUrl: company.logo_url ?? null }))}
              onChange={(value) => {
                setCompanyId(value);
                setLocations([]);
              }}
            />
          </div>
          <label className={fieldLabel}>
            <span>Emri</span>
            <input className={input()} value={name} maxLength={255} disabled={invite.isPending} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className={fieldLabel}>
            <span>Email</span>
            <input className={input()} type="email" value={email} maxLength={255} disabled={invite.isPending} onChange={(event) => setEmail(event.target.value)} />
          </label>
          {companyId === "" ? null : inviteShops.isLoading ? (
            <LocationPickerSkeleton />
          ) : (
            <LocationPicker shops={inviteShops.data ?? []} value={locations} onChange={setLocations} disabled={invite.isPending} />
          )}
        </form>
      </Modal>

      <Modal
        open={editing !== null}
        title={editing ? `Lokacionet e ${editing.name}` : "Lokacionet"}
        size="md"
        onClose={() => {
          if (!save.isPending) {
            setEditing(null);
          }
        }}
        footer={
          <>
            <button className={button({ variant: "secondary" })} type="button" disabled={save.isPending} onClick={() => setEditing(null)}>
              Anulo
            </button>
            <button
              className={button()}
              type="button"
              disabled={save.isPending || editLocations.length === 0}
              aria-busy={save.isPending}
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Duke ruajtur…" : "Ruaj"}
            </button>
          </>
        }
      >
        <div className="grid gap-3">
          {formError ? (
            <p className={fieldError} role="alert">
              {formError}
            </p>
          ) : null}
          {editShops.isLoading ? (
            <LocationPickerSkeleton />
          ) : (
            <LocationPicker shops={editShops.data ?? []} value={editLocations} onChange={setEditLocations} disabled={save.isPending} />
          )}
          <p className="m-0 text-xs text-muted">Menaxheri del nga llogaria dhe hyn përsëri për të parë ndryshimin.</p>
        </div>
      </Modal>

      <ConfirmModal
        open={removing !== null}
        danger
        title="Hiq menaxherin?"
        message={
          remove.isError
            ? managerError(remove.error, "Nuk mundëm ta heqim menaxherin.")
            : removing
              ? `${removing.name} humb qasjen menjëherë dhe hyrjet e hapura mbyllen.`
              : ""
        }
        confirmLabel="Hiq"
        pending={remove.isPending}
        onConfirm={() => {
          if (removing) {
            remove.mutate(removing.id);
          }
        }}
        onClose={() => {
          remove.reset();
          setRemoving(null);
        }}
      />
    </div>
  );
}
