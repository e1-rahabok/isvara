/* ---------- Fleet: the federated layer above the vCenters ---------- */
const FLEET={models:[],byId:new Map(),exports:[],seq:0};
const SEQ=['#cde2fb','#b7d3f6','#9ec5f4','#86b6ef','#6da7ec','#5598e7','#3987e5','#2a78d6','#256abf','#1c5cab','#184f95','#104281','#0d366b'];
function withM(m,fn){const prev=M;M=m;try{return fn();}finally{M=prev;}}
const modelOfId=id=>{const p=/^(c\d+)_/.exec(id||'');return p?FLEET.models.find(m=>m.prefix===p[1]+'_'):null;};
const vcSwatch=m=>'<i class="sw" style="background:var(--s'+m.slot+')"></i>';
const ageDays=m=>{const d=parseDate(m.meta.created);return d?daysBetween(new Date(),d):null;};
function freshness(m){const a=ageDays(m);if(a==null)return '<span class="fresh unknown">no timestamp</span>';if(a>90)return '<span class="fresh stale"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>'+a+' days old</span>';if(a>30)return '<span class="fresh aging">'+a+' days old</span>';return '<span class="fresh ok">'+(a===0?'today':a+' day'+(a===1?'':'s')+' old')+'</span>';}
const vcVersion=m=>(m.vc.version?'vCenter '+m.vc.version:'vCenter')+(m.vc.build?' build '+m.vc.build:'');

function fleetAdd(raw,fileName){
  FLEET.seq++;const prefix='c'+FLEET.seq;
  const m=buildModel(raw,prefix);
  m.file=fileName||(raw.meta&&raw.meta.sourceFile)||'export';m.meta.sourceFile=m.file;
  m.sample=!!(raw.meta&&raw.meta.sample);m.derivedFrom=raw.meta&&raw.meta.derivedFrom;
  m.loadedAt=new Date();m.key=m.vc.name.toLowerCase();m.tabs=m.sheets.slice();
  m.rowCounts={};for(const n in raw.sheets){const s=raw.sheets[n];if(s&&s.rows)m.rowCounts[canonTab(n)]=s.rows.length;}
  withM(m,()=>runAnalysis());
  const rec={file:m.file,server:m.vc.name,rv:m.meta.rvVersion,created:m.meta.created,tabs:m.tabs,rows:m.rowCounts,status:'active',model:m,sample:m.sample};
  const dup=FLEET.models.find(x=>x.key===m.key);
  if(dup){
    const dNew=parseDate(m.meta.created),dOld=parseDate(dup.meta.created);
    if(dNew&&dOld&&dNew<dOld){rec.status='superseded';rec.note='Older than the export already loaded for '+dup.vc.name;FLEET.exports.push(rec);return {model:null,note:rec.note};}
    const old=FLEET.exports.find(e=>e.model===dup);if(old){old.status='superseded';old.note='Replaced by '+m.file;}
    fleetRemove(dup,true);m.previous=dup;
  }
  m.slot=nextSlot();FLEET.models.push(m);m.byId.forEach((o,id)=>FLEET.byId.set(id,{m,o}));FLEET.exports.push(rec);
  return {model:m};
}
function nextSlot(){const used=new Set(FLEET.models.map(m=>m.slot));for(let i=1;i<=8;i++)if(!used.has(i))return i;return 8;}
function fleetRemove(m,silent){const i=FLEET.models.indexOf(m);if(i<0)return;FLEET.models.splice(i,1);m.byId.forEach((o,id)=>FLEET.byId.delete(id));const rec=FLEET.exports.find(e=>e.model===m);if(rec&&!silent){rec.status='removed';rec.model=null;}if(M===m)M=FLEET.models[0]||null;}
function fleetReset(){FLEET.models=[];FLEET.byId=new Map();FLEET.exports=[];FLEET.seq=0;M=null;}

