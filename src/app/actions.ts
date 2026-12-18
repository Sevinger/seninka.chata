"use server";

import { Resend } from "resend";

import { cena, kontakt, site } from "@/lib/content";

import { dnesVChate, vyhodnotPobyt } from "@/lib/pobyt";

export type StavPoptavky = {
  stav: "cekam" | "odeslano" | "mailto" | "chyba";
  zprava?: string;
  /** set when no mail provider is configured, so the browser can hand off */
  mailto?: string;
  chybyPoli?: Record<string, string>;
};

const MAX = { jmeno: 120, email: 160, telefon: 40, zprava: 2000 };

function ocisti(hodnota: FormDataEntryValue | null, max: number) {
  return typeof hodnota === "string" ? hodnota.trim().slice(0, max) : "";
}

function jeEmail(hodnota: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(hodnota);
}

export async function odeslatPoptavku(
  _predchozi: StavPoptavky,
  formData: FormData
): Promise<StavPoptavky> {
  // Honeypot: real people leave this empty. Report success either way, so a
  // bot learns nothing from the response.
  if (ocisti(formData.get("firma"), 100)) {
    return { stav: "odeslano" };
  }

  const jmeno = ocisti(formData.get("jmeno"), MAX.jmeno);
  const email = ocisti(formData.get("email"), MAX.email);
  const telefon = ocisti(formData.get("telefon"), MAX.telefon);
  const prijezd = ocisti(formData.get("prijezd"), 30);
  const odjezd = ocisti(formData.get("odjezd"), 30);
  const osoby = ocisti(formData.get("osoby"), 10);
  const zprava = ocisti(formData.get("zprava"), MAX.zprava);

  // Server-side validation. The browser checks the same rules first, but a
  // form post can always arrive without ever touching that markup.
  const { chybyPoli, noci } = vyhodnotPobyt(prijezd, odjezd, osoby, dnesVChate());
  if (jmeno.length < 2) chybyPoli.jmeno = "Uveďte prosím jméno.";
  if (!jeEmail(email)) chybyPoli.email = "Zkontrolujte prosím e‑mail.";

  if (Object.keys(chybyPoli).length > 0) {
    return {
      stav: "chyba",
      zprava: "Formulář se nepodařilo odeslat, zkontrolujte prosím označená pole.",
      chybyPoli,
    };
  }

  const radky = [
    `Jméno: ${jmeno}`,
    `E-mail: ${email}`,
    telefon && `Telefon: ${telefon}`,
    `Příjezd: ${prijezd}`,
    `Odjezd: ${odjezd}`,
    `Počet osob: ${osoby}`,
    `Počet nocí: ${noci}`,
    `Orientační cena ubytování: ${(noci ?? 0) * cena.castka} Kč`,
    zprava && `\nPoznámka:\n${zprava}`,
  ]
    .filter(Boolean)
    .join("\n");

  const predmet = `Poptávka ${site.name} — ${jmeno.replace(/[\r\n]+/g, " ")}, ${prijezd} až ${odjezd}`;
  const apiKey = process.env.RESEND_API_KEY;
  const komu = process.env.POPTAVKY_KOMU ?? kontakt.email;

  // No mailbox configured at all: nothing can be delivered, so say so plainly
  // instead of pretending the message went somewhere.
  if (!komu) {
    console.error(
      "Poptávku nelze doručit: chybí kontakt.email v src/lib/content.ts i POPTAVKY_KOMU."
    );
    return {
      stav: "chyba",
      zprava:
        "Formulář zatím není napojený na e‑mail. Zkuste to prosím za chvíli znovu.",
    };
  }

  // No provider yet: hand the message back so the browser can open the guest's
  // own mail client with everything already filled in. The form works on day
  // one; wiring Resend later changes nothing the visitor sees.
  if (!apiKey || !process.env.POPTAVKY_ODESILATEL) {
    return {
      stav: "mailto",
      mailto: `mailto:${komu}?subject=${encodeURIComponent(
        predmet
      )}&body=${encodeURIComponent(radky)}`,
      zprava: "Otevřeli jsme vám e‑mail s předvyplněnou poptávkou. Stačí ji odeslat.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const odesilatel = process.env.POPTAVKY_ODESILATEL;

    const { error } = await resend.emails.send({
      from: odesilatel,
      to: [komu],
      replyTo: email,
      subject: predmet,
      text: radky,
    });

    if (error) {
      console.error("Resend odmítl poptávku:", error.name);
      return { stav: "chyba", zprava: chybovaHlaska() };
    }

    return {
      stav: "odeslano",
      zprava: "Poptávka odeslána. Ozveme se vám co nejdřív.",
    };
  } catch {
    console.error("Odeslání poptávky selhalo.");
    return { stav: "chyba", zprava: chybovaHlaska() };
  }
}

function chybovaHlaska() {
  return kontakt.telefon
    ? `Odeslání selhalo. Zavolejte prosím na ${kontakt.telefon}.`
    : "Odeslání selhalo. Zkuste to prosím znovu za chvíli.";
}
