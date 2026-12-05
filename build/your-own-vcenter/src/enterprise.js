/* ---------- Enterprise layer: organisation, executive scorecard, plan, capacity, workloads, change tracking, data quality ---------- */
const SETTINGS=Object.assign({estate:'',growth:15,threshold:85,sla:30,delim:'-',envmap:'prd,prod,production=Production\nstg,stage,staging=Staging\ndev,development=Development\ntst,test=Test\nuat=UAT\nqa=QA\nsit=SIT\ndr=Disaster Recovery\nmgmt,mgt,infra=Management\npre,preprod=Pre-production\nsbx,sandbox,lab=Sandbox'},store.get('settings',{}));
const saveSettings=()=>store.set('settings',SETTINGS);
const TAGS=store.get('tags',{});
const tagsOf=m=>TAGS[m.key]||{};
const setTag=(m,k,v)=>{TAGS[m.key]=Object.assign({},TAGS[m.key]||{},{[k]:v});store.set('tags',TAGS);};
const regionOf=m=>tagsOf(m).region||'';
const DOMAINS={res:'Resilience',cap:'Capacity',perf:'Performance',life:'Lifecycle',sec:'Security',stor:'Efficiency',lic:'Efficiency',ops:'Hygiene'};
const DOMAIN_ORDER=['Resilience','Capacity','Performance','Lifecycle','Security','Efficiency','Hygiene'];
const SEV_W={crit:25,warn:10,opp:4,info:2};
function populationOf(m,f){const o=m.byId.get(f.objs[0]);if(!o)return 1;return ({vm:m.vms.length,host:m.hosts.length,cluster:m.clusters.length,ds:m.datastores.length}[o.type])||1;}
function domainScores(models){
  const acc={};DOMAIN_ORDER.forEach(d=>acc[d]={pen:0,findings:0,crit:0,warn:0});
  for(const m of models)for(const f of m.findings){const d=DOMAINS[f.cat];if(!d)continue;const share=Math.min(1,f.objs.length/populationOf(m,f));acc[d].pen+=SEV_W[f.sev]*(0.4+0.6*share)/Math.max(1,models.length);acc[d].findings++;if(f.sev==='crit')acc[d].crit++;if(f.sev==='warn')acc[d].warn++;}
  const out=DOMAIN_ORDER.map(d=>{const s=Math.max(0,Math.round(100-acc[d].pen));return {domain:d,score:s,band:s>=85?'Good':s>=65?'Attention':'At risk',cls:s>=85?'ok':s>=65?'warn':'crit',...acc[d]};});
  const mean=out.reduce((a,x)=>a+x.score,0)/out.length,low=Math.min(...out.map(x=>x.score));const overall=Math.round(0.5*mean+0.5*low);
  return {domains:out,overall,band:overall>=85?'Good':overall>=65?'Attention':'At risk',cls:overall>=85?'ok':overall>=65?'warn':'crit'};
}
const scoreRing=(s,cls,size)=>{size=size||64;const r=(size-8)/2,c=2*Math.PI*r;return '<svg class="ring" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="Score '+s+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--track)" stroke-width="6"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--'+cls+')" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+(c*s/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="50%" dy=".36em" text-anchor="middle" font-size="'+(size/3.4)+'" font-weight="500" fill="var(--fg)">'+s+'</text></svg>';};

/* ---------- Data quality per export ---------- */
const RULE_NEEDS=[['vHost','Host capacity, N-1 headroom, overcommit, consolidation, ESXi lifecycle'],['vCluster','HA and DRS configuration'],['vDatastore','Datastore capacity and over-provisioning'],['vDisk','Thick disks, folder hygiene, datastore membership'],['vNetwork','E1000 adapters, port groups'],['vPartition','Guest partition fill and oversized disks'],['vSnapshot','Snapshot age and size'],['vTools','VMware Tools state'],['vCD','Connected CD/DVD devices'],['vMetaData','Export timestamp and vCenter identity'],['vSource','vCenter version'],['vLicense','Licence inventory'],['vHBA','Storage adapters'],['vNIC','Physical adapters'],['vSC+VMK','VMkernel adapters'],['vMultiPath','Storage devices and paths']];
function dataQuality(m){
  const issues=[];let score=100;
  const age=ageDays(m);
  if(age==null){issues.push({s:'warn',t:'No export timestamp (vMetaData empty); freshness cannot be judged'});score-=10;}else if(age>SETTINGS.sla){issues.push({s:'crit',t:'Export is '+age+' days old, beyond the '+SETTINGS.sla+'-day freshness SLA'});score-=25;}
  const missing=RULE_NEEDS.filter(([t])=>!m.tabs.includes(t));
  for(const [t,why] of missing){const w=['vHost','vCluster','vDatastore','vDisk','vNetwork','vMetaData'].includes(t)?8:3;score-=w;issues.push({s:w>=8?'warn':'info',t:t+' tab missing: '+why+' cannot be evaluated'});}
  if(m.hosts.length&&!m.hosts.some(h=>h.cpuPct!=null||h.memPct!=null)){issues.push({s:'warn',t:'Host CPU and memory usage columns are empty; capacity findings are unavailable'});score-=15;}
  if(m.vms.length&&!m.vms.some(v=>v.cpuUsedMhz!=null||v.memConsumed!=null)){issues.push({s:'info',t:'VM CPU and memory usage (vCPU Overall, vMemory Consumed) are empty; right-sizing uses allocation only'});score-=5;}
  if(m.vms.length&&!m.vms.some(v=>v.toolsStatus)){issues.push({s:'info',t:'VMware Tools status column is empty; Tools state is inferred from power state and heartbeat'});score-=3;}
  if(!m.meta.rvVersion){issues.push({s:'info',t:'RVTools version not recorded'});score-=2;}
  return {score:Math.max(0,score),issues,age,missing:missing.map(x=>x[0])};
}

/* ---------- Change tracking between successive exports of one vCenter ---------- */
function diffModels(cur,prev){
  const names=m=>new Set(m.vms.map(v=>v.name));
  const a=names(cur),b=names(prev);const added=[...a].filter(n=>!b.has(n)),removed=[...b].filter(n=>!a.has(n));
  const ha=new Set(cur.hosts.map(h=>h.name)),hb=new Set(prev.hosts.map(h=>h.name));
  const hAdded=[...ha].filter(n=>!hb.has(n)),hRemoved=[...hb].filter(n=>!ha.has(n));
  const rules=m=>{const r=new Map();for(const f of m.findings)r.set(f.rule,(r.get(f.rule)||0)+f.objs.length);return r;};
  const ra=rules(cur),rb=rules(prev);const newRules=[...ra.keys()].filter(k=>!rb.has(k)),resolved=[...rb.keys()].filter(k=>!ra.has(k));
  const prov=m=>m.vms.reduce((x,v)=>x+(v.provMiB||0),0);
  return {added,removed,hAdded,hRemoved,newRules,resolved,vmDelta:cur.vms.length-prev.vms.length,hostDelta:cur.hosts.length-prev.hosts.length,provDelta:prov(cur)-prov(prev),memDelta:(cur.vc.cap.memMiB||0)-(prev.vc.cap.memMiB||0),findDelta:cur.findings.length-prev.findings.length,ruleLabels:Object.fromEntries([...cur.findings,...prev.findings].map(f=>[f.rule,ruleLabel(f)])),prevDate:prev.meta.created,curDate:cur.meta.created,prevFile:prev.file};
}
const signed=(n,fmt)=>(n>0?'+':'')+(fmt?fmt(n):n);
function changesCard(m){
  if(!m.previous)return '';
  const d=diffModels(m,m.previous);
  const li=(arr,max)=>arr.slice(0,max||8).map(esc).join(', ')+(arr.length>(max||8)?' and '+(arr.length-(max||8))+' more':'');
  return card('Changes since previous export',kv([['Compared with',esc(d.prevFile)+(d.prevDate?' ('+esc(d.prevDate)+')':'')],['Virtual machines',signed(d.vmDelta)+(d.added.length?' <span class="dim">added: '+li(d.added)+'</span>':'')+(d.removed.length?' <span class="dim">removed: '+li(d.removed)+'</span>':'')],['Hosts',signed(d.hostDelta)+(d.hAdded.length?' <span class="dim">added: '+li(d.hAdded)+'</span>':'')+(d.hRemoved.length?' <span class="dim">removed: '+li(d.hRemoved)+'</span>':'')],['Provisioned storage',d.provDelta?signed(d.provDelta,x=>fmtMiB(Math.abs(x)).replace(/^/,x<0?'-':'')):'no change'],['Physical memory',d.memDelta?signed(d.memDelta,x=>(x<0?'-':'')+fmtMiB(Math.abs(x))):'no change'],['Findings',signed(d.findDelta)+(d.newRules.length?' <span class="dim">new: '+li(d.newRules.map(r=>d.ruleLabels[r]),4)+'</span>':'')+(d.resolved.length?' <span class="st-ok">resolved: '+li(d.resolved.map(r=>d.ruleLabels[r]),4)+'</span>':'')]]));
}

/* ---------- Executive summary ---------- */
function fleetExecutive(){
  const ms=FLEET.models;if(!ms.length)return fleetOverview();
  const sc=domainScores(ms);const tot=k=>ms.reduce((a,m)=>a+metricsOf(m)[k],0);
  const allF=ms.flatMap(m=>m.findings.map(f=>({f,m})));const fc=sevCounts(allF.map(x=>x.f));
  const risks=allF.filter(x=>x.f.sev==='crit'||x.f.sev==='warn').sort((a,b)=>SEV_RANK[a.f.sev]-SEV_RANK[b.f.sev]||b.f.objs.length-a.f.objs.length).slice(0,10);
  const savings=allF.filter(x=>x.f.sev==='opp'&&x.f.impact).sort((a,b)=>b.f.objs.length-a.f.objs.length).slice(0,8);
  const dq=ms.map(m=>({m,q:dataQuality(m)}));
  const vcf=vcfCores();
  let h='<div class="fleet exec"><div class="exec-head"><div>'+scoreRing(sc.overall,sc.cls,96)+'</div><div class="exec-title"><h2>'+esc(SETTINGS.estate||'Estate')+' health: <span class="st-'+sc.cls+'">'+sc.band+'</span></h2><p class="lead">'+ms.length+' vCenter Servers, '+tot('hosts')+' hosts, '+fmtNum(tot('vms'),0)+' VMs, '+fmtNum(vcf.total,0)+' licensable cores. '+fc.crit+' critical and '+fc.warn+' warning findings; '+fc.opp+' optimisation opportunities. Scores are computed from the findings (method below), not entered by hand.</p><div class="exec-actions"><button type="button" class="btn-o" data-copyreport="md">Copy report (Markdown)</button><button type="button" class="btn-o" data-copyreport="json">Copy fleet model (JSON)</button></div></div></div>';
  h+='<div class="domains">'+sc.domains.map(d=>'<div class="dom"><div>'+scoreRing(d.score,d.cls,56)+'</div><div class="dt2"><b>'+d.domain+'</b><span class="st-'+d.cls+'">'+d.band+'</span><small>'+d.findings+' finding'+(d.findings===1?'':'s')+(d.crit?', '+d.crit+' critical':'')+'</small></div></div>').join('')+'</div>';
  h+='<div class="cards" style="margin-top:16px">';
  h+=card('Top risks',risks.length?'<ol class="toplist">'+risks.map(x=>'<li>'+sevPill(x.f.sev)+'<div class="tl"><a href="#insights.'+x.f.id+'">'+esc(x.f.title)+'</a><span class="dim">'+vcSwatch(x.m)+esc(x.m.vc.name)+(x.f.impact?' · '+esc(x.f.impact):'')+'</span></div></li>').join('')+'</ol>':none('No critical or warning findings'),'w2');
  h+=card('Savings and optimisation',savings.length?'<ol class="toplist">'+savings.map(x=>'<li>'+sevPill('opp')+'<div class="tl"><a href="#insights.'+x.f.id+'">'+esc(x.f.title)+'</a><span class="dim">'+vcSwatch(x.m)+esc(x.m.vc.name)+' · '+esc(x.f.impact)+'</span></div></li>').join('')+'</ol>':none('No quantified opportunities'));
  h+=card('Licensing footprint (VCF per-core)',kv([['Licensable cores',fmtNum(vcf.total,0)],['Physical cores',fmtNum(vcf.physical,0)],['Cores billed above silicon',vcf.total-vcf.physical>0?'<span class="st-warn">'+fmtNum(vcf.total-vcf.physical,0)+'</span>':'0'],['Reclaimable via consolidation',vcf.reclaim?'<span class="st-ok">'+fmtNum(vcf.reclaim,0)+' cores ('+vcf.reclaimHosts+' hosts)</span>':'None identified']])+'<div class="foot"><a href="#fleet.capacity">Capacity and licensing detail</a></div>');
  h+=vcfExecCard();
  h+=card('Data quality and coverage','<div class="dqlist">'+dq.map(x=>'<div class="dqrow"><span class="nm">'+vcSwatch(x.m)+esc(x.m.vc.name)+'</span>'+scoreRing(x.q.score,x.q.score>=85?'ok':x.q.score>=65?'warn':'crit',36)+'<span class="dim">'+(x.q.issues.length?x.q.issues.length+' issue'+(x.q.issues.length===1?'':'s'):'complete')+'</span></div>').join('')+'</div><div class="foot"><a href="#fleet.exports">Detail per export</a></div>');
  if(ms.some(m=>regionOf(m))){const byR=new Map();for(const m of ms){const r=regionOf(m)||'Untagged';if(!byR.has(r))byR.set(r,[]);byR.get(r).push(m);}h+=card('By region','<table class="hw"><tr><td style="font-weight:600">Region</td><td style="font-weight:600;color:var(--fg-muted)">vCenters · hosts · VMs · score</td></tr>'+[...byR].map(([r,list])=>{const s=domainScores(list);return '<tr><td>'+esc(r)+'</td><td>'+list.length+' · '+list.reduce((a,m)=>a+metricsOf(m).hosts,0)+' · '+fmtNum(list.reduce((a,m)=>a+metricsOf(m).vms,0),0)+' · <span class="st-'+s.cls+'">'+s.overall+'</span></td></tr>';}).join('')+'</table>');}
  h+=card('Method','<p>Each domain starts at 100. Every finding subtracts a penalty: 25 for critical, 10 for warning, 4 for opportunity, 2 for info, scaled by 0.4 + 0.6 × (affected objects ÷ objects of that type), averaged across vCenters. The estate score blends the mean of the domains with the weakest domain (50/50) so one failing area cannot hide behind the others. 85 and above reads Good, 65 to 84 Attention, below 65 At risk. Thresholds and support dates are listed in the Estate Insights rule book of each vCenter.</p>','wide');
  return h+'</div></div>';
}
function vcfCores(){
  let total=0,physical=0,reclaim=0,reclaimHosts=0;
  for(const m of FLEET.models){for(const h of m.hosts){if(!h.cores)continue;const sockets=h.sockets||1;const per=h.cores/sockets;physical+=h.cores;total+=Math.max(16,Math.ceil(per))*sockets;}
    for(const c of m.clusters){const hs=c.hosts.map(id=>m.byId.get(id));if(hs.length<3||!c.cap.cpuK||!c.cap.memK)continue;const perCpu=c.cap.cpuGhz/hs.length,perMem=c.cap.memMiB/hs.length;const need=Math.max(Math.ceil(c.cap.cpuUsed/(perCpu*0.7)),Math.ceil(c.cap.memUsed/(perMem*0.7)))+1;if(need<hs.length){const n=hs.length-need;reclaimHosts+=n;reclaim+=n*Math.max(16,Math.ceil((hs[0].cores||0)/(hs[0].sockets||1)))*(hs[0].sockets||1);}}}
  return {total,physical,reclaim,reclaimHosts};
}
function reportMarkdown(){
  const ms=FLEET.models;const sc=domainScores(ms);const tot=k=>ms.reduce((a,m)=>a+metricsOf(m)[k],0);const vcf=vcfCores();
  const allF=ms.flatMap(m=>m.findings.map(f=>({f,m})));const fc=sevCounts(allF.map(x=>x.f));
  const L=[];L.push('# '+(SETTINGS.estate||'Estate')+' fleet assessment');L.push('');L.push('Generated '+new Date().toISOString().slice(0,10)+' from '+ms.length+' RVTools exports. Overall health '+sc.overall+' ('+sc.band+').');L.push('');
  L.push('## Estate');L.push('');L.push('| vCenter | Version | Export date | Hosts | VMs | CPU % | Memory % | Storage % | Critical | Warning |');L.push('|---|---|---|---|---|---|---|---|---|---|');
  for(const m of ms){const x=metricsOf(m);L.push('| '+m.vc.name+' | '+(m.vc.version||'')+' | '+(m.meta.created||'unknown')+' | '+x.hosts+' | '+x.vms+' | '+(x.cpuPct!=null?Math.round(x.cpuPct):'')+' | '+(x.memPct!=null?Math.round(x.memPct):'')+' | '+(x.stPct!=null?Math.round(x.stPct):'')+' | '+x.findings.crit+' | '+x.findings.warn+' |');}
  L.push('');L.push('Totals: '+tot('hosts')+' hosts, '+tot('vms')+' VMs, '+vcf.total+' licensable cores ('+vcf.physical+' physical).');L.push('');
  L.push('## Health by domain');L.push('');for(const d of sc.domains)L.push('- '+d.domain+': '+d.score+' ('+d.band+'), '+d.findings+' findings');L.push('');
  L.push('## Findings ('+fc.crit+' critical, '+fc.warn+' warning, '+fc.opp+' opportunity, '+fc.info+' info)');L.push('');
  for(const sev of ['crit','warn','opp','info']){const list=allF.filter(x=>x.f.sev===sev);if(!list.length)continue;L.push('### '+SEVS[sev]);L.push('');for(const x of list){L.push('- **'+x.f.title+'** ('+x.m.vc.name+', '+CATS[x.f.cat]+')');L.push('  - Observed: '+(x.f.obs||''));L.push('  - Action: '+(x.f.action||'')+(x.f.impact?' Impact: '+x.f.impact:''));}L.push('');}
  L.push('## Data quality');L.push('');for(const m of ms){const q=dataQuality(m);L.push('- '+m.vc.name+': '+q.score+'/100'+(q.issues.length?' ('+q.issues.map(i=>i.t).join('; ')+')':''));}
  L.push('');L.push('## Method');L.push('');L.push('Domain scores start at 100 and subtract 25 per critical, 10 per warning, 4 per opportunity and 2 per info finding, each scaled by 0.4 + 0.6 x affected share, averaged across vCenters. The estate score is the mean of the domains blended 50/50 with the weakest domain. Rules and thresholds: see the Estate Insights rule book.');
  return L.join('\n');
}
function fleetModelJson(){return JSON.stringify({estate:SETTINGS.estate,generated:new Date().toISOString(),vcenters:FLEET.models.map(m=>({name:m.vc.name,version:m.vc.version,build:m.vc.build,export:m.meta.created,file:m.file,tags:tagsOf(m),metrics:metricsOf(m),dataQuality:dataQuality(m),clusters:m.clusters.map(c=>({name:c.name,dc:m.byId.get(c.dc).name,hosts:c.hosts.length,vms:c.vms.length,ha:c.ha,drs:c.drs,cpuGhz:c.cap.cpuGhz,cpuUsedGhz:c.cap.cpuUsed,memMiB:c.cap.memMiB,memUsedMiB:c.cap.memUsed,n1mem:withM(m,()=>n1mem(c))})),findings:m.findings.map(f=>({id:f.id,rule:f.rule,severity:f.sev,category:CATS[f.cat],title:f.title,observed:f.obs,why:f.why,action:f.action,impact:f.impact||null,objects:f.objs.map(id=>m.byId.get(id).name)}))}))},null,1);}

/* ---------- Remediation plan ---------- */
const PLAN=store.get('plan',{});
const planKey=(m,f)=>m.key+'|'+f.rule+'|'+ruleLabel(f);
const WAVES=[['crit','Wave 1: fix now','Critical: act within the week'],['warn','Wave 2: next 30 days','Warnings: schedule into the next change window'],['opp','Wave 3: next quarter','Opportunities: optimisation and savings'],['info','Backlog','Review and decide']];
const STATUSES=['Open','In progress','Risk accepted','Done'];
function fleetPlan(){
  const ms=FLEET.models;if(!ms.length)return fleetOverview();
  const items=ms.flatMap(m=>m.findings.map(f=>({m,f,k:planKey(m,f),p:PLAN[planKey(m,f)]||{}})));
  const done=items.filter(i=>i.p.status==='Done'||i.p.status==='Risk accepted').length;
  let h='<div class="fleet"><p class="lead">Every finding in the fleet as a work item. Owner, due date and status are kept in this browser and included in the CSV export. Waves follow severity; move items between waves by changing their status.</p>';
  h+='<div class="planbar"><div class="bar" style="height:10px;max-width:420px"><i style="width:'+(items.length?done/items.length*100:0).toFixed(1)+'%;background:var(--ok)"></i></div><span>'+done+' of '+items.length+' items closed</span><span class="lnk" data-planexp="1" style="margin-left:auto">Export plan (CSV)</span></div>';
  for(const [sev,title,desc] of WAVES){const list=items.filter(i=>i.f.sev===sev);if(!list.length)continue;const closed=list.filter(i=>i.p.status==='Done'||i.p.status==='Risk accepted').length;
    h+='<section class="card wave"><h3>'+esc(title)+' <span class="dim" style="font-weight:400">'+closed+' / '+list.length+' closed</span></h3><p class="lead" style="margin-bottom:8px">'+esc(desc)+'</p><div class="dgs"><table class="dg plan"><thead><tr><th>Finding</th><th>vCenter</th><th class="num">Objects</th><th>Impact</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead><tbody>'+list.map(i=>'<tr class="'+(i.p.status==='Done'?'done':'')+'"><td><a href="#insights.'+i.f.id+'">'+esc(i.f.title)+'</a><div class="dim" style="font-size:11px;white-space:normal">'+esc(i.f.action||'')+'</div></td><td>'+vcSwatch(i.m)+esc(i.m.vc.name.split('.')[0])+'</td><td class="num">'+i.f.objs.length+'</td><td style="white-space:normal">'+esc(i.f.impact||'')+'</td><td><input type="text" class="pin" data-pk="'+esc(i.k)+'" data-pf="owner" value="'+esc(i.p.owner||'')+'" placeholder="Owner" aria-label="Owner"></td><td><input type="date" class="pin" data-pk="'+esc(i.k)+'" data-pf="due" value="'+esc(i.p.due||'')+'" aria-label="Due date"></td><td><select class="pin" data-pk="'+esc(i.k)+'" data-pf="status" aria-label="Status">'+STATUSES.map(s=>'<option'+((i.p.status||'Open')===s?' selected':'')+'>'+s+'</option>').join('')+'</select></td></tr>').join('')+'</tbody></table></div></section>';}
  return h+'</div>';
}
function planUpdate(k,field,val){PLAN[k]=Object.assign({},PLAN[k]||{},{[field]:val});store.set('plan',PLAN);}
function exportPlan(){const q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;const lines=['Wave,Severity,vCenter,Finding,Objects,Impact,Action,Owner,Due,Status'];for(const m of FLEET.models)for(const f of m.findings){const p=PLAN[planKey(m,f)]||{};const w=WAVES.find(x=>x[0]===f.sev);lines.push([w?w[1]:'',SEVS[f.sev],m.vc.name,f.title,f.objs.length,f.impact||'',f.action||'',p.owner||'',p.due||'',p.status||'Open'].map(x=>q(String(x))).join(','));}copyText(lines.join('\r\n'),'Copied the remediation plan as CSV');}

/* ---------- Capacity planning ---------- */
function fleetCapacity(){
  const ms=FLEET.models;if(!ms.length)return fleetOverview();
  const g=SETTINGS.growth/100,T=SETTINGS.threshold/100;
  const months=u=>{if(u==null)return null;if(u>=T)return 0;if(g<=0)return Infinity;return Math.log(T/u)/Math.log(1+g)*12;};
  const rows=[];for(const m of ms)withM(m,()=>{for(const c of m.clusters){if(!c.cap.memK||c.hosts.length<2)continue;const u1=n1mem(c);const memU=c.cap.memUsed/c.cap.memMiB;const cpuU=c.cap.cpuK?c.cap.cpuUsed/c.cap.cpuGhz:null;const n1=u1!=null?u1/100:null;const mo=n1!=null?months(n1):months(memU);rows.push({m,c,memU,cpuU,n1,mo});}});
  rows.sort((a,b)=>(a.mo==null?1e9:a.mo)-(b.mo==null?1e9:b.mo));
  const fmtMo=x=>x==null?'--':x===0?'<span class="st-crit">Now</span>':x===Infinity?'Never at 0% growth':x<12?'<span class="st-warn">'+Math.round(x)+' months</span>':x<24?Math.round(x)+' months':(x/12).toFixed(1)+' years';
  const vcf=vcfCores();
  let h='<div class="fleet"><div class="capctl"><label>Annual growth <input type="number" id="capGrowth" min="0" max="100" step="1" value="'+SETTINGS.growth+'">%</label><label>Planning threshold <input type="number" id="capThr" min="50" max="100" step="1" value="'+SETTINGS.threshold+'">% of N-1</label><span class="dim">Runway = months until N-1 memory utilisation reaches the threshold at compound growth. Point-in-time inputs; confirm against peak metrics.</span></div>';
  h+='<div class="dgw"><div class="dgs"><table class="dg"><thead><tr><th>Cluster</th><th>vCenter</th><th class="num">Hosts</th><th class="num">VMs</th><th>Memory used</th><th>CPU used</th><th>N-1 memory</th><th>Runway</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+link(r.c)+'</td><td>'+vcSwatch(r.m)+esc(r.m.vc.name.split('.')[0])+'</td><td class="num">'+r.c.hosts.length+'</td><td class="num">'+r.c.vms.length+'</td><td>'+miniBar(r.memU*100,r.m.slot)+'</td><td>'+(r.cpuU!=null?miniBar(r.cpuU*100,r.m.slot):DASH)+'</td><td>'+(r.n1!=null?miniBar(r.n1*100,r.m.slot):DASH)+'</td><td>'+fmtMo(r.mo)+'</td></tr>').join('')+'</tbody></table></div></div>';
  h+='<div class="cards" style="margin-top:16px">'+card('Licensing footprint (VCF per-core, 16-core minimum per CPU)','<table class="hw"><tr><td style="font-weight:600">vCenter</td><td style="font-weight:600;color:var(--fg-muted)">Hosts · physical cores · licensable cores</td></tr>'+ms.map(m=>{let phys=0,lic=0;for(const h of m.hosts){if(!h.cores)continue;const s=h.sockets||1;phys+=h.cores;lic+=Math.max(16,Math.ceil(h.cores/s))*s;}return '<tr><td>'+vcSwatch(m)+esc(m.vc.name)+'</td><td>'+m.hosts.length+' · '+fmtNum(phys,0)+' · <b>'+fmtNum(lic,0)+'</b></td></tr>';}).join('')+'<tr><td><b>Fleet</b></td><td><b>'+fmtNum(vcf.physical,0)+' physical · '+fmtNum(vcf.total,0)+' licensable</b></td></tr></table>','w2')+card('Consolidation',kv([['Hosts reclaimable',vcf.reclaimHosts||'None identified'],['Cores released',vcf.reclaim?fmtNum(vcf.reclaim,0):'0'],['Basis','70% target utilisation plus one host per cluster, clusters of three or more hosts']])+'<div class="foot">Detail per cluster in each vCenter\'s Estate Insights (Licensing and Cost).</div>')+'</div>';
  return h+'</div>';
}

/* ---------- Workloads from VM naming ---------- */
function envMap(){const map=new Map();for(const line of SETTINGS.envmap.split('\n')){const [keys,label]=line.split('=');if(!keys||!label)continue;for(const k of keys.split(','))map.set(k.trim().toLowerCase(),label.trim());}return map;}
function classify(v,map){const segs=v.name.split(SETTINGS.delim||'-').map(s=>s.trim()).filter(Boolean);let env=null,app=null;for(const s of segs){const l=s.toLowerCase();if(!env&&map.has(l)){env=map.get(l);continue;}if(!app&&!/^\d+$/.test(s)&&!map.has(l))app=l;}return {env:env||'Unclassified',app:app||'(none)'};}
function fleetWorkloads(){
  const ms=FLEET.models;if(!ms.length)return fleetOverview();
  const map=envMap();const envs=[...new Set([...map.values()])];envs.push('Unclassified');
  const perVc=[],apps=new Map();let classified=0,total=0;
  for(const m of ms){const cnt={};for(const v of m.vms){if(v.template)continue;total++;const c=classify(v,map);if(c.env!=='Unclassified')classified++;cnt[c.env]=(cnt[c.env]||0)+1;const a=apps.get(c.app)||{app:c.app,vms:0,cpus:0,mem:0,env:{},vc:new Set()};a.vms++;a.cpus+=v.cpus||0;a.mem+=v.memMiB||0;a.env[c.env]=(a.env[c.env]||0)+1;a.vc.add(m);apps.set(c.app,a);}perVc.push({m,cnt});}
  const top=[...apps.values()].filter(a=>a.app!=='(none)').sort((a,b)=>b.vms-a.vms).slice(0,25);
  const usedEnvs=envs.filter(e=>perVc.some(p=>p.cnt[e]));
  let h='<div class="fleet"><details class="rulebook" style="margin:0 0 14px"><summary>Naming convention: delimiter "'+esc(SETTINGS.delim)+'", '+map.size+' environment tokens, '+(total?Math.round(classified/total*100):0)+'% of VMs classified</summary><div class="wlcfg"><label>Delimiter <input type="text" id="wlDelim" value="'+esc(SETTINGS.delim)+'" maxlength="3"></label><label>Environment tokens (token,token=Label per line)<textarea id="wlEnv" rows="6">'+esc(SETTINGS.envmap)+'</textarea></label><button type="button" class="btn-p" id="wlApply">Apply</button><span class="dim">Application code is the first segment that is not an environment token or a number. Positional conventions (fixed-position codes such as PLMCPDBOR0A) need the RVTools Estate Analyzer pattern engine; this view covers delimited names.</span></div></details>';
  h+='<section class="card"><h3>Environment split by vCenter</h3><div class="stacks">'+perVc.map(p=>{const t=Object.values(p.cnt).reduce((a,b)=>a+b,0)||1;return '<div class="srow"><span class="sl">'+vcSwatch(p.m)+esc(p.m.vc.name)+'</span><div class="sbar">'+usedEnvs.map((e,i)=>p.cnt[e]?'<i style="width:'+(p.cnt[e]/t*100).toFixed(1)+'%;background:'+(e==='Unclassified'?'var(--track)':'var(--s'+(i%8+1)+')')+'" title="'+esc(e)+': '+p.cnt[e]+'"></i>':'').join('')+'</div><span class="sv">'+usedEnvs.filter(e=>p.cnt[e]).map(e=>p.cnt[e]+' '+e).join(' · ')+'</span></div>';}).join('')+'</div><div class="maplegend" style="margin-top:8px">'+usedEnvs.map((e,i)=>'<span class="lk"><i style="background:'+(e==='Unclassified'?'var(--track)':'var(--s'+(i%8+1)+')')+'"></i>'+esc(e)+'</span>').join('')+'</div></section>';
  h+='<div class="dgw" style="margin-top:16px"><div class="dgt"><b>Top applications by footprint</b><span class="cnt">'+apps.size+' application codes</span></div><div class="dgs"><table class="dg"><thead><tr><th>Application</th><th class="num">VMs</th><th class="num">vCPU</th><th class="num">Memory</th>'+usedEnvs.map(e=>'<th class="num">'+esc(e)+'</th>').join('')+'<th>vCenters</th></tr></thead><tbody>'+top.map(a=>'<tr><td><b>'+esc(a.app)+'</b></td><td class="num">'+a.vms+'</td><td class="num">'+fmtNum(a.cpus,0)+'</td><td class="num">'+(fmtMiB(a.mem)||'--')+'</td>'+usedEnvs.map(e=>'<td class="num'+(a.env[e]?'':' dim')+'">'+(a.env[e]||0)+'</td>').join('')+'<td>'+[...a.vc].map(m=>vcSwatch(m)).join('')+'</td></tr>').join('')+'</tbody></table></div></div>';
  return h+'</div>';
}

/* ---------- Background parsing ---------- */
function parseWorkbook(buf,done,fail){
  const lib=document.getElementById('xlsxlib');const src=lib&&lib.src?lib.src:new URL(BASE+'vendor/xlsx.full.min.js',location.href).href;
  const code='importScripts('+JSON.stringify(src)+');self.onmessage=function(e){try{var wb=XLSX.read(new Uint8Array(e.data),{type:"array",cellDates:true});var out={};for(var i=0;i<wb.SheetNames.length;i++){var n=wb.SheetNames[i];out[n]=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:false});}self.postMessage({ok:true,sheets:out});}catch(err){self.postMessage({ok:false,err:String(err)});}};';
  let w=null;
  try{w=new Worker(URL.createObjectURL(new Blob([code],{type:'application/javascript'})));}catch(e){w=null;}
  if(!w){fail();return;}
  const t=setTimeout(()=>{try{w.terminate();}catch(e){}fail();},120000);
  w.onerror=()=>{clearTimeout(t);try{w.terminate();}catch(e){}fail();};
  w.onmessage=e=>{clearTimeout(t);w.terminate();if(e.data&&e.data.ok)done(e.data.sheets);else fail();};
  w.postMessage(buf,[buf]);
}

function dqCard(m){const q=dataQuality(m);return card('Export data quality','<div class="dqh">'+scoreRing(q.score,q.score>=85?'ok':q.score>=65?'warn':'crit',48)+'<div><b>'+q.score+' / 100</b><div class="dim">'+esc(m.file)+(m.meta.created?' · '+esc(m.meta.created):' · no timestamp')+'</div></div></div>'+(q.issues.length?'<ul class="dqissues">'+q.issues.slice(0,5).map(i=>'<li>'+(i.s==='crit'?'<svg class="ic st-crit"><use href="#i-crit"/></svg>':i.s==='warn'?'<svg class="ic st-warn"><use href="#i-warn"/></svg>':'<svg class="ic st-info"><use href="#i-ok"/></svg>')+esc(i.t)+'</li>').join('')+'</ul>':'<div class="none">Complete export, within the freshness SLA</div>')+'<div class="foot"><a href="#fleet.exports">All exports</a></div>');}
