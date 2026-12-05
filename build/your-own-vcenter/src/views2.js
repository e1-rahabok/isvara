/* ---------- Datagrid ---------- */
const PAGE=50;
const gridState={};
function grid(key,cols,rows,opts){
  opts=opts||{};
  const st=gridState[key]||(gridState[key]={sort:opts.sort||0,dir:1,q:'',page:0});
  let data=rows;
  if(st.q){const q=st.q.toLowerCase();data=rows.filter(r=>r.some(c=>String(c.s==null?(c.v==null?'':c.v):c.s).toLowerCase().includes(q)));}
  if(st.sort>=0&&cols[st.sort]){const i=st.sort,d=st.dir;const coll=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});data=data.slice().sort((a,b)=>{const x=a[i].v,y=b[i].v;if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;if(typeof x==='number'&&typeof y==='number')return (x-y)*d;return coll.compare(String(x),String(y))*d;});}
  const total=data.length,pages=Math.max(1,Math.ceil(total/PAGE));if(st.page>=pages)st.page=pages-1;
  const slice=data.slice(st.page*PAGE,st.page*PAGE+PAGE);
  let h='<div class="dgw" data-grid="'+esc(key)+'"><div class="dgt">'+(opts.title?'<b>'+esc(opts.title)+'</b>':'')+'<span class="cnt">'+total.toLocaleString()+' item'+(total===1?'':'s')+(total!==rows.length?' (filtered from '+rows.length.toLocaleString()+')':'')+'</span><input type="search" placeholder="Filter" value="'+esc(st.q)+'" aria-label="Filter list" data-gq="'+esc(key)+'"></div>';
  h+='<div class="dgs"><table class="dg"><thead><tr>'+cols.map((c,i)=>'<th data-gs="'+i+'" class="'+(c.num?'num':'')+'">'+esc(c.t)+(st.sort===i?'<span class="sa">'+(st.dir>0?'&#9650;':'&#9660;')+'</span>':'')+'</th>').join('')+'</tr></thead><tbody>';
  if(!slice.length)h+='<tr><td colspan="'+cols.length+'"><div class="empty"><b>'+esc(opts.emptyTitle||'No items')+'</b>'+esc(opts.empty||'')+'</div></td></tr>';
  for(const r of slice){h+='<tr>'+r.map((c,i)=>'<td class="'+(cols[i].num?'num':'')+'"'+(c.s!=null&&!c.h?' title="'+esc(c.s)+'"':'')+'>'+(c.h!=null?c.h:esc(c.v==null?'--':c.v))+'</td>').join('')+'</tr>';}
  h+='</tbody></table></div><div class="dgf"><span>'+(total?(st.page*PAGE+1)+' - '+Math.min(total,(st.page+1)*PAGE)+' of '+total.toLocaleString()+' items':'0 items')+'</span><span class="lnk" data-gexp="'+esc(key)+'">Export</span><span class="pg"><button type="button" data-gp="-1" '+(st.page===0?'disabled':'')+' aria-label="Previous page">&lsaquo;</button><span>'+(st.page+1)+' / '+pages+'</span><button type="button" data-gp="1" '+(st.page>=pages-1?'disabled':'')+' aria-label="Next page">&rsaquo;</button></span></div></div>';
  gridState[key].cols=cols;gridState[key].data=data;
  return h;
}
const C=(v,h,s)=>({v,h,s});
const nameCell=o=>C(o.name,ilink(o),o.name);
const statusCell=o=>C(o.status==='crit'?2:(o.status==='warn'?1:0),statusPill(o),o.status);

/* ---------- Object lists ---------- */
const VM_COLS=[{t:'Name'},{t:'State'},{t:'Status'},{t:'Provisioned Space',num:1},{t:'Used Space',num:1},{t:'Host CPU',num:1},{t:'Host Mem',num:1},{t:'Guest OS'},{t:'Host'}];
const vmRow=v=>{const host=v.host?M.byId.get(v.host):null;return [nameCell(v),C(powerText(v)),statusCell(v),C(v.provMiB,esc(fmtMiB(v.provMiB)||'--')),C(v.usedMiB,esc(fmtMiB(v.usedMiB)||'--')),C(v.cpuUsedMhz,esc(v.cpuUsedMhz!=null?fmtNum(v.cpuUsedMhz,0)+' MHz':'--')),C(v.memConsumed,esc(v.memConsumed!=null?fmtNum(v.memConsumed,0)+' MB':'--')),C(v.os),C(host?host.name:v.hostName,host?link(host):esc(v.hostName||'--'),host?host.name:v.hostName)];};
const HOST_COLS=[{t:'Name'},{t:'State'},{t:'Status'},{t:'Cluster'},{t:'Consumed CPU %',num:1},{t:'Consumed Memory %',num:1},{t:'HA State'},{t:'Uptime'},{t:'ESXi Version'}];
const hostRow=h=>{const cl=h.cluster?M.byId.get(h.cluster):null;const ha=cl&&cl.ha?(cl.hosts[0]===h.id?'Running (Primary)':'Running (Secondary)'):'N/A';return [nameCell(h),C(h.maint?'Maintenance Mode':'Connected'),statusCell(h),C(cl?cl.name:null,cl?link(cl):DASH,cl?cl.name:''),C(h.cpuPct,esc(fmtPct(h.cpuPct)||'--')),C(h.memPct,esc(fmtPct(h.memPct)||'--')),C(ha),C(h.boot?'Since '+h.boot:null),C(h.esxVer?h.esxVer+(h.build?' build '+h.build:''):h.esx)];};
const CL_COLS=[{t:'Name'},{t:'Status'},{t:'Hosts',num:1},{t:'VMs',num:1},{t:'Total CPU',num:1},{t:'Total Memory',num:1},{t:'vSphere HA'},{t:'vSphere DRS'},{t:'Datacenter'}];
const clRow=c=>[nameCell(c),statusCell(c),C(c.hosts.length),C(c.vms.length),C(c.cap.cpuK?c.cap.cpuGhz:null,esc(c.cap.cpuK?fmtGhz(c.cap.cpuGhz):'--')),C(c.cap.memK?c.cap.memMiB:null,esc(c.cap.memK?fmtMiB(c.cap.memMiB):'--')),C(c.ha==null?null:(c.ha?'On':'Off')),C(c.drs==null?null:(c.drs?'On':'Off')),C(M.byId.get(c.dc)?M.byId.get(c.dc).name:null,link(M.byId.get(c.dc)))];
const DS_COLS=[{t:'Name'},{t:'Status'},{t:'Type'},{t:'Datastore Cluster'},{t:'Capacity',num:1},{t:'Free',num:1},{t:'Used %',num:1},{t:'VMs',num:1},{t:'Hosts',num:1}];
const dsRow=d=>[nameCell(d),statusCell(d),C(d.dstype),C(null),C(d.capMiB,esc(fmtMiB(d.capMiB)||'--')),C(d.freeMiB,esc(fmtMiB(d.freeMiB)||'--')),C(d.capMiB&&d.usedMiB!=null?d.usedMiB/d.capMiB*100:null,esc(d.capMiB&&d.usedMiB!=null?fmtPct(d.usedMiB/d.capMiB*100):'--')),C(d.vms.length),C(d.hosts.length)];
const NW_COLS=[{t:'Name'},{t:'Type'},{t:'Network Protocol Profile'},{t:'VMs',num:1},{t:'Hosts',num:1},{t:'VLAN'},{t:'Switch'}];
const nwRow=p=>{const sw=M.byId.get(p.sw);return [nameCell(p),C(p.type==='pg'?'Distributed port group':'Standard network'),C(null),C(p.vms.length),C(p.hosts.length),C(p.vlan!=null?'VLAN access: '+p.vlan:(p.vlanText||'--')),C(sw?sw.name:null,sw?link(sw):DASH,sw?sw.name:'')];};
const DC_COLS=[{t:'Name'},{t:'Hosts',num:1},{t:'VMs',num:1},{t:'Clusters',num:1},{t:'Networks',num:1},{t:'Datastores',num:1}];
const dcRow=d=>[nameCell(d),C(d.hosts.length),C(d.vms.length),C(d.clusters.length),C(d.portgroups.length+d.switches.reduce((a,id)=>a+M.byId.get(id).portgroups.length,0)),C(d.datastores.length)];
const SW_COLS=[{t:'Name'},{t:'Type'},{t:'Version'},{t:'Port Groups',num:1},{t:'Hosts',num:1},{t:'VMs',num:1}];
const swRow=s=>[nameCell(s),C(s.type==='dvs'?'Distributed switch':'Standard switch'),C(s.version),C(s.portgroups.length),C(s.hosts.length),C(s.vms.length)];
const FOLDER_COLS=[{t:'Name'},{t:'Type'},{t:'VMs',num:1},{t:'Datacenter'}];
const folderRow=f=>[nameCell(f),C('VM folder'),C(folderVMs(f).length),C(M.byId.get(f.dc).name,link(M.byId.get(f.dc)))];
const ids2=(ids,fn)=>ids.map(id=>fn(M.byId.get(id)));

