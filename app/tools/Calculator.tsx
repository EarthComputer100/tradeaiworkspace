"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { calculate, example, inputs, type Tool } from "@/lib/tools/calculations";
import { SYMBOL_SPECS, type MarketSymbol } from "@/lib/tools/instruments";
import css from "./tools.module.css";

export default function Calculator({tool}:{tool:Tool}) {
  const [symbol,setSymbol] = useState<MarketSymbol>("XAUUSD");
  const [values,setValues] = useState(()=>example(tool));
  const spec=SYMBOL_SPECS[symbol];
  const result=calculate(tool,values,symbol);
  function changeSymbol(next:MarketSymbol) {
    const item=SYMBOL_SPECS[next];
    setSymbol(next);
    setValues({...values,price:String(item.defaultPrice),stop:String(item.defaultStopDistance)});
  }
  const params = "size" in result && result.size && spec.unitLabel==="lots" ?
    new URLSearchParams({studio:"1",autoApply:"1",symbol,preset:spec.presetCode,lots:String(result.size),
      risk:values.risk,sl:values.stop,ddAlert:values.alert}) : null;
  return <section className={css.calc} aria-label="Calculator">
    <div className={css.form}>
      <div className={css.top}><h2>Trade inputs</h2>
        <button onClick={()=>{setValues(example(tool));setSymbol("XAUUSD");}}><RotateCcw size={14}/>Reset example</button>
      </div>
      <div className={css.fields}>
        {tool==="position" && <label className={css.wide}>Instrument
          <select value={symbol} onChange={e=>changeSymbol(e.target.value as MarketSymbol)}>
            {Object.entries(SYMBOL_SPECS).map(([key,item])=><option value={key} key={key}>{item.label}</option>)}
          </select>
          <small>Multiplier {spec.unitValuePerMove.toLocaleString("en-US")} · Size step {spec.stepSize} {spec.unitLabel}</small>
        </label>}
        {inputs[tool].map(([key,label])=><label key={key}>
          {label}
          <input type="number" step="any" min="0" inputMode="decimal" value={values[key]}
            onChange={e=>setValues({...values,[key]:e.target.value})}/>
          {(key==="risk" || key==="alert") && <span className={css.presets}>
            {(key==="risk"?[0.25,0.5,1,2]:[2,5,10,15]).map(n=>
              <button key={n} type="button" aria-label={label+" "+n+"%"} aria-pressed={Number(values[key])===n}
                onClick={()=>setValues({...values,[key]:String(n)})}>{n}%</button>)}
          </span>}
        </label>)}
      </div>
      <p>Example values are editable. No live market feed is connected.</p>
    </div>
    <div className={css.results} aria-live="polite" aria-atomic="true">
      {"error" in result ? <><h2>Check your inputs</h2><p>{result.error}</p></> : <>
        <small>{result.headline[0]}</small><strong>{result.headline[1]}</strong>
        <dl>{result.details.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        {result.size===0 && <p>The smallest size step exceeds this risk budget.</p>}
        {params && <a href={`/?${params}`}>Open in Strategy Studio →</a>}
        {params && <p>This link includes your sizing inputs in the URL. Check the draft before use.</p>}
      </>}
    </div>
  </section>;
}
