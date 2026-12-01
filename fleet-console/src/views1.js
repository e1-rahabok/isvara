/* ---------- Formatting ---------- */
const DASH='<span class="dim">--</span>';
const fmtNum=(n,d)=>n==null?null:Number(n).toLocaleString(undefined,{maximumFractionDigits:d==null?2:d,minimumFractionDigits:0});
const fmtMiB=m=>{if(m==null)return null;const a=Math.abs(m);if(a>=1048576)return fmtNum(m/1048576,2)+' TB';if(a>=1024)return fmtNum(m/1024,2)+' GB';return fmtNum(m,0)+' MB';};
const fmtBytes=b=>b==null?null:fmtMiB(b/1048576);
const fmtGhz=g=>g==null?null:fmtNum(g,2)+' GHz';
const fmtMhz=m=>m==null?null:(m>=1000?fmtNum(m/1000,2)+' GHz':fmtNum(m,0)+' MHz');
const fmtPct=p=>p==null?null:fmtNum(p,1)+'%';
const or=(v,alt)=>v==null||v===''?(alt==null?DASH:alt):esc(v);
const yesNo=b=>b==null?DASH:(b?'Yes':'No');
const onOff=b=>b==null?DASH:(b?'Enabled':'Disabled');
const pct=(a,b)=>a!=null&&b?Math.max(0,Math.min(100,a/b*100)):0;
const compat=n=>{const t={4:'ESX/ESXi 3.5 and later',7:'ESX/ESXi 4.0 and later',8:'ESXi 5.0 and later',9:'ESXi 5.1 and later',10:'ESXi 5.5 and later',11:'ESXi 6.0 and later',13:'ESXi 6.5 and later',14:'ESXi 6.7 and later',15:'ESXi 6.7 U2 and later',17:'ESXi 7.0 and later',18:'ESXi 7.0 U1 and later',19:'ESXi 7.0 U2 and later',20:'ESXi 8.0 and later',21:'ESXi 8.0 U2 and later',22:'ESXi 9.0 and later'};return n==null?null:(t[n]||'ESXi')+' (VM version '+n+')';};
const esxLabel=h=>{if(!h.esxVer)return h.esx||null;const b=h.build;const u={'8.0.3':'8.0 U3','8.0.2':'8.0 U2','8.0.1':'8.0 U1','7.0.3':'7.0 U3','7.0.2':'7.0 U2','7.0.1':'7.0 U1'}[h.esxVer];return 'VMware ESXi, '+h.esxVer+(b?', '+b:'')+(u?' ('+u+')':'');};
const imageProfile=h=>{if(!h.esxVer||!h.build)return null;const u={'8.0.3':'8.0U3','8.0.2':'8.0U2','8.0.1':'8.0U1','8.0.0':'8.0','7.0.3':'7.0U3','7.0.2':'7.0U2','7.0.1':'7.0U1','7.0.0':'7.0'}[h.esxVer]||h.esxVer;return 'ESXi-'+u+'-'+h.build+'-standard';};

