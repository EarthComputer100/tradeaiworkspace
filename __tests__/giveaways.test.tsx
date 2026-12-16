import { readFileSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GiveawaysPage, {metadata} from "@/app/giveaways/page";
import { entries, fileName, formats } from "@/app/giveaways/catalog";
import sitemap from "@/app/sitemap";

describe("Giveaway library",()=>{
  it("lists each source file once and includes a canonical sitemap entry", async()=>{
    const names=entries.flatMap(entry=>formats.map(format=>fileName(entry,format)));
    expect(names.sort()).toEqual(readdirSync("public/giveaways").sort());
    const html=renderToStaticMarkup(await GiveawaysPage());
    for (const name of names) {
      expect(html).toContain('download="'+name+'"');
      expect(html).toContain('href="/giveaways/'+name+'"');
    }
    expect(sitemap().map(row=>row.url)).toContain(metadata.alternates.canonical);
  });
  for (const entry of entries) {
    const read = (suffix:"mq5"|"pine")=>readFileSync("public/giveaways/"+fileName(entry,suffix),"utf8");
    it(entry.name+" has tester guards at initialization and before orders",()=>{
      const src=read("mq5");
      expect(src).toMatch(/int OnInit\(\)\s*\{\s*if\(!MQLInfoInteger\(MQL_TESTER\)\)\s*\{[^}]*return INIT_FAILED;/);
      expect(src).toMatch(/void OnTick\(\)\s*\{\s*if\(!MQLInfoInteger\(MQL_TESTER\)\) return;/);
      expect(src).toContain("StopTicks = 100;");
      expect(src).toContain("TargetTicks = 200;");
      expect(src).toContain("SYMBOL_TRADE_TICK_SIZE");
      expect(src).not.toMatch(/WebRequest|#import|SendMail|FileOpen/);
    });
    it(entry.name+" uses confirmed Pine signals and two protective brackets",()=>{
      const src=read("pine");
      expect(src.startsWith("//@version=6")).toBe(true);
      expect(src).toContain("barstate.isconfirmed");
      expect(src.match(/loss=stopTicks, profit=targetTicks/g)).toHaveLength(2);
      expect(src).toContain("input.int(100,");
      expect(src).toContain("input.int(200,");
      expect(src).not.toContain("lookahead_on");
    });
  }
});
