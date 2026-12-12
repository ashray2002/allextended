function m(e){return e.filter(t=>t.kind==="chapter").sort((t,n)=>t.time-n.time)}function u(e,t,n){const a=n?.startTime??0,r=n?Math.min(t,n.endTime)-a:t,l=m(e).filter(o=>o.time>=a-1e-6&&o.time<a+r).map(o=>({time:Math.max(0,o.time-a),title:o.label.trim().replace(/\s+/g," ")})),s=[];for(const o of l)s.length&&Math.abs(s[s.length-1].time-o.time)<.001||s.push(o);return s.map((o,c)=>({start:o.time,end:Math.max(o.time+.001,s[c+1]?.time??r),title:o.title||`Chapter ${c+1}`}))}const f=e=>e.replace(/[=;#\\\n]/g,t=>t===`
`?`\\
`:`\\${t}`);function $(e){const t=[";FFMETADATA1"];for(const n of e)t.push("[CHAPTER]","TIMEBASE=1/1000",`START=${Math.round(n.start*1e3)}`,`END=${Math.max(Math.round(n.end*1e3),Math.round(n.start*1e3)+1)}`,`title=${f(n.title)}`);return`${t.join(`
`)}
`}const i=(e,t=2)=>String(e).padStart(t,"0");function h(e){const t=Math.max(0,Math.round(e*1e3));return`${i(Math.floor(t/36e5))}:${i(Math.floor(t%36e5/6e4))}:${i(Math.floor(t%6e4/1e3))}.${i(t%1e3,3)}`}function p(e){const t=e.map((n,a)=>`${a+1}
${h(n.start)} --> ${h(n.end)}
${n.title.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/-->/g,"--&gt;")}`);return`WEBVTT

${t.join(`

`)}${t.length?`
`:""}`}function M(e){const t=a=>{const r=Math.floor(a+1e-6),l=Math.floor(r/3600);return l>0?`${l}:${i(Math.floor(r%3600/60))}:${i(r%60)}`:`${Math.floor(r/60)}:${i(r%60)}`};return(e.length&&e[0].start>0?[{start:0,end:e[0].start,title:"Intro"},...e]:e).map((a,r)=>`${t(r===0?0:a.start)} ${a.title}`).join(`
`)}export{m as chapterMarkers,$ as chaptersToFfMetadata,p as chaptersToWebVtt,M as chaptersToYouTubeText,u as deliveryChapters,h as vttTimestamp};