function vmsOf(o){switch(o.type){case 'vc':return M.vms.map(v=>v.id);case 'dc':return o.vms;case 'cluster':return o.vms;case 'host':return o.vms;case 'ds':return o.vms;case 'pg':case 'net':return o.vms;case 'dvs':case 'vss':return o.vms;case 'folder':return folderVMs(o);case 'rp':return o.vms;default:return [];}}
function hostsOf(o){switch(o.type){case 'vc':return M.hosts.map(h=>h.id);case 'dc':return o.hosts;case 'cluster':return o.hosts;case 'ds':return o.hosts;case 'pg':case 'net':case 'dvs':case 'vss':return o.hosts;case 'vm':return o.host?[o.host]:[];default:return [];}}
function dssOf(o){switch(o.type){case 'vc':return M.datastores.map(d=>d.id);case 'dc':return o.datastores;case 'cluster':return o.datastores;case 'host':return o.datastores;case 'vm':return o.datastores;default:return [];}}
function nwsOf(o){switch(o.type){case 'vc':return M.portgroups.map(p=>p.id);case 'dc':return M.portgroups.filter(p=>p.dc===o.id).map(p=>p.id);case 'cluster':{const s=new Set();for(const h of o.hosts)M.byId.get(h).networks.forEach(n=>s.add(n));return [...s];}case 'host':return o.networks;case 'vm':return o.networks;case 'dvs':case 'vss':return o.portgroups;default:return [];}}

/* ---------- Tabs per object type ---------- */
const TABS={
  vc:['Summary','Monitor','Configure','Permissions','Datacenters','Hosts & Clusters','VMs','Datastores','Networks','Linked vCenter Server Systems','Extensions','Updates'],
  dc:['Summary','Monitor','Configure','Permissions','Hosts & Clusters','VMs','Datastores','Networks','Updates'],
  cluster:['Summary','Monitor','Configure','Permissions','Hosts','VMs','Datastores','Networks','Updates'],
  host:['Summary','Monitor','Configure','Permissions','VMs','Resource Pools','Datastores','Networks','Updates'],
  vm:['Summary','Monitor','Configure','Permissions','Datastores','Networks','Snapshots','Updates'],
  ds:['Summary','Monitor','Configure','Permissions','Files','Hosts','VMs'],
  pg:['Summary','Monitor','Configure','Permissions','Ports','Hosts','VMs'],
  net:['Summary','Monitor','Configure','Permissions','Hosts','VMs'],
  dvs:['Summary','Monitor','Configure','Permissions','Ports','Hosts','VMs','Networks'],
  vss:['Summary','Monitor','Configure','Permissions','Hosts','VMs','Networks'],
  folder:['Summary','Monitor','Configure','Permissions','VMs','Updates'],
  rp:['Summary','Monitor','Configure','Permissions','Resource Pools','VMs']
};
const tabKey=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function renderTab(o,tab,sub){
  const key=tabKey(tab);
  switch(key){
    case 'summary':{const h=(SUMMARY[o.type]||summaryFolder)(o);const mark='<div class="cards" style="margin-top:16px">';const extra=insightsCard(o)+(o.type==='vc'?changesCard(M)+dqCard(M):'')+(o.type==='cluster'?vcfCard(M,o):'');return h.includes(mark)?h.replace(mark,mark+extra):h+'<div class="cards" style="margin-top:16px">'+extra+'</div>';}
    case 'monitor':return monitorPage(o,sub);
    case 'configure':return configurePage(o,sub);
    case 'permissions':return permissionsPage(o);
    case 'vms':return grid('vms:'+o.id,VM_COLS,ids2(vmsOf(o),vmRow),{empty:'No virtual machines on this object.'});
    case 'hosts':return grid('hosts:'+o.id,HOST_COLS,ids2(hostsOf(o),hostRow));
    case 'hosts-clusters':return '<div style="display:grid;gap:16px">'+grid('cl:'+o.id,CL_COLS,ids2(o.type==='vc'?M.clusters.map(c=>c.id):o.clusters,clRow),{title:'Clusters'})+grid('hosts:'+o.id,HOST_COLS,ids2(hostsOf(o),hostRow),{title:'Hosts'})+'</div>';
    case 'datastores':return grid('ds:'+o.id,DS_COLS,ids2(dssOf(o),dsRow),{empty:'No datastores on this object.'});
    case 'networks':return grid('nw:'+o.id,NW_COLS,ids2(nwsOf(o),nwRow),{empty:'No networks on this object.'});
    case 'datacenters':return grid('dc:'+o.id,DC_COLS,M.dcs.map(dcRow));
    case 'snapshots':return snapshotsPage(o);
    case 'files':return filesPage(o);
    case 'ports':return portsPage(o);
    case 'resource-pools':{const rps=M.rps.filter(r=>o.type==='host'?(r.cluster===o.cluster):true);return rps.length?grid('rp:'+o.id,[{t:'Name'},{t:'Status'},{t:'VMs',num:1},{t:'Path'}],rps.map(r=>[nameCell(r),C(r.status),C(r.vms.length),C(r.path)])):'<div class="panel"><div class="empty"><b>No resource pools</b>All VMs run in the root resource pool (Resources).</div></div>';}
    case 'linked-vcenter-server-systems':return '<div class="panel"><div class="empty"><b>No linked vCenter Server systems</b>This vCenter Server is not part of an Enhanced Linked Mode group.</div></div>';
    case 'extensions':return '<div class="panel">'+grid('ext',[{t:'Name'},{t:'Version'},{t:'Vendor'},{t:'Description'}],[['vSphere Lifecycle Manager',M.vc.version,'VMware, Inc.','Image and baseline management'],['vSphere Client',M.vc.version,'VMware, Inc.','HTML5 client'],['VMware vSphere Update Manager Extension',M.vc.version,'VMware, Inc.','Patch and upgrade management']].map(r=>r.map(x=>C(x))))+'</div>';
    case 'updates':return updatesPage(o);
    default:return '<div class="panel"><div class="empty"><b>'+esc(tab)+'</b>Not represented in an RVTools export.</div></div>';
  }
}

