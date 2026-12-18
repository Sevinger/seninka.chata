const denMs = 86_400_000;

export function dnesVChate(cas = new Date()) {
  const hodnoty = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(cas);
  return ["year", "month", "day"].map(klic => hodnoty.find(p => p.type === klic)?.value).join("-");
}

function datumMS(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return NaN;
  const cas = Date.parse(iso + "T00:00:00Z");
  return Number.isFinite(cas) && new Date(cas).toISOString().slice(0, 10) === iso ? cas : NaN;
}

export function dalsiDen(iso: string) {
  const ms = datumMS(iso);
  return Number.isFinite(ms) ? new Date(ms + denMs).toISOString().slice(0, 10) : "";
}

export function vyhodnotPobyt(prijezd: string, odjezd: string, osoby: string, dnes: string) {
  const chybyPoli: Record<string, string> = {};
  const zacatek = datumMS(prijezd);
  const konec = datumMS(odjezd);
  if (!Number.isFinite(zacatek)) chybyPoli.prijezd = "Vyberte platné datum příjezdu.";
  else if (prijezd < dnes) chybyPoli.prijezd = "Datum příjezdu už je minulé.";
  if (!Number.isFinite(konec)) chybyPoli.odjezd = "Vyberte platné datum odjezdu.";
  else if (Number.isFinite(zacatek) && konec <= zacatek) chybyPoli.odjezd = "Odjezd musí být až po příjezdu.";
  if (!/^[1-5]$/.test(osoby)) chybyPoli.osoby = "Chata je pro 1 až 5 osob.";
  return { chybyPoli, noci: Object.keys(chybyPoli).length ? null : (konec - zacatek) / denMs };
}

export function odkazNaBooking(adresa: string | null) {
  if (!adresa) return null;
  try {
    const url = new URL(adresa);
    if (url.protocol !== "https:" || !["www.booking.com", "booking.com"].includes(url.hostname) ||
      url.username || url.password || url.port || !/^\/hotel\/[^/]+\/[^/]+\.html$/.test(url.pathname)) return null;
    return url.href;
  } catch {
    return null;
  }
}
