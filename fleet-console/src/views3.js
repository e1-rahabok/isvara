/* ---------- Estate Insights views ---------- */
const sevPill=s=>{const m={crit:['i-crit','st-crit'],warn:['i-warn','st-warn'],info:['i-ok','st-info'],opp:['i-ok','st-opp']}[s];return '<span class="sev '+m[1]+'"><svg class="ic" style="color:currentColor"><use href="#'+m[0]+'"/></svg>'+SEVS[s]+'</span>';};
const insState={cat:'all',sev:'all',open:new Set()};
function sevCounts(list){const c={crit:0,warn:0,info:0,opp:0};for(const x of list)c[(x.f||x).sev]++;return c;}
const EXAMPLE_RULE='Example rule of this demo, not Agent E2\'s knowledge';
function findingCard(f,hit,scoped){
  const objs=hit||f.objs;const open=insState.open.has(f.id);
  const list=objs.slice(0,open?objs.length:0);
  return '<details class="finding" id="'+f.id+'" '+(open?'open':'')+' data-f="'+f.id+'"><summary><span class="fs">'+sevPill(f.sev)+'</span><span class="ft">'+esc(f.title)+'</span><span class="fc">'+esc(CATS[f.cat])+'</span><span class="xmark">'+EXAMPLE_RULE+'</span><span class="fn">'+(scoped&&hit.length!==f.objs.length?hit.length+' of '+f.objs.length:objs.length)+' object'+(objs.length===1?'':'s')+'</span></summary><div class="fb"><dl class="kv"><dt>Observed</dt><dd>'+esc(f.obs||'')+'</dd><dt>Why it matters</dt><dd>'+esc(f.why||'')+'</dd><dt>Recommended action</dt><dd>'+esc(f.action||'')+'</dd>'+(f.impact?'<dt>Impact</dt><dd>'+esc(f.impact)+'</dd>':'')+'</dl><div class="fobjs"><div class="g">Affected objects</div><div class="chips">'+objs.slice(0,40).map(id=>{const o=M.byId.get(id);return '<a class="chip olink" href="#'+id+'" data-id="'+id+'">'+ico(o)+esc(o.name)+'</a>';}).join('')+(objs.length>40?'<span class="chip dim">and '+(objs.length-40)+' more (use Export)</span>':'')+'</div><div style="margin-top:8px"><span class="lnk" data-fexp="'+f.id+'">Export affected objects (CSV)</span></div></div></div></details>';
}
function insightsPage(sub){
  const F=M.findings;const c=sevCounts(F);
  const reclaim=F.filter(f=>f.impact&&/reclaimable/.test(f.impact));
  const affected=new Set(F.flatMap(f=>f.objs)).size;
  if(sub&&/^(c\d+_)?f-\d+$/.test(sub)){insState.open.add(sub);insState.cat='all';insState.sev='all';}
  let h='<div class="ins"><p class="lead">Findings computed from '+esc(M.meta.sourceFile)+' against vSphere design guidance and vendor support dates. Reference date: '+esc(M.meta.created||'today (the export has no timestamp)')+'. Point-in-time data: confirm utilisation findings against peak metrics before acting.'+' Every rule here is an example rule of this demo, not Agent E2\'s knowledge.'+'</p>';
  h+='<div class="tiles">'+[['crit','Critical','Fix now'],['warn','Warning','Correct soon'],['opp','Opportunity','Optimise'],['info','Info','Review']].map(([k,l,s])=>'<button type="button" class="tile '+(insState.sev===k?'on':'')+'" data-isev="'+k+'"><b class="st-'+k+'">'+c[k]+'</b><span>'+l+'</span><small>'+s+'</small></button>').join('')+'<div class="tile static"><b>'+affected.toLocaleString()+'</b><span>Objects affected</span><small>of '+M.byId.size.toLocaleString()+' in inventory</small></div><div class="tile static"><b>'+reclaim.length+'</b><span>Reclaim findings</span><small>'+esc(reclaim.map(f=>f.impact.replace(' reclaimable','')).slice(0,3).join(', ')||'none')+'</small></div></div>';
  h+='<div class="catbar"><button type="button" class="cchip '+(insState.cat==='all'?'on':'')+'" data-icat="all">All categories</button>'+Object.keys(CATS).map(k=>{const n=F.filter(f=>f.cat===k).length;return n?'<button type="button" class="cchip '+(insState.cat===k?'on':'')+'" data-icat="'+k+'">'+esc(CATS[k])+' <span>'+n+'</span></button>':'';}).join('')+'<span class="lnk" style="margin-left:auto" data-fexpall="1">Export all findings (CSV)</span></div>';
  const list=F.filter(f=>(insState.cat==='all'||f.cat===insState.cat)&&(insState.sev==='all'||f.sev===insState.sev));
  h+='<div class="flist">'+(list.length?list.map(f=>findingCard(f)).join(''):'<div class="panel"><div class="empty"><b>No findings in this view</b></div></div>')+'</div>';
  h+='<details class="rulebook"><summary>Rule book (example rules of this demo, not Agent E2\'s knowledge): what is checked and where the data comes from</summary><table class="hw"><tr><td style="font-weight:600">Check</td><td style="font-weight:600;color:var(--fg-muted)">Threshold and source</td></tr>'+[
    ['N-1 cluster headroom','Host memory and CPU usage % (vHost) summed per cluster versus capacity minus the largest host; critical above 100%, warning above 85%'],
    ['HA / DRS state','vCluster HA enabled, DRS enabled, DRS default VM behaviour'],
    ['Cluster shape','Host count per cluster (vHost); single datastore per cluster (vDatastore cluster name and vDisk paths)'],
    ['Host homogeneity','CPU model, vendor and model, ESXi build, memory size per cluster (vHost)'],
    ['Overcommit','vCPUs per core above 4:1; vRAM above 125% of host memory (vHost)'],
    ['Host load','Memory usage above 80%, CPU usage above 70% at export time (vHost)'],
    ['Consolidation','Hosts needed at 70% target utilisation plus one, versus hosts present'],
    ['Per-core licensing','Cores per CPU below 16 (vHost)'],
    ['Datastore capacity','Used above 75% / 85%; provisioned above 150% of capacity (vDatastore)'],
    ['Thick disks, powered-off VMs, oversized partitions','vDisk Thin flag; vInfo power state and provisioned space; vPartition usage below 10% on 100 GB+ volumes'],
    ['Snapshots','vSnapshot date older than 7 days (warning above 30 days) and total size'],
    ['Guest partitions','vPartition consumed above 90% / 95%'],
    ['Network adapters','vNetwork adapter type E1000/E1000e; disconnected adapters on powered-on VMs; vCD connected devices'],
    ['Firmware and Secure Boot','vInfo Firmware and EFI Secure boot'],
    ['Hardware version and Tools','vInfo HW version against host support; vTools status and build spread'],
    ['Guest OS support','vInfo OS according to VMware Tools against vendor end-of-support dates (Microsoft, Red Hat, CentOS, Oracle, SUSE, Canonical, Debian)'],
    ['ESXi support','vHost ESX version against VMware end of general support dates'],
    ['Hygiene','CBT disabled, consolidation needed, folder name mismatch, NTP, certificates, maintenance mode, missing guest identity']
  ].map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table></details>'+'</div>';
  return h;
}
function insightsCard(o){
  const list=findingsFor(o);const c=sevCounts(list);
  if(!list.length)return card('Insights','<div class="none">No findings for this object'+(o.type==='vm'?'':' or its children')+'.</div>'+'<div class="foot"><a href="#insights">Estate Insights</a></div>');
  const top=list.slice(0,5);
  return card('Insights','<div class="sevrow">'+['crit','warn','opp','info'].filter(k=>c[k]).map(k=>'<span class="sev st-'+k+'"><svg class="ic" style="color:currentColor"><use href="#'+(k==='crit'?'i-crit':k==='warn'?'i-warn':'i-ok')+'"/></svg>'+c[k]+' '+(c[k]===1?SEVS[k]:{crit:'Critical',warn:'Warnings',opp:'Opportunities',info:'Info'}[k])+'</span>').join('')+'</div><ul class="flinks">'+top.map(x=>'<li>'+sevPill(x.f.sev)+'<a href="#insights.'+x.f.id+'" class="ftitle">'+esc(x.f.title)+'</a>'+(o.type!=='vm'&&x.hit.length!==x.f.objs.length?'<span class="dim">'+x.hit.length+' here</span>':'')+'</li>').join('')+'</ul>'+(list.length>top.length?'<div class="foot"><a href="#'+o.id+'.monitor.findings">All '+list.length+' findings in Monitor</a></div>':'<div class="foot"><a href="#'+o.id+'.monitor.findings">Open in Monitor</a></div>'));
}
function findingsPanel(o){
  const list=findingsFor(o);
  let h='<div class="panel"><h2>Findings for '+esc(o.name)+'</h2>';
  if(!list.length)return h+'<div class="empty"><b>No findings</b>Nothing in the rule book applies to this object'+(o.type==='vm'?'':' or its children')+'.</div></div>';
  const c=sevCounts(list);
  h+='<div class="sevrow" style="margin-bottom:12px">'+['crit','warn','opp','info'].filter(k=>c[k]).map(k=>'<span class="sev st-'+k+'"><svg class="ic" style="color:currentColor"><use href="#'+(k==='crit'?'i-crit':k==='warn'?'i-warn':'i-ok')+'"/></svg>'+c[k]+' '+SEVS[k]+'</span>').join('')+'</div>';
  h+='<div class="flist">'+list.map(x=>findingCard(x.f,x.hit,true)).join('')+'</div></div>';
  return h;
}
function insightsStrip(){
  return grid('strip-ins',[{t:'Severity'},{t:'Finding'},{t:'Category'},{t:'Objects',num:1},{t:'Impact'}],M.findings.map(f=>[C(SEV_RANK[f.sev],sevPill(f.sev),SEVS[f.sev]),C(f.title,'<a href="#insights.'+f.id+'">'+esc(f.title)+'</a>',f.title),C(CATS[f.cat]),C(f.objs.length),C(f.impact)]),{sort:0});
}
function exportFinding(fid){const f=M.findings.find(x=>x.id===fid);if(!f)return;const q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;const lines=['Object,Type,Finding,Severity,Category,Action'];for(const id of f.objs){const o=M.byId.get(id);lines.push([o.name,TYPENAME[o.type]||o.type,f.title,SEVS[f.sev],CATS[f.cat],f.action].map(x=>q(String(x||''))).join(','));}copyText(lines.join('\r\n'),'Copied '+f.objs.length+' objects to the clipboard as CSV');}
function exportAllFindings(){const q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;const lines=['Severity,Category,Finding,Objects,Observed,Why it matters,Recommended action,Impact,Affected'];for(const f of M.findings)lines.push([SEVS[f.sev],CATS[f.cat],f.title,f.objs.length,f.obs,f.why,f.action,f.impact||'',f.objs.map(id=>M.byId.get(id).name).join('; ')].map(x=>q(String(x||''))).join(','));copyText(lines.join('\r\n'),'Copied '+M.findings.length+' findings to the clipboard as CSV');}
