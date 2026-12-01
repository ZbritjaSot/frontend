import { z } from "zod";

export const PRICE_REPORT_MIN = 10;
export const PRICE_REPORT_MAX = 500;

/** Mirrors StorePriceReportRequest on the API. */
export const priceReportSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Shkruaj çfarë nuk shkon me çmimin.")
    .min(PRICE_REPORT_MIN, `Shkruaj të paktën ${PRICE_REPORT_MIN} shkronja.`)
    .max(PRICE_REPORT_MAX, `Mesazhi mund të ketë deri në ${PRICE_REPORT_MAX} shkronja.`)
    .refine((value) => !/(https?:\/\/|www\.)/i.test(value), "Mesazhi nuk mund të përmbajë lidhje."),
});