/* ---------- Icons ---------- */
const ICON={vc:'i-vc',dc:'i-dc',cluster:'i-cluster',host:'i-host',vm:'i-vm',tpl:'i-tpl',folder:'i-folder',ds:'i-ds',pg:'i-pg',net:'i-pg',dvs:'i-dvs',vss:'i-dvs',rp:'i-rp'};
const TYPENAME={vc:'vCenter Server',dc:'Datacenter',cluster:'Cluster',host:'Host',vm:'Virtual Machine',folder:'Folder',ds:'Datastore',pg:'Distributed Port Group',net:'Network',dvs:'Distributed Switch',vss:'Standard Switch',rp:'Resource Pool'};
function ico(o,big){
  const sym=o.type==='vm'&&o.template?ICON.tpl:ICON[o.type]||'i-vm';
  let ov='';
  if(o.type==='vm'&&!o.template&&o.on)ov+='<i class="ov on" title="Powered On"></i>';
  if(o.status==='crit')ov+='<i class="ov crit" title="Alert"></i>';else if(o.status==='warn')ov+='<i class="ov warn" title="Warning"></i>';
  return '<span class="ico'+(big?' big':'')+'"><svg class="ic"><use href="#'+sym+'"/></svg>'+ov+'</span>';
}
const link=o=>o?'<a href="#'+o.id+'" class="olink" data-id="'+o.id+'">'+esc(o.name)+'</a>':DASH;
const ilink=o=>o?'<span class="nm">'+ico(o)+link(o)+'</span>':DASH;
const statusPill=o=>{const s=o.status||'ok';const m={ok:['i-ok','Normal','st-ok'],warn:['i-warn','Warning','st-warn'],crit:['i-crit','Alert','st-crit']}[s];return '<span class="st '+m[2]+'"><svg class="ic" style="color:currentColor"><use href="#'+m[0]+'"/></svg>'+m[1]+'</span>';};
const okPill=t=>'<span class="st st-ok"><svg class="ic" style="color:currentColor"><use href="#i-ok"/></svg>'+esc(t)+'</span>';
const powerText=v=>v.template?'--':(v.on?'Powered On':(v.susp?'Suspended':'Powered Off'));
const toolsText=v=>{const ver=v.toolsVer?'version:'+v.toolsVer:'';const st=(v.toolsStatus||'').toLowerCase();let state;if(st.includes('notinstalled'))return 'Not installed';else if(st.includes('notrunning'))state='Not running';else if(st.includes('old'))state='Running, upgrade available';else if(st.includes('ok')||st.includes('current'))state='Running';else state=v.on?(/^(gray|grey|red)$/i.test(v.heartbeat||'')?'Not running':'Running'):'Not running';return state+(ver?', '+ver:'')+(v.toolsPolicy&&/upgrade/i.test(v.toolsPolicy)?' (Upgrade at power cycle)':' (Guest Managed)');};

/* ---------- Card helpers ---------- */
const card=(title,body,cls,act)=>'<section class="card'+(cls?' '+cls:'')+'"><h3>'+esc(title)+(act?'<span class="act">'+esc(act)+'</span>':'')+'</h3>'+body+'</section>';
const kv=rows=>'<dl class="kv">'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+(v==null||v===''?DASH:v)+'</dd>').join('')+'</dl>';
const none=t=>'<div class="none">'+esc(t||'No items')+'</div>';
function usageRow(label,used,cap,fmt,extra){
  const p=pct(used,cap);const cls=p>=90?' c':(p>=75?' w':'');
  return '<div class="u"><div class="l">'+esc(label)+'</div><div class="bar" role="img" aria-label="'+esc(label)+' '+Math.round(p)+'%"><i class="'+cls+'" style="width:'+p.toFixed(1)+'%"></i></div><div class="f"><span>'+(used==null?'--':fmt(used))+' used</span>'+(extra?'<span>'+extra+'</span>':'')+'<span>'+(cap==null?'--':fmt(cap))+' capacity</span></div></div>';
}
function capacityCard(cap,st,opts){
  opts=opts||{};
  let b='<div class="usage">';
  b+=usageRow('CPU',cap&&cap.cpuK?cap.cpuUsed:null,cap&&cap.cpuK?cap.cpuGhz:null,fmtGhz,cap&&cap.cpuK?'Free: '+fmtGhz(Math.max(0,cap.cpuGhz-cap.cpuUsed)):'');
  b+=usageRow('Memory',cap&&cap.memK?cap.memUsed:null,cap&&cap.memK?cap.memMiB:null,fmtMiB,cap&&cap.memK?'Free: '+fmtMiB(Math.max(0,cap.memMiB-cap.memUsed)):'');
  b+=usageRow('Storage',st&&st.k?st.used:null,st&&st.k?st.cap:null,fmtMiB,st&&st.k?'Free: '+fmtMiB(Math.max(0,st.cap-st.used)):'');
  b+='</div><div class="foot">Last updated at '+(M.meta.created?esc(M.meta.created):'export time (not recorded in this RVTools file)')+'</div>';
  return card('Capacity and Usage',b,opts.cls);
}
const customCard=o=>{const rows=M.custom.length?M.custom.map(c=>[c,o.custom&&o.custom[c]!=null?esc(o.custom[c]):'']):[];return card('Custom Attributes',rows.length?'<table class="hw"><tr><td style="font-weight:600">Attribute</td><td style="font-weight:600;color:var(--fg-muted)">Value</td></tr>'+rows.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+(v||DASH)+'</td></tr>').join('')+'</table>':none('No custom attributes in this export'),null,'Edit');};
const tagsCard=()=>card('Tags',none('No items'),null,'Assign');
const relatedCard=rows=>card('Related Objects',kv(rows));
const statsRow=items=>'<div class="big-stats">'+items.map(([n,l])=>'<div><b>'+(n==null?'--':n)+'</b><span>'+esc(l)+'</span></div>').join('')+'</div>';
const listLinks=(ids,max)=>{max=max||8;const arr=ids.slice(0,max).map(id=>link(M.byId.get(id)));if(ids.length>max)arr.push('<span class="dim">and '+(ids.length-max)+' more</span>');return arr.length?'<div class="list-links">'+arr.join('')+'</div>':DASH;};

