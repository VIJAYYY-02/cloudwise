"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n||0));
export default function ScenarioPage({params}){
 const [item,setItem]=useState(null),[error,setError]=useState("");
 useEffect(()=>{(async()=>{try{const p=await params;const r=await fetch("/api/scenarios/"+p.id);const d=await r.json();if(!r.ok)throw Error(d.error);setItem(d);}catch(e){setError(e.message);}})();},[params]);
 if(error)return <main className="shell"><div className="panel"><h2>Scenario unavailable</h2><p>{error}</p><Link href="/">← Back to CloudWise</Link></div></main>;
 if(!item)return <main className="shell"><div className="panel">Loading shared scenario…</div></main>;
 return <main className="shell"><header className="topbar"><Link className="brand" href="/">☁ cloudwise</Link><Link href="/">← Back to advisor</Link></header><section className="panel" style={{marginTop:30}}><div className="eyebrow">SHARED CLOUDWISE SCENARIO</div><h1>{item.name}</h1><p>Saved {new Date(item.created_at).toLocaleString()}</p><div className="recommendTiles"><div className="recommendTile"><small>SERVICE MODEL</small><strong>{item.result.recommendation.serviceModel}</strong><p>{item.result.recommendation.serviceReason}</p></div><div className="recommendTile"><small>DEPLOYMENT MODEL</small><strong>{item.result.recommendation.deploymentModel}</strong><p>{item.result.recommendation.deploymentReason}</p></div></div><h2 style={{marginTop:28}}>Monthly cost comparison</h2><div className="costGrid">{item.result.costs.map(c=><article className="costCard" key={c.id}><small>{c.label}</small><strong>{money(c.total)}</strong><div className="costParts"><span>Compute <b>{money(c.compute)}</b></span><span>Storage <b>{money(c.storage)}</b></span><span>Transfer <b>{money(c.transfer)}</b></span></div></article>)}</div></section></main>;
}
