/* ===== CP QUALITY — Job Master + Job Calculator (standalone, same look as CP PAYROLL / CP PMS) ===== */
const MOCK={shapes:{}};
/* ================= LIVE (Supabase) layer - same project as CP PMS ================= */
const SB_URL='https://axnxhqcvevviwnncplwt.supabase.co';
const SB_KEY='sb_publishable_olHYJ6TZAcyqdGqIuhEyNw_GWe7nRv0';
const sb=supabase.createClient(SB_URL,SB_KEY);
const C=(fn,a)=>sb.schema('core_api').rpc(fn,a||{});
const R=(fn,a)=>sb.schema('pms_api').rpc(fn,a||{});
function cleanErr(m){m=String(m||'');if(m.includes('permission_denied'))return 'You do not have permission for this. ('+m+')';return m}

const NAVMAP={quality:'status',jobcalc:'billing'};
const TITLES={quality:'Job Master',jobcalc:'Job Calculator'};
const GROUPS=[['QUALITY',[['quality','Job Master'],['jobcalc','Job Calculator']]]];
function shell(){
 $('#app').innerHTML=`<div class="layout"><aside><div class="brand"><img src="__BRAND__"><div><b>CP QUALITY</b><span>Classic Pack</span></div></div>
 <nav>${GROUPS.map(([g,a])=>`<div class="ngrp">${g}</div>`+a.map(t=>`<button data-v="${t[0]}" title="${t[1]}"><span class="tile">${NAV[NAVMAP[t[0]]]}</span><span class="lb">${t[1]}</span></button>`).join('')).join('')}</nav><div class="side-foot">Role: <b style="color:var(--gold2)">quality</b></div></aside>
 <div class="content"><div class="topbar"><div style="display:flex;align-items:center;gap:12px"><button class="menu" id="mn" title="Expand / collapse menu">${I('menu')}</button><h1 id="ttl"></h1></div><div class="who"><div class="av">K</div><div>Kathiravan</div><button id="lo">${I('logout')} Log out</button></div></div><main id="main"></main></div></div>`;
 document.querySelectorAll('aside nav button').forEach(b=>b.onclick=()=>go(b.dataset.v));
 $('#mn').onclick=()=>{sideCollapsed=!sideCollapsed;document.body.classList.toggle('sc',sideCollapsed)}}
function go(v){VIEW=v;document.querySelectorAll('aside nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#ttl').innerHTML=I('open')+' '+TITLES[v];(VIEWS[v]||VIEWS.soon)()}
const VIEWS={};
/* ---------------- QUALITY tile: Job Master + Job Calculator (weights feed Scrap) ---------------- */
let JM=[];
const JM_LID=['SLIP','PLUG','NECK LID','INNER TYPE','FLIP'],JM_THK=[0.16,0.17,0.18,0.19,0.20,0.21,0.22,0.23,0.24,0.25],JV_THK=JM_THK;
const r2=x=>Math.round(x*100)/100;
// weights exactly as the Quality sheet: body = W x H x T x 0.785 / 100 (g); lid / bottom = base weight / base thickness x thickness
const jmBody=j=>j.nb?0:j.bw&&j.bh&&j.bt?r2(j.bw*j.bh*j.bt*0.785/100):(j.wb||null);
const jmScale=(base,bt,t)=>base&&bt&&t?r2(base/bt*t):null;
const jmLid=j=>j.nl?0:(jmScale(j.lbw,j.lbt,j.lt)??j.wl??null), jmBot=j=>j.nt?0:(jmScale(j.tbw,j.tbt,j.tt)??j.wt??null);
const jmComplete=j=>jmBody(j)!=null&&jmLid(j)!=null&&jmBot(j)!=null;
const jmMissing=j=>[jmBody(j)==null&&'Body',jmLid(j)==null&&'Lid',jmBot(j)==null&&'Bottom'].filter(Boolean);
const jmFind=(sh,jb,sp)=>JM.find(j=>j.shape===sh&&j.job===jb&&String(j.spec).toLowerCase()===String(sp).toLowerCase());

/* ---------- gold tin pictures (reference PDF) + gold drawn fallback ---------- */
const gKey=j=>String(j.job||'').trim().toUpperCase()+'|'+String(j.spec||'').toUpperCase().replace(/\s/g,'');
function jmGen(j){const nums=String(j.spec||'').toUpperCase().replace(/\s/g,'').split('X').map(parseFloat).filter(n=>!isNaN(n)),sh=String(j.shape||'').toUpperCase(),h=j.ht||null,rd=sh==='ROUND'||sh==='OVAL';
 const T=(x,y,t,a)=>`<text x="${x}" y="${y}" ${a?`text-anchor="${a}"`:''} style="font:700 21px Segoe UI,Arial;fill:#13294F">${t}</text>`,L=(a,b,c,d)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#13294F" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>`;
 let art,ln='';
 if(rd){art=`<ellipse cx="170" cy="200" rx="115" ry="30" fill="#a77b25"/><rect x="55" y="100" width="230" height="100" fill="url(#gd)"/><ellipse cx="170" cy="200" rx="115" ry="30" fill="url(#gd)"/><ellipse cx="170" cy="100" rx="115" ry="30" fill="#f6e3a8"/><ellipse cx="170" cy="100" rx="107" ry="25" fill="none" stroke="#c9a04a" stroke-width="3"/>`;
  ln=L(55,258,285,258)+T(170,288,(sh==='ROUND'&&nums[0]?'Ø '+nums[0]:'OVAL'),'middle')+(h?L(325,68,325,228)+T(338,152,'H '+h):'')}
 else{art=`<polygon points="60,160 310,160 372,118 122,118" fill="#f6e3a8"/><rect x="60" y="160" width="250" height="90" fill="url(#gd)"/><polygon points="310,160 372,118 372,208 310,250" fill="#b58528"/><rect x="60" y="160" width="250" height="10" fill="#ecce7a"/>`;
  ln=(nums[0]?L(60,268,310,268)+T(185,296,'L '+nums[0]+(nums[1]?'  x  W '+nums[1]:''),'middle'):'')+(h?L(400,92,400,222)+T(412,162,'H '+h):'')}
 return `<svg viewBox="0 0 480 304" class="jpi"><defs><linearGradient id="gd" x1="0" x2="1"><stop offset="0" stop-color="#cfa23e"/><stop offset=".5" stop-color="#f3d98f"/><stop offset="1" stop-color="#b98a2c"/></linearGradient><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M0,0L8,4L0,8z" fill="#13294F"/></marker></defs>${art}${ln}</svg>`}
