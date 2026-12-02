"use client";

import { Spinner } from "@/components/ui/Spinner";
import { Switch } from "@/features/business/OpeningHoursForm";
import { useAccountNotificationSettings, useUpdateAccountNotificationSettings } from "@/hooks/useAccountNotifications";
import { validationMessage } from "@/lib/api";
import { panelLead } from "@/lib/ui";

/**
 * Which account notifications to receive. Each switch applies to the bell here and, for
 * business owners, to push on the app.
 */
export function NotificationSettingsPanel({ mobileNote = false }: { mobileNote?: boolean }) {
  const settings = useAccountNotificationSettings();
  const update = useUpdateAccountNotificationSettings();

  return (
    <section className="py-5" aria-labelledby="notification-settings-title">
      <h2 id="notification-settings-title" className="m-0 text-lg font-bold text-ink">
        Njoftimet
      </h2>
      <p className={`${panelLead} mt-1 text-sm`}>
        Njoftimet shfaqen te zilja në panel.
        {mobileNote ? " Në aplikacion vijnë edhe si push, kur je i kyçur atje." : ""}
      </p>

      {settings.isLoading ? (
        <div className="mt-4">
          <Spinner label="Duke ngarkuar cilësimet" />
        </div>
      ) : settings.isError || !settings.data ? (
        <p className={`${panelLead} mt-4`}>
          {validationMessage(settings.error, "Nuk mundëm t’i ngarkojmë cilësimet e njoftimeve.")}
        </p>
      ) : (
        <ul className="m-0 mt-4 grid list-none gap-0 rounded-2xl border border-line p-0">
          {settings.data.categories.map((category) => (
            <li key={category.key} className="flex items-center justify-between gap-4 border-b border-line px-4 py-3.5 last:border-b-0">
              <div className="min-w-0">
                <p id={`notification-category-${category.key}`} className="m-0 font-semibold text-ink">
                  {category.label}
                </p>
                <p className="m-0 mt-0.5 text-sm text-muted">{category.description}</p>
              </div>
              <Switch
                checked={category.enabled}
                labelledBy={`notification-category-${category.key}`}
                onChange={(enabled) => update.mutate({ [category.key]: enabled })}
              />
            </li>
          ))}
        </ul>
      )}
      {update.isError ? (
        <p className="m-0 mt-3 text-sm font-semibold text-danger" role="alert">
          {validationMessage(update.error, "Ndryshimi nuk u ruajt. Provo përsëri.")}
        </p>
      ) : null}
    </section>
  );
}
