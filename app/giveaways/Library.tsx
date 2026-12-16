"use client";
import Link from "next/link";

import {useRef, useState} from "react";
import {ChartCandlestick, CodeXml, Copy, Download, Search, ShieldCheck, X} from "lucide-react";
import {entries, formats, fileName, type Format} from "./catalog";
import s from "./library.module.css";

const labels = {mq5:"MT5 EA", pine:"Pine Script v6"};
export default function Library({sources}:{sources:Record<string,string>}) {
  const [platform, setPlatform] = useState<Format|"all">("all");
  const [query,setQuery] = useState("");
  const [file,setFile] = useState("");
  const [notice,setNotice] = useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const visible = entries.filter(e=>[e.name,e.category,e.rule].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const selected = formats.filter(f=>platform==="all"||platform===f);
  async function copy() {
    try { await navigator.clipboard.writeText(sources[file]); setNotice("Copied"); }
    catch { setNotice("Select the code to copy manually."); }
  }
  return <main className={s.page}>
    <nav aria-label="Library navigation">
      <Link prefetch={false} href="/"><ChartCandlestick size={24}/>TradeAI Workspace</Link>
      <Link prefetch={false} href="/tools">Free tools</Link><Link prefetch={false} href="/workspace">Dashboard</Link>
    </nav>
    <div className={s.inner}>
      <header><small>Giveaway library · Free source code</small>
        <h1>Expert Advisors &amp; Pine Script</h1>
        <p>Explore three trading ideas on two platforms. Read the rules, inspect the code and download a simulation to try on your own chart.</p>
      </header>
      <div className={s.note}><ShieldCheck size={22}/><span><b>For practice only.</b> The EAs run only in MT5 Strategy Tester. Pine strategies simulate orders in TradingView. Native compilation and performance have not been verified.</span></div>
      <div className={s.controls}>
        <div role="group" aria-label="Platform">
          <button aria-pressed={platform==="all"} onClick={()=>setPlatform("all")}>All files</button>
          {formats.map(f=><button key={f} aria-pressed={platform===f} onClick={()=>setPlatform(f)}>{labels[f]}</button>)}
        </div>
        <label><Search size={17}/><input type="search" placeholder="Search strategies" aria-label="Search strategies" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      </div>
      <div className={s.grid}>
        {visible.map(entry=><article key={entry.id} id={entry.id}>
          <div className={s.art}>
            <svg aria-hidden="true" viewBox="0 0 400 108" preserveAspectRatio="none" fill="none">
              <path d={entry.lines[1]} stroke="#ffffff9c" strokeWidth="2" strokeDasharray={entry.id==="ema-cross"?undefined:"6 6"}/>
              <path d={entry.lines[0]} stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={s.details}>
            <small>{entry.category}</small><h2>{entry.name}</h2><p>{entry.rule}</p>
            <p className={s.caution}>{entry.caution}</p>
            {selected.map(format=>{
              const name=fileName(entry,format);
              return <div className={s.file} key={format}>
                <a href={"/giveaways/"+name} download={name} aria-label={"Download "+entry.name+" "+labels[format]}><Download size={16}/>{labels[format]} <span>.{format}</span></a>
                <button title="Preview source" aria-label={"Preview "+name} onClick={()=>{setFile(name);setNotice("");dialog.current?.showModal();}}><CodeXml size={19}/></button>
              </div>;
            })}
          </div>
        </article>)}
      </div>
      {!visible.length && <div className={s.empty} role="status">No matching strategies. <button onClick={()=>setQuery("")}>Clear search</button></div>}
      <section className={s.guide}>
        <h2>Run your first simulation</h2>
        <p>All six examples use closed bars, one position at a time, a 100-tick stop and a 200-tick target by default. Tick sizes vary. The illustrations show signal patterns. They contain no performance data.</p>
        <div>
          <section><h3>MetaTrader 5</h3><p>Save the .mq5 file under MQL5/Experts in the terminal data folder. Open it in MetaEditor and press F7. Resolve any errors before selecting the EA in Strategy Tester. Choose a symbol, timeframe and date range, then run a test. It uses the symbol’s minimum volume.</p></section>
          <section><h3>TradingView</h3><p>Use the code button beside a download to copy its source. Paste the complete .pine text into a blank Pine Editor, save and select Add to chart. Review the Strategy Tester with fees and slippage set. The default quantity is one unit.</p></section>
        </div>
        <p>Platform fills, historical data and position sizes differ. Compare the rules before comparing results. These examples are educational and can lose money.</p>
      </section>
    </div>
    <dialog ref={dialog} aria-label="Source preview">
      <div className={s.toolbar}><b>{file}</b>
        <button onClick={copy}><Copy size={15}/>Copy</button>
        <button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X size={20}/></button>
      </div>
      <span role="status">{notice}</span>
      <pre tabIndex={0}><code>{sources[file]}</code></pre>
    </dialog>
  </main>;
}