function jmPicHtml(j){const i=(typeof QPIC!=='undefined')?QPIC[gKey(j)]:undefined;return i!=null?`<img class="jpi" alt="" src="data:image/jpeg;base64,${QPICS[i]}">`:jmGen(j)}
function jmWtStrip(j){const f=v=>v==null?'—':r2(v)+' g';const b=jmBody(j),l=jmLid(j),t=jmBot(j);return `<div><b>BODY</b>${j.nb?'No body':f(b)}</div><div><b>LID</b>${j.nl?'No lid':f(l)}</div><div><b>BOTTOM</b>${j.nt?'No bottom':f(t)}</div><div class="h"><b>HEIGHT</b>${j.ht?j.ht+' mm':'—'}</div>`}
function jmCard(j){return `<div class="jpc"><div class="jph">${esc(j.job||'NEW JOB')}<small>${esc(j.spec||'')}${j.lid?' · '+esc(j.lid):''}</small></div><div class="jpp">${jmPicHtml(j)}</div><div class="jpw">${jmWtStrip(j)}</div></div>`}
let JMV='list';
/* ---------- single-job View (90% screen, print / PDF) ---------- */
function jmViewHtml(j0,ed){
 const ov=ed||{},j={...j0};['bt','lt','tt'].forEach(k=>{if(ov[k]!=null)j[k]=ov[k]});
 const chg=k=>ed&&ov[k]!=null&&Math.abs(+ov[k]-+j0[k])>0.0004;
 const b=jmBody(j),l=jmLid(j),p=jmBot(j),b0=jmBody(j0),l0=jmLid(j0),p0=jmBot(j0),n=v=>v==null||v===''?null:String(+(+v).toFixed(2)),t=v=>v==null||v===''?null:String(+(+v).toFixed(3));
 const f=v=>v==null?'':r2(v).toFixed(2),cell=(v,off)=>off?'<td class="y" style="background:#e5e7ec">—</td>':(v==null?'<td class="y"></td>':`<td>${v}</td>`);
 const wl=b!=null&&l!=null&&p!=null&&!j.nb&&!j.nl&&!j.nt?r2(b+l+p):null,wo=b!=null&&p!=null&&!j.nb&&!j.nt?r2(b+p):null;
 const wcell=(v,off,old,c)=>off?'<td class="w">—</td>':`<td class="w${v==null?' y':''}${c?' ch':''}">${v==null?'':f(v)}${c&&old!=null?'<div class="was">was '+f(old)+'</div>':''}</td>`;
 const thc=(k,off)=>{if(off)return '<td class="y" style="background:#e5e7ec">—</td>';if(!ed)return cell(t(j[k]),0);const cur=+j[k]||0,L=JV_THK.slice();if(cur&&!L.some(x=>Math.abs(x-cur)<.0004))L.push(cur),L.sort((a,c)=>a-c);const c=chg(k);
  return `<td class="${c?'ch':''}"><select class="thk" data-k="${k}">${L.map(x=>`<option value="${x}"${Math.abs(x-cur)<.0004?' selected':''}>${x.toFixed(2)}</option>`).join('')}</select><div class="dfl">${c?'default '+(+j0[k]).toFixed(2):'default'}</div></td>`};
 const row=(nm,w,h,k,bt,bw,wt,off,old)=>`<tr><td class="k">${nm}</td>${cell(n(w),off)}${cell(n(h),off)}${thc(k,off)}${cell(t(bt),off||bt==null)}${cell(bw==null?null:f(bw),off||bw==null)}${wcell(wt,off,old,chg(k))}</tr>`;
 const hl=j.ht?+j.ht:null,hw=hl,ho=hl!=null?r2(hl-3):null;
 const names={bt:'body',lt:'lid',tt:'bottom'},cl=['bt','lt','tt'].filter(chg),any=cl.length>0;
 const note=cl.map(k=>names[k]+' '+(+j[k]).toFixed(2)+' mm (default '+(+j0[k]).toFixed(2)+' mm)').join(', ');
 return `<div class="jvp"><div class="jvb"><div><h1>${esc(j.job||'')}<small>Job spec ${esc(j.spec||'')} · Shape ${esc(j.shape||'')}${j.lid?' · Lid type '+esc(j.lid):''}${j.draft?' · NOT COMPLETE':''}</small></h1></div><div class="sp">${any?'<span class="jvbd">Thickness changed - print copy only</span><button class="l" id="jvrs">↺ Reset to default</button>':''}<button id="jvpr">🖨 Print</button><button id="jvpd">⬇ Download PDF</button><button class="l" id="jved">✎ Edit</button><button class="l" id="jvcl">✕ Close</button></div></div>
 <div class="jvg"><div class="jvl"><div class="ph">${jmPicHtml(j)}</div><div class="ch">${jmWtStrip(j)}</div></div>
 <div class="jvr"><div><h3>BLANK SIZES (mm)</h3><table><tr><th></th><th>WIDTH</th><th>HEIGHT</th><th>THICKNESS</th><th>BASE THK</th><th>BASE WT (g)</th><th>WEIGHT (g)</th></tr>
 ${row('BODY BLANK',j.bw,j.bh,'bt',null,null,b,j.nb,b0)}${row('LID BLANK',j.lw,j.lh,'lt',j.lbt,j.lbw,l,j.nl,l0)}${row('BOTTOM BLANK',j.tw,j.th,'tt',j.tbt,j.tbw,p,j.nt,p0)}</table></div>
 <div class="jv2"><div><h3>TOTAL WEIGHT</h3><table class="big"><tr><td class="k">WITH LID</td><td class="w${wl==null?' y':''}">${wl==null?'':f(wl)+' g<span class="tol"> ± 3 g</span>'}</td></tr><tr><td class="k">WITHOUT LID</td><td class="w${wo==null?' y':''}">${wo==null?'':f(wo)+' g<span class="tol"> ± 3 g</span>'}</td></tr></table></div>
 <div><h3>HEIGHT</h3><table class="big"><tr><td class="k">WITH LID</td><td class="w${hw==null?' y':''}">${hw==null?'':hw+' mm<span class="tol"> ± 0.01 mm</span>'}</td></tr><tr><td class="k">WITHOUT LID</td><td class="w${ho==null?' y':''}">${ho==null?'':ho+' mm<span class="tol"> ± 0.01 mm</span>'}</td></tr></table></div></div>
 <div><h3>QUALITY ANALYTICAL DATA</h3><table class="big"><tr><th>BODY</th><th>LID</th><th>BOTTOM</th><th>WITH LID</th><th>WITHOUT LID</th></tr><tr>${[j.nb?'—':f(b),j.nl?'—':f(l),j.nt?'—':f(p),f(wl),f(wo)].map(v=>`<td>${v}${v&&v!=='—'?'<span class="tol"> ± 3 g</span>':''}</td>`).join('')}</tr></table></div></div></div>
 <div class="jvf">CLASSIC PACK · JOB MASTER · printed ${new Date().toLocaleDateString('en-IN')} · Yellow = not filled${any?' · <b class="jvpc">PRINT COPY: '+note+' - not saved to Job Master</b>':''}</div></div>`}