/* ---------- Monitor ---------- */
const MONITOR_NAV={
  default:[['Issues and Alarms',['All Issues','Triggered Alarms']],['Performance',['Overview','Advanced']],['Tasks and Events',['Tasks','Events']],['Utilization',['Utilization']]],
  vm:[['Issues and Alarms',['All Issues','Triggered Alarms']],['Performance',['Overview','Advanced']],['Tasks and Events',['Tasks','Events']],['Utilization',['Utilization']],['Guest OS',['Guest OS Partitions']]],
  ds:[['Issues and Alarms',['All Issues','Triggered Alarms']],['Performance',['Overview','Advanced']],['Tasks and Events',['Tasks','Events']],['Storage',['Storage Reports']]],
  pg:[['Issues and Alarms',['All Issues','Triggered Alarms']],['Tasks and Events',['Tasks','Events']]],
  vc:[['Issues and Alarms',['All Issues','Triggered Alarms']],['Tasks and Events',['Tasks','Events','Sessions']],['vCenter Server',['System Logs','Security']]]
};
function sideNav(groups,sub,prefix){groups=groups.map(g=>g);const cur=sub||tabKey(groups[0][1][0]);let h='<div class="snav">';for(const [g,items] of groups){h+='<div class="g">'+esc(g)+'</div>';for(const it of items){const k=tabKey(it);h+='<button type="button" data-sub="'+k+'" class="'+(k===cur?'on':'')+'">'+esc(it)+'</button>';}}return {html:h+'</div>',cur};}
function alarmsGrid(key,alarms){return grid(key,[{t:'Object'},{t:'Severity'},{t:'Name'},{t:'Triggered'},{t:'Acknowledged'},{t:'Details'}],alarms.map(a=>{const o=M.byId.get(a.obj);return [nameCell(o),C(a.sev==='crit'?2:1,a.sev==='crit'?'<span class="st st-crit"><svg class="ic" style="color:currentColor"><use href="#i-crit"/></svg>Critical</span>':'<span class="st st-warn"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>Warning</span>',a.sev),C(a.name),C(M.meta.created||'At export time'),C('No'),C(a.detail)];}),{empty:'No triggered alarms on this object.',emptyTitle:'No items'});}
function alarmsOf(o){const ids=new Set([o.id]);if(o.type==='vc')return M.alarms;if(o.type==='dc'){o.hosts.forEach(i=>ids.add(i));o.vms.forEach(i=>ids.add(i));o.datastores.forEach(i=>ids.add(i));}if(o.type==='cluster'){o.hosts.forEach(i=>ids.add(i));o.vms.forEach(i=>ids.add(i));o.datastores.forEach(i=>ids.add(i));}if(o.type==='host'){o.vms.forEach(i=>ids.add(i));}return M.alarms.filter(a=>ids.has(a.obj));}
function monitorPage(o,sub){
  const groups=[['Issues and Alarms',['All Issues','Triggered Alarms']],['Estate Insights',['Findings']]].concat((MONITOR_NAV[o.type]||MONITOR_NAV.default).slice(1));
  const nav=sideNav(groups,sub);let body='';
  switch(nav.cur){
    case 'findings':body=findingsPanel(o);break;
    case 'all-issues':case 'triggered-alarms':body='<div class="panel"><h2>'+(nav.cur==='all-issues'?'All Issues':'Triggered Alarms')+'</h2>'+alarmsGrid('al:'+o.id,alarmsOf(o))+'<p class="note" style="margin-top:12px">Alarms are evaluated from the export against vCenter default alarm definitions: Datastore usage on disk (75% warning, 85% critical), Host CPU usage (75% / 90%), Host memory usage (90% / 95%), VM consolidation needed, VM memory ballooning.</p></div>';break;
    case 'utilization':body=utilizationPanel(o);break;
    case 'guest-os-partitions':body='<div class="panel"><h2>Guest OS Partitions</h2>'+(o.parts&&o.parts.length?grid('parts:'+o.id,[{t:'Mount Point'},{t:'Capacity',num:1},{t:'Used',num:1},{t:'Free',num:1},{t:'Used %',num:1}],o.parts.map(p=>{const u=p.capMiB&&p.usedMiB!=null?p.usedMiB/p.capMiB*100:null;return [C(p.disk),C(p.capMiB,esc(fmtMiB(p.capMiB)||'--')),C(p.usedMiB,esc(fmtMiB(p.usedMiB)||'--')),C(p.freeMiB,esc(fmtMiB(p.freeMiB)||'--')),C(u,'<div style="display:flex;align-items:center;gap:8px;justify-content:flex-end"><span class="bar" style="width:90px"><i class="'+(u>=90?'c':u>=75?'w':'')+'" style="width:'+(u||0).toFixed(0)+'%"></i></span>'+esc(fmtPct(u)||'--')+'</div>')];})):none('VMware Tools did not report guest partitions for this VM.'))+'</div>';break;
    case 'overview':case 'advanced':body='<div class="panel"><h2>Performance '+(nav.cur==='overview'?'Overview':'Advanced')+'</h2><div class="empty"><b>No performance history</b>RVTools exports point-in-time inventory, not performance charts. '+(o.type==='host'||o.type==='cluster'||o.type==='dc'||o.type==='vc'?'The current CPU and memory consumption is shown under Utilization.':'')+'</div></div>';break;
    case 'storage-reports':body='<div class="panel"><h2>Storage Reports</h2>'+grid('srep:'+o.id,[{t:'Virtual Machine'},{t:'Disk'},{t:'Capacity',num:1},{t:'Provisioning'},{t:'Path'}],o.vms.flatMap(id=>{const v=M.byId.get(id);return v.disks.filter(d=>d.ds===o.id).map(d=>[nameCell(v),C(d.label),C(d.capMiB,esc(fmtMiB(d.capMiB)||'--')),C(d.thin==null?null:(d.thin?'Thin':'Thick')),C(d.path)]);}))+'</div>';break;
    case 'tasks':case 'events':case 'sessions':case 'system-logs':case 'security':body='<div class="panel"><h2>'+esc(nav.cur.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()))+'</h2><div class="empty"><b>No items</b>RVTools does not export tasks, events or sessions.</div></div>';break;
    default:body='<div class="panel"><div class="empty"><b>No items</b></div></div>';
  }
  return '<div class="side">'+nav.html+body+'</div>';
}
function utilizationPanel(o){
  let h='<div class="panel"><h2>Utilization</h2>';
  if(o.type==='vm'){h+=kv([['CPU',o.cpus!=null?fmtNum(o.cpus,0)+' vCPU'+(o.cpuUsedMhz!=null?', '+fmtNum(o.cpuUsedMhz,0)+' MHz used':''):DASH],['Memory',(fmtMiB(o.memMiB)||'--')+(o.memConsumed!=null?', '+fmtMiB(o.memConsumed)+' consumed':'')+(o.memActive!=null?', '+fmtMiB(o.memActive)+' active':'')],['Ballooned',o.memBalloon!=null?fmtMiB(o.memBalloon):DASH],['Swapped',o.memSwap!=null?fmtMiB(o.memSwap):DASH],['Storage',(fmtMiB(o.usedMiB)||'--')+' used of '+(fmtMiB(o.provMiB)||'--')+' provisioned']]);}
  else{const cap=o.type==='host'?{cpuK:o.cpuGhz!=null,cpuGhz:o.cpuGhz,cpuUsed:o.cpuUsedGhz,memK:o.memMiB!=null,memMiB:o.memMiB,memUsed:o.memUsedMiB}:o.cap;h+='<div class="usage" style="max-width:640px">'+usageRow('CPU',cap&&cap.cpuK?cap.cpuUsed:null,cap&&cap.cpuK?cap.cpuGhz:null,fmtGhz,'')+usageRow('Memory',cap&&cap.memK?cap.memUsed:null,cap&&cap.memK?cap.memMiB:null,fmtMiB,'')+usageRow('Storage',o.st&&o.st.k?o.st.used:null,o.st&&o.st.k?o.st.cap:null,fmtMiB,'')+'</div>';
    if(o.type==='host')h+='<h4>Virtual machine density</h4>'+kv([['vCPUs allocated',o.vcpus!=null?fmtNum(o.vcpus,0):DASH],['vCPU to core ratio',o.ratio!=null?fmtNum(o.ratio,2)+' : 1':DASH],['vRAM allocated',o.vram!=null?fmtMiB(o.vram):DASH],['Powered-on VMs',o.vms.filter(id=>M.byId.get(id).on).length+' of '+o.vms.length]]);
    if(o.type==='cluster'||o.type==='dc'||o.type==='vc'){const hs=hostsOf(o);h+='<h4>Hosts</h4>'+grid('util:'+o.id,[{t:'Host'},{t:'CPU %',num:1},{t:'Memory %',num:1},{t:'VMs',num:1},{t:'vCPU : core',num:1}],hs.map(id=>{const x=M.byId.get(id);return [nameCell(x),C(x.cpuPct,esc(fmtPct(x.cpuPct)||'--')),C(x.memPct,esc(fmtPct(x.memPct)||'--')),C(x.vms.length),C(x.ratio,esc(x.ratio!=null?fmtNum(x.ratio,2):'--'))];}));}}
  return h+'</div>';
}

