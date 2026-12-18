const dateFormatter = new Intl.DateTimeFormat("en-PH", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Manila" });
const monthFormatter = new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric", timeZone: "Asia/Manila" });

/** Formats an ISO date (YYYY-MM-DD) for display; deterministic across server and client. */
export const formatDate = (iso: string) => dateFormatter.format(new Date(`${iso}T12:00:00+08:00`));
export const formatMonth = (iso: string) => monthFormatter.format(new Date(`${iso}T12:00:00+08:00`));