function jmView(j){const m=modal('');m.className='jv';let ov={};
 const draw=()=>{m.innerHTML=jmViewHtml(j,ov);
  m.querySelectorAll('select.thk').forEach(s=>s.onchange=()=>{ov[s.dataset.k]=+s.value;draw()});
  $('#jvpr').onclick=$('#jvpd').onclick=()=>window.print();$('#jvcl').onclick=close;$('#jved').onclick=()=>{close();jmForm(j)};const r=$('#jvrs');if(r)r.onclick=()=>{ov={};draw()}};
 const after=()=>{if(Object.keys(ov).length){ov={};draw()}},close=()=>{window.removeEventListener('afterprint',after);m.remove()};
 window.addEventListener('afterprint',after);
 m.addEventListener('mousedown',e=>{if(e.target===m)close()});draw()}


/* ---------- Download: job-wise reference PDF (print to PDF) and Excel list ---------- */
function jmPdf(){
 const by={};JM.slice().sort((a,b)=>String(a.job).localeCompare(String(b.job))||(a.ht||0)-(b.ht||0)).forEach(j=>(by[j.job]=by[j.job]||[]).push(j));
 const f=v=>v==null?'':(+v).toFixed(2),t=v=>v==null?'':String(+(+v).toFixed(3)),n=v=>v==null?'':String(+(+v).toFixed(2));
 const c=(v,off)=>off?'<td class="o"></td>':`<td${v===''||v==null?' class="y"':''}>${v??''}</td>`;
 const head='<tr><th rowspan="2" style="width:40mm">IMAGE</th><th rowspan="2">JOB SPEC</th><th rowspan="2">HT</th><th colspan="3">BODY BLANK</th><th colspan="3">LID BLANK</th><th colspan="3">BOTTOM BLANK</th><th colspan="5">WEIGHT (g)</th></tr><tr class="s"><th>W</th><th>H</th><th>T</th><th>W</th><th>H</th><th>T</th><th>W</th><th>H</th><th>T</th><th>BODY</th><th>LID</th><th>BOTTOM</th><th>WITH LID</th><th>WITHOUT LID</th></tr>';
 const tabs=Object.keys(by).map(job=>`<table class="jt"><thead><tr><td colspan="17" class="jn">${esc(job)}</td></tr>${head}</thead><tbody>${by[job].map(j=>{const b=jmBody(j),l=jmLid(j),p=jmBot(j),all=b!=null&&l!=null&&p!=null&&!j.nb&&!j.nl&&!j.nt;const wl=all?b+l+p:(b!=null&&l!=null&&p!=null&&!j.nb&&!j.nt?null:null),nl2=!j.nb&&!j.nt&&b!=null&&p!=null?b+p:null;
  return `<tr><td class="pc">${jmPicHtml(j)}</td><td class="sp">${esc(j.spec)}</td><td>${j.ht??''}</td>${c(n(j.bw),j.nb)}${c(n(j.bh),j.nb)}${c(t(j.bt),j.nb)}${c(n(j.lw),j.nl)}${c(n(j.lh),j.nl)}${c(t(j.lt),j.nl)}${c(n(j.tw),j.nt)}${c(n(j.th),j.nt)}${c(t(j.tt),j.nt)}<td class="w${b==null&&!j.nb?' y':''}">${j.nb?'':f(b)}</td><td class="w${l==null&&!j.nl?' y':''}">${j.nl?'':f(l)}</td><td class="w${p==null&&!j.nt?' y':''}">${j.nt?'':f(p)}</td><td class="w">${all?f(r2(b+l+p)):''}</td><td class="w">${nl2!=null?f(r2(nl2)):''}</td></tr>`}).join('')}</tbody></table>`).join('');
 const css='@page{size:A4 landscape;margin:9mm 8mm 12mm;@bottom-center{content:"Page " counter(page);font:9px Arial;color:#777}}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#13294F;margin:0}h1{text-align:center;font-size:17px;margin:0 0 2px;color:#13294F}.sub{text-align:center;font-size:9px;color:#666;font-style:italic;margin-bottom:8px}table.jt{width:100%;border-collapse:collapse;margin-bottom:9px;font-size:9.5px}thead{display:table-header-group}tr{break-inside:avoid}td.jn{height:auto;background:#13294F;color:#f0c75e;text-align:center;font-weight:700;font-size:13px;padding:6px;border:1px solid #13294F}th{background:#13294F;color:#f0c75e;font-size:8.5px;padding:3px 2px;border:1px solid #2b4170}tr.s th{font-size:8px}td{border:1px solid #c5cbe0;text-align:center;padding:2px 3px;height:15mm}td.pc{background:#fff;padding:1px}td.pc .jpi{width:36mm;height:auto;display:block;margin:auto}td.sp{font-weight:700;font-size:10px}td.w{background:#f2f5fc}td.y{background:#fff3a8}td.o{background:#f1f1f1}';
 const w=window.open('','_blank');if(!w)return toast('Allow pop-ups to download the PDF',true);
 w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Job_Master_Jobwise_Reference</title><style>${css}</style></head><body><h1>CLASSIC PACK — JOB MASTER: BLANK SIZES &amp; WEIGHTS (JOB-WISE, WITH TIN PICTURE)</h1><div class="sub">Source: Job Master (Quality tile). Sizes in mm, weights in g. Yellow = not filled. Grey = not part of this job. H = height, width / diameter shown below each picture. Printed ${new Date().toLocaleDateString('en-IN')}</div>${tabs}</body></html>`);
 w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},700)}
function jmPdfAll(sel){
 const list=(sel||JM).slice().sort((a,b)=>String(a.job).localeCompare(String(b.job))||(a.ht||0)-(b.ht||0));
 const css=Array.from(document.querySelectorAll('style')).map(x=>x.textContent).join('\n')+'.jv{page-break-after:always;break-after:page}.jv:last-child{page-break-after:auto}.jvb button{display:none}';
 const w=window.open('','_blank');if(!w)return toast('Allow pop-ups to download the PDF',true);
 w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Job_Master_All_Jobs</title><style>'+css+'@media screen{body{background:#fff}.jv{position:static;display:block;background:#fff;padding:8px}.jvp{width:100%;height:auto;min-height:700px}}@media print{@page{size:A4 landscape;margin:8mm}html,body{background:#fff!important}body>*{display:block!important}.jv{position:static;background:#fff;display:block}.jvp{width:100%;height:194mm;border:0;box-shadow:none;border-radius:0}}</style></head><body>'+list.map(j=>'<div class="jv">'+jmViewHtml(j)+'</div>').join('')+'</body></html>');
 w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},900)}
function jmDlMenu(){
 const dm=$('#dlm'),SEL=new Set();
 const arr=()=>{const q=$('#dls').value.trim().toLowerCase();return JM.filter(j=>!q||(j.job+' '+j.spec).toLowerCase().includes(q)).sort((a,b)=>String(a.job).localeCompare(String(b.job))||(a.ht||0)-(b.ht||0))};
 const upd=()=>{const n=SEL.size,g=$('#dlg');g.disabled=!n;g.textContent='Download PDF - '+n+' selected';const a=arr();$('#dlall').checked=a.length>0&&a.every(j=>SEL.has(j.id))};
 const draw=()=>{$('#dll').innerHTML=arr().map(j=>`<label class="dli${SEL.has(j.id)?' on':''}"><input type="checkbox" data-id="${j.id}"${SEL.has(j.id)?' checked':''}><b>${esc(j.job)}</b><span>${esc(j.spec)}</span></label>`).join('')||'<div class="dli">No jobs found</div>';
  $('#dll').querySelectorAll('input').forEach(c=>c.onchange=()=>{const id=JM.find(j=>String(j.id)===c.dataset.id).id;c.checked?SEL.add(id):SEL.delete(id);c.closest('.dli').classList.toggle('on',c.checked);upd()});upd()};
 $('#dlb').onclick=e=>{e.stopPropagation();dm.hidden=!dm.hidden;if(!dm.hidden)draw()};
 dm.onclick=e=>e.stopPropagation();document.onclick=()=>{dm.hidden=true};
 $('#dls').oninput=draw;
 $('#dlall').onchange=e=>{arr().forEach(j=>e.target.checked?SEL.add(j.id):SEL.delete(j.id));draw()};
 $('#dlclr').onclick=()=>{SEL.clear();draw()};
 $('#d1').onclick=()=>{dm.hidden=true;jmCsv()};
 $('#d2').onclick=()=>{dm.hidden=true;jmPdfTable()};
 $('#dlg').onclick=()=>{if(!SEL.size)return;dm.hidden=true;jmPdfAll(JM.filter(j=>SEL.has(j.id)))}}
function jmPdfTable(){
 const list=JM.slice().sort((a,b)=>String(a.shape).localeCompare(b.shape)||String(a.job).localeCompare(String(b.job))||(a.ht||0)-(b.ht||0));
 const f=v=>v==null?'':r2(v).toFixed(2),tot=JM.length,ok=JM.filter(jmComplete).length;
 const rows=list.map(j=>{const b=jmBody(j),l=jmLid(j),p=jmBot(j),m=jmMissing(j);return `<tr><td>${esc(j.shape)}</td><td class="pc">${jmPicHtml(j)}</td><td style="font-weight:700">${esc(j.job)}</td><td class="sp">${esc(j.spec)}</td><td>${j.ht??''}</td><td>${esc(j.lid||'')}</td><td>${j.nb?'No body':j.bw?`${j.bw}×${j.bh}×${j.bt}`:''}</td><td class="w">${f(b)}</td><td class="w">${f(l)}</td><td class="w">${f(p)}</td><td class="w">${b!=null&&l!=null&&p!=null?f(r2(b+l+p)):''}</td><td class="w">${b!=null&&p!=null?f(r2(b+p)):''}</td><td class="${j.draft||m.length?'nw':'ok'}">${j.draft?'New':m.length?'Missing '+m.join(', '):'Complete'}</td></tr>`}).join('');
 const css='@page{size:A4 landscape;margin:8mm 8mm 12mm;@bottom-center{content:"Page " counter(page);font:9px Arial;color:#777}}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:Arial,sans-serif;color:#13294F;background:#fff}.hd{background:#13294F;color:#f0c75e;padding:9px 14px;border-bottom:3px solid #c8962d;display:flex;align-items:center}.hd h1{margin:0;font-size:17px;letter-spacing:.5px}.hd small{margin-left:auto;color:#fff;font-size:10px}.kp{display:flex;gap:8px;margin:8px 0}.kp div{flex:1;background:#eef2fb;border-top:3px solid #d9b341;padding:5px 8px;font-size:9px;color:#4a5b82;font-weight:700;letter-spacing:.6px}.kp b{display:block;font-size:17px;color:#13294F}table{width:100%;border-collapse:collapse;font-size:9.5px;table-layout:fixed}thead{display:table-header-group}th{background:#13294F;color:#f0c75e;padding:5px 3px;border:1px solid #2b4170;font-size:8.5px}td{border:1px solid #c5cbe0;text-align:center;padding:2px 3px;height:19mm;overflow:hidden}tr{break-inside:avoid}td.pc{padding:1px;background:#fff}td.pc .jpi{width:100%;height:auto;display:block;margin:auto}td.w{background:#f2f5fc;font-weight:700}td.sp{font-weight:700}.ok{color:#127a3e;font-weight:700}.nw{color:#8a6100;font-weight:700}';
 const cols=[9,11,13,8,6,8,9,6,6,7,7,8,10].map(w=>`<col style="width:${w}%">`).join('');
 const w=window.open('','_blank');if(!w)return toast('Allow pop-ups to download the PDF',true);
 w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Job_Master</title><style>${css}</style></head><body><div class="hd"><h1>CLASSIC PACK — JOB MASTER</h1><small>Printed ${new Date().toLocaleDateString('en-IN')} · weights in g, sizes in mm</small></div><div class="kp"><div>JOB SPECS<b>${tot}</b></div><div>WEIGHTS COMPLETE<b>${ok}</b></div><div>WEIGHTS MISSING<b>${tot-ok}</b></div></div><table><colgroup>${cols}</colgroup><thead><tr><th>SHAPE</th><th>PICTURE</th><th>JOB NAME</th><th>JOB SPEC</th><th>HEIGHT</th><th>LID TYPE</th><th>BODY BLANK</th><th>BODY g</th><th>LID g</th><th>BOTTOM g</th><th>WITH LID g</th><th>WITHOUT LID g</th><th>STATUS</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
 w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},900)}
function jmCsv(){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',h=['Shape','Job Name','Job Spec','Height','Lid type','Body W','Body H','Body T','Lid W','Lid H','Lid T','Bottom W','Bottom H','Bottom T','Body g','Lid g','Bottom g','With lid g','Without lid g'];
 const rows=JM.slice().sort((a,b)=>String(a.job).localeCompare(String(b.job))||(a.ht||0)-(b.ht||0)).map(j=>{const b=jmBody(j),l=jmLid(j),p=jmBot(j);return [j.shape,j.job,j.spec,j.ht,j.lid,j.nb?'':j.bw,j.nb?'':j.bh,j.nb?'':j.bt,j.nl?'':j.lw,j.nl?'':j.lh,j.nl?'':j.lt,j.nt?'':j.tw,j.nt?'':j.th,j.nt?'':j.tt,b,l,p,b!=null&&l!=null&&p!=null&&!j.nb&&!j.nl&&!j.nt?r2(b+l+p):'',!j.nb&&!j.nt&&b!=null&&p!=null?r2(b+p):''].map(q).join(',')});
 const blob=new Blob(['\ufeff'+h.map(q).join(',')+'\n'+rows.join('\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Job_Master_'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();a.remove()}
// the Shape > Job Name > Job Spec drop-downs on every entry screen come from this master
function syncShapes(){const o={};JM.forEach(j=>{((o[j.shape]=o[j.shape]||{})[j.job]=o[j.shape][j.job]||[]).includes(j.spec)||o[j.shape][j.job].push(j.spec)});MOCK.shapes=o}
syncShapes();
// a job typed manually on an entry screen is saved as a draft so Quality can complete it
function jmDraft(shape,job,spec){if(!jmFind(shape,job,spec))JM.push({id:Date.now(),shape,job,spec,lid:'',draft:true,ht:+(String(spec).toLowerCase().replace(/\s/g,'').split('x').pop())||null});syncShapes()}
VIEWS.quality=()=>{
 const tot=JM.length,ok=JM.filter(jmComplete).length,drafts=JM.filter(j=>j.draft).length,jobs=new Set(JM.map(j=>j.job)).size;
 $('#main').innerHTML=`<div class="kpi kp"><div class="k" data-f=""><span>JOB SPECS</span><b>${tot}</b><small>All specs in the Job Master</small></div><div class="k" data-f=""><span>JOBS</span><b>${jobs}</b><small>Different job names</small></div><div class="k ok" data-f="ok"><span>WEIGHTS COMPLETE</span><b>${ok}</b><small>Body, lid and bottom ready</small></div><div class="k bad" data-f="miss"><span>WEIGHTS MISSING</span><b>${tot-ok}</b><small>Needs sizes or weights</small></div><div class="k new" data-f="new"><span>NEW - NEED DETAILS</span><b>${drafts}</b><small>Added from entry screens</small></div></div>
 <div class="card"><h2>Job Master</h2><div class="row noprint"><label>Search<input id="es" placeholder="Job name, spec"></label>
 <label>Shape<select id="sh"><option value="">All</option>${[...new Set(JM.map(j=>j.shape))].sort().map(s=>`<option>${s}</option>`).join('')}</select></label>
 <label>Status<select id="st"><option value="">All</option><option value="ok">Weights complete</option><option value="miss">Weights missing</option><option value="new">New - need details</option></select></label>
 <button class="b l" id="eg">${bt('search','Search')}</button><span class="dlw"><button class="b g" id="dlb">${bt('dl','Download')} &#9662;</button><div class="dlm" id="dlm" hidden><div class="dli1" id="d1"><b class="t">Excel (CSV) - full job list</b><small>All jobs, all columns, opens in Excel</small></div><div class="dli1" id="d2"><b class="t">PDF - Job Master table (all jobs)</b><small>Table layout like this screen, with pictures</small></div><div class="sel"><b class="t">PDF - Selected jobs, 1 per A4</b><input type="text" id="dls" placeholder="Search job or spec"><div class="sa"><label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="dlall" style="accent-color:#d9b341">Select all</label><a id="dlclr">Clear</a></div><div id="dll"></div><button id="dlg" disabled>Download PDF - 0 selected</button></div></div></span><span class="jvt"><button class="b ${JMV==='list'?'g':'l'}" id="vl">List</button><button class="b ${JMV==='gal'?'g':'l'}" id="vg">Gallery</button><button class="b g" id="en">${bt('plus','New job')}</button></span></div><div id="el" style="margin-top:10px"></div></div>`;
 const load=()=>{const t=$('#es').value.toLowerCase(),sh=$('#sh').value,s=$('#st').value;
  const d=JM.filter(j=>(!sh||j.shape===sh)&&(!t||(j.job+' '+j.spec).toLowerCase().includes(t))&&(!s||(s==='ok'?jmComplete(j)&&!j.draft:s==='miss'?!jmComplete(j):!!j.draft)));
  if(JMV==='gal'){$('#el').innerHTML=`<div class="jgal">${d.map(j=>`<div class="jgi" data-ed="${j.id}">${jmCard(j)}</div>`).join('')}</div><div class="mut">${d.length} shown - click a card to View / Edit</div>`}else $('#el').innerHTML=`<div class="scroll"><table><tr><th>Shape</th><th>Picture</th><th>Job Name</th><th>Job Spec</th><th>Height</th><th>Lid type</th><th>Body blank</th><th>Body g</th><th>Lid g</th><th>Bottom g</th><th>With lid g</th><th>Without lid g</th><th>Status</th><th>Actions</th></tr>
  ${d.map(j=>{const b=jmBody(j),l=jmLid(j),t=jmBot(j),m=jmMissing(j);return `<tr><td>${j.shape}</td><td class="pc" data-pc="${j.id}" title="Open picture card">${jmPicHtml(j)}</td><td>${esc(j.job)}</td><td>${esc(j.spec)}</td><td>${j.ht??''}</td><td>${j.lid||''}</td><td>${j.nb?'No body':j.bw?`${j.bw}×${j.bh}×${j.bt}`:''}</td><td>${b??''}</td><td>${l??''}</td><td>${t??''}</td><td>${b!=null&&l!=null&&t!=null?r2(b+l+t):''}</td><td>${b!=null&&t!=null?r2(b+t):''}</td>
  <td>${j.draft?'<span class="tag warn">New - needs details</span>':m.length?`<span class="tag bad">Missing ${m.join(', ')}</span>`:'<span class="tag ok">Complete</span>'}</td><td>${ib('eye','View',`data-e="${j.id}"`)}${ib('edit','Edit',`data-ed="${j.id}"`)}</td></tr>`}).join('')}</table></div><div class="mut">${d.length} shown · Weights feed the Scrap calculation (component count = scrap kg ÷ single component weight)</div>`;
  document.querySelectorAll('[data-e]').forEach(a=>a.onclick=()=>jmView(JM.find(x=>x.id==a.dataset.e)));document.querySelectorAll('[data-ed]').forEach(a=>a.onclick=()=>{const j=JM.find(x=>x.id==a.dataset.ed);if(a.classList.contains('jgi'))jmView(j);else jmForm(j)});document.querySelectorAll('[data-pc]').forEach(a=>a.onclick=()=>{const j=JM.find(x=>x.id==a.dataset.pc);if(j)jmView(j)})};
 load();document.querySelectorAll('.kp .k').forEach(k=>k.onclick=()=>{$('#st').value=k.dataset.f;load()});$('#vl').onclick=()=>{JMV='list';go('quality')};$('#vg').onclick=()=>{JMV='gal';go('quality')};jmDlMenu();$('#eg').onclick=load;$('#es').oninput=load;$('#sh').onchange=load;$('#st').onchange=load;$('#en').onclick=()=>jmForm(null)};
