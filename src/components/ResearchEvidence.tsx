import {useState} from 'react';
import {researchEvidence} from '../data/researchEvidence';
export default function ResearchEvidence({slug}:{slug:string}){
 const source=researchEvidence[slug];const [selected,setSelected]=useState(0);
 if(!source)return null;
 const [header,...rows]=source.csv.trim().split(/\r?\n/).map(line=>line.split(','));
 const numeric=header.map((name,i)=>({name,i})).filter(({i})=>rows.every(r=>r[i]!==''&&Number.isFinite(Number(r[i]))));
 const metric=numeric[selected]??numeric[0];if(!metric)return null;
 const values=rows.map(r=>Number(r[metric.i]));const max=Math.max(...values.map(Math.abs),1e-12);
 return <section className="yad-exhibit"><p>EXPERIMENTAL EVIDENCE / SOURCE SNAPSHOT</p><h2>Explore the measured results.</h2><label>Metric <select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{numeric.map((m,i)=><option key={m.i} value={i}>{m.name}</option>)}</select></label><div style={{display:'grid',gap:12,margin:'24px 0'}}>{rows.map((r,i)=><div key={i}><div style={{display:'flex',justifyContent:'space-between',gap:12}}><span>{r[0]}{slug==='cyber-defense-generalization'?' / '+r[2]:''}</span><span>{r[metric.i]}</span></div><div style={{height:12,background:'#ffffff15',position:'relative'}}><div style={{position:'absolute',left:values[i]<0?(50-50*Math.abs(values[i])/max)+'%':'50%',width:50*Math.abs(values[i])/max+'%',height:'100%',background:values[i]<0?'#e7a58d':'#83d2ca',transition:'width .35s,left .35s'}}/></div></div>)}</div><details><summary>Original source values</summary><div style={{overflowX:'auto'}}><table><thead><tr>{header.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div></details><p>Source: <a href={'https://github.com/donti507/'+source.repo+'/blob/main/'+source.path}>{source.repo} / {source.path}</a>. Snapshot blob: {source.sha}. {slug==='cyber-defense-generalization'?'Single-seed results; not a multiseed estimate.':''} Values are reproduced without modification.</p></section>
}
