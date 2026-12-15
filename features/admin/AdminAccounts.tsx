"use client";

import { AdminTableSkeleton } from "@/features/admin/adminSkeletons";
import { AddOutlinedIcon, DeleteOutlinedIcon } from "@/components/ui/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CellLabel, dataCell, dataRowCard } from "@/components/ui/DataRow";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSearch } from "@/components/ui/TableSearch";
import { Tooltip } from "@/components/ui/Tooltip";
import {
  ADMIN_ACCOUNTS_PAGE_SIZE,
  createStaffAccount,
  deleteStaffAccount,
  fetchStaffAccounts,
  type AccountKind,
} from "@/features/admin/accountsApi";
import { useMe } from "@/hooks/useAuth";
import { validationMessage } from "@/lib/api";
import { formatDateSq } from "@/lib/format";
import { button, fieldError, fieldLabel, iconButton, input, pageTitle, panelLead } from "@/lib/ui";
import type { AdminAccount } from "@/types";

const COPY = {
  admins: {
    key: ["admin", "accounts"] as const,
    title: "Administratorët",
    add: "Shto administrator",
    lead:
      "Administratorët menaxhojnë përmbajtjen dhe moderimin, por nuk shohin menaxherët apo veprimet e super administratorit. Llogaria e re merr me email një link për të vendosur fjalëkalimin (vlen 3 ditë).",
    roleLabel: "Administrator",
    empty: "Ende pa administratorë.",
    notFound: "Nuk u gjet asnjë administrator.",
    loading: "Duke ngarkuar administratorët",
    loadError: "Nuk mundëm t’i ngarkojmë administratorët.",
    deleteTitle: "Fshi administratorin?",
  },
  employees: {
    key: ["admin", "employees"] as const,
    title: "Staf",
    add: "Shto anëtar stafi",
    lead:
      "Stafi shton dhe shqyrtojnë fletushka e oferta për çdo biznes, por nuk ndryshojnë bizneset, abonimet apo cilësimet. Fletushka e tyre aprovohet nga një koleg ose administrator. Llogaria e re merr me email një link për të vendosur fjalëkalimin (vlen 3 ditë).",
    roleLabel: "Staf",
    empty: "Ende pa staf.",
    notFound: "Nuk u gjet asnjë anëtar stafi.",
    loading: "Duke ngarkuar stafin",
    loadError: "Nuk mundëm ta ngarkojmë stafin.",
    deleteTitle: "Fshi anëtarin e stafit?",
  },
} as const;

function accountError(error: unknown, fallback: string): string {
  const message = validationMessage(error, fallback);
  if (message === "This email is already taken.") {
    return "Ky email është i zënë.";
  }
  if (message === "You cannot delete your own account.") {
    return "Nuk mund ta fshish llogarinë tënde.";
  }
  if (message === "A super admin cannot be deleted here.") {
    return "Super administratori nuk fshihet këtu.";
  }
  return message;
}

