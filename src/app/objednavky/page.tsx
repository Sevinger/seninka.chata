import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { FormularPoptavky } from "@/components/formular-poptavky";
import { bookingUrl, kontakt } from "@/lib/content";
import { odkazNaBooking } from "@/lib/pobyt";

// Read public inquiry readiness from the runtime, without exposing email credentials.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:"Poptávka pobytu",
  description:"Vyberte si termín pobytu na Chatě Seninka a zjistěte orientační cenu.",
};

export default function Objednavky() {
  const maKomu = Boolean(process.env.POPTAVKY_KOMU ?? kontakt.email);
  const doruceni = !maKomu ? "vypnuto" : process.env.RESEND_API_KEY && process.env.POPTAVKY_ODESILATEL ? "primo" : "email";
  const booking = odkazNaBooking(bookingUrl);
  return (
    <section className="sen-book-scene bg-kamen">
      <div className="mx-auto grid max-w-[86rem] gap-10 px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:grid-cols-[.8fr_1.2fr] lg:items-start lg:gap-20">
        <div>
          <p className="sen-chapter">Chata Seninka / Pobyt</p>
          <h1 className="mt-5 max-w-[10ch] text-[clamp(3.4rem,8vw,7.2rem)] leading-[.9]">Vyberte si termín.</h1>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-kura-svetly">Celá chata až pro pět hostů. Vyberte příjezd a odjezd, spočítáme orientační cenu. Poptávka není rezervace a nic se při ní neplatí.</p>
          {booking?<a className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4" href={booking} rel="noopener noreferrer" target="_blank">Ověřit dostupnost na Booking.com <ArrowUpRight size={16} aria-hidden/></a>:null}
        </div>
        <FormularPoptavky doruceni={doruceni}/>
      </div>
    </section>
  );
}
