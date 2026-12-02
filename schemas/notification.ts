import { z } from "zod";
import type { NotificationAudience } from "@/features/admin/notificationsApi";

/** Mirrors ComposeNotificationRequest on the API. A lock screen shows about this much. */
export const NOTIFICATION_TITLE_MAX = 65;
export const NOTIFICATION_BODY_MAX = 178;
export const NOTIFICATION_MAX_TARGETS = 20;
/** What the admin types to send to every app install. */
export const NOTIFICATION_CONFIRM_WORD = "DËRGO";
const SCHEDULE_LEAD_MINUTES = 5;

const audienceSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("all_devices"), platform: z.enum(["ios", "android"]).nullable() }),
  z.object({
    type: z.literal("devices_in_cities"),
    city_ids: z
      .array(z.string())
      .min(1, "Zgjidh të paktën një qytet.")
      .max(NOTIFICATION_MAX_TARGETS, `Deri në ${NOTIFICATION_MAX_TARGETS} qytete.`),
  }),
  z.object({
    type: z.literal("shop_followers"),
    business_ids: z
      .array(z.string())
      .min(1, "Zgjidh të paktën një dyqan.")
      .max(NOTIFICATION_MAX_TARGETS, `Deri në ${NOTIFICATION_MAX_TARGETS} dyqane.`),
  }),
]);

export const notificationComposeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Shkruaj titullin.")
    .max(NOTIFICATION_TITLE_MAX, `Titulli mund të ketë deri në ${NOTIFICATION_TITLE_MAX} shkronja.`),
  body: z
    .string()
    .trim()
    .min(1, "Shkruaj tekstin.")
    .max(NOTIFICATION_BODY_MAX, `Teksti mund të ketë deri në ${NOTIFICATION_BODY_MAX} shkronja.`),
  audience: audienceSchema,
});

/** An audience the API can count, or null while it is still incomplete. */
export function completeAudience(audience: NotificationAudience): NotificationAudience | null {
  return audienceSchema.safeParse(audience).success ? audience : null;
}

/**
 * `value` is local time from the date field (`YYYY-MM-DDTHH:mm`, Kosovo). Returns an error
 * message, or null when the time is far enough ahead and within 30 days.
 */
export function scheduleError(value: string, now: Date = new Date()): string | null {
  const at = new Date(value);
  if (value === "" || Number.isNaN(at.getTime())) {
    return "Zgjidh datën dhe orën.";
  }
  if (at.getTime() < now.getTime() + SCHEDULE_LEAD_MINUTES * 60_000) {
    return `Planifikoje të paktën ${SCHEDULE_LEAD_MINUTES} minuta më vonë.`;
  }
  if (at.getTime() > now.getTime() + 30 * 24 * 3_600_000) {
    return "Mund të planifikosh deri në 30 ditë përpara.";
  }
  return null;
}

/** Whether the typed confirmation matches, ignoring case (“dërgo” is fine). */
export function confirmsSendToAll(typed: string): boolean {
  return typed.trim().toLocaleUpperCase("sq") === NOTIFICATION_CONFIRM_WORD;
}

export type NotificationLink =
  | { kind: "none" }
  | { kind: "offers" }
  | { kind: "offer" | "bundle" | "business"; id: string; title: string; detail: string };

/** The app screen a tap opens, as the path the API accepts. */
export function linkPath(link: NotificationLink): string | null {
  switch (link.kind) {
    case "none":
      return null;
    case "offers":
      return "/oferta";
    case "offer":
      return `/offers/${link.id}`;
    case "bundle":
      return `/dosje/${link.id}`;
    case "business":
      return `/biznese/${link.id}`;
  }
}