function jmForm(e){const isNew=!e;$('#ttl').innerHTML=I('open')+' '+(isNew?'New Job':'Edit Job');const v=k=>esc(e?.[k]??'');
 const thk=(id,cur)=>`<select id="${id}"><option value="">—</option>${JM_THK.map(t=>`<option ${cur!=null&&Math.abs(cur-t)<.001?'selected':''}>${t.toFixed(2)}</option>`).join('')}</select>`;
 const shapes=['ROUND','SQUARE','RECTANGLE','OVAL','HEART','HEXAGON'];
 $('#main').innerHTML=`<div class="row noprint" style="margin-bottom:12px"><button class="b l" id="bk">${bt('x','Back to Job Master')}</button></div>
 <div class="card"><h2>1. Job</h2><div class="jf1"><div id="pcd" data-k="${esc(e?gKey(e):'')}">${jmCard(e||{})}</div><div><div class="jff"><label>Shape<select id="sh"><option value="">— pick —</option>${shapes.map(s=>`<option ${e?.shape===s?'selected':''}>${s}</option>`).join('')}</select></label>
  <label>Job Name<input id="jb" list="jbl" value="${v('job')}" placeholder="pick or type a new job name"><datalist id="jbl">${[...new Set(JM.map(j=>j.job))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label>
  <label>Job Spec (L x B x H or DIA x H)<input id="sp" value="${v('spec')}" placeholder="115x95x27"></label><label>Height (auto from spec)<input id="ht" readonly></label>
  <label>Lid type<select id="ld"><option value="">— pick —</option>${JM_LID.map(s=>`<option ${e?.lid===s?'selected':''}>${s}</option>`).join('')}</select></label>
  <label>Job picture<input id="pic" type="file" accept="image/*"></label></div>
  <div class="jft"><label>With lid g<input id="r1" readonly></label><label>Without lid g<input id="r2" readonly></label><label>Height with lid<input id="r3" readonly></label><label>Height without lid (− 3)<input id="r4" readonly></label></div>
  <div class="mut" id="picn" style="margin-top:8px">${e?.img?'Picture on file: '+esc(e.img):'No picture yet'} · Totals update live as you type.</div></div></div></div>
 <div class="jf3">
  <div class="card"><h2>2. Body blank</h2><label class="jfc"><input type="checkbox" id="nb" ${e?.nb?'checked':''}> No body (the bottom is shaped to make this job)</label><div class="jfv"><label>Width (mm)<input id="bw" type="number" step="0.01" value="${v('bw')}"></label><label>Height (mm)<input id="bh" type="number" step="0.01" value="${v('bh')}"></label><label>Thickness (mm)${thk('bt',e?.bt)}</label><div class="jfn">Body weight = Width × Height × Thickness × 0.785 ÷ 100</div><label>Body weight g (auto)<input id="wb" readonly></label></div></div>
  <div class="card"><h2>3. Lid blank</h2><label class="jfc"><input type="checkbox" id="nl" ${e?.nl?'checked':''}> No lid (body-only job)</label><div class="jfv"><label>Width (mm)<input id="lw" type="number" step="0.01" value="${v('lw')}"></label><label>Height (mm)<input id="lh" type="number" step="0.01" value="${v('lh')}"></label><label>Thickness (mm)${thk('lt',e?.lt)}</label><label>Base thickness (mm)${thk('lbt',e?.lbt)}</label><label>Base weight g (measured)<input id="lbw" type="number" step="0.01" value="${v('lbw')}"></label><label>Lid weight g (auto)<input id="wl" readonly></label></div><div class="mut" style="margin-top:6px">Lid weight = Base weight ÷ Base thickness × Thickness. Weigh one lid blank and enter it as the base.${e?.lfix?' <b style="color:#f0cf6a">Base was empty: filled from the saved lid weight at its thickness. Click Save to keep it.</b>':''}</div></div>
  <div class="card"><h2>4. Bottom blank</h2><label class="jfc"><input type="checkbox" id="nt" ${e?.nt?'checked':''}> No bottom (lid-only job, e.g. shoulder)</label><div class="jfv"><label>Width (mm)<input id="tw" type="number" step="0.01" value="${v('tw')}"></label><label>Height (mm)<input id="th" type="number" step="0.01" value="${v('th')}"></label><label>Thickness (mm)${thk('tt',e?.tt)}</label><label>Base thickness (mm)${thk('tbt',e?.tbt)}</label><label>Base weight g (measured)<input id="tbw" type="number" step="0.01" value="${v('tbw')}"></label><label>Bottom weight g (auto)<input id="wt" readonly></label></div>${e?.tfix?'<div class="mut" style="margin-top:6px"><b style="color:#f0cf6a">Base was empty: filled from the saved bottom weight at its thickness. Click Save to keep it.</b></div>':''}</div></div>
 <div id="warn"></div><div class="row noprint" style="margin-top:14px"><button class="b g" id="sv2">${bt('save',isNew?'Save job':'Save changes')}</button><button class="b l" id="cx">${bt('x','Cancel')}</button></div>`;
 const n=i=>+$(i).value||0,val=i=>$(i).value;
 const calc=()=>{const sp=val('#sp').toLowerCase().replace(/\s/g,'').split('x').pop(),h=+sp||'';$('#ht').value=h;
  const J={bw:n('#bw'),bh:n('#bh'),bt:n('#bt'),lbw:n('#lbw'),lbt:n('#lbt'),lt:n('#lt'),tbw:n('#tbw'),tbt:n('#tbt'),tt:n('#tt'),nb:$('#nb').checked,nl:$('#nl').checked,nt:$('#nt').checked};const b=jmBody(J),l=J.nl?0:jmScale(J.lbw,J.lbt,J.lt),t=J.nt?0:jmScale(J.tbw,J.tbt,J.tt);
  {const Jc={...J,job:val('#jb').trim().toUpperCase(),spec:val('#sp').trim(),shape:val('#sh'),lid:val('#ld'),ht:h||null,wb:e?.wb,wl:e?.wl,wt:e?.wt},pc=$('#pcd');if(pc){if(pc.dataset.k!==gKey(Jc)){pc.dataset.k=gKey(Jc);pc.innerHTML=jmCard(Jc)}else{pc.querySelector('.jpw').innerHTML=jmWtStrip(Jc);pc.querySelector('.jph').innerHTML=esc(Jc.job||'NEW JOB')+'<small>'+esc(Jc.spec)+(Jc.lid?' · '+esc(Jc.lid):'')+'</small>'}}}
  $('#wb').value=b??'';$('#wl').value=l??'';$('#wt').value=t??'';$('#r1').value=b!=null&&l!=null&&t!=null?r2(b+l+t):'';$('#r2').value=b!=null&&t!=null?r2(b+t):'';$('#r3').value=h;$('#r4').value=h?h-3:'';
  ['bw','bh','bt','wb'].forEach(i=>{const el=$('#'+i);if(el)el.disabled=J.nb});['lw','lh','lt','lbw','lbt','wl'].forEach(i=>{const el=$('#'+i);if(el)el.disabled=J.nl});['tw','th','tt','tbw','tbt','wt'].forEach(i=>{const el=$('#'+i);if(el)el.disabled=J.nt});const m=[b==null&&'Body',l==null&&'Lid',t==null&&'Bottom'].filter(Boolean);$('#warn').innerHTML=m.length?`<div class="msg err" style="margin-top:8px">Weight missing for: ${m.join(', ')}. The job is saved, but Scrap calculation cannot use it until these are filled.</div>`:''};
 document.querySelectorAll('#main input,#main select').forEach(i=>i.oninput=i.onchange=calc);calc();
 $('#pic').onchange=()=>{const f=$('#pic').files[0];$('#picn').textContent=f?'Picture selected: '+f.name:''};
 $('#bk').onclick=$('#cx').onclick=()=>go('quality');
 $('#sv2').onclick=()=>{if(!val('#sh')||!val('#jb').trim()||!val('#sp').trim())return toast('Enter shape, job name and job spec',true);
  const f=$('#pic').files[0];const rec={shape:val('#sh'),job:val('#jb').trim().toUpperCase(),spec:val('#sp').trim(),lid:val('#ld'),ht:+val('#ht')||null,bw:n('#bw')||null,bh:n('#bh')||null,bt:n('#bt')||null,lw:n('#lw')||null,lh:n('#lh')||null,lt:n('#lt')||null,tw:n('#tw')||null,th:n('#th')||null,tt:n('#tt')||null,lbt:n('#lbt')||null,lbw:n('#lbw')||null,tbt:n('#tbt')||null,tbw:n('#tbw')||null,img:f?f.name:e?.img,draft:false,nb:$('#nb').checked,nl:$('#nl').checked,nt:$('#nt').checked};
  if(isNew&&jmFind(rec.shape,rec.job,rec.spec)&&!jmFind(rec.shape,rec.job,rec.spec).draft)return toast('This job spec already exists - edit it instead',true);
  if(e&&(String(e.shape||'').trim().toUpperCase()!==String(rec.shape).trim().toUpperCase()||String(e.job||'').trim().toUpperCase()!==rec.job||String(e.spec||'').trim().toUpperCase()!==rec.spec.toUpperCase()))return toast('Shape, Job Name and Job Spec cannot be changed on an existing job. Nothing was saved. To use a different name or spec, create a new job.',true);
  const ex=e||jmFind(rec.shape,rec.job,rec.spec);
  const wb=jmBody(rec),wl=jmScale(rec.lbw,rec.lbt,rec.lt),wt=jmScale(rec.tbw,rec.tbt,rec.tt);
  R('job_master_save',{p:{job_spec_id:ex?ex.id:null,shape:rec.shape,job:rec.job,spec:rec.spec,lid_type:rec.lid,height:rec.ht,body_w:rec.bw,body_h:rec.bh,body_t:rec.bt,lid_w:rec.lw,lid_h:rec.lh,lid_t:rec.lt,bot_w:rec.tw,bot_h:rec.th,bot_t:rec.tt,wt_body:wb,wt_lid:wl,wt_bottom:wt,body_base_t:rec.bt,body_base_wt:wb,lid_base_t:rec.lbt,lid_base_wt:rec.lbw,bot_base_t:rec.tbt,bot_base_wt:rec.tbw,picture_name:rec.img||null,no_body:rec.nb,no_lid:rec.nl,no_bottom:rec.nt}}).then(async({error})=>{if(error)return toast(cleanErr(error.message),true);toast('Saved');await hydrate();go('quality')})}}