/* ---------- Summary pages ---------- */
function summaryVC(o){
  const on=M.vms.filter(v=>v.on).length;
  let h='<div class="hero">';
  h+=card(o.name,kv([['Version',or(o.version)],['Build',or(o.build)],['Last Updated',or(M.meta.created)],['Product',or(o.fullname||o.product||'VMware vCenter Server')],['Source',esc(M.meta.sourceFile)+(M.meta.rvVersion?' (RVTools '+esc(M.meta.rvVersion)+')':'')]])+statsRow([[M.hosts.length,'Hosts'],[M.vms.length,'Virtual Machines'],[M.clusters.length,'Clusters'],[M.portgroups.length,'Networks'],[M.datastores.length,'Datastores']]));
  h+=capacityCard(o.cap,o.st);
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=card('vCenter Health',kv([['Overall Health',okPill('Good')],['Powered-on VMs',on+' of '+M.vms.length],['Triggered alarms',M.alarms.length?'<span class="st-'+(M.alarms.some(a=>a.sev==='crit')?'crit':'warn')+'">'+M.alarms.length+'</span>':'0'],['Datacenters',M.dcs.length]]));
  h+=card('Linked vCenter Server Systems',none('No linked vCenter Server systems'));
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summaryDC(o){
  let h='<div class="hero">';
  h+=card(o.name,statsRow([[o.hosts.length,'Hosts'],[o.vms.length,'Virtual Machines'],[o.clusters.length,'Clusters'],[o.portgroups.length+o.switches.reduce((a,id)=>a+M.byId.get(id).portgroups.length,0),'Networks'],[o.datastores.length,'Datastores']]));
  h+=capacityCard(o.cap,o.st);
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=relatedCard([['vCenter Server',link(M.vc)],['Clusters',listLinks(o.clusters)],['Distributed Switches',listLinks(o.switches)]]);
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summaryCluster(o){
  const dc=M.byId.get(o.dc);
  let h='<div class="hero">';
  h+=card(o.name,statsRow([[o.cores!=null?fmtNum(o.cores,0):null,'Total Processors'],[o.vmotions!=null?fmtNum(o.vmotions,0):null,'Total vMotion Migrations'],[o.hosts.length,'Hosts'],[o.vms.length,'Virtual Machines']])+kv([['vSphere DRS',o.drs==null?DASH:(o.drs?okPill('Turned ON'):'Turned OFF')],['vSphere HA',o.ha==null?DASH:(o.ha?okPill('Turned ON'):'Turned OFF')],['vSAN','Not configured'],['EVC Mode',or(o.hosts.length?M.byId.get(o.hosts[0]).evc:null,'Disabled')]]));
  h+=capacityCard(o.cap,o.st);
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=card('vSphere DRS',kv([['Status',o.drs==null?DASH:(o.drs?okPill('Turned ON'):'Turned OFF')],['Automation Level',or({fullyAutomated:'Fully Automated',partiallyAutomated:'Partially Automated',manual:'Manual'}[o.drsMode]||o.drsMode)],['Migration Threshold',o.drsRate!=null?'Level '+o.drsRate:DASH],['Power Management (DPM)',o.dpm==null?DASH:(o.dpm?'On':'Off')]]));
  h+=card('vSphere HA',kv([['Status',o.ha==null?DASH:(o.ha?okPill('Turned ON'):'Turned OFF')],['Host Monitoring',or(o.hostMon)],['Admission Control',o.admission==null?DASH:(o.admission?'Enabled':'Disabled')],['Host Failures Tolerated',o.failoverLevel!=null?fmtNum(o.failoverLevel,0):DASH],['Host Isolation Response',or(o.isolation)],['VM Restart Priority',or(o.restartPri)],['VM Monitoring',or(o.vmMon)]]));
  h+=card('Cluster Consumers',kv([['Resource Pools',M.rps.filter(r=>r.cluster===o.id).length],['vApps',0],['Virtual Machines',o.vms.length],['Templates',o.vms.filter(id=>M.byId.get(id).template).length]]));
  h+=relatedCard([['Datacenter',link(dc)],['Hosts',listLinks(o.hosts,6)],['Datastores',listLinks(o.datastores,6)]]);
  h+=card('Cluster Services',kv([['vSphere Cluster Services (vCLS)','Healthy'],['vCLS Mode','System managed']]));
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summaryHost(o){
  const cl=o.cluster?M.byId.get(o.cluster):null;const dc=M.byId.get(o.dc);
  const haState=cl&&cl.ha?(cl.hosts[0]===o.id?'Running (Primary)':'Running (Secondary)'):'N/A';
  let h='<div class="hero">';
  h+=card(o.name,kv([['Hypervisor',or(esxLabel(o))],['Model',or(o.model)],['Processor Type',or(o.cpuModel)],['Logical Processors',o.threads!=null?fmtNum(o.threads,0):DASH],['NICs',o.nics!=null?fmtNum(o.nics,0):(o.nicList.length||DASH)],['Virtual Machines',o.vms.length],['State',o.maint?'Maintenance Mode':okPill('Connected')],['Uptime',o.boot?'Since '+esc(o.boot):DASH]]));
  h+=capacityCard(o.cap||{cpuK:o.cpuGhz!=null,cpuGhz:o.cpuGhz,cpuUsed:o.cpuUsedGhz,memK:o.memMiB!=null,memMiB:o.memMiB,memUsed:o.memUsedMiB},o.st);
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=card('Hardware',kv([['Manufacturer',or(o.vendor)],['Model',or(o.model)],['Serial Number',or(o.serial)],['CPU',o.sockets!=null?fmtNum(o.sockets,0)+' CPUs x '+(o.cpuModel?esc(o.cpuModel):'--')+(o.cores?' <span class="dim">('+fmtNum(o.cores,0)+' cores)</span>':''):or(o.cpuModel)],['Memory',or(fmtMiB(o.memMiB))],['Virtual Flash Resource','0 B'],['Networking',esc(o.name)+(o.nics!=null?' <span class="dim">('+o.nics+' physical NICs)</span>':'')],['Storage',o.datastores.length+' Datastore'+(o.datastores.length===1?'':'s')]]));
  h+=card('Configuration',kv([['Image Profile',or(imageProfile(o))],['vSphere HA State',haState==='N/A'?'N/A':okPill(haState)],['Fault Tolerance (Legacy)','Unsupported'],['Fault Tolerance','Unsupported'],['EVC Mode',or(o.evc,'N/A')],['Power Policy',or(o.powerPolicy)],['Lockdown Mode','Disabled']]));
  h+=relatedCard([['Cluster',cl?link(cl):'Standalone'],['Datacenter',link(dc)],['Networks',listLinks(o.networks,6)],['Datastores',listLinks(o.datastores,6)]]);
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summaryVM(o){
  const cl=o.cluster?M.byId.get(o.cluster):null;const host=o.host?M.byId.get(o.host):null;
  const ips=[...new Set([o.ip,...o.nics.map(n=>n.ip4)].filter(Boolean))];
  let h='<div class="hero h3">';
  h+='<section class="card"><h3>Guest OS</h3><div class="guest"><div><div class="console"><span class="nm">'+esc(o.name)+'</span><span class="ps'+(o.on?'':' off')+'">'+(o.template?'VM template':powerText(o))+'</span></div><div class="clinks"><span class="lnk" data-act="console">Launch Web Console</span><span class="lnk" data-act="console">Launch Remote Console</span></div></div>'+kv([['Guest OS',or(o.os)],['Compatibility',or(compat(o.hwn))],['VMware Tools',esc(toolsText(o))],['DNS Name',or(o.dns)],['IP Addresses',ips.length?ips.map(esc).join('<br>'):DASH],['Encryption',o.encrypted==null?'Not encrypted':(o.encrypted?'Encrypted':'Not encrypted')],['Host',host?link(host):or(o.hostName)]])+'</div></section>';
  h+=card('VM Hardware',vmHardware(o));
  const rawRow=(label,p,left,right)=>'<div class="u"><div class="l">'+label+'</div><div class="bar"><i class="'+(p>=90?'c':p>=75?'w':'')+'" style="width:'+p.toFixed(1)+'%"></i></div><div class="f"><span>'+left+'</span><span>'+right+'</span></div></div>';
  let u='<div class="usage">';
  u+=rawRow('CPU',0,(o.cpuUsedMhz!=null?fmtMhz(o.cpuUsedMhz):'--')+' used',(o.cpus!=null?fmtNum(o.cpus,0)+' CPU'+(o.cpus===1?'':'s'):'--')+' allocated');
  const memU=o.memActive!=null?o.memActive:o.memConsumed;
  u+=rawRow('Memory',pct(memU,o.memMiB),(memU!=null?fmtMiB(memU):'--')+(o.memActive!=null?' active':' used'),(fmtMiB(o.memMiB)||'--')+' allocated');
  u+=rawRow('Storage',pct(o.usedMiB,o.provMiB),(fmtMiB(o.usedMiB)||'--')+' used',(fmtMiB(o.provMiB)||'--')+' allocated');
  u+='</div><div class="foot">'+(o.cpuUsedMhz==null&&memU==null?'CPU and memory usage are not in this RVTools export (vCPU Overall and vMemory Consumed are empty).':'Last updated at '+(M.meta.created?esc(M.meta.created):'export time'))+'</div>';
  h+=card('Capacity and Usage',u);
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=relatedCard([['Cluster',cl?link(cl):DASH],['Host',host?link(host):or(o.hostName)],['Resource Pool',or(o.rp)],['Networks',listLinks(o.networks)],['Storage',listLinks(o.datastores)]]);
  h+=card('Notes',o.annotation?'<div style="white-space:pre-wrap">'+esc(o.annotation)+'</div>':none('No notes'),null,'Edit');
  h+=card('VM Storage Policies',kv([['VM Storage Policies','Datastore Default'],['VM Storage Policy Compliance',DASH],['Last Checked Date',DASH]]));
  h+=card('Snapshots',o.snaps.length?kv([['Snapshots',o.snaps.length],['Latest',esc(o.snaps[o.snaps.length-1].name)+(o.snaps[o.snaps.length-1].date?' <span class="dim">('+esc(o.snaps[o.snaps.length-1].date)+')</span>':'')],['Size',or(fmtMiB(o.snaps.reduce((a,s)=>a+(s.sizeMiB||0),0)))]]):none('No snapshots'));
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function vmHardware(o){
  const rows=[];
  rows.push(['CPU',fmtNum(o.cpus,0)+' CPU(s)'+(o.cpuSockets?' <span class="sub">'+fmtNum(o.cpuSockets,0)+' socket(s), '+fmtNum(o.cpuCoresPer||(o.cpus/o.cpuSockets),0)+' core(s) per socket</span>':'')]);
  rows.push(['Memory',(fmtMiB(o.memMiB)||'--')+(o.memActive!=null?' <span class="sub">'+fmtMiB(o.memActive)+' memory active</span>':'')]);
  o.disks.forEach(d=>{const ds=d.ds?M.byId.get(d.ds):null;rows.push([d.label||'Hard disk',(fmtMiB(d.capMiB)||'--')+'<div class="sub">'+(d.thin==null?'':(d.thin?'Thin provision':'Thick provision'+(d.eager?' eager zeroed':' lazy zeroed'))+(d.mode?', '+esc(d.mode):''))+(ds?' on '+link(ds):(d.dsName?' on '+esc(d.dsName):''))+'</div>']);});
  o.nics.forEach(n=>{const pg=n.pg?M.byId.get(n.pg):null;rows.push([n.label||'Network adapter',(pg?link(pg):or(n.network))+' <span class="sub">('+(n.connected?'connected':'disconnected')+')</span><div class="sub">'+(n.adapter?esc(n.adapter):'')+(n.mac?' '+esc(n.mac):'')+'</div>']);});
  o.cds.forEach(c=>rows.push([c.node||'CD/DVD drive',(c.connected?'Connected':'Disconnected')+(c.devType?' <span class="sub">'+esc(c.devType)+'</span>':'')]));
  if(!o.cds.length)rows.push(['CD/DVD drive 1','Disconnected <span class="sub">Client Device</span>']);
  rows.push(['Video card',o.videoKiB?fmtNum(o.videoKiB/1024,0)+' MB':'8 MB']);
  rows.push(['VMCI device','Device on the virtual machine PCI bus that provides support for the virtual machine communication interface']);
  rows.push(['Other','Additional Hardware']);
  rows.push(['Firmware',o.firmware?esc(o.firmware.toUpperCase())+(o.secureBoot?' <span class="sub">Secure Boot enabled</span>':''):'--']);
  rows.push(['Compatibility',or(compat(o.hwn))]);
  return '<table class="hw">'+rows.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+v+'</td></tr>').join('')+'</table>';
}
function summaryDS(o){
  const dc=M.byId.get(o.dc);const tpl=o.vms.filter(id=>M.byId.get(id).template).length;
  let h='<div class="hero">';
  h+=card(o.name,kv([['Type',or(o.dstype)],['URL',or(o.url||(o.address?'ds:///vmfs/volumes/'+o.address+'/':null))],['Hosts',o.hosts.length],['Virtual Machines',o.vms.length-tpl],['VM Templates',tpl],['Status',o.accessible===false?'<span class="st-crit">Inaccessible</span>':okPill('Accessible')]]));
  let u='<div class="usage">'+usageRow('Storage',o.usedMiB,o.capMiB,fmtMiB,'Free: '+(fmtMiB(o.freeMiB)||'--'))+'</div>'+kv([['Provisioned Space',or(fmtMiB(o.provMiB))],['Free Space',or(fmtMiB(o.freeMiB))+(o.freePct!=null?' <span class="dim">('+fmtNum(o.freePct,0)+'%)</span>':'')],['Over-provisioned',o.provMiB!=null&&o.capMiB?(o.provMiB>o.capMiB?'<span class="st-warn">Yes, '+fmtMiB(o.provMiB-o.capMiB)+'</span>':'No'):DASH]])+'<div class="foot">Last updated at '+(M.meta.created?esc(M.meta.created):'export time')+'</div>';
  h+=card('Capacity and Usage',u);
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=card('Details',kv([['Location',or(o.url||(o.address?'ds:///vmfs/volumes/'+o.address+'/':null))],['Type',or(o.dstype)],['Version',or(o.version)],['Block Size',o.blockSize?fmtNum(o.blockSize,0)+' MB':DASH],['Extents',o.extents!=null?fmtNum(o.extents,0):DASH],['Device',or(o.address)],['Storage I/O Control',o.sioc==null?DASH:(o.sioc?'Enabled':'Disabled')]]));
  h+=card('Datastore Capabilities',kv([['Thin Provisioning','Supported'],['Storage I/O Control',o.sioc==null?DASH:(o.sioc?'Enabled':'Disabled')],['Hardware Acceleration','Supported on all hosts'],['VMFS Upgradeable',or(o.upgradeable)]]));
  h+=relatedCard([['Datacenter',link(dc)],['Cluster',o.clusterName?esc(o.clusterName):DASH],['Hosts',listLinks(o.hosts,6)]]);
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summaryPG(o){
  const sw=M.byId.get(o.sw);const dc=M.byId.get(o.dc);
  let h='<div class="hero">';
  h+=card(o.name,kv(o.type==='pg'?[['Distributed Switch',link(sw)],['VLAN',o.vlan!=null?'VLAN access: '+o.vlan:or(o.vlanText,'None')],['Port Binding',or(o.binding)],['Number of Ports',o.ports!=null?fmtNum(o.ports,0):'Elastic'],['Hosts',o.hosts.length],['Virtual Machines',o.vms.length]]:[['Standard Switch',link(sw)],['VLAN',o.vlan!=null?'VLAN ID: '+o.vlan:DASH],['Hosts',o.hosts.length],['Virtual Machines',o.vms.length]]));
  h+=card('Network Details',kv([['Type',o.type==='pg'?'Distributed Port Group':'Standard Network'],['Datacenter',link(dc)],['Network Protocol Profile',DASH],['Powered-on VMs',o.vms.filter(id=>M.byId.get(id).on).length]]));
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=relatedCard([['Switch',link(sw)],['Datacenter',link(dc)],['Hosts',listLinks(o.hosts,6)]]);
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summarySW(o){
  const dc=M.byId.get(o.dc);
  let h='<div class="hero">';
  h+=card(o.name,kv([['Manufacturer',or(o.vendor)],['Version',or(o.version)],['Networks',o.portgroups.length],['Hosts',o.hosts.length],['Virtual Machines',o.vms.length],['MTU',o.mtu!=null?fmtNum(o.mtu,0)+' bytes':DASH],['Ports',o.ports!=null?fmtNum(o.ports,0):DASH]]));
  h+=card('Features',kv([['Network I/O Control',DASH],['Link Aggregation (LACP)',or(o.lacp)],['Discovery Protocol',DASH],['Created',or(o.created)]]));
  h+='</div><div class="cards" style="margin-top:16px">';
  h+=relatedCard([['Datacenter',link(dc)],['Port Groups',listLinks(o.portgroups,8)],['Hosts',listLinks(o.hosts,6)]]);
  h+=tagsCard();h+=customCard(o);
  h+='</div>';return h;
}
function summaryFolder(o){
  const dc=M.byId.get(o.dc);const all=folderVMs(o);
  let h='<div class="hero">';
  h+=card(o.name,statsRow([[all.length,'Virtual Machines'],[all.filter(id=>M.byId.get(id).template).length,'VM Templates'],[o.folders.length,'Folders']]));
  h+=relatedCard([['Datacenter',link(dc)],['Parent Folder',o.parent?link(M.byId.get(o.parent)):'vm'],['Path',esc(o.path)]]);
  h+='</div><div class="cards" style="margin-top:16px">'+tagsCard()+customCard(o)+'</div>';return h;
}
function folderVMs(f){let out=[...f.vms];for(const id of f.folders)out=out.concat(folderVMs(M.byId.get(id)));return out;}
function summaryRP(o){
  const cl=o.cluster?M.byId.get(o.cluster):null;
  let h='<div class="hero">';
  h+=card(o.name,kv([['Status',or(o.status)],['Virtual Machines',o.vms.length],['Path',or(o.path)]]));
  h+=card('Resource Settings',kv([['CPU Reservation',o.cpuRes!=null?fmtMhz(o.cpuRes):DASH],['CPU Limit',o.cpuLimit==null?DASH:(o.cpuLimit<0?'Unlimited':fmtMhz(o.cpuLimit))],['CPU Shares',or(o.cpuShares)],['Memory Reservation',o.memRes!=null?fmtMiB(o.memRes):DASH],['Memory Limit',o.memLimit==null?DASH:(o.memLimit<0?'Unlimited':fmtMiB(o.memLimit))],['Memory Shares',or(o.memShares)]]));
  h+='</div><div class="cards" style="margin-top:16px">'+relatedCard([['Cluster',cl?link(cl):DASH]])+tagsCard()+customCard(o)+'</div>';return h;
}
const SUMMARY={vc:summaryVC,dc:summaryDC,cluster:summaryCluster,host:summaryHost,vm:summaryVM,ds:summaryDS,pg:summaryPG,net:summaryPG,dvs:summarySW,vss:summarySW,folder:summaryFolder,rp:summaryRP};