/* ---------- Configure ---------- */
const CONFIG_NAV={
  vc:[['Settings',['General','Licensing','Message of the Day','Advanced Settings','Authentication Proxy','vCenter HA']],['Security',['Trust Authority','Key Providers']],['More',['Alarm Definitions','Scheduled Tasks','Storage Providers']],['vSAN',['Update','Internet Connectivity','Remote Datastores']]],
  dc:[['More',['Alarm Definitions','Scheduled Tasks','Network Protocol Profiles']]],
  cluster:[['Services',['vSphere DRS','vSphere Availability','vSAN']],['Configuration',['Quickstart','General','Key Provider','VMware EVC','VM/Host Groups','VM/Host Rules','VM Overrides','I/O Filters','Host Options','Host Profile']],['Licensing',['vSAN Cluster']],['Trust Authority',['Trust Authority']],['More',['Alarm Definitions','Scheduled Tasks']],['Desired State',['Image','Configuration']]],
  host:[['Storage',['Storage Adapters','Storage Devices','Host Cache Configuration','Protocol Endpoints','I/O Filters']],['Networking',['Virtual switches','VMkernel adapters','Physical adapters','RDMA adapters','TCP/IP configuration']],['Virtual Machines',['VM Startup/Shutdown','Agent VM Settings','Default VM Compatibility','Swap File Location']],['System',['Licensing','Host Profile','Time Configuration','Authentication Services','Certificate','Power Management','Advanced System Settings','System Resource Reservation','Firewall','Services','Security Profile','System Swap','Packages']],['Hardware',['Overview','Graphics','PCI Devices','Firmware']],['More',['Alarm Definitions','Scheduled Tasks']]],
  vm:[['Settings',['VM SDRS Rules','vApp Options','Alarm Definitions','Scheduled Tasks','Policies','VMware EVC','Guest User Mappings']]],
  ds:[['General',['General','Device Backing','Connectivity with Hosts','Hardware Acceleration','Capability sets']],['More',['Alarm Definitions','Scheduled Tasks']]],
  pg:[['Settings',['Properties','Policies']],['More',['Alarm Definitions']]],
  net:[['Settings',['Properties']],['More',['Alarm Definitions']]],
  dvs:[['Settings',['Properties','Topology','LACP','Private VLAN','NetFlow','Port Mirroring','Health Check']],['Resource Allocation',['System traffic','Network resource pools']],['More',['Alarm Definitions','Scheduled Tasks']]],
  vss:[['Settings',['Properties','Topology']]],
  folder:[['More',['Alarm Definitions','Scheduled Tasks']]],
  rp:[['Settings',['Resource Settings']],['More',['Alarm Definitions','Scheduled Tasks']]]
};
function configurePage(o,sub){
  const nav=sideNav(CONFIG_NAV[o.type]||CONFIG_NAV.folder,sub);let body=configBody(o,nav.cur);
  if(!body)body='<div class="panel"><h2>'+esc(nav.cur.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()))+'</h2><div class="empty"><b>Not in the export</b>RVTools does not collect this setting, so vCenter defaults are not assumed here.</div></div>';
  return '<div class="side">'+nav.html+body+'</div>';
}
const panel=(t,b)=>'<div class="panel"><h2>'+esc(t)+'</h2>'+b+'</div>';
function configBody(o,k){
  const hs=hostsOf(o);
  if(o.type==='vc'){
    if(k==='general')return panel('General',kv([['Name',esc(o.name)],['Version',or(o.version)],['Build',or(o.build)],['Statistics','Default level 1'],['Database','Embedded PostgreSQL'],['Runtime settings','vCenter Server managed address: '+esc(o.name)],['Timeout settings','Normal operations 30s, long operations 120s'],['Logging options','Info (normal logging)']]));
    if(k==='licensing')return panel('Licensing',M.licenses&&M.licenses.length?grid('lic',[{t:'License'},{t:'License Key'},{t:'Usage',num:1},{t:'Capacity',num:1},{t:'Expires'}],M.licenses.map(l=>[C(l.name),C(l.key),C(l.used,esc(l.used!=null?fmtNum(l.used,0)+' '+(l.unit||''):'--')),C(l.total,esc(l.total!=null?fmtNum(l.total,0)+' '+(l.unit||''):'--')),C(l.expires||'Never')])):none('vLicense tab not present in this export'));
  }
  if(o.type==='cluster'){
    if(k==='vsphere-drs')return panel('vSphere DRS',kv([['vSphere DRS',o.drs==null?DASH:(o.drs?okPill('Turned ON'):'Turned OFF')],['Automation Level',or({fullyAutomated:'Fully Automated',partiallyAutomated:'Partially Automated',manual:'Manual'}[o.drsMode]||o.drsMode)],['Migration Threshold',o.drsRate!=null?'Level '+o.drsRate:DASH],['Predictive DRS',DASH],['Virtual Machine Automation',DASH],['Power Management',o.dpm==null?DASH:(o.dpm?'On':'Off')]]));
    if(k==='vsphere-availability')return panel('vSphere Availability',kv([['vSphere HA',o.ha==null?DASH:(o.ha?okPill('Turned ON'):'Turned OFF')],['Proactive HA',DASH],['Host Monitoring',or(o.hostMon)],['Host Failure Response',or(o.restartPri)],['Response for Host Isolation',or(o.isolation)],['VM Monitoring',or(o.vmMon)],['Admission Control',o.admission==null?DASH:(o.admission?'Enabled':'Disabled')],['Host failures cluster tolerates',o.failoverLevel!=null?fmtNum(o.failoverLevel,0):DASH],['Heartbeat Datastores','Automatically select datastores accessible from the hosts']]));
    if(k==='general')return panel('General',kv([['Swap file location','Virtual machine directory'],['Default VM Compatibility','Use datacenter setting and host version'],['Hosts',o.hosts.length],['Total cores',o.cores!=null?fmtNum(o.cores,0):DASH],['Total threads',o.threads!=null?fmtNum(o.threads,0):DASH]]));
    if(k==='vmware-evc'){const evc=o.hosts.map(id=>M.byId.get(id).evc).filter(Boolean);return panel('VMware EVC',kv([['EVC Mode',evc.length?esc(evc[0]):'Disabled'],['Hosts',o.hosts.length]]));}
    if(k==='host-options')return panel('Host Options',grid('ho:'+o.id,[{t:'Host'},{t:'Power Management'},{t:'Last Time Exited Standby'}],o.hosts.map(id=>{const h=M.byId.get(id);return [nameCell(h),C(h.powerPolicy||'Disabled'),C(null)];})));
    if(k==='image')return panel('Image',kv([['ESXi Version',esc([...new Set(o.hosts.map(id=>esxLabel(M.byId.get(id))||''))].join(', ')||'--')],['Vendor Addons',[...new Set(o.hosts.map(id=>M.byId.get(id).vendor).filter(Boolean))].map(esc).join(', ')||DASH],['Compliance',[...new Set(o.hosts.map(id=>M.byId.get(id).build))].length<=1?okPill('All hosts on the same build'):'<span class="st-warn">Hosts on different builds</span>']]));
  }
  if(o.type==='host'){
    if(k==='overview')return panel('Hardware Overview',kv([['Manufacturer',or(o.vendor)],['Model',or(o.model)],['Serial number',or(o.serial)],['BIOS version',or(o.bios)],['BIOS release date',or(o.biosDate)],['CPU Model',or(o.cpuModel)],['Processor sockets',o.sockets!=null?fmtNum(o.sockets,0):DASH],['Cores per socket',o.coresPer!=null?fmtNum(o.coresPer,0):(o.sockets&&o.cores?fmtNum(o.cores/o.sockets,0):DASH)],['Logical processors',o.threads!=null?fmtNum(o.threads,0):DASH],['Hyperthreading',o.htActive==null?(o.htAvail==null?DASH:(o.htAvail?'Available':'Not available')):(o.htActive?'Active':'Inactive')],['Memory',or(fmtMiB(o.memMiB))],['Power management policy',or(o.powerPolicy)],['Host UUID',or(o.uuid)]]));
    if(k==='physical-adapters')return panel('Physical adapters',o.nicList.length?grid('pnic:'+o.id,[{t:'Device'},{t:'Actual Speed'},{t:'Duplex'},{t:'MAC Address'},{t:'Driver'},{t:'PCI'},{t:'Wake on LAN'}],o.nicList.map(n=>[C(n.dev),C(n.speed),C(n.duplex),C(n.mac),C(n.driver),C(n.pci),C(n.wol)])):none(o.nics!=null?o.nics+' physical NICs reported; the vNIC tab is not in this export.':'vNIC tab not present in this export'));
    if(k==='vmkernel-adapters')return panel('VMkernel adapters',o.vmkList.length?grid('vmk:'+o.id,[{t:'Device'},{t:'Network Label'},{t:'IP Address'},{t:'Subnet Mask'},{t:'Gateway'},{t:'MTU',num:1},{t:'MAC Address'}],o.vmkList.map(n=>[C(n.dev),C(n.pg),C(n.ip),C(n.mask),C(n.gw),C(n.mtu),C(n.mac)])):none('vSC+VMK tab not present in this export'));
    if(k==='virtual-switches'){const dvs=M.switches.filter(s=>s.hosts.includes(o.id));let b='';if(dvs.length)b+='<h4>Distributed switches</h4>'+grid('dvsh:'+o.id,[{t:'Name'},{t:'Version'},{t:'Port Groups',num:1},{t:'VMs on this host',num:1}],dvs.map(s=>[nameCell(s),C(s.version),C(s.portgroups.length),C(o.vms.filter(id=>M.byId.get(id).networks.some(p=>M.byId.get(p).sw===s.id)).length)]));if(o.vswList.length)b+='<h4>Standard switches</h4>'+grid('vssh:'+o.id,[{t:'Name'},{t:'Ports',num:1},{t:'Free Ports',num:1},{t:'MTU',num:1},{t:'Promiscuous Mode'}],o.vswList.map(s=>[C(s.name),C(s.ports),C(s.free),C(s.mtu),C(s.promisc)]));if(o.pgList.length)b+='<h4>Standard port groups</h4>'+grid('vpgh:'+o.id,[{t:'Port Group'},{t:'Switch'},{t:'VLAN'}],o.pgList.map(p=>[C(p.pg),C(p.sw),C(p.vlan)]));return panel('Virtual switches',b||none('No switch data for this host'));}
    if(k==='storage-adapters')return panel('Storage Adapters',o.hbaList.length?grid('hba:'+o.id,[{t:'Adapter'},{t:'Type'},{t:'Status'},{t:'Model'},{t:'Driver'},{t:'WWN'}],o.hbaList.map(a=>[C(a.dev),C(a.htype),C(a.status),C(a.model),C(a.driver),C(a.wwn)])):none(o.hbas!=null?o.hbas+' HBAs reported; the vHBA tab is not in this export.':'vHBA tab not present in this export'));
    if(k==='storage-devices')return panel('Storage Devices',o.pathList.length?grid('sd:'+o.id,[{t:'Name'},{t:'Identifier'},{t:'Vendor'},{t:'Model'},{t:'Path Selection Policy'},{t:'Paths',num:1},{t:'State'}],o.pathList.map(p=>[C(p.display),C(p.disk),C(p.vendor),C(p.model),C(p.policy),C(p.paths),C(p.state)])):none('vMultiPath tab not present in this export'));
    if(k==='time-configuration')return panel('Time Configuration',kv([['Time zone',or(o.tz,'UTC')],['NTP servers',or(o.ntp)],['NTP service',o.ntpd==null?DASH:(o.ntpd?okPill('Running'):'Stopped')],['Boot time',or(o.boot)]]));
    if(k==='licensing')return panel('Licensing',kv([['Assigned License',or(o.license)],['Product','VMware vSphere'],['Usage',o.sockets!=null?fmtNum(o.sockets,0)+' CPUs, '+fmtNum(o.cores||0,0)+' cores':DASH]]));
    if(k==='certificate')return panel('Certificate',kv([['Status',or(o.certStatus,'Good')],['Expires',or(o.certExp)],['Issuer','CA (vCenter VMCA)']]));
    if(k==='default-vm-compatibility')return panel('Default VM Compatibility',kv([['Default VM compatibility',o.esxVer?'ESXi '+esc(o.esxVer)+' and later':DASH]]));
    if(k==='tcp-ip-configuration')return panel('TCP/IP configuration',kv([['Hostname',esc(o.name.split('.')[0])],['Domain',or(o.domain||o.name.split('.').slice(1).join('.'))],['DNS servers',or(o.dns)],['Default gateway',o.vmkList.map(v=>v.gw).find(Boolean)||DASH]]));
    if(k==='power-management')return panel('Power Management',kv([['Active policy',or(o.powerPolicy,'Balanced')],['Technology','ACPI P-states and C-states']]));
    if(k==='firmware')return panel('Firmware',kv([['BIOS',or(o.bios)],['Release date',or(o.biosDate)],['Vendor',or(o.vendor)]]));
  }
  if(o.type==='ds'){
    if(k==='general')return panel('General',kv([['Name',esc(o.name)],['Type',or(o.dstype)],['Capacity',or(fmtMiB(o.capMiB))],['Provisioned',or(fmtMiB(o.provMiB))],['Free',or(fmtMiB(o.freeMiB))],['Version',or(o.version)],['Storage I/O Control',o.sioc==null?DASH:(o.sioc?'Enabled':'Disabled')]]));
    if(k==='device-backing')return panel('Device Backing',kv([['Device',or(o.address)],['Extents',o.extents!=null?fmtNum(o.extents,0):DASH],['Block size',o.blockSize?fmtNum(o.blockSize,0)+' MB':DASH]]));
    if(k==='connectivity-with-hosts')return panel('Connectivity with Hosts',grid('dsh:'+o.id,[{t:'Host'},{t:'Datastore Connectivity'},{t:'Mount Point'},{t:'Cluster'}],o.hosts.map(id=>{const h=M.byId.get(id);return [nameCell(h),C('Connected',okPill('Connected'),'Connected'),C(o.address?'/vmfs/volumes/'+o.address:null),C(h.cluster?M.byId.get(h.cluster).name:null)];})));
  }
  if(o.type==='pg'||o.type==='net'){if(k==='properties'){const sw=M.byId.get(o.sw);return panel('Properties',kv([['Name',esc(o.name)],['Switch',link(sw)],['VLAN type',o.vlan!=null?'VLAN':'None'],['VLAN ID',o.vlan!=null?o.vlan:DASH],['Port binding',or(o.binding)],['Number of ports',o.ports!=null?fmtNum(o.ports,0):'Elastic']]));}}
  if(o.type==='dvs'||o.type==='vss'){if(k==='properties')return panel('Properties',kv([['Name',esc(o.name)],['Manufacturer',or(o.vendor)],['Version',or(o.version)],['Number of uplinks',DASH],['MTU',o.mtu!=null?fmtNum(o.mtu,0)+' bytes':DASH],['Hosts',o.hosts.length]]));if(k==='topology')return panel('Topology',grid('topo:'+o.id,[{t:'Port Group'},{t:'VLAN'},{t:'VMs',num:1},{t:'Hosts',num:1}],o.portgroups.map(id=>{const p=M.byId.get(id);return [nameCell(p),C(p.vlan!=null?'VLAN access: '+p.vlan:'--'),C(p.vms.length),C(p.hosts.length)];})));}
  if(o.type==='rp'&&k==='resource-settings')return panel('Resource Settings',kv([['CPU Shares',or(o.cpuShares)],['CPU Reservation',o.cpuRes!=null?fmtMhz(o.cpuRes):DASH],['CPU Limit',o.cpuLimit==null?DASH:(o.cpuLimit<0?'Unlimited':fmtMhz(o.cpuLimit))],['Memory Shares',or(o.memShares)],['Memory Reservation',o.memRes!=null?fmtMiB(o.memRes):DASH],['Memory Limit',o.memLimit==null?DASH:(o.memLimit<0?'Unlimited':fmtMiB(o.memLimit))]]));
  if(k==='alarm-definitions')return panel('Alarm Definitions',grid('aldef',[{t:'Alarm Name'},{t:'Object type'},{t:'Defined In'},{t:'Enabled'}],[['Datastore usage on disk','Datastore'],['Host CPU usage','Host'],['Host memory usage','Host'],['Virtual machine consolidation needed status','Virtual Machine'],['Virtual machine memory usage','Virtual Machine'],['Host connection and power state','Host'],['Host certificate status','Host']].map(r=>[C(r[0]),C(r[1]),C('vCenter Server',link(M.vc),M.vc.name),C('Yes')])));
  if(k==='scheduled-tasks')return panel('Scheduled Tasks','<div class="empty"><b>No scheduled tasks</b></div>');
  return null;
}

