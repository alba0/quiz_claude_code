const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });
const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

/** Data curta em pt-BR (ex.: 15/12/2026). */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

/** Data e hora curtas em pt-BR (ex.: 15/12/2026, 21:04). */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}
