"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { odeslatPoptavku, type StavPoptavky } from "@/app/actions";
import { cena } from "@/lib/content";
import { dalsiDen, dnesVChate, vyhodnotPobyt } from "@/lib/pobyt";

const pocatecni: StavPoptavky = { stav: "cekam" };
const kacky = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 });
const btn = "sen-button inline-flex min-h-12 items-center justify-center gap-2 bg-smrk px-5 py-3 text-sm font-medium text-papir disabled:opacity-55";
const stylPole = "w-full min-w-0 border border-kura/25 bg-papir px-3 py-3 text-base text-smrk focus-visible:outline-2";

export function FormularPoptavky({ doruceni }: { doruceni: "primo" | "email" | "vypnuto" }) {
  const [stav, akce, odesilam] = useActionState(odeslatPoptavku, pocatecni);
  const [krok, setKrok] = useState<1|2>(1);
  const [prijezd, setPrijezd] = useState("");
  const [odjezd, setOdjezd] = useState("");
  const [osoby, setOsoby] = useState("2");
  const [kontrola, setKontrola] = useState(false);
  const [kontakt, setKontakt] = useState({ jmeno:"", email:"", telefon:"", zprava:"" });
  const [odeslanyOtisk,setOdeslanyOtisk]=useState("");
  const otisk=JSON.stringify([prijezd,odjezd,osoby,kontakt]);
  const titulek = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const dnes = dnesVChate();
  const { noci, chybyPoli } = vyhodnotPobyt(prijezd, odjezd, osoby, dnes);
  const chyby = krok === 1 ? (kontrola ? chybyPoli : {}) : stav.chybyPoli ?? {};
  const dorucuje = doruceni !== "vypnuto";

  useEffect(() => {
    if (stav.chybyPoli?.prijezd || stav.chybyPoli?.odjezd || stav.chybyPoli?.osoby) {
      titulek.current?.closest("form")?.querySelector<HTMLButtonElement>("[data-zmenit-termin]")?.focus();
    }
  }, [stav]);

  function prejit(k: 1|2) {
    setKrok(k);
    requestAnimationFrame(() => titulek.current?.focus());
  }

  if (stav.stav === "odeslano") {
    return <div role="status" className="sen-book-card p-8 sm:p-10">
      <Check size={25} aria-hidden />
      <h2 className="mt-4 text-4xl">Poptávka odeslána.</h2>
      <p className="mt-4 text-kura-svetly">Termín zatím není rezervovaný. Platí až po potvrzení od provozovatele.</p>
    </div>;
  }

  return (
    <form action={akce} noValidate className="sen-book-card min-w-0 p-5 sm:p-9" onSubmit={e=>{
      if(krok===1 || !dorucuje){ e.preventDefault(); if(krok===1 && dorucuje){setKontrola(true); if(noci)prejit(2);} }
      else {setOdeslanyOtisk(otisk);}
    }}>
      <ol aria-label="Kroky poptávky" className="mb-7 flex flex-wrap gap-3 border-b border-kura/15 pb-4 text-xs uppercase tracking-[.13em]">
        <li aria-current={krok===1?"step":undefined} className={krok===1?"font-bold text-smrk":"text-kura-svetly"}>01 / Termín</li>
        <li aria-current={krok===2?"step":undefined} className={krok===2?"font-bold text-smrk":"text-kura-svetly"}>02 / Kontakt</li>
      </ol>
      <h2 ref={titulek} tabIndex={-1} className="mb-6 text-4xl sm:text-5xl">{krok===1?"Kdy přijedete?":"Kam vám odpovíme?"}</h2>

      <div hidden={krok!==1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Pole id={id+"-prijezd"} nadpis="Příjezd" chyba={chyby.prijezd}>
            <input id={id+"-prijezd"} type="date" name="prijezd" min={dnes} required value={prijezd} onChange={e=>setPrijezd(e.target.value)}
              aria-invalid={Boolean(chyby.prijezd)} aria-describedby={chyby.prijezd?id+"-prijezd-chyba":undefined} className={stylPole} />
          </Pole>
          <Pole id={id+"-odjezd"} nadpis="Odjezd" chyba={chyby.odjezd}>
            <input id={id+"-odjezd"} type="date" name="odjezd" min={dalsiDen(prijezd||dnes)} required value={odjezd} onChange={e=>setOdjezd(e.target.value)}
              aria-invalid={Boolean(chyby.odjezd)} aria-describedby={chyby.odjezd?id+"-odjezd-chyba":undefined} className={stylPole} />
          </Pole>
          <Pole id={id+"-osoby"} nadpis="Počet hostů" chyba={chyby.osoby}>
            <select id={id+"-osoby"} name="osoby" value={osoby} onChange={e=>setOsoby(e.target.value)} className={stylPole}>
              {[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}
            </select>
          </Pole>
        </div>
      </div>

      <div hidden={krok!==2}>
        <button data-zmenit-termin type="button" onClick={()=>prejit(1)} className="mb-5 inline-flex items-center gap-2 text-sm underline underline-offset-4"><ArrowLeft size={16} aria-hidden /> Upravit termín</button>
        {stav.stav==="chyba"&&stav.zprava?<p role="alert" className="mb-4 border-l-2 border-znacka pl-3 text-sm text-smrk">{stav.zprava}</p>:null}
        <div className="grid gap-4 sm:grid-cols-2">
          {([["jmeno","Jméno","text","name",120],["email","E-mail","email","email",160],["telefon","Telefon (nepovinný)","tel","tel",40]] as const).map(([k,label,typ,autocomplete,max])=>
            <Pole key={k} id={id+"-"+k} nadpis={label} chyba={chyby[k]}>
              <input id={id+"-"+k} name={k} type={typ} maxLength={max} autoComplete={autocomplete} required={k!=="telefon"} value={kontakt[k]}
                onChange={e=>setKontakt(v=>({...v,[k]:e.target.value}))} aria-invalid={Boolean(chyby[k])} aria-describedby={chyby[k]?id+"-"+k+"-chyba":undefined} className={stylPole}/>
            </Pole>
          )}
          <div className="sm:col-span-2"><Pole id={id+"-zprava"} nadpis="Poznámka (nepovinná)">
            <textarea name="zprava" id={id+"-zprava"} maxLength={2000} rows={3} value={kontakt.zprava} onChange={e=>setKontakt(v=>({...v,zprava:e.target.value}))} className={stylPole}/>
          </Pole></div>
        </div>
      </div>
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden"><label htmlFor={id+"-firma"}>Firma</label><input id={id+"-firma"} name="firma" tabIndex={-1} autoComplete="off" /></div>

      <div className="my-6 border-y border-kura/15 py-4" aria-live="polite">
        <p className="eyebrow">{noci ? "Orientační cena pobytu" : "Cena za noc za celou chatu"}</p>
        <p className="mt-1 text-2xl font-medium text-smrk">{kacky.format(cena.castka * (noci ?? 1))}{noci ? <span className="ml-3 text-sm font-normal text-kura-svetly">{noci} {noci===1?"noc":noci<5?"noci":"nocí"}</span> : null}</p>
        <p className="mt-2 text-sm text-kura-svetly">Cena ani výběr termínu nepotvrzují dostupnost.</p>
      </div>
      {!dorucuje ? <p role="status" className="text-sm text-kura-svetly">Online poptávky zatím nepřijímáme. Termín si můžete nezávazně propočítat.</p> :
        krok===1 ? <button key="dalsi-krok" type="button" className={btn} onClick={e=>{e.preventDefault();setKontrola(true);if(noci)prejit(2);}}>Pokračovat ke kontaktu <ArrowRight size={17} aria-hidden/></button> :
        stav.stav==="mailto" && stav.mailto && odeslanyOtisk===otisk ? <>
          <p role="status" className="mb-3 text-sm text-kura-svetly">Poptávka je připravená, zatím není odeslaná.</p>
          <a className={btn} href={stav.mailto}>Otevřít připravený e-mail <ArrowRight size={17} aria-hidden/></a>
        </> : <button key="odeslat-poptavku" type="submit" className={btn} disabled={odesilam}>{odesilam?"Zpracovávám…":doruceni==="email"?"Připravit poptávku e-mailem":"Odeslat nezávaznou poptávku"} <ArrowRight size={17} aria-hidden/></button>
      }
    </form>
  );
}

function Pole({ id,nadpis,chyba,children }: { id:string; nadpis:string; chyba?:string; children:React.ReactNode }) {
  return <div className="min-w-0">
    <label htmlFor={id} className="eyebrow mb-2 block">{nadpis}</label>
    {children}
    {chyba?<p id={id+"-chyba"} className="mt-2 text-sm text-[#8e3827]">{chyba}</p>:null}
  </div>;
}