/* ---------- Per-vCenter metrics ---------- */
function metricsOf(m){
  if(m.metrics)return m.metrics;
  const vms=m.vms.filter(v=>!v.template),hosts=m.hosts,cl=m.clusters;const n=vms.length||1;
  const ref=parseDate(m.meta.created)||new Date();
  const esxEol=hosts.filter(h=>h.esxVer&&ESX_LIFE.some(([re,d])=>re.test(h.esxVer)&&daysBetween(parseDate(d),ref)<0)).length;
  const esxSoon=hosts.filter(h=>h.esxVer&&ESX_LIFE.some(([re,d])=>re.test(h.esxVer)&&daysBetween(parseDate(d),ref)>=0&&daysBetween(parseDate(d),ref)<365)).length;
  let osEol=0,osSoon=0,osOk=0,osUnk=0;for(const v of vms){const os=v.os||'';let hit=false;for(const [re,date] of OS_LIFE){if(re.test(os)){hit=true;const d=daysBetween(parseDate(date),ref);if(d<0)osEol++;else if(d<365)osSoon++;else osOk++;break;}}if(!hit){if(os)osOk++;else osUnk++;}}
  const haKnown=cl.filter(c=>c.ha!=null),drsKnown=cl.filter(c=>c.drs!=null);
  const cores=hosts.reduce((a,h)=>a+(h.cores||0),0),vcpus=hosts.reduce((a,h)=>a+(h.vcpus||0),0)||vms.reduce((a,v)=>a+(v.cpus||0),0);
  const pmem=hosts.reduce((a,h)=>a+(h.memMiB||0),0),vram=hosts.reduce((a,h)=>a+(h.vram||0),0)||vms.filter(v=>v.on).reduce((a,v)=>a+(v.memMiB||0),0);
  const withNic=vms.filter(v=>v.nics.length);const efi=vms.filter(v=>v.firmware&&/efi/i.test(v.firmware));const cbtKnown=vms.filter(v=>v.cbt!=null);
  const snapOld=m.vms.filter(v=>v.snaps.some(s=>{const d=parseDate(s.date);return d&&daysBetween(ref,d)>7;})).length;
  const fc=sevCounts(m.findings||[]);
  m.metrics={vms:vms.length,templates:m.vms.length-vms.length,on:vms.filter(v=>v.on).length,hosts:hosts.length,clusters:cl.length,dcs:m.dcs.length,datastores:m.datastores.length,networks:m.portgroups.length,cores,threads:hosts.reduce((a,h)=>a+(h.threads||0),0),
    esxBuilds:[...new Set(hosts.map(h=>(h.esxVer||'')+(h.build?' ('+h.build+')':'')).filter(Boolean))],esxEol,esxSoon,models:[...new Set(hosts.map(h=>((h.vendor||'')+' '+(h.model||'')).trim()).filter(Boolean))],cpus:[...new Set(hosts.map(h=>h.cpuModel).filter(Boolean))],
    haPct:haKnown.length?haKnown.filter(c=>c.ha).length/haKnown.length*100:null,drsPct:drsKnown.length?drsKnown.filter(c=>c.drs&&/fully/i.test(c.drsMode||'fully')).length/drsKnown.length*100:null,
    ratio:cores?vcpus/cores:null,vramRatio:pmem?vram/pmem:null,cpuPct:m.vc.cap.cpuK?m.vc.cap.cpuUsed/m.vc.cap.cpuGhz*100:null,memPct:m.vc.cap.memK?m.vc.cap.memUsed/m.vc.cap.memMiB*100:null,stPct:m.vc.st.k?m.vc.st.used/m.vc.st.cap*100:null,
    e1000Pct:withNic.length?withNic.filter(v=>v.nics.some(x=>/e1000/i.test(x.adapter||''))).length/withNic.length*100:null,efiPct:vms.some(v=>v.firmware)?efi.length/n*100:null,sbPct:efi.length?efi.filter(v=>v.secureBoot).length/efi.length*100:null,
    hwOldPct:vms.some(v=>v.hwn)?vms.filter(v=>v.hwn&&v.hwn<20).length/n*100:null,cbtPct:cbtKnown.length?cbtKnown.filter(v=>v.cbt).length/cbtKnown.length*100:null,
    osEol,osSoon,osOk,osUnk,osEolPct:osEol/n*100,snapOld,offPct:vms.filter(v=>!v.on).length/n*100,toolsBuilds:[...new Set(m.vms.map(v=>v.toolsVer).filter(Boolean))],hwVersions:[...new Set(m.vms.map(v=>v.hw).filter(Boolean))].sort(),
    findings:fc,alarms:m.alarms.length};
  return m.metrics;
}