/* ---------------- Job Calculator (sheet layout -> scrap per sheet) ---------------- */
const JC_SAVED={};
VIEWS.jobcalc=()=>{
 $('#main').innerHTML=`<div class="card"><h2>Job Calculator</h2><div class="mut" style="margin-bottom:8px">Pick the job, enter the sheet size and how many pieces fit on one sheet. The component weights come from the Job Master.</div>
 <div class="fg"><label>Shape<select id="sh"><option value="">— pick —</option>${Object.keys(MOCK.shapes).sort().map(s=>`<option>${s}</option>`).join('')}</select></label><label>Job Name<select id="jb"><option value="">— pick shape first —</option></select></label><label>Job Spec<select id="sp"><option value="">— pick job first —</option></select></label><label>Lid type<input id="ld" readonly></label></div></div>
 <div class="card"><h2>Sheet and layout</h2><div class="fg"><label>Sheet length L (mm)<input id="L" type="number"></label><label>Sheet breadth B (mm)<input id="B" type="number"></label><label>Thickness W (mm)<input id="W" type="number" step="0.01"></label><label>Single sheet weight kg (auto)<input id="sw" readonly></label>
  <label>Body pieces per sheet<input id="nb" type="number"></label><label>Lid pieces per sheet<input id="nl" type="number"></label><label>Bottom pieces per sheet<input id="nt" type="number"></label><label>Strip weight g per sheet (enter)<input id="sg" type="number" step="0.1"></label></div></div>
 <div class="card"><h2>Weights and scrap per sheet (auto)</h2><div class="fg"><label>Body weight g<input id="wb" readonly></label><label>Lid weight g<input id="wl" readonly></label><label>Bottom weight g<input id="wt" readonly></label><label>Components on sheet g<input id="cw" readonly></label>
  <label>Total scrap per sheet g<input id="ts" readonly></label><label>Scrap %<input id="sp2" readonly></label><label>Jalli / other g (scrap − strip)<input id="jl" readonly></label><label>Pieces per sheet<input id="pc" readonly></label></div>
  <div id="warn"></div><div class="row noprint" style="margin-top:14px"><button class="b g" id="sv">${bt('save','Save as default layout for this job')}</button><span class="mut" id="sm"></span></div></div>`;
 const opt=(id,arr,ph)=>{$(id).innerHTML=`<option value="">${ph}</option>`+arr.map(o=>`<option>${esc(o)}</option>`).join('')};
 const n=i=>+$(i).value||0;
 const cur=()=>jmFind($('#sh').value,$('#jb').value,$('#sp').value);
 const calc=()=>{const j=cur();$('#ld').value=j?.lid||'';const sw=n('#L')*n('#B')*n('#W')*0.785/100000;$('#sw').value=sw?sw.toFixed(4):'';
  const b=j&&jmBody(j),l=j&&jmLid(j),t=j&&jmBot(j);$('#wb').value=b??'';$('#wl').value=l??'';$('#wt').value=t??'';
  const cw=(n('#nb')*(b||0))+(n('#nl')*(l||0))+(n('#nt')*(t||0));$('#cw').value=cw?cw.toFixed(2):'';$('#pc').value=n('#nb')+n('#nl')+n('#nt')||'';
  const sg=sw*1000,ts=sg&&cw?sg-cw:0;$('#ts').value=ts?ts.toFixed(2):'';$('#sp2').value=ts?(ts/sg*100).toFixed(1)+' %':'';$('#jl').value=ts&&n('#sg')?(ts-n('#sg')).toFixed(2):'';
  const m=j?jmMissing(j):[];$('#warn').innerHTML=(j&&m.length?`<div class="msg err" style="margin-top:8px">Weight missing in Job Master for: ${m.join(', ')}. Ask Quality to complete it.</div>`:'')+(ts<0?`<div class="msg err" style="margin-top:8px">Components weigh more than the sheet - check the pieces per sheet.</div>`:'')};
 $('#sh').onchange=()=>{opt('#jb',Object.keys(MOCK.shapes[$('#sh').value]||{}),'— pick —');opt('#sp',[],'— pick job first —');calc()};
 $('#jb').onchange=()=>{opt('#sp',(MOCK.shapes[$('#sh').value]||{})[$('#jb').value]||[],'— pick —');calc()};
 $('#sp').onchange=()=>{const j=cur(),k=j?j.id:0,s=JC_SAVED[k];if(s){$('#L').value=s.L;$('#B').value=s.B;$('#W').value=s.W;$('#nb').value=s.nb;$('#nl').value=s.nl;$('#nt').value=s.nt;$('#sg').value=s.sg;$('#sm').textContent='Saved layout loaded'}else $('#sm').textContent='';calc()};
 document.querySelectorAll('#main input').forEach(i=>i.oninput=calc);
 $('#sv').onclick=()=>{const j=cur();if(!j)return toast('Pick the job first',true);const v={L:$('#L').value,B:$('#B').value,W:$('#W').value,nb:$('#nb').value,nl:$('#nl').value,nt:$('#nt').value,sg:$('#sg').value};R('job_calc_save',{p:{job_spec_id:j.id,...v}}).then(({error})=>{if(error)return toast(cleanErr(error.message),true);JC_SAVED[j.id]=v;toast('Layout saved for this job')})}};

