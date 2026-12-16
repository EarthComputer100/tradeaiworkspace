import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Calculator as CalcIcon, ChartNoAxesCombined, Scale, Coins, ChartCandlestick } from "lucide-react";
import { baseUrl, catalog, tools } from "@/lib/tools/catalog";
import type { Tool } from "@/lib/tools/calculations";
import Calculator from "./Calculator";
import css from "./tools.module.css";

const icons = {position:CalcIcon,reward:Scale,drawdown:ChartNoAxesCombined,pip:Coins};
const hub = { title:"Free trading calculators", description:"Plan a position, compare risk and reward, value a pip or measure drawdown recovery. All four tools run in your browser without sign-up." };
const url = (tool?:Tool) => baseUrl+"/tools"+(tool?"/"+catalog[tool].slug:"");
export function toolMetadata(tool?:Tool):Metadata {
  const info = tool ? catalog[tool] : hub;
  const title = info.title+" | TradeAI Workspace";
  return { title, description:info.description, alternates:{canonical:url(tool)},
    openGraph:{title, description:info.description,url:url(tool),type:"website",siteName:"TradeAI Workspace"},
    twitter:{card:"summary",title,description:info.description} };
}

export default function ToolPage({tool}:{tool?:Tool}) {
  const info=tool?catalog[tool]:hub;
  const schema = tool ? {
    "@type":"WebApplication",name:info.title,url:url(tool),description:info.description,
    applicationCategory:"FinanceApplication",operatingSystem:"Any",isAccessibleForFree:true,
    offers:{"@type":"Offer",price:"0",priceCurrency:"USD"},
  } : {
    "@type":"ItemList",name:hub.title,itemListElement:tools.map((key,i)=>({
      "@type":"ListItem",position:i+1,url:url(key),name:catalog[key].title,
    })),
  };
  return <main className={css.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org",...schema}).replace(/</g,"\\u003c")}}/>
    <nav aria-label="Tools navigation">
      <Link href="/"><ChartCandlestick/>TradeAI Workspace</Link>
      {tool && <Link href="/tools">All tools</Link>}
      <Link href="/giveaways">Giveaways</Link>
      <Link href="/workspace">Dashboard</Link>
    </nav>
    <div className={css.body}>
      <header><small>Free tools · No sign-up</small><h1>{info.title}</h1><p>{info.description}</p></header>
      {tool && <>
        <Calculator tool={tool}/>
        <section className={css.guide}>
          <div><h2>How it works</h2><p>{catalog[tool].method}</p><p>{catalog[tool].note}</p></div>
          <div><h2>Worked example</h2><p>{catalog[tool].example}</p></div>
        </section>
        <h2>More calculators</h2>
      </>}
      <section className={tool?css.related:css.cards} aria-label="Trading tools">
        {tools.filter(key=>key!==tool).map(key=>{
          const Icon=icons[key];
          return <Link href={"/tools/"+catalog[key].slug} key={key}>
            <div><Icon/><ArrowUpRight size={19}/></div>
            <h3>{catalog[key].name}</h3><p>{catalog[key].description}</p>
          </Link>;
        })}
      </section>
      <p className={css.notice}>These estimates exclude fees, spreads, slippage and financing. Actual losses can exceed the estimate. No orders are placed.</p>
    </div>
  </main>;
}