/* ---------- Fleet pages ---------- */
const FLEET_TABS=['Overview','Executive','Estate Map','Posture','Capacity','VCF Readiness','Workloads','Insights','Plan','Exports'];
function fleetPage(tab,sub2){
  const key=tabKey(tab||'overview');
  switch(key){case 'vcf':case 'vcf-readiness':return fleetVcf(sub2);case 'executive':return fleetExecutive();case 'capacity':return fleetCapacity();case 'workloads':return fleetWorkloads();case 'plan':return fleetPlan();case 'estate-map':return fleetMap();case 'posture':return fleetPosture();case 'insights':return fleetInsights();case 'exports':return fleetExports();default:return fleetOverview();}
}
const legendVC=()=>'<div class="vclegend">'+FLEET.models.map(m=>'<a class="lg" href="#'+m.vc.id+'">'+vcSwatch(m)+esc(m.vc.name)+'</a>').join('')+'</div>';
function shareBar(fn){const vals=FLEET.models.map(m=>({m,v:fn(m)||0}));const t=vals.reduce((a,x)=>a+x.v,0)||1;return '<div class="share">'+vals.map(x=>'<i style="width:'+(x.v/t*100).toFixed(2)+'%;background:var(--s'+x.m.slot+')" title="'+esc(x.m.vc.name)+': '+esc(String(fmtNum(x.v,1)))+'"></i>').join('')+'</div>';}
function fleetOverview(){
  const ms=FLEET.models;if(!ms.length)return '<div class="panel"><div class="empty"><b>No exports loaded</b>Add an RVTools export to start the fleet.</div></div>';
  const tot=k=>ms.reduce((a,m)=>a+metricsOf(m)[k],0);
  const cap={cpuGhz:0,cpuUsed:0,memMiB:0,memUsed:0,cap:0,used:0};for(const m of ms){if(m.vc.cap.cpuK){cap.cpuGhz+=m.vc.cap.cpuGhz;cap.cpuUsed+=m.vc.cap.cpuUsed;}if(m.vc.cap.memK){cap.memMiB+=m.vc.cap.memMiB;cap.memUsed+=m.vc.cap.memUsed;}if(m.vc.st.k){cap.cap+=m.vc.st.cap;cap.used+=m.vc.st.used;}}
  const tile=(n,l,s,bar)=>'<div class="ftile"><b>'+n+'</b><span>'+esc(l)+'</span>'+(s?'<small>'+s+'</small>':'')+(bar||'')+'</div>';
  let h='<div class="fleet">'+legendVC();
  h+='<div class="ftiles">'+tile(ms.length,'vCenter Servers',[...new Set(ms.map(m=>m.vc.version).filter(Boolean))].map(esc).join(', ')||'')+tile(tot('dcs'),'Datacenters','',shareBar(m=>metricsOf(m).dcs))+tile(tot('clusters'),'Clusters','',shareBar(m=>metricsOf(m).clusters))+tile(tot('hosts'),'Hosts',fmtNum(tot('cores'),0)+' cores',shareBar(m=>metricsOf(m).hosts))+tile(fmtNum(tot('vms'),0),'Virtual Machines',fmtNum(tot('on'),0)+' powered on, '+tot('templates')+' templates',shareBar(m=>metricsOf(m).vms))+tile(fmtNum(tot('datastores'),0),'Datastores',fmtMiB(cap.cap)||'',shareBar(m=>metricsOf(m).datastores))+'</div>';
  h+='<div class="cards" style="margin-top:16px"><section class="card w2"><h3>Fleet capacity</h3><div class="usage">'+usageRow('CPU',cap.cpuGhz?cap.cpuUsed:null,cap.cpuGhz||null,fmtGhz,'')+usageRow('Memory',cap.memMiB?cap.memUsed:null,cap.memMiB||null,fmtMiB,'')+usageRow('Storage',cap.cap?cap.used:null,cap.cap||null,fmtMiB,'')+'</div><div class="foot">Sum of all loaded vCenters at their respective export times.</div></section>';
  const allF=ms.flatMap(m=>m.findings.map(f=>({f,m})));const fc=sevCounts(allF.map(x=>x.f));
  h+='<section class="card"><h3>Fleet insights</h3><div class="sevrow">'+['crit','warn','opp','info'].map(k=>'<span class="sev st-'+k+'"><svg class="ic" style="color:currentColor"><use href="#'+(k==='crit'?'i-crit':k==='warn'?'i-warn':'i-ok')+'"/></svg>'+fc[k]+' '+SEVS[k]+'</span>').join('')+'</div><ul class="flinks">'+allF.sort((a,b)=>SEV_RANK[a.f.sev]-SEV_RANK[b.f.sev]||b.f.objs.length-a.f.objs.length).slice(0,6).map(x=>'<li>'+sevPill(x.f.sev)+'<a href="#insights.'+x.f.id+'" class="ftitle" title="'+esc(x.m.vc.name)+'">'+esc(x.f.title)+'</a><span class="dim">'+vcSwatch(x.m)+'</span></li>').join('')+'</ul><div class="foot"><a href="#fleet.insights">Fleet insights matrix</a></div></section></div>';
  h+='<h2 class="fh">vCenter Servers</h2>'+fleetRegister()+'</div>';
  return h;
}
function miniBar(p,slot){return p==null?DASH:'<div class="mb"><span class="bar"><i style="width:'+Math.min(100,p).toFixed(1)+'%;background:var(--s'+slot+')"></i></span><span>'+fmtNum(p,0)+'%</span></div>';}
function fleetRegister(){
  const tagIn=(m,k,ph)=>'<input type="text" class="tagin" data-tvc="'+esc(m.key)+'" data-tk="'+k+'" value="'+esc(tagsOf(m)[k]||'')+'" placeholder="'+ph+'" aria-label="'+ph+'">';
  const rows=FLEET.models.map(m=>{const x=metricsOf(m);return [C(m.vc.name,'<span class="nm">'+vcSwatch(m)+ico(m.vc)+link(m.vc)+(m.sample?' <span class="chipx">sample</span>':'')+'</span>',m.vc.name),C(tagsOf(m).region||'',tagIn(m,'region','Region'),tagsOf(m).region||''),C(tagsOf(m).env||'',tagIn(m,'env','Environment'),tagsOf(m).env||''),C(tagsOf(m).owner||'',tagIn(m,'owner','Owner'),tagsOf(m).owner||''),C(m.vc.version?m.vc.version+(m.vc.build?' ('+m.vc.build+')':''):null),C(ageDays(m)==null?99999:ageDays(m),freshness(m)+'<div class="dim" style="font-size:11px">'+esc(m.meta.created||'')+'</div>',m.meta.created||''),C(x.dcs),C(x.clusters),C(x.hosts),C(x.vms),C(x.cpuPct,miniBar(x.cpuPct,m.slot)),C(x.memPct,miniBar(x.memPct,m.slot)),C(x.stPct,miniBar(x.stPct,m.slot)),C(x.findings.crit*1000+x.findings.warn,(x.findings.crit?'<span class="st st-crit"><svg class="ic" style="color:currentColor"><use href="#i-crit"/></svg>'+x.findings.crit+'</span> ':'')+(x.findings.warn?'<span class="st st-warn"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>'+x.findings.warn+'</span>':'')+(!x.findings.crit&&!x.findings.warn?okPill('Clean'):''),''),C(m.file)];});
  return grid('fleet:reg',[{t:'vCenter Server'},{t:'Region'},{t:'Environment'},{t:'Owner'},{t:'Version'},{t:'Export age'},{t:'DCs',num:1},{t:'Clusters',num:1},{t:'Hosts',num:1},{t:'VMs',num:1},{t:'CPU'},{t:'Memory'},{t:'Storage'},{t:'Findings'},{t:'Export file'}],rows,{sort:0});
}