async function hydrate(){
 const [jm,jc]=await Promise.all([R('job_master_list'),R('job_calc_list')]);
 if(jm.error)throw jm.error;
 JM=(jm.data||[]).map(o=>({id:o.job_spec_id,shape:o.shape,job:String(o.job).trim(),spec:o.spec,lid:o.lid_type||'',ht:o.height,bw:o.body_w,bh:o.body_h,bt:o.body_t,lw:o.lid_w,lh:o.lid_h,lt:o.lid_t,tw:o.bot_w,th:o.bot_h,tt:o.bot_t,wb:o.wt_body,wl:o.wt_lid,wt:o.wt_bottom,bbt:o.body_base_t,bbw:o.body_base_wt,lbt:o.lid_base_t,lbw:o.lid_base_wt,tbt:o.bot_base_t,tbw:o.bot_base_wt,img:o.picture_name,draft:!!o.is_draft,nb:!!o.no_body,nl:!!o.no_lid,nt:!!o.no_bottom}));
 JM.forEach(j=>{/* saved weight but no base entered: use the saved weight at its own thickness as the base (display only until saved) */if(j.lbw==null&&+j.wl>0&&+j.lt){j.lbt=+j.lt;j.lbw=+j.wl;j.lfix=1}if(j.tbw==null&&+j.wt>0&&+j.tt){j.tbt=+j.tt;j.tbw=+j.wt;j.tfix=1}});
 syncShapes();
 Object.keys(JC_SAVED).forEach(k=>delete JC_SAVED[k]);(jc.data||[]).forEach(x=>{JC_SAVED[x.job_spec_id]={L:x.L,B:x.B,W:x.W,nb:x.nb,nl:x.nl,nt:x.nt,sg:x.sg}})}
