import { ArrowRight } from "lucide-react";

import { Tlacitko } from "@/components/tlacitko";
import { cenaText, cena } from "@/lib/content";

export function PruhPoptavka({
  nadpis = "Máte termín? Napište nám.",
  text = "Vyberte termín a zjistěte orientační cenu pobytu. Dostupnost potvrdí provozovatel.",
}: {
  nadpis?: string;
  text?: string;
}) {
  return (
    <section className="na-tmavem bg-smrk">
      <div className="mx-auto max-w-[92rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <h2 className="max-w-[11ch] text-[clamp(3rem,6.4vw,6.8rem)] font-normal leading-[0.9] tracking-[-0.04em] text-papir">
                {nadpis}
              </h2>
              <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-kamen/65">
                {text}
              </p>
            </div>

            <div className="shrink-0">
              <p className="text-sm text-kamen/60">
                <span className="mr-2 font-display text-3xl text-papir">{cenaText}</span> {cena.jednotka}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Tlacitko href="/objednavky">
                  Vybrat termín
                  <ArrowRight size={17} aria-hidden />
                </Tlacitko>

              </div>
            </div>
          </div>
      </div>
    </section>
  );
}