/* Estate map: squarified treemap per vCenter, DC blocks containing cluster tiles */
function squarify(items,x,y,w,h){
  const out=[];let rest=items.filter(i=>i.v>0).slice().sort((a,b)=>b.v-a.v);if(!rest.length)return out;
  let cx=x,cy=y,cw=w,ch=h;
  while(rest.length){
    const vertical=cw>=ch;const side=vertical?ch:cw;if(side<=0)break;
    const scale=(cw*ch)/rest.reduce((a,i)=>a+i.v,0);
    let row=[],sum=0,best=Infinity;
    for(const it of rest){const s=sum+it.v;const len=(s*scale)/side;let worst=0;for(const r of [...row,it]){const l=(r.v*scale)/len;worst=Math.max(worst,len/l,l/len);}if(worst<=best){row.push(it);sum=s;best=worst;}else break;}
    const len=(sum*scale)/side;let off=0;
    for(const it of row){const l=(it.v*scale)/len;if(vertical)out.push({it,x:cx,y:cy+off,w:len,h:l});else out.push({it,x:cx+off,y:cy,w:l,h:len});off+=l;}
    if(vertical){cx+=len;cw-=len;}else{cy+=len;ch-=len;}
    rest=rest.slice(row.length);
  }
  return out;
}
function n1mem(c){if(!c.cap||!c.cap.memK||c.hosts.length<2)return null;const largest=Math.max(...c.hosts.map(id=>M.byId.get(id).memMiB||0));const rem=c.cap.memMiB-largest;return rem>0?c.cap.memUsed/rem*100:null;}
function seqFor(u){if(u==null)return null;return u<40?2:u<55?4:u<70?6:u<85?8:u<100?10:12;}
function fleetMap(){
  if(!FLEET.models.length)return fleetOverview();
  let h='<div class="fleet"><p class="lead">Each panel is one vCenter. Blocks are datacenters; tiles inside are clusters sized by VM count and shaded by N-1 memory utilisation (what the cluster would run at after losing its largest host). Click a tile to open the cluster.</p>';
  h+='<div class="maplegend"><span>N-1 memory utilisation</span>'+[['&lt;40%',2],['40-55%',4],['55-70%',6],['70-85%',8],['85-100%',10],['&gt;100%',12]].map(([l,i])=>'<span class="lk"><i style="background:'+SEQ[i]+'"></i>'+l+'</span>').join('')+'<span class="lk"><i class="nodata"></i>no usage data</span></div>';
  const groups=new Map();for(const m of FLEET.models){const r=regionOf(m)||'';if(!groups.has(r))groups.set(r,[]);groups.get(r).push(m);}
  for(const [region,list] of groups){
  if(groups.size>1||region)h+='<h2 class="fh">'+esc(region||'Untagged region')+' <span class="dim" style="font-weight:400;font-size:12px">'+list.length+' vCenter'+(list.length===1?'':'s')+'</span></h2>';
  h+='<div class="maps">';
  for(const m of list){
    withM(m,()=>{
      const x=metricsOf(m);const W=1000,H=420;
      const dcs=m.dcs.map(dc=>({v:dc.vms.length||0.5,dc})).filter(d=>d.v>0);
      const rects=squarify(dcs,0,0,W,H);
      let tiles='';
      for(const r of rects){
        const dc=r.it.dc;const cls=dc.clusters.map(id=>M.byId.get(id)).map(c=>({v:c.vms.length||0.5,c}));
        const pad=8,top=36;const inner=squarify(cls,r.x+pad,r.y+top,Math.max(0,r.w-pad*2),Math.max(0,r.h-top-pad));
        tiles+='<div class="dcblk" style="left:'+(r.x/W*100)+'%;top:'+(r.y/H*100)+'%;width:'+(r.w/W*100)+'%;height:'+(r.h/H*100)+'%"><span class="dcl">'+esc(dc.name)+'</span></div>';
        for(const t of inner){const c=t.it.c;const u=n1mem(c);const si=seqFor(u);const dark=si!=null&&si>=7;const fc=sevCounts(findingsFor(c).map(z=>z.f));const badge=fc.crit?'<svg class="ic st-crit"><use href="#i-crit"/></svg>':fc.warn?'<svg class="ic st-warn"><use href="#i-warn"/></svg>':'';
          tiles+='<a class="mtile'+(dark?' dk':'')+(si==null?' nd':'')+'" href="#'+c.id+'" style="left:'+(t.x/W*100)+'%;top:'+(t.y/H*100)+'%;width:'+(t.w/W*100)+'%;height:'+(t.h/H*100)+'%;'+(si!=null?'background:'+SEQ[si]:'')+'" title="'+esc(c.name)+': '+c.vms.length+' VMs, '+c.hosts.length+' hosts'+(u!=null?', N-1 memory '+fmtNum(u,0)+'%':', no usage data')+(fc.crit||fc.warn?', '+(fc.crit+fc.warn)+' findings':'')+'"><span class="tn1">'+badge+esc(c.name)+'</span><span class="tn2">'+c.vms.length+' VMs · '+c.hosts.length+' hosts'+(u!=null?' · '+fmtNum(u,0)+'%':'')+'</span></a>';}
      }
      h+='<section class="vcpanel"><header><span class="nm">'+vcSwatch(m)+ico(m.vc)+link(m.vc)+'</span><span class="chipx">'+esc(vcVersion(m))+'</span>'+freshness(m)+(tagsOf(m).env?'<span class="chipx">'+esc(tagsOf(m).env)+'</span>':'')+'<span class="dim" style="margin-left:auto">'+x.dcs+' DC · '+x.clusters+' clusters · '+x.hosts+' hosts · '+fmtNum(x.vms,0)+' VMs</span></header><div class="tmap">'+tiles+'</div></section>';
    });
  }
  h+='</div>';
  }
  /* Cluster headroom ranking across the fleet */
  const all=[];for(const m of FLEET.models)withM(m,()=>{for(const c of m.clusters){const u=n1mem(c);if(u!=null)all.push({m,c,u});}});
  all.sort((a,b)=>b.u-a.u);
  if(all.length){const max=Math.max(100,...all.map(a=>a.u));h+='<section class="card" style="margin-top:16px"><h3>Cluster N-1 memory utilisation, fleet-wide</h3><p class="lead" style="margin-bottom:10px">Above 100% the cluster cannot restart its VMs after a host failure; 85% is the planning threshold.</p><div class="rank">'+all.map(a=>'<div class="rr"><a href="#'+a.c.id+'" class="rl" title="'+esc(a.m.vc.name)+'">'+vcSwatch(a.m)+esc(a.c.name)+'</a><div class="rb"><div class="th" style="left:'+(85/max*100)+'%"></div><div class="th c" style="left:'+(100/max*100)+'%"></div><i style="width:'+(a.u/max*100).toFixed(1)+'%;background:var(--s'+a.m.slot+')"></i></div><span class="rv">'+fmtNum(a.u,0)+'%</span></div>').join('')+'</div></section>';}
  return h+'</div>';
}

