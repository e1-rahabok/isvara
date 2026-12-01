/* ---------- VCF readiness: per-cluster prerequisite checks against VMware Cloud Foundation 9 ---------- */
const VCF_CHECKS=[
  {id:'hosts',s:'Hosts',label:'Host count',w:2},
  {id:'hw',s:'Hardware',label:'Hardware homogeneity',w:2},
  {id:'cpu',s:'CPU gen',label:'CPU generation',w:2},
  {id:'esxi',s:'ESXi',label:'ESXi version',w:2},
  {id:'build',s:'Build',label:'Build consistency',w:1},
  {id:'mem',s:'Memory',label:'Host memory',w:1},
  {id:'cores',s:'Cores',label:'Cores per CPU',w:1},
  {id:'nics',s:'NICs',label:'Physical NICs',w:1},
  {id:'vds',s:'VDS',label:'Distributed switching',w:2},
  {id:'storage',s:'Storage',label:'Principal storage',w:1},
  {id:'hadrs',s:'HA/DRS',label:'HA and DRS',w:0.5},
  {id:'headroom',s:'Headroom',label:'Failover headroom',w:1.5},
  {id:'vmhw',s:'VM HW',label:'VM hardware versions',w:0.5},
  {id:'vc',s:'vCenter',label:'vCenter version',w:1}
];
const verNum=v=>{const m=/^(\d+)\.(\d+)(?:\.(\d+))?/.exec(v||'');return m?[+m[1],+m[2],+(m[3]||0)]:null;};
function vcfAssess(m,c){
  const hs=c.hosts.map(id=>m.byId.get(id));const R={};const n=hs.length;
  const set=(id,s,obs,act)=>{R[id]={s,obs,act};};
  /* host count */
  if(n>=4)set('hosts','pass',n+' hosts: eligible for a management or VI workload domain (vSAN needs 4 for full FTT=1 rebuild capacity)');
  else if(n===3)set('hosts','warn',n+' hosts: VI workload domain only; vSAN FTT=1 with no rebuild capacity','Add a fourth host before vSAN, or use external principal storage');
  else if(n>0)set('hosts','fail',n+' host'+(n===1?'':'s')+': below the VCF minimum of 3','Merge into an adjacent cluster or add hosts');
  else set('hosts','unknown','No hosts in export');
  /* hardware */
  const models=[...new Set(hs.map(h=>((h.vendor||'')+' '+(h.model||'')).trim()).filter(Boolean))];
  if(!models.length)set('hw','unknown','Vendor and model not in export');else if(models.length===1)set('hw','pass',models[0]);else set('hw','warn',models.length+' server models: '+models.join(', '),'Standardise on one vSAN ReadyNode profile per cluster, or split by model');
  const cpus=[...new Set(hs.map(h=>h.cpuModel).filter(Boolean))];
  if(!cpus.length)set('cpu','unknown','CPU model not in export');else if(cpus.length===1)set('cpu','pass',cpus[0]);else set('cpu','fail',cpus.length+' CPU generations: '+cpus.join(' / '),'Enable EVC at the oldest generation or re-cluster by generation; VCF vLCM images are per cluster');
  /* esxi */
  const vers=[...new Set(hs.map(h=>h.esxVer).filter(Boolean))];
  if(!vers.length)set('esxi','unknown','ESXi version not in export');
  else{const worst=vers.map(verNum).filter(Boolean).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])[0];
    if(!worst)set('esxi','unknown',vers.join(', '));
    else if(worst[0]>=9)set('esxi','pass','ESXi '+vers.join(', ')+': VCF 9 baseline');
    else if(worst[0]===8&&worst[2]>=3)set('esxi','pass','ESXi '+vers.join(', ')+': direct path to VCF 9 (import or upgrade)');
    else if(worst[0]===8)set('esxi','warn','ESXi '+vers.join(', ')+': patch to 8.0 U3 before the VCF 9 upgrade','vLCM to 8.0 U3 first');
    else if(worst[0]===7&&worst[2]>=3)set('esxi','warn','ESXi '+vers.join(', ')+': two-step path (8.0 U3, then VCF 9)','Plan two upgrade windows');
    else set('esxi','fail','ESXi '+vers.join(', ')+': no supported upgrade path to VCF 9','Rebuild hosts on 8.0 U3 or 9.0');}
  const builds=[...new Set(hs.map(h=>h.build).filter(Boolean))];
  if(!builds.length)set('build','unknown','Build not in export');else if(builds.length===1)set('build','pass','Single build '+builds[0]);else set('build','warn',builds.length+' builds: '+builds.join(', '),'Remediate to one vLCM image before import');
  /* memory, cores, nics */
  const mems=hs.map(h=>h.memMiB).filter(x=>x!=null);
  if(!mems.length)set('mem','unknown','Host memory not in export');else{const minGB=Math.min(...mems)/1024;if(minGB>=256)set('mem','pass','Smallest host '+fmtNum(minGB,0)+' GB');else if(minGB>=128)set('mem','warn','Smallest host '+fmtNum(minGB,0)+' GB: fine for a VI domain, tight for a management domain','Use for workload domains; management domain hosts should carry 256 GB or more');else set('mem','fail','Smallest host '+fmtNum(minGB,0)+' GB','Below practical VCF host sizing; refresh or repurpose');}
  const cps=hs.map(h=>h.sockets&&h.cores?h.cores/h.sockets:null).filter(x=>x!=null);
  if(!cps.length)set('cores','unknown','Cores per CPU not in export');else{const minC=Math.min(...cps);if(minC>=16)set('cores','pass','Minimum '+fmtNum(minC,0)+' cores per CPU');else set('cores','warn','Minimum '+fmtNum(minC,0)+' cores per CPU: licensed at the 16-core floor','Prefer high-core-count CPUs at refresh');}
  const nicCounts=hs.map(h=>h.nics!=null?h.nics:(h.nicList.length||null)).filter(x=>x!=null);
  if(!nicCounts.length)set('nics','unknown','NIC count not in export (vHost # NICs, vNIC tab)');
  else{const minN=Math.min(...nicCounts);const speeds=hs.flatMap(h=>h.nicList.map(x=>parseInt(x.speed,10)||0)).filter(x=>x>0);const slow=speeds.length&&Math.max(...speeds)<10000;if(minN<2)set('nics','fail','A host has '+minN+' physical NIC','VCF needs at least two uplinks per host (25 GbE recommended for vSAN ESA)');else if(slow)set('nics','warn','Fastest NIC below 10 GbE','vSAN and NSX overlay need 10 GbE minimum, 25 GbE recommended');else set('nics','pass','Minimum '+minN+' physical NICs per host'+(speeds.length?', up to '+fmtNum(Math.max(...speeds)/1000,0)+' Gb':''));}
  /* switching */
  const sws=new Set();for(const h of hs)for(const pid of h.networks){const pg=m.byId.get(pid);if(pg)sws.add(m.byId.get(pg.sw).type);}for(const h of hs)if(h.vswList.length)sws.add('vss');
  if(!sws.size)set('vds','unknown','No network data for these hosts');else if(sws.has('vss'))set('vds','warn','Standard switches in use','Migrate to a vSphere Distributed Switch before import; VCF manages networking through VDS');else set('vds','pass','All networking on distributed switches');
  /* storage */
  const types=[...new Set(c.datastores.map(id=>(m.byId.get(id).dstype||'').toLowerCase()).filter(Boolean))];
  if(!types.length)set('storage','fail','No datastores mapped to the cluster','Present vSAN, FC VMFS or NFS as principal storage');else if(types.some(t=>t.includes('vsan')))set('storage','pass','vSAN present: '+types.join(', '));else set('storage','pass',types.join(', ')+': supported as principal storage for VI domains (FC VMFS or NFS); management domain needs vSAN');
  /* ha/drs */
  if(c.ha==null&&c.drs==null)set('hadrs','unknown','HA and DRS state not in export');else if(c.ha&&c.drs)set('hadrs','pass','HA and DRS enabled');else set('hadrs','warn','HA '+(c.ha?'on':'off')+', DRS '+(c.drs?'on':'off'),'VCF enables both; confirm admission control sizing');
  /* headroom */
  const u=withM(m,()=>n1mem(c));
  if(u==null)set('headroom','unknown','Host usage not in export');else if(u<70)set('headroom','pass','N-1 memory utilisation '+fmtNum(u,0)+'%');else if(u<85)set('headroom','warn','N-1 memory utilisation '+fmtNum(u,0)+'%: little room for vSAN ESA memory overhead and NSX Edge VMs','Plan capacity before migration');else set('headroom','fail','N-1 memory utilisation '+fmtNum(u,0)+'%','Add hosts or move workloads before migration');
  /* vm hw */
  const hwn=c.vms.map(id=>m.byId.get(id).hwn).filter(x=>x!=null);
  if(!hwn.length)set('vmhw','unknown','No VM hardware versions');else{const old=hwn.filter(x=>x<10).length;if(old)set('vmhw','warn',old+' VMs below hardware version 10','Upgrade compatibility before the host upgrade');else set('vmhw','pass','All VMs at hardware version 10 or later');}
  /* vcenter */
  const vv=verNum(m.vc.version);
  if(!vv)set('vc','unknown','vCenter version not in export');else if(vv[0]>=9||(vv[0]===8&&vv[2]>=3))set('vc','pass','vCenter '+m.vc.version);else if(vv[0]===8)set('vc','warn','vCenter '+m.vc.version+': upgrade to 8.0 U3 first','Upgrade vCenter before hosts');else set('vc','warn','vCenter '+m.vc.version+': two-step path','Upgrade to 8.0 U3, then VCF 9');
  /* score */
  let got=0,tot=0;const blockers=[],warns=[];
  for(const ch of VCF_CHECKS){const r=R[ch.id];if(!r||r.s==='unknown')continue;tot+=ch.w;if(r.s==='pass')got+=ch.w;else if(r.s==='warn'){got+=ch.w*0.5;warns.push(ch);}else blockers.push(ch);}
  const score=tot?Math.round(got/tot*100):null;
  const band=score==null?'Unknown':score>=80&&!blockers.length?'Ready':score>=60?'Ready with remediation':'Not ready';
  const cls=band==='Ready'?'ok':band==='Ready with remediation'?'warn':band==='Unknown'?'fg-muted':'crit';
  /* domain proposal */
  const mgmtName=/mgmt|management|infra|core/i.test(c.name)||c.vms.some(id=>/vcsa|vcenter|nsx|sddc/i.test(m.byId.get(id).name));
  let domain;if(n<3)domain='Merge into an adjacent domain';else if(mgmtName&&n>=4)domain='Management domain candidate';else domain='VI workload domain';
  return {checks:R,score,band,cls,blockers,warns,domain,hosts:n};
}
function vcfAll(){const out=[];for(const m of FLEET.models)for(const c of m.clusters){out.push({m,c,a:vcfAssess(m,c)});}return out;}
const vcfIcon=s=>s==='pass'?'<svg class="ic st-ok"><use href="#i-ok"/></svg>':s==='warn'?'<svg class="ic st-warn"><use href="#i-warn"/></svg>':s==='fail'?'<svg class="ic st-crit"><use href="#i-crit"/></svg>':'<span class="unk" title="Not in export">?</span>';
const vcfOpen=new Set();
function fleetVcf(sub){
  const rows=vcfAll();if(!rows.length)return fleetOverview();
  if(sub&&FLEET.byId.has(sub))vcfOpen.add(sub);
  const bands={'Ready':[],'Ready with remediation':[],'Not ready':[],'Unknown':[]};rows.forEach(r=>bands[r.a.band].push(r));
  const blockCount=new Map();for(const r of rows){for(const ch of r.a.blockers)blockCount.set(ch.label,(blockCount.get(ch.label)||0)+1);for(const ch of r.a.warns)blockCount.set(ch.label+' (warning)',(blockCount.get(ch.label+' (warning)')||0)+1);}
  const topBlock=[...blockCount].sort((a,b)=>b[1]-a[1]).slice(0,6);
  let h='<div class="fleet"><p class="lead">Each cluster checked against VMware Cloud Foundation 9 prerequisites using what RVTools exports: host count and sizing, hardware and CPU homogeneity, ESXi and vCenter upgrade path, build consistency, uplinks, distributed switching, principal storage, HA/DRS, failover headroom and VM hardware versions. Unknown checks (data not in the export) are excluded from the score rather than assumed.</p>';
  h+='<div class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">'+[['Ready','ok'],['Ready with remediation','warn'],['Not ready','crit']].map(([b,cls])=>'<div class="tile static"><b class="st-'+cls+'">'+bands[b].length+'</b><span>'+b+'</span><small>'+bands[b].reduce((a,r)=>a+r.a.hosts,0)+' hosts · '+bands[b].reduce((a,r)=>a+r.c.vms.length,0)+' VMs</small></div>').join('')+'<div class="tile static"><b>'+rows.length+'</b><span>Clusters assessed</span><small>'+FLEET.models.length+' vCenters</small></div></div>';
  h+='<div class="cards" style="margin-bottom:16px">'+card('Most common gaps',topBlock.length?'<ol class="toplist">'+topBlock.map(([l,n])=>'<li><span class="dim" style="width:28px">'+n+'</span><span>'+esc(l)+'</span></li>').join('')+'</ol>':none('No gaps found'))+card('Proposed domain design','<table class="hw"><tr><td style="font-weight:600">vCenter</td><td style="font-weight:600;color:var(--fg-muted)">Proposal</td></tr>'+FLEET.models.map(m=>{const cs=rows.filter(r=>r.m===m);const mg=cs.filter(r=>r.a.domain.startsWith('Management'));const wl=cs.filter(r=>r.a.domain.startsWith('VI'));const merge=cs.filter(r=>r.a.domain.startsWith('Merge'));return '<tr><td>'+vcSwatch(m)+esc(m.vc.name)+'</td><td>'+(mg.length?'Management domain on '+mg.map(r=>esc(r.c.name)).join(', ')+'; ':'<span class="st-warn">No management-domain candidate (4+ hosts, 256 GB); add or designate one</span>; ')+(wl.length?wl.length+' VI workload domain'+(wl.length===1?'':'s')+' ('+wl.map(r=>esc(r.c.name)).join(', ')+')':'')+(merge.length?'; merge '+merge.map(r=>esc(r.c.name)).join(', '):'')+'</td></tr>';}).join('')+'</table>','w2')+'</div>';
  h+='<div class="dgw"><div class="dgs"><table class="dg vcf"><thead><tr><th>Cluster</th><th>vCenter</th><th class="num">Hosts</th><th>Score</th><th>Proposed domain</th>'+VCF_CHECKS.map(ch=>'<th class="chk" title="'+esc(ch.label)+'">'+esc(ch.s)+'</th>').join('')+'<th></th></tr></thead><tbody>';
  rows.sort((a,b)=>(a.a.score==null?-1:a.a.score)-(b.a.score==null?-1:b.a.score));
  for(const r of rows){const open=vcfOpen.has(r.c.id);
    h+='<tr><td>'+link(r.c)+'</td><td>'+vcSwatch(r.m)+esc(r.m.vc.name.split('.')[0])+'</td><td class="num">'+r.a.hosts+'</td><td><span class="st st-'+r.a.cls+'" style="font-weight:600">'+(r.a.score==null?'--':r.a.score)+'</span> <span class="dim" style="font-size:11px">'+esc(r.a.band)+'</span></td><td>'+esc(r.a.domain)+'</td>'+VCF_CHECKS.map(ch=>{const x=r.a.checks[ch.id];return '<td class="chk" title="'+esc(ch.label+': '+(x?x.obs:'not assessed'))+'">'+vcfIcon(x?x.s:'unknown')+'</td>';}).join('')+'<td><span class="lnk" data-vcfd="'+r.c.id+'">'+(open?'Hide':'Details')+'</span></td></tr>';
    if(open)h+='<tr class="vcfd"><td colspan="'+(6+VCF_CHECKS.length)+'"><table class="hw vcfdt">'+VCF_CHECKS.map(ch=>{const x=r.a.checks[ch.id]||{s:'unknown',obs:'Not assessed'};return '<tr><td style="width:200px">'+vcfIcon(x.s)+' '+esc(ch.label)+'</td><td>'+esc(x.obs)+(x.act?'<div class="sub">Action: '+esc(x.act)+'</div>':'')+'</td></tr>';}).join('')+'</table></td></tr>';}
  h+='</tbody></table></div><div class="dgf"><span>'+rows.length+' clusters</span><span class="lnk" data-vcfexp="1">Export readiness (CSV)</span></div></div>';
  h+='<p class="note" style="margin-top:12px">Scoring: pass counts fully, warning counts half, fail counts zero, weighted (host count, hardware, CPU generation, ESXi version and distributed switching carry double weight). Ready needs 80 or more with no failing check. Checks RVTools cannot see (vSAN ReadyNode certification, firmware and driver baselines, NSX design, DNS and NTP for the SDDC, licence entitlement) still need the VCF planning and preparation workbook.</p>';
  return h+'</div>';
}
function vcfCard(m,c){
  const a=vcfAssess(m,c);const gaps=[...a.blockers.map(ch=>({ch,s:'fail'})),...a.warns.map(ch=>({ch,s:'warn'}))].slice(0,4);
  return card('VCF readiness','<div class="dqh">'+scoreRing(a.score==null?0:a.score,a.cls==='fg-muted'?'fg-muted':a.cls,52)+'<div><b class="st-'+a.cls+'">'+esc(a.band)+'</b><div class="dim">'+esc(a.domain)+'</div></div></div>'+(gaps.length?'<ul class="dqissues">'+gaps.map(g=>'<li>'+vcfIcon(g.s)+esc(g.ch.label)+': '+esc(a.checks[g.ch.id].obs)+'</li>').join('')+'</ul>':'<div class="none">All assessable prerequisites met</div>')+'<div class="foot"><a href="#fleet.vcf.'+c.id+'">Full check list</a></div>');
}
function exportVcf(){const q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;const lines=[['vCenter','Cluster','Hosts','VMs','Score','Band','Proposed domain',...VCF_CHECKS.map(c=>c.label),...VCF_CHECKS.map(c=>c.label+' detail')].map(q).join(',')];for(const r of vcfAll())lines.push([r.m.vc.name,r.c.name,r.a.hosts,r.c.vms.length,r.a.score==null?'':r.a.score,r.a.band,r.a.domain,...VCF_CHECKS.map(c=>(r.a.checks[c.id]||{s:'unknown'}).s),...VCF_CHECKS.map(c=>(r.a.checks[c.id]||{obs:''}).obs)].map(x=>q(String(x))).join(','));copyText(lines.join('\r\n'),'Copied VCF readiness as CSV');}
function vcfExecCard(){const rows=vcfAll();if(!rows.length)return '';const n=b=>rows.filter(r=>r.a.band===b).length;return card('VCF 9 readiness',kv([['Ready','<span class="st-ok">'+n('Ready')+' cluster'+(n('Ready')===1?'':'s')+'</span>'],['Ready with remediation','<span class="st-warn">'+n('Ready with remediation')+'</span>'],['Not ready','<span class="st-crit">'+n('Not ready')+'</span>'],['Management domain candidates',rows.filter(r=>r.a.domain.startsWith('Management')).length]])+'<div class="foot"><a href="#fleet.vcf">Readiness detail and domain proposal</a></div>');}