function showLogin(msg){$('#app').innerHTML=`<div class="login-wrap"><div class="login"><img src="__LOGO__" alt="Classic Pack"><h1>CP QUALITY</h1><div class="sub">Sign in to continue</div>
<label>User ID<input id="em" autocomplete="username" autocapitalize="off" placeholder="Enter your User ID"></label>
<label>Password<input id="pw" type="password" autocomplete="current-password" placeholder="Enter your password"></label>
<button class="b" id="go">${I('inn')||''} Log in</button>${msg?`<div class="msg err">${esc(msg)}</div>`:''}</div></div>`;
 const go2=async()=>{const {error}=await sb.auth.signInWithPassword({email:(v=>v.split('@')[0].replace(/\s/g,'').toLowerCase()+'@classicpack.com')($('#em').value.trim()),password:$('#pw').value});if(error)return showLogin(error.message);start()};
 $('#go').onclick=go2;$('#pw').onkeydown=e=>{if(e.key==='Enter')go2()}}
async function start(){const {data:s}=await sb.auth.getSession();if(!s.session)return showLogin();
 const {data,error}=await C('me');if(error)return showLogin(cleanErr(error.message));
 if(!data||!data.active)return showLogin('This login is not registered. Ask the Administrator.');
 ME=data;if(!ME.roles||!ME.roles.pms)return showLogin('No access for this login. Ask the Administrator.');
 try{await hydrate()}catch(e){return showLogin('Could not load data: '+cleanErr(e.message))}
 shell();$('#lo').onclick=async()=>{await sb.auth.signOut();ME=null;showLogin()};
 go('quality')}
start();