/* ---------- Permissions, snapshots, files, ports, updates ---------- */
function permissionsPage(o){return '<div class="panel">'+grid('perm:'+o.id,[{t:'User/Group'},{t:'Role'},{t:'Defined In'}],[[C('VSPHERE.LOCAL\\Administrators'),C('Administrator'),C(o.type==='vc'?'This object and its children':'vCenter Server (inherited)',o.type==='vc'?'This object and its children':link(M.vc),'')],[C('VSPHERE.LOCAL\\Administrator'),C('Administrator'),C('Global Permission')],[C('VSPHERE.LOCAL\\vpxd-extension-'+(M.vc.build||'000')),C('Administrator'),C('Global Permission')]])+'<p class="note" style="margin-top:12px">RVTools does not export permissions. These are the default roles present on every vCenter Server.</p></div>';}
function snapshotsPage(o){
  if(!o.snaps.length)return '<div class="panel"><div class="empty"><b>No snapshots</b>This virtual machine has no snapshots.</div></div>';
  let h='<div class="side" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="panel"><h2>Snapshots</h2><div class="snapshot-tree">';
  o.snaps.forEach((s,i)=>{h+='<div class="sn" style="--d:'+i+'"><svg class="ic"><use href="#i-snap"/></svg><span>'+esc(s.name||'Snapshot '+(i+1))+'</span><span class="dim" style="color:var(--fg-muted)">'+esc(s.date||'')+'</span></div>';});
  h+='<div class="sn here" style="--d:'+o.snaps.length+'"><span class="st st-ok"><svg class="ic" style="color:currentColor"><use href="#i-ok"/></svg></span>You are here</div></div></div>';
  const s=o.snaps[o.snaps.length-1];
  h+='<div class="panel"><h2>'+esc(s.name||'Snapshot')+'</h2>'+kv([['Description',or(s.desc)],['Created',or(s.date)],['Disk usage',or(fmtMiB(s.sizeMiB))],['Snapshot the virtual machine\'s memory',s.state&&/on/i.test(s.state)?'Yes':'No'],['Quiesce guest file system',s.quiesced==null?DASH:(s.quiesced?'Yes':'No')],['Total snapshots',o.snaps.length],['Total size',or(fmtMiB(o.snaps.reduce((a,x)=>a+(x.sizeMiB||0),0)))]])+'</div></div>';
  return h;
}
function filesPage(o){
  const rows=o.files.map(f=>[C(f.name),C(f.size,esc(f.size!=null?fmtMiB(f.size/1048576):'--')),C(f.modified),C(f.ftype),C(f.path,f.vm?link(M.byId.get(f.vm)):esc(f.path||''),f.path)]);
  return '<div class="panel"><h2>['+esc(o.name)+']</h2>'+grid('files:'+o.id,[{t:'Name'},{t:'Size',num:1},{t:'Modified'},{t:'Type'},{t:'Path'}],rows,{empty:'No files recorded for this datastore.'})+(o.files.some(f=>f.derived)?'<p class="note" style="margin-top:12px">File list derived from the vDisk tab (virtual disks only). A vFileInfo tab would list every file.</p>':'')+'</div>';
}
function portsPage(o){
  const pgs=o.type==='dvs'?o.portgroups:[o.id];let rows=[],n=0;
  for(const pid of pgs){const p=M.byId.get(pid);for(const vid of p.vms){const v=M.byId.get(vid);const nic=v.nics.find(x=>x.pg===pid)||{};rows.push([C(n++),C(p.name,link(p),p.name),C(v.name,ilink(v),v.name),C(nic.mac),C(nic.connected==null?null:(nic.connected?'Link Up':'Link Down')),C(nic.adapter),C(v.host?M.byId.get(v.host).name:null,v.host?link(M.byId.get(v.host)):DASH,v.host?M.byId.get(v.host).name:'')]);}}
  return '<div class="panel"><h2>Ports</h2>'+grid('ports:'+o.id,[{t:'Port ID',num:1},{t:'Port Group'},{t:'Connectee'},{t:'MAC Address'},{t:'State'},{t:'Adapter'},{t:'Host'}],rows,{empty:'No connected ports.'})+'</div>';
}
function updatesPage(o){
  const hs=hostsOf(o);if(!hs.length)return '<div class="panel"><div class="empty"><b>No hosts</b></div></div>';
  const builds=new Map();hs.forEach(id=>{const h=M.byId.get(id);const k=esxLabel(h)||'Unknown';builds.set(k,(builds.get(k)||0)+1);});
  return '<div class="panel"><h2>Image Compliance</h2>'+kv([...builds].map(([k,n])=>[k,n+' host'+(n===1?'':'s')]))+'<h4>Hosts</h4>'+grid('upd:'+o.id,[{t:'Host'},{t:'ESXi Version'},{t:'Build'},{t:'Image Profile'},{t:'Compliance'}],hs.map(id=>{const h=M.byId.get(id);return [nameCell(h),C(h.esxVer),C(h.build),C(imageProfile(h)),C(builds.size===1?'Compliant':'Check',builds.size===1?okPill('Compliant'):'<span class="st-warn">Mixed builds</span>','')];}))+'</div>';
}

