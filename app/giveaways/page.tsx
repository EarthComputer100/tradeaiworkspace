import { readFile } from "node:fs/promises";
import path from "node:path";
import { baseUrl } from "@/lib/tools/catalog";
import { entries, formats, fileName } from "./catalog";
import Library from "./Library";

const url = baseUrl + "/giveaways";
const title = "Free MT5 Expert Advisors and Pine Script v6 | TradeAI Workspace";
const description = "Download six free strategy examples for MT5 Strategy Tester and TradingView. Inspect the source, compare entry rules and learn how to run simulations.";
export const metadata = {
  title, description, alternates:{canonical:url},
  openGraph:{title, description, url, type:"website"},
  twitter:{card:"summary",title,description},
};

export default async function GiveawaysPage() {
  const files = entries.flatMap(entry=>formats.map(format=>fileName(entry,format)));
  const sources = Object.fromEntries(await Promise.all(files.map(async file=>[
    file, await readFile(path.join(process.cwd(),"public","giveaways",file),"utf8"),
  ])));
  const data = {"@context":"https://schema.org","@type":"ItemList",name:title,
    itemListElement:entries.map((entry,i)=>({"@type":"ListItem",position:i+1,
      name:entry.name,url:url+"#"+entry.id}))};
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>
    <Library sources={sources}/>
  </>;
}