export function AdminAccounts({ kind = "admins" }: { kind?: AccountKind }) {
  const copy = COPY[kind];
  const accountsKey = copy.key;
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pendingDelete, setPendingDelete] = useState<AdminAccount | null>(null);
  const [created, setCreated] = useState<AdminAccount | null>(null);

  const accounts = useQuery({
    queryKey: [...accountsKey, page, q],
    queryFn: () => fetchStaffAccounts(kind, page, q),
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

  const create = useMutation({
    mutationFn: (input: { name: string; email: string }) => createStaffAccount(kind, input),
    onSuccess: async (account) => {
      setCreating(false);
      setName("");
      setEmail("");
      setCreated(account);
      await queryClient.invalidateQueries({ queryKey: accountsKey });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteStaffAccount(kind, id),
    onSuccess: async () => {
      setPendingDelete(null);
      await queryClient.invalidateQueries({ queryKey: accountsKey });
    },
  });

  const rows = accounts.data?.data ?? [];
  const lastPage = accounts.data?.meta?.last_page;
  if (lastPage !== undefined && page > lastPage) {
    setPage(lastPage);
  }

  function closeCreate() {
    if (create.isPending) {
      return;
    }
    create.reset();
    setCreating(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    create.mutate({ name: name.trim(), email: email.trim() });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className={`${pageTitle} mb-0!`}>{copy.title}</h1>
        <button className={button()} type="button" onClick={() => setCreating(true)}>
          <AddOutlinedIcon fontSize="small" />
          {copy.add}
        </button>
      </div>
      <p className={`${panelLead} -mt-2 mb-4`}>
        {copy.lead}
      </p>

      {accounts.isLoading ? (
        <AdminTableSkeleton label={copy.loading} columns={3} rows={6} />
      ) : accounts.isError ? (
        <div className="max-w-[40rem]">
          <p className={panelLead}>
            {validationMessage(accounts.error, copy.loadError)}
          </p>
          <button className={button({ variant: "secondary" })} type="button" onClick={() => accounts.refetch()}>
            Provo përsëri
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line">
          <TableSearch value={query} onChange={setQuery} label="Kërko emrin ose emailin" />
          {rows.length === 0 ? (
            <p className="m-0 px-4 py-6 text-sm leading-relaxed text-muted">
              {q === "" ? copy.empty : copy.notFound}
            </p>
          ) : (
            <ul className="m-0 list-none p-0">
              {rows.map((account) => {
                const isSelf = account.id === me?.id;
                const protectedAccount = account.is_super_admin || isSelf;
                return (
                  <li key={account.id} className="border-b border-line last:border-b-0">
                    <div className={`grid items-center gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto_auto] md:gap-x-4 ${dataRowCard}`}>
                      <p className={`m-0 truncate text-base font-semibold ${dataCell.titleFull} ${dataCell.titleText}`}>
                        {account.name || "Pa emër"}
                      </p>
                      <p className={`m-0 truncate text-sm text-muted ${dataCell.meta}`}>
                        <CellLabel>Email</CellLabel>
                        {account.email}
                      </p>
                      <p className={`m-0 flex flex-wrap items-center gap-2 text-sm ${dataCell.meta}`}>
                        <span className="rounded-full border border-line bg-sunken px-2.5 py-1 font-semibold">
                          {account.is_super_admin ? "Super administrator" : copy.roleLabel}
                        </span>
                        {account.must_change_password ? (
                          <span className="text-muted">Pret hyrjen e parë</span>
                        ) : account.created_at ? (
                          <span className="text-muted">{formatDateSq(account.created_at)}</span>
                        ) : null}
                      </p>
                      <div className={`flex items-center gap-1.5 md:border-l md:border-line md:pl-4 ${dataCell.actions}`}>
                        <Tooltip
                          content={
                            account.is_super_admin
                              ? "Super administratori nuk fshihet këtu"
                              : isSelf
                                ? "Nuk mund ta fshish llogarinë tënde"
                                : "Fshi llogarinë"
                          }
                        >
                          <button
                            className={iconButton}
                            type="button"
                            disabled={protectedAccount || remove.isPending}
                            aria-label={`Fshi ${account.name || account.email}`}
                            onClick={() => setPendingDelete(account)}
                          >
                            <DeleteOutlinedIcon fontSize="small" className="text-danger!" />
                          </button>
                        </Tooltip>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Pagination
            page={page}
            lastPage={lastPage ?? 1}
            total={accounts.data?.meta?.total ?? rows.length}
            perPage={ADMIN_ACCOUNTS_PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        open={creating}
        title={copy.add}
        size="md"
        onClose={closeCreate}
        footer={
          <>
            <button className={button({ variant: "secondary" })} type="button" disabled={create.isPending} onClick={closeCreate}>
              Anulo
            </button>
            <button className={button()} type="submit" form="admin-account-form" disabled={create.isPending} aria-busy={create.isPending}>
              {create.isPending ? "Duke krijuar…" : "Krijo llogarinë"}
            </button>
          </>
        }
      >
        <form id="admin-account-form" className="grid gap-4" onSubmit={onSubmit}>
          {create.isError ? (
            <p className={fieldError} role="alert">
              {accountError(create.error, "Nuk mundëm ta krijojmë llogarinë.")}
            </p>
          ) : null}
          <label className={fieldLabel}>
            <span>Emri</span>
            <input className={input()} value={name} maxLength={255} required disabled={create.isPending} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className={fieldLabel}>
            <span>Email</span>
            <input className={input()} type="email" value={email} maxLength={255} required disabled={create.isPending} onChange={(event) => setEmail(event.target.value)} />
          </label>
        </form>
      </Modal>

      <ConfirmModal
        open={pendingDelete !== null}
        danger
        title={copy.deleteTitle}
        message={
          remove.isError
            ? accountError(remove.error, "Nuk mundëm ta fshijmë llogarinë.")
            : pendingDelete
              ? `${pendingDelete.name || pendingDelete.email} humb qasjen menjëherë dhe hyrjet e hapura mbyllen.`
              : ""
        }
        confirmLabel="Fshi"
        pending={remove.isPending}
        onConfirm={() => {
          if (pendingDelete) {
            remove.mutate(pendingDelete.id);
          }
        }}
        onClose={() => {
          remove.reset();
          setPendingDelete(null);
        }}
      />

      <Modal
        open={created !== null}
        title="Llogaria u krijua"
        onClose={() => setCreated(null)}
        footer={
          <button className={button()} type="button" onClick={() => setCreated(null)}>
            Në rregull
          </button>
        }
      >
        <p className="m-0 text-sm leading-relaxed text-muted">
          Një link për të vendosur fjalëkalimin (vlen 3 ditë) u dërgua te{" "}
          <span className="font-semibold text-ink">{created?.email}</span>. Linku funksionon
          vetëm një herë.
        </p>
      </Modal>
    </div>
  );
}