/* Posture matrix */
function fleetPosture(){
  const ms=FLEET.models;if(!ms.length)return fleetOverview();
  const P=(v,d)=>v==null?null:fmtNum(v,d==null?0:d)+'%';
  const rows=[
    ['Platform','vCenter version',m=>({t:vcVersion(m).replace('vCenter ','')}),'Same major release across the fleet'],
    ['Platform','ESXi builds',m=>{const x=metricsOf(m);return {t:x.esxBuilds.join(', ')||'--',bad:x.esxBuilds.length>1,s:x.esxBuilds.length>1?'warn':null};},'One build per cluster image'],
    ['Platform','Hosts past end of general support',m=>{const x=metricsOf(m);return {t:x.esxEol+' of '+x.hosts,p:x.hosts?x.esxEol/x.hosts*100:null,s:x.esxEol?'crit':null};},'0'],
    ['Platform','Server models',m=>{const x=metricsOf(m);return {t:x.models.join('; ')||'--',s:x.models.length>2?'warn':null};},'One or two generations'],
    ['Platform','CPU models',m=>{const x=metricsOf(m);return {t:x.cpus.join('; ')||'--',s:x.cpus.length>2?'warn':null};},'EVC-compatible generations'],
    ['Resilience','Clusters with vSphere HA',m=>{const x=metricsOf(m);return {t:P(x.haPct),p:x.haPct,s:x.haPct!=null&&x.haPct<100?'warn':null};},'100%'],
    ['Resilience','Clusters with DRS fully automated',m=>{const x=metricsOf(m);return {t:P(x.drsPct),p:x.drsPct,s:x.drsPct!=null&&x.drsPct<100?'info':null};},'100%'],
    ['Capacity','vCPU : physical core',m=>{const x=metricsOf(m);return {t:x.ratio!=null?fmtNum(x.ratio,1)+' : 1':'--',p:x.ratio!=null?x.ratio/8*100:null,s:x.ratio>4?'warn':null};},'Below 4 : 1'],
    ['Capacity','vRAM : physical memory',m=>{const x=metricsOf(m);return {t:x.vramRatio!=null?fmtNum(x.vramRatio,2)+' : 1':'--',p:x.vramRatio!=null?x.vramRatio/2*100:null,s:x.vramRatio>1.25?'warn':null};},'Below 1.25 : 1'],
    ['Capacity','CPU used',m=>{const x=metricsOf(m);return {t:P(x.cpuPct),p:x.cpuPct,s:x.cpuPct>70?'warn':null};},'Below 70%'],
    ['Capacity','Memory used',m=>{const x=metricsOf(m);return {t:P(x.memPct),p:x.memPct,s:x.memPct>80?'warn':null};},'Below 80%'],
    ['Capacity','Storage used',m=>{const x=metricsOf(m);return {t:P(x.stPct),p:x.stPct,s:x.stPct>75?'warn':null};},'Below 75%'],
    ['VM standards','VMs on E1000/E1000e',m=>{const x=metricsOf(m);return {t:P(x.e1000Pct),p:x.e1000Pct,s:x.e1000Pct>0?'warn':null};},'0%'],
    ['VM standards','VMs on EFI firmware',m=>{const x=metricsOf(m);return {t:P(x.efiPct),p:x.efiPct,s:x.efiPct!=null&&x.efiPct<100?'info':null};},'100%'],
    ['VM standards','EFI VMs with Secure Boot',m=>{const x=metricsOf(m);return {t:P(x.sbPct),p:x.sbPct,s:x.sbPct!=null&&x.sbPct<100?'info':null};},'100%'],
    ['VM standards','VMs below hardware version 20',m=>{const x=metricsOf(m);return {t:P(x.hwOldPct),p:x.hwOldPct,s:x.hwOldPct>0?'info':null};},'0%'],
    ['VM standards','VMs with CBT enabled',m=>{const x=metricsOf(m);return {t:P(x.cbtPct),p:x.cbtPct,s:x.cbtPct!=null&&x.cbtPct<100?'info':null};},'100%'],
    ['VM standards','VMware Tools builds in use',m=>{const x=metricsOf(m);return {t:x.toolsBuilds.length?x.toolsBuilds.length+' ('+x.toolsBuilds.join(', ')+')':'--',s:x.toolsBuilds.length>2?'info':null};},'One or two'],
    ['Lifecycle','VMs on a guest OS past end of support',m=>{const x=metricsOf(m);return {t:x.osEol+' ('+P(x.osEolPct)+')',p:x.osEolPct,s:x.osEol?'crit':null};},'0'],
    ['Lifecycle','VMs on a guest OS ending support within 12 months',m=>{const x=metricsOf(m);return {t:String(x.osSoon),s:x.osSoon?'warn':null};},'0'],
    ['Hygiene','VMs with snapshots older than 7 days',m=>{const x=metricsOf(m);return {t:String(x.snapOld),s:x.snapOld?'warn':null};},'0'],
    ['Hygiene','Powered-off VMs',m=>{const x=metricsOf(m);return {t:P(x.offPct),p:x.offPct,s:x.offPct>10?'info':null};},'Below 10%']
  ];
  let h='<div class="fleet"><p class="lead">One row per standard, one column per vCenter. Bars show the measured value; a status icon marks where the vCenter misses the target.</p>'+legendVC();
  h+='<div class="dgw"><div class="dgs"><table class="dg posture"><thead><tr><th>Standard</th><th>Target</th>'+ms.map(m=>'<th>'+vcSwatch(m)+esc(m.vc.name)+'</th>').join('')+'</tr></thead><tbody>';
  let grp='';
  for(const [g,label,fn,target] of rows){
    if(g!==grp){grp=g;h+='<tr class="grp"><td colspan="'+(2+ms.length)+'">'+esc(g)+'</td></tr>';}
    h+='<tr><td>'+esc(label)+'</td><td class="dim">'+esc(target)+'</td>'+ms.map(m=>{const r=fn(m);const icon=r.s?'<svg class="ic st-'+r.s+'"><use href="#'+(r.s==='crit'?'i-crit':r.s==='warn'?'i-warn':'i-ok')+'"/></svg>':'';return '<td class="pc'+(r.s?' s-'+r.s:'')+'"><div class="pcv">'+icon+'<span>'+esc(r.t)+'</span></div>'+(r.p!=null?'<span class="bar"><i style="width:'+Math.min(100,r.p).toFixed(1)+'%;background:var(--s'+m.slot+')"></i></span>':'')+'</td>';}).join('')+'</tr>';
  }
  h+='</tbody></table></div></div>';
  /* Guest OS lifecycle stacked bars */
  h+='<section class="card" style="margin-top:16px"><h3>Guest OS lifecycle by vCenter</h3><div class="stacks">'+ms.map(m=>{const x=metricsOf(m);const t=x.vms||1;const seg=(n,cls,l)=>n?'<i class="'+cls+'" style="width:'+(n/t*100).toFixed(1)+'%" title="'+l+': '+n+'"></i>':'';return '<div class="srow"><span class="sl">'+vcSwatch(m)+esc(m.vc.name)+'</span><div class="sbar">'+seg(x.osOk,'ok','Supported')+seg(x.osSoon,'soon','Ends within 12 months')+seg(x.osEol,'eol','Past end of support')+seg(x.osUnk,'unk','Unknown')+'</div><span class="sv">'+x.osEol+' EOL · '+x.osSoon+' soon · '+x.osOk+' ok</span></div>';}).join('')+'</div><div class="maplegend" style="margin-top:8px"><span class="lk"><i class="ok"></i>Supported</span><span class="lk"><i class="soon"></i>Ends within 12 months</span><span class="lk"><i class="eol"></i>Past end of support</span><span class="lk"><i class="unk"></i>Unknown</span></div></section>';
  return h+'</div>';
}

