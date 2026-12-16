import { describe, expect, it } from "vitest";
import { calculate, example } from "@/lib/tools/calculations";
import { baseUrl, catalog, tools } from "@/lib/tools/catalog";
import { toolMetadata } from "@/app/tools/ToolPage";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

describe("Free trading tools",()=>{
  const size = (patch:Record<string,string>)=> calculate("position",{...example("position"),...patch});
  it("uses the actual balance and floors to a valid lot",()=>{
    expect(size({})).toMatchObject({size:0.2});
    expect(size({balance:"50"})).toMatchObject({size:0});
    expect(size({balance:"14500"})).toMatchObject({size:0.29});
    expect(size({balance:"14499.99"})).toMatchObject({size:0.28});
    expect(size({balance:"1000",risk:".1",stop:"1"})).toMatchObject({size:0.01});
  });
  it("rounds micro futures to whole contracts",()=>{
    expect(calculate("position",{...example("position"),stop:"4",price:"2750"},"MGC")).toMatchObject({size:2});
  });
  it.each<Record<string,string>>([{stop:"0"},{balance:""},{risk:"-1"},{alert:"17"},{price:"Infinity"},{risk:"5.1"},{stop:"1e-9"}])("rejects invalid input %o",patch=>{
    expect(size(patch)).toHaveProperty("error");
  });
  it("compares both directions and rejects reversed stops",()=>{
    expect(calculate("reward",example("reward"))).toMatchObject({headline:["Reward per unit of risk","2R"]});
    expect(calculate("reward",{entry:"100",target:"90",stop:"105"})).toMatchObject({details:[
      ["Direction","Short"],["Risk distance","5"],["Reward distance","10"],["Break-even win rate","33.33%"]]});
    expect(calculate("reward",{entry:"100",target:"90",stop:"95"})).toHaveProperty("error");
  });
  it("measures recovery from current equity",()=>{
    expect(calculate("drawdown",example("drawdown"))).toMatchObject({headline:["Drawdown","20%"],
      details:[["Equity lost","$2,000.00"],["Gain to recover","25%"],["Recovery target","$10,000.00"]]});
    expect(calculate("drawdown",{peak:"100",current:"101"})).toHaveProperty("error");
    expect(calculate("drawdown",{peak:"100",current:"0"})).toHaveProperty("error");
  });
  it("converts a non-USD quote currency",()=>{
    expect(calculate("pip",{...example("pip"),pip:"0.01",rate:"0.00666667"})).toMatchObject({headline:["Value per pip","$6.67"]});
  });
  it("lists every canonical tool once and excludes signed-in routes",()=>{
    const urls=sitemap().map(item=>item.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(robots().sitemap).toEqual(baseUrl+"/sitemap.xml");
    for (const key of tools) {
      const url=baseUrl+"/tools/"+catalog[key].slug;
      expect(urls).toContain(url);
      expect(toolMetadata(key).alternates?.canonical).toBe(url);
    }
    expect(urls.some(url=>url.startsWith(baseUrl+"/workspace"))).toBe(false);
  });
});