/* ---------- Pages outside the inventory ---------- */
function homePage(){
  const on=M.vms.filter(v=>v.on).length,off=M.vms.filter(v=>!v.on&&!v.template).length,tpl=M.vms.filter(v=>v.template).length;
  const c=M.vc.cap,s=M.vc.st;
  const g=(t,used,cap,fmt)=>'<div class="gauge"><div class="t">'+t+'</div><div class="n">'+(cap!=null?fmt(Math.max(0,cap-used)):'--')+' <span class="s">free</span></div><div class="bar" style="margin:8px 0 6px"><i style="width:'+pct(used,cap).toFixed(1)+'%"></i></div><div class="s">'+(used!=null?fmt(used):'--')+' used of '+(cap!=null?fmt(cap):'--')+'</div></div>';
  let h='<div class="home"><h2>'+esc(M.vc.name)+'</h2><div class="gauges">'+g('CPU',c.cpuK?c.cpuUsed:null,c.cpuK?c.cpuGhz:null,fmtGhz)+g('Memory',c.memK?c.memUsed:null,c.memK?c.memMiB:null,fmtMiB)+g('Storage',s.k?s.used:null,s.k?s.cap:null,fmtMiB)+'</div>';
  h+='<div class="counts">';
  h+='<div class="gauge"><div class="t">Hosts</div><div class="n">'+M.hosts.length+'</div><div class="s">'+M.hosts.filter(x=>!x.maint).length+' connected, '+M.hosts.filter(x=>x.maint).length+' in maintenance mode</div></div>';
  h+='<div class="gauge"><div class="t">Virtual Machines</div><div class="n">'+M.vms.length+'</div><div class="s">'+on+' powered on, '+off+' powered off, '+tpl+' templates</div></div>';
  h+='<div class="gauge"><div class="t">Clusters</div><div class="n">'+M.clusters.length+'</div><div class="s">'+M.clusters.filter(x=>x.ha).length+' with vSphere HA, '+M.clusters.filter(x=>x.drs).length+' with DRS</div></div>';
  h+='<div class="gauge"><div class="t">Datastores</div><div class="n">'+M.datastores.length+'</div><div class="s">'+(fmtMiB(s.cap)||'--')+' total capacity</div></div>';
  h+='</div>';
  const worst=[...M.byId.values()].filter(o=>o.alarms).sort((a,b)=>(b.alarms.some(x=>x.sev==='crit')?2:1)-(a.alarms.some(x=>x.sev==='crit')?2:1)).slice(0,8);
  const fc=sevCounts(M.findings);
  h+='<div class="cards" style="margin-top:16px">'+card('Estate Insights','<div class="sevrow">'+['crit','warn','opp','info'].map(k=>'<span class="sev st-'+k+'"><svg class="ic" style="color:currentColor"><use href="#'+(k==='crit'?'i-crit':k==='warn'?'i-warn':'i-ok')+'"/></svg>'+fc[k]+' '+SEVS[k]+'</span>').join('')+'</div><ul class="flinks">'+M.findings.slice(0,6).map(f=>'<li>'+sevPill(f.sev)+'<a href="#insights.'+f.id+'" class="ftitle">'+esc(f.title)+'</a></li>').join('')+'</ul><div class="foot"><a href="#insights">Open Estate Insights ('+M.findings.length+' findings)</a></div>','wide')+card('Objects with most alerts',worst.length?grid('home-al',[{t:'Object'},{t:'Type'},{t:'Alerts',num:1},{t:'Warnings',num:1}],worst.map(o=>[nameCell(o),C(TYPENAME[o.type]),C(o.alarms.filter(a=>a.sev==='crit').length),C(o.alarms.filter(a=>a.sev==='warn').length)])):none('No triggered alarms'),'wide');
  h+=card('vCenter Server Health',kv([['Overall Health',okPill('Good')],['Version',or(M.vc.version)+(M.vc.build?' build '+esc(M.vc.build):'')],['Inventory source',esc(M.meta.sourceFile)],['Export time',or(M.meta.created)]]))+card('Installed Plugins',kv([['vSphere Lifecycle Manager',okPill('Deployed')],['VMware vSphere Client','Built-in']]))+'</div></div>';
  return h;
}
function shortcutsPage(){
  const items=[['Inventory','i-hc','hc'],['Hosts and Clusters','i-hc','hc'],['VMs and Templates','i-vt','vt'],['Storage','i-st','st'],['Networking','i-nw','nw'],['Global Inventory Lists','i-list','lists'],['Content Libraries','i-lib','x'],['Workload Management','i-cluster','x'],['Policies and Profiles','i-gear','x'],['Lifecycle Manager','i-task','x'],['Tags & Custom Attributes','i-tag','x'],['Administration','i-user','x']];
  return '<div class="home"><h2>Shortcuts</h2><div class="shortcuts">'+items.map(i=>'<button type="button" data-go="'+i[2]+'"><svg class="ic"><use href="#'+i[1]+'"/></svg><span>'+esc(i[0])+'</span></button>').join('')+'</div></div>';
}
function listsPage(sub){
  const cats=[['vCenter Servers','vcs',1],['Datacenters','dcs',M.dcs.length],['Clusters','clusters',M.clusters.length],['Hosts','hosts',M.hosts.length],['Virtual Machines','vms',M.vms.filter(v=>!v.template).length],['VM Templates','templates',M.vms.filter(v=>v.template).length],['Resource Pools','rps',M.rps.length],['Folders','folders',M.folders.length],['Datastores','datastores',M.datastores.length],['Networks','networks',M.portgroups.length],['Distributed Switches','switches',M.switches.length]];
  const cur=sub||'vms';let body;
  switch(cur){
    case 'vcs':body=grid('l:vcs',[{t:'Name'},{t:'Version'},{t:'Build'},{t:'Hosts',num:1},{t:'VMs',num:1}],[[nameCell(M.vc),C(M.vc.version),C(M.vc.build),C(M.hosts.length),C(M.vms.length)]]);break;
    case 'dcs':body=grid('l:dcs',DC_COLS,M.dcs.map(dcRow));break;
    case 'clusters':body=grid('l:cl',CL_COLS,M.clusters.map(clRow));break;
    case 'hosts':body=grid('l:hosts',HOST_COLS,M.hosts.map(hostRow));break;
    case 'vms':body=grid('l:vms',VM_COLS,M.vms.filter(v=>!v.template).map(vmRow));break;
    case 'templates':body=grid('l:tpl',VM_COLS,M.vms.filter(v=>v.template).map(vmRow));break;
    case 'rps':body=M.rps.length?grid('l:rp',[{t:'Name'},{t:'Status'},{t:'VMs',num:1},{t:'Path'}],M.rps.map(r=>[nameCell(r),C(r.status),C(r.vms.length),C(r.path)])):'<div class="panel"><div class="empty"><b>No resource pools</b></div></div>';break;
    case 'folders':body=grid('l:folders',FOLDER_COLS,M.folders.map(folderRow));break;
    case 'datastores':body=grid('l:ds',DS_COLS,M.datastores.map(dsRow));break;
    case 'networks':body=grid('l:nw',NW_COLS,M.portgroups.map(nwRow));break;
    case 'switches':body=grid('l:sw',SW_COLS,M.switches.map(swRow));break;
    default:body='';
  }
  return '<div class="side"><div class="snav"><div class="g">Global Inventory Lists</div>'+cats.map(c=>'<button type="button" data-lists="'+c[1]+'" class="'+(c[1]===cur?'on':'')+'">'+esc(c[0])+' <span style="color:var(--fg-faint)">('+c[2]+')</span></button>').join('')+'</div><div>'+body+'</div></div>';
}