/* Fleet insights matrix */
function ruleLabel(f){return f.title.replace(/\b\d[\d,.]*\b/g,'n').replace(/\bn (TB|GB|MB)\b/g,'n $1').replace(/\bn VMs?\b/g,'n VMs').replace(/(cluster|Cluster)\s+[A-Za-z0-9._-]+/,'$1 (name)').replace(/\bn host(s?)\b/,'n hosts').replace(/\bn datastore(s?)\b/,'n datastores').replace(/n:n/g,'n:1');}
function fleetInsights(){
  const ms=FLEET.models;if(!ms.length)return fleetOverview();
  const rules=new Map();
  for(const m of ms)for(const f of m.findings){let r=rules.get(f.rule);if(!r){r={rule:f.rule,label:ruleLabel(f),cat:f.cat,sev:f.sev,per:new Map(),total:0};rules.set(f.rule,r);}if(SEV_RANK[f.sev]<SEV_RANK[r.sev])r.sev=f.sev;const cell=r.per.get(m)||{n:0,fs:[]};cell.n+=f.objs.length;cell.fs.push(f);r.per.set(m,cell);r.total+=f.objs.length;}
  const list=[...rules.values()].sort((a,b)=>SEV_RANK[a.sev]-SEV_RANK[b.sev]||b.total-a.total);
  const maxN=Math.max(1,...list.flatMap(r=>[...r.per.values()].map(c=>c.n)));
  const allF=ms.flatMap(m=>m.findings);const fc=sevCounts(allF);
  let h='<div class="fleet"><p class="lead">Every rule that fired anywhere in the fleet, with the number of affected objects per vCenter. Shade is proportional to the count; click a cell to open that vCenter\'s finding.</p>';
  h+='<div class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">'+['crit','warn','opp','info'].map(k=>'<div class="tile static"><b class="st-'+k+'">'+fc[k]+'</b><span>'+SEVS[k]+'</span><small>across '+ms.length+' vCenters</small></div>').join('')+'</div>'+legendVC();
  h+='<div class="dgw"><div class="dgs"><table class="dg matrix"><thead><tr><th>Finding</th><th>Severity</th><th>Category</th>'+ms.map(m=>'<th class="num">'+vcSwatch(m)+esc(m.vc.name.split('.')[0])+'</th>').join('')+'<th class="num">Fleet</th></tr></thead><tbody>';
  for(const r of list){h+='<tr><td title="'+esc(r.label)+'">'+esc(r.label)+'</td><td>'+sevPill(r.sev)+'</td><td class="dim">'+esc(CATS[r.cat])+'</td>'+ms.map(m=>{const c=r.per.get(m);if(!c)return '<td class="num mc empty">0</td>';const si=Math.min(12,Math.max(1,Math.round(c.n/maxN*12)));const dk=si>=7;return '<td class="num mc'+(dk?' dk':'')+'" style="background:'+SEQ[si]+'"><a href="#insights.'+c.fs[0].id+'">'+c.n+'</a></td>';}).join('')+'<td class="num"><b>'+r.total+'</b></td></tr>';}
  h+='</tbody></table></div><div class="dgf"><span>'+list.length+' rules fired</span><span class="lnk" data-fleetexp="1">Export matrix (CSV)</span></div></div></div>';
  return h;
}
function exportFleetMatrix(){const ms=FLEET.models;const rules=new Map();for(const m of ms)for(const f of m.findings){let r=rules.get(f.rule);if(!r){r={label:ruleLabel(f),sev:f.sev,cat:f.cat,per:new Map()};rules.set(f.rule,r);}r.per.set(m,(r.per.get(m)||0)+f.objs.length);}const q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;const lines=[['Finding','Severity','Category',...ms.map(m=>m.vc.name),'Fleet'].map(q).join(',')];for(const r of rules.values()){const vals=ms.map(m=>r.per.get(m)||0);lines.push([r.label,SEVS[r.sev],CATS[r.cat],...vals,vals.reduce((a,b)=>a+b,0)].map(x=>q(String(x))).join(','));}copyText(lines.join('\r\n'),'Copied the fleet matrix as CSV');}

