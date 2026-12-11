export const LOCALE = "fr-FR";

export const TWELVE_HOURS_IN_SECONDS = 12 * 60 * 60;

export function getCurrentMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getPreviousMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() - 1, 1);
}

export function getNextMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

export function formatDate(date: Date, variant?: "MMMM-YY") {
  const options: Parameters<Date["toLocaleDateString"]>[1] =
    variant === "MMMM-YY" ? { month: "long", year: "2-digit" } : {};

  return date.toLocaleDateString(LOCALE, options);
}

export function toMonthParam(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function fromMonthParam(param: string) {
  const [year, month] = param.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

export function getReferenceDates(now = new Date()) {
  const [year, month, day] = now
    .toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" })
    .split("-")
    .map(Number);

  const today = new Date(Date.UTC(year, month - 1, day));
  const daysSinceMonday = (today.getUTCDay() + 6) % 7;

  return {
    today,
    weekMonday: new Date(Date.UTC(year, month - 1, day - daysSinceMonday)),
    weekSunday: new Date(Date.UTC(year, month - 1, day - daysSinceMonday + 6)),
    monthFirstDay: new Date(Date.UTC(year, month - 1, 1)),
    monthLastDay: new Date(Date.UTC(year, month, 0)),
  };
}

export function getEventTime(time: string) {
  const [hours, minutes] = time.split(":");
  if (hours === "00" && minutes === "00") return "minuit";
  return minutes === "00" ? `${hours}H` : `${hours}H${minutes}`;
}