/* Exports register */
function fleetExports(){
  let h='<div class="fleet"><div class="dropzone" id="dropzone"><b>Add RVTools exports</b><span>Drop one or more .xlsx files here, or <span class="lnk" data-addexport="1">choose files</span>. Each file becomes a vCenter; a newer export of the same vCenter replaces the older one. Files are read in this browser and sent nowhere. Remove IP addresses and host names from a file before you drop it.</span></div>';
  const rows=FLEET.exports.map(e=>{const m=e.model;const missing=TABNAMES.filter(t=>!e.tabs.includes(t));
    return [C(e.file,(m?vcSwatch(m):'')+esc(e.file)+(e.sample?' <span class="chipx">sample</span>':''),e.file),C(e.server,m?link(m.vc):esc(e.server),e.server),C(e.rv),C(e.created||'--'),C(e.status,e.status==='active'?okPill('Active'):'<span class="st st-warn"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>'+esc(e.status[0].toUpperCase()+e.status.slice(1))+'</span>'+(e.note?'<div class="dim" style="font-size:11px">'+esc(e.note)+'</div>':''),e.status),C(e.rows.vInfo||0),C(e.rows.vHost||0),C(e.tabs.length,'<span title="Missing: '+esc(missing.join(', ')||'none')+'">'+e.tabs.filter(t=>TABNAMES.includes(t)).length+' of '+TABNAMES.length+'</span>','tabs'),C('',m?'<span class="lnk" data-rmvc="'+m.vc.id+'">Remove</span>':'','')];});
  h+=grid('fleet:exp',[{t:'Export file'},{t:'vCenter Server'},{t:'RVTools'},{t:'Exported'},{t:'Status'},{t:'VMs',num:1},{t:'Hosts',num:1},{t:'Tabs',num:1},{t:''}],rows,{sort:3,empty:'No exports loaded.'});
  const act=FLEET.models;
  if(act.length){h+='<section class="card" style="margin-top:16px"><h3>Tab coverage by export</h3><p class="lead" style="margin-bottom:10px">Rows per RVTools tab in each active export. A missing tab limits what the inventory and the insight rules can show for that vCenter.</p><div class="dgs"><table class="dg coverage"><thead><tr><th>Tab</th>'+act.map(m=>'<th class="num">'+vcSwatch(m)+esc(m.vc.name.split('.')[0])+'</th>').join('')+'</tr></thead><tbody>'+TABNAMES.map(t=>'<tr><td>'+esc(t)+'</td>'+act.map(m=>{const n=m.rowCounts[t];return n==null?'<td class="num dim">missing</td>':'<td class="num">'+n.toLocaleString()+'</td>';}).join('')+'</tr>').join('')+'</tbody></table></div></section>';}
  if(act.length){h+='<section class="card" style="margin-top:16px"><h3>Data quality per export</h3><div class="dqgrid">'+act.map(m=>{const q=dataQuality(m);return '<div class="dqcard"><div class="dqh">'+scoreRing(q.score,q.score>=85?'ok':q.score>=65?'warn':'crit',44)+'<div><b>'+vcSwatch(m)+esc(m.vc.name)+'</b><div class="dim">'+esc(m.file)+(m.previous?' · supersedes '+esc(m.previous.file):'')+'</div></div></div>'+(q.issues.length?'<ul class="dqissues">'+q.issues.map(i=>'<li>'+(i.s==='crit'?'<svg class="ic st-crit"><use href="#i-crit"/></svg>':i.s==='warn'?'<svg class="ic st-warn"><use href="#i-warn"/></svg>':'<svg class="ic st-info"><use href="#i-ok"/></svg>')+esc(i.t)+'</li>').join('')+'</ul>':'<div class="none">Complete export, within the freshness SLA</div>')+'</div>';}).join('')+'</div></section>';}
  h+='<p class="note" style="margin-top:12px">Mapping rule: the vCenter is identified by the Server field in vMetaData (falling back to vSource and the VI SDK Server column). Objects keep their vCenter prefix internally, so two vCenters can hold a VM with the same name.'+(FLEET.exports.some(e=>e.sample)?' Files marked sample are the uploaded rvtools-sample.xlsx and two vCenters derived from it (renamed, re-versioned and re-dated) to demonstrate the fleet layer.':'')+'</p></div>';
  return h;
}

/* Fleet-wide strip grids */
function fleetAlarmsGrid(key){const rows=[];for(const m of FLEET.models)for(const a of m.alarms){const o=m.byId.get(a.obj);rows.push([nameCell(o),C(m.vc.name,vcSwatch(m)+esc(m.vc.name.split('.')[0]),m.vc.name),C(a.sev==='crit'?2:1,a.sev==='crit'?'<span class="st st-crit"><svg class="ic" style="color:currentColor"><use href="#i-crit"/></svg>Critical</span>':'<span class="st st-warn"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>Warning</span>',a.sev),C(a.name),C(m.meta.created||'At export time'),C('No'),C(a.detail)]);}return grid(key,[{t:'Object'},{t:'vCenter'},{t:'Severity'},{t:'Name'},{t:'Triggered'},{t:'Acknowledged'},{t:'Details'}],rows,{empty:'No triggered alarms in the fleet.'});}
function fleetInsightsStrip(){const rows=[];for(const m of FLEET.models)for(const f of m.findings)rows.push([C(SEV_RANK[f.sev],sevPill(f.sev),SEVS[f.sev]),C(f.title,'<a href="#insights.'+f.id+'">'+esc(f.title)+'</a>',f.title),C(m.vc.name,vcSwatch(m)+esc(m.vc.name.split('.')[0]),m.vc.name),C(CATS[f.cat]),C(f.objs.length),C(f.impact)]);return grid('strip-ins',[{t:'Severity'},{t:'Finding'},{t:'vCenter'},{t:'Category'},{t:'Objects',num:1},{t:'Impact'}],rows,{sort:0});}
