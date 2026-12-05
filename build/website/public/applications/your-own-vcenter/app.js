(function(){
'use strict';
const BUILD={date:'2026-12-01',commit:'4a21aac87657c6ac3d15a700de72aaa8a5e7cf10'};
const BASE='/applications/your-own-vcenter/';
const store={get(k,d){try{const v=localStorage.getItem('vsc.'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('vsc.'+k,JSON.stringify(v));}catch(e){}}};
/* ---------- Model: turn RVTools sheets into a vCenter inventory ---------- */
const TABNAMES=['vInfo','vCPU','vMemory','vDisk','vPartition','vNetwork','vCD','vUSB','vSnapshot','vTools','vSource','vRP','vCluster','vHost','vHBA','vNIC','vSwitch','vPort','dvSwitch','dvPort','vSC+VMK','vDatastore','vMultiPath','vLicense','vFileInfo','vHealth','vMetaData'];
const ALIAS={};TABNAMES.forEach(t=>ALIAS[t.toLowerCase()]=t);ALIAS['vsc_vmk']='vSC+VMK';ALIAS['vscvmk']='vSC+VMK';
const canonTab=n=>ALIAS[String(n).toLowerCase().replace(/\s+/g,'')]||String(n);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const N=v=>{if(v==null||v==='')return null;if(typeof v==='number')return isFinite(v)?v:null;const n=parseFloat(String(v).replace(/,/g,''));return isFinite(n)?n:null;};
const B=v=>v==null?null:/^(true|yes|1)$/i.test(String(v).trim());
const S=v=>v==null?null:(String(v).trim()||null);

function buildModel(raw,prefix){
  const P=prefix?prefix+'_':'';
  const sheets={};for(const n in raw.sheets){const s=raw.sheets[n];if(s&&s.cols&&s.cols.length)sheets[canonTab(n)]=s;}
  const tbl=n=>{const s=sheets[n];if(!s)return[];const c=s.cols;return s.rows.map(r=>{const o={};for(let i=0;i<c.length;i++)o[c[i]]=r[i];return o;});};
  const has=n=>!!sheets[n];
  const g=(o,...ks)=>{for(const k of ks){const v=o[k];if(v!=null&&v!=='')return v;}return null;};
  const M={meta:{},dcs:[],clusters:[],hosts:[],vms:[],datastores:[],switches:[],portgroups:[],folders:[],rps:[],byId:new Map(),alarms:[],sheets:Object.keys(sheets),custom:[]};
  let seq=0;const reg=o=>{if(!o.id.startsWith(P))o.id=P+o.id;M.byId.set(o.id,o);return o;};M.prefix=P;

  /* vCenter */
  const src=tbl('vSource')[0]||{};const md=tbl('vMetaData')[0]||{};
  const serverName=S(g(md,'Server'))||S(g(src,'Name'))||S(raw.meta&&raw.meta.server)||'vcenter.local';
  const vc=reg({id:P+'vc',type:'vc',name:serverName,version:S(g(src,'Version','API version')),build:S(g(src,'Build')),fullname:S(g(src,'Fullname')),product:S(g(src,'Product name','Product line')),apiType:S(g(src,'API type')),os:S(g(src,'OS type')),vendor:S(g(src,'Vendor'))});
  M.vc=vc;M.meta={server:serverName,rvVersion:S(g(md,'RVTools version','RVTools major version')),created:S(g(md,'xlsx creation datetime')),sourceFile:(raw.meta&&raw.meta.sourceFile)||'RVTools export'};

  /* Datacenters */
  const dcMap=new Map();
  const ensureDC=name=>{name=S(name)||'Datacenter';if(dcMap.has(name))return dcMap.get(name);const o=reg({id:'dc-'+(++seq),type:'dc',name,clusters:[],hosts:[],vms:[],datastores:[],switches:[],portgroups:[],folders:[],standalone:[]});dcMap.set(name,o);M.dcs.push(o);return o;};

  /* Clusters */
  const clMap=new Map();
  const ensureCL=(name,dcName)=>{name=S(name);if(!name)return null;let o=clMap.get(name);if(o){if(!o.dc&&dcName)o.dc=ensureDC(dcName).id;return o;}o=reg({id:'cl-'+(++seq),type:'cluster',name,dc:dcName?ensureDC(dcName).id:null,hosts:[],vms:[],datastores:new Set(),ha:null,drs:null});clMap.set(name,o);M.clusters.push(o);return o;};
  for(const r of tbl('vCluster')){const c=ensureCL(g(r,'Name'),null);if(!c)continue;Object.assign(c,{numHosts:N(g(r,'NumHosts')),effHosts:N(g(r,'numEffectiveHosts')),cores:N(g(r,'NumCpuCores')),threads:N(g(r,'NumCpuThreads')),totalCpuMhz:N(g(r,'TotalCpu')),effCpuMhz:N(g(r,'Effective Cpu')),totalMemB:N(g(r,'TotalMemory')),effMemB:N(g(r,'Effective Memory')),vmotions:N(g(r,'Num VMotions')),ha:B(g(r,'HA enabled')),failoverLevel:N(g(r,'Failover Level')),admission:B(g(r,'AdmissionControlEnabled')),hostMon:S(g(r,'Host monitoring')),isolation:S(g(r,'Isolation Response')),restartPri:S(g(r,'Restart Priority')),vmMon:S(g(r,'VM Monitoring')),drs:B(g(r,'DRS enabled')),drsMode:S(g(r,'DRS default VM behavior')),drsRate:N(g(r,'DRS vmotion rate')),dpm:B(g(r,'DPM enabled')),objId:S(g(r,'Object ID')),status:S(g(r,'OverallStatus')),cfg:S(g(r,'Config status'))});}

  /* Hosts */
  const hostMap=new Map();
  for(const r of tbl('vHost')){
    const name=S(g(r,'Host'));if(!name)continue;
    const dc=ensureDC(g(r,'Datacenter'));const cl=ensureCL(g(r,'Cluster'),dc.name);
    const esx=S(g(r,'ESX Version'))||'';const vm=/(\d+\.\d+(?:\.\d+)?)/.exec(esx);const bm=/build[- ]?(\d+)/i.exec(esx);
    const cpuModel=S(g(r,'CPU Model'));const gm=cpuModel&&/@\s*([\d.]+)\s*GHz/i.exec(cpuModel);
    const speed=N(g(r,'Speed'));
    const h=reg({id:'host-'+(++seq),type:'host',name,dc:dc.id,cluster:cl?cl.id:null,esx,esxVer:vm?vm[1]:null,build:bm?bm[1]:null,cpuModel,ghz:speed?speed/1000:(gm?parseFloat(gm[1]):null),sockets:N(g(r,'# CPU')),coresPer:N(g(r,'Cores per CPU')),cores:N(g(r,'# Cores')),htAvail:B(g(r,'HT Available')),htActive:B(g(r,'HT Active')),cpuPct:N(g(r,'CPU usage %')),memMiB:N(g(r,'# Memory')),memPct:N(g(r,'Memory usage %')),nics:N(g(r,'# NICs')),hbas:N(g(r,'# HBAs')),nVMsRv:N(g(r,'# VMs')),vcpus:N(g(r,'# vCPUs')),ratio:N(g(r,'vCPUs per Core')),vram:N(g(r,'vRAM')),vmUsedMem:N(g(r,'VM Used memory')),swapped:N(g(r,'VM Memory Swapped')),ballooned:N(g(r,'VM Memory Ballooned')),evc:S(g(r,'Current EVC')),maxEvc:S(g(r,'Max EVC')),license:S(g(r,'Assigned License(s)')),powerPolicy:S(g(r,'Current CPU power man. policy','Host Power Policy')),boot:S(g(r,'Boot time')),dns:S(g(r,'DNS Servers')),domain:S(g(r,'Domain')),ntp:S(g(r,'NTP Server(s)')),ntpd:B(g(r,'NTPD running')),tz:S(g(r,'Time Zone','Time Zone Name')),vendor:S(g(r,'Vendor')),model:S(g(r,'Model')),serial:S(g(r,'Serial number','Service tag')),bios:S(g(r,'BIOS Version')),biosDate:S(g(r,'BIOS Date')),certExp:S(g(r,'Certificate Expiry Date')),certStatus:S(g(r,'Certificate Status')),maint:B(g(r,'in Maintenance Mode')),quarantine:B(g(r,'in Quarantine Mode')),cfg:S(g(r,'Config status')),uuid:S(g(r,'UUID')),objId:S(g(r,'Object ID')),vmotion:B(g(r,'VMotion support')),vms:[],datastores:new Set(),networks:new Set(),nicList:[],hbaList:[],vmkList:[],vswList:[],pgList:[],pathList:[]});
    hostMap.set(name,h);hostMap.set(name.toLowerCase(),h);M.hosts.push(h);dc.hosts.push(h.id);if(cl)cl.hosts.push(h.id);else dc.standalone.push(h.id);
  }
  const findHost=n=>{n=S(n);if(!n)return null;return hostMap.get(n)||hostMap.get(n.toLowerCase())||null;};

  /* Datastores */
  const dsMap=new Map();
  for(const r of tbl('vDatastore')){
    const name=S(g(r,'Name'));if(!name)continue;
    const cap=N(g(r,'Capacity MiB','Capacity MB')),free=N(g(r,'Free MiB','Free MB')),prov=N(g(r,'Provisioned MiB','Provisioned MB')),used=N(g(r,'In Use MiB','In Use MB'));
    const d=reg({id:'ds-'+(++seq),type:'ds',name,dstype:S(g(r,'Type')),capMiB:cap,freeMiB:free,provMiB:prov,usedMiB:used!=null?used:(cap!=null&&free!=null?cap-free:null),freePct:N(g(r,'Free %')),nVMsRv:N(g(r,'# VMs')),nHostsRv:N(g(r,'# Hosts')),hostsRv:S(g(r,'Hosts')),clusterName:S(g(r,'Cluster name')),address:S(g(r,'Address')),url:S(g(r,'URL')),accessible:B(g(r,'Accessible')),sioc:B(g(r,'SIOC enabled')),version:S(g(r,'Version','Major Version')),blockSize:N(g(r,'Block size')),extents:N(g(r,'# Extents')),upgradeable:S(g(r,'VMFS Upgradeable')),objId:S(g(r,'Object ID')),cfg:S(g(r,'Config status')),dc:null,hosts:new Set(),vms:[],files:[]});
    dsMap.set(name,d);M.datastores.push(d);
  }
  const findDS=n=>dsMap.get(S(n))||null;

  /* Folders */
  const folderMap=new Map();
  const ensureFolder=(dc,segs)=>{let parent=null,path=dc.name;for(const seg of segs){path+='/'+seg;let f=folderMap.get(path);if(!f){f=reg({id:'folder-'+(++seq),type:'folder',name:seg,dc:dc.id,parent:parent?parent.id:null,folders:[],vms:[],path});folderMap.set(path,f);M.folders.push(f);if(parent)parent.folders.push(f.id);else dc.folders.push(f.id);}parent=f;}return parent;};

  /* Resource pools (root only unless vRP present) */
  const rpMap=new Map();
  for(const r of tbl('vRP')){const name=S(g(r,'Resource Pool name'));const path=S(g(r,'Resource Pool path'))||name;if(!name||name==='Resources')continue;const o=reg({id:'rp-'+(++seq),type:'rp',name,path,status:S(g(r,'Status')),nVMs:N(g(r,'# VMs')),cpuLimit:N(g(r,'CPU limit')),cpuRes:N(g(r,'CPU reservation')),cpuShares:N(g(r,'CPU shares')),memLimit:N(g(r,'Mem limit')),memRes:N(g(r,'Mem reservation')),memShares:N(g(r,'Mem shares')),vms:[],cluster:null});rpMap.set(name,o);M.rps.push(o);}

  /* Per-VM joins */
  const byVM=(name,key)=>{const m=new Map();for(const r of tbl(name)){const k=S(g(r,key||'VM'));if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return m;};
  const J={disk:byVM('vDisk'),nic:byVM('vNetwork'),part:byVM('vPartition'),snap:byVM('vSnapshot'),tools:byVM('vTools'),cpu:byVM('vCPU'),mem:byVM('vMemory'),cd:byVM('vCD')};
  const vinfoCols=sheets.vInfo?sheets.vInfo.cols:[];
  const ai=vinfoCols.indexOf('Annotation'),di=vinfoCols.indexOf('Datacenter');
  if(ai>=0&&di>ai)M.custom=vinfoCols.slice(ai+1,di);

  /* VMs */
  const vmMap=new Map();
  for(const r of tbl('vInfo')){
    const name=S(g(r,'VM'));if(!name)continue;
    const dcName=S(g(r,'Datacenter'));const dc=ensureDC(dcName);
    const host=findHost(g(r,'Host'));
    const clName=S(g(r,'Cluster'));const cl=host&&host.cluster?M.byId.get(host.cluster):(clName?ensureCL(clName,dc.name):null);
    const hw=S(g(r,'HW version'));const hwn=hw?N((/(\d+)/.exec(hw)||[])[1]):null;
    const folderPath=S(g(r,'Folder'))||'';
    let segs=folderPath.split('/').filter(Boolean);if(segs.length&&segs[0]===dc.name)segs=segs.slice(1);if(segs.length&&segs[0]==='vm')segs=segs.slice(1);
    const folder=segs.length?ensureFolder(dc,segs):null;
    const tools=(J.tools.get(name)||[])[0]||{};const cpu=(J.cpu.get(name)||[])[0]||{};const mem=(J.mem.get(name)||[])[0]||{};
    const power=S(g(r,'Powerstate'))||'';const on=/on/i.test(power)&&!/off/i.test(power);const susp=/susp/i.test(power);
    const custom={};M.custom.forEach(c=>{custom[c]=r[c]==null?null:String(r[c]);});
    const v=reg({id:'vm-'+(++seq),type:'vm',name,dc:dc.id,cluster:cl?cl.id:null,host:host?host.id:null,hostName:S(g(r,'Host')),folder:folder?folder.id:null,rp:S(g(r,'Resource pool')),vapp:S(g(r,'vApp')),power,on,susp,template:B(g(r,'Template'))===true,os:S(g(r,'OS according to the VMware Tools'))||S(g(r,'OS according to the configuration file')),osCfg:S(g(r,'OS according to the configuration file')),cpus:N(g(r,'CPUs')),memMiB:N(g(r,'Memory')),nNics:N(g(r,'NICs')),nDisks:N(g(r,'Disks')),provMiB:N(g(r,'Provisioned MiB','Provisioned MB')),usedMiB:N(g(r,'In Use MiB','In Use MB')),unsharedMiB:N(g(r,'Unshared MiB','Unshared MB')),diskCapMiB:N(g(r,'Total disk capacity MiB')),ip:S(g(r,'Primary IP Address')),dns:S(g(r,'DNS Name')),conn:S(g(r,'Connection state')),guestState:S(g(r,'Guest state')),heartbeat:S(g(r,'Heartbeat')),hw,hwn,firmware:S(g(r,'Firmware')),secureBoot:B(g(r,'EFI Secure boot')),cbt:B(g(r,'CBT')),latency:S(g(r,'Latency Sensitivity')),created:S(g(r,'Creation date')),bootTime:S(g(r,'PowerOn','Boot time')),annotation:S(g(r,'Annotation')),consolidate:B(g(r,'Consolidation Needed')),cfg:S(g(r,'Config status')),vmid:S(g(r,'VM ID')),uuid:S(g(r,'VM UUID','SMBIOS UUID')),videoKiB:N(g(r,'Video Ram KiB')),haPri:S(g(r,'HA Restart Priority')),ftState:S(g(r,'FT State')),encrypted:B(g(r,'Encrypted')),custom,
      toolsStatus:S(g(tools,'Tools')),toolsVer:S(g(tools,'Tools Version')),toolsReq:S(g(tools,'Required Version')),toolsPolicy:S(g(tools,'Upgrade Policy')),toolsUpg:S(g(tools,'Upgradeable')),vmVersion:S(g(tools,'VM Version')),
      cpuUsedMhz:N(g(cpu,'Overall')),cpuSockets:N(g(cpu,'Sockets')),cpuCoresPer:N(g(cpu,'Cores p/s')),cpuRes:N(g(cpu,'Reservation')),cpuLimit:N(g(cpu,'Limit')),cpuShares:N(g(cpu,'Shares')),cpuHotAdd:B(g(cpu,'Hot Add')),
      memConsumed:N(g(mem,'Consumed')),memActive:N(g(mem,'Active'))!=null?N(g(mem,'Active')):N(g(r,'Active Memory')),memBalloon:N(g(mem,'Ballooned')),memSwap:N(g(mem,'Swapped')),memRes:N(g(mem,'Reservation')),memLimit:N(g(mem,'Limit')),memShares:N(g(mem,'Shares')),memHotAdd:B(g(mem,'Hot Add')),memOverhead:N(g(mem,'Overhead')),
      disks:[],nics:[],parts:[],snaps:[],cds:[],datastores:new Set(),networks:new Set()});
    for(const d of J.disk.get(name)||[]){const path=S(g(d,'Path'))||'';const pm=/^\[([^\]]+)\]\s*(.*)$/.exec(path);const dsn=pm?pm[1]:null;const ds=dsn?findDS(dsn):null;v.disks.push({label:S(g(d,'Disk')),capMiB:N(g(d,'Capacity MiB','Capacity MB')),thin:B(g(d,'Thin')),eager:B(g(d,'Eagerly Scrub')),mode:S(g(d,'Disk Mode')),sharing:S(g(d,'Sharing mode')),ctrl:S(g(d,'Controller')),raw:B(g(d,'Raw')),path,dsName:dsn,ds:ds?ds.id:null,file:pm?pm[2]:null,shares:S(g(d,'Shares')),level:S(g(d,'Level'))});if(ds){v.datastores.add(ds.id);if(!ds.vms.includes(v.id))ds.vms.push(v.id);}}
    for(const n of J.nic.get(name)||[]){v.nics.push({label:S(g(n,'NIC label')),adapter:S(g(n,'Adapter')),network:S(g(n,'Network')),sw:S(g(n,'Switch')),connected:B(g(n,'Connected')),startConn:B(g(n,'Starts Connected')),mac:S(g(n,'Mac Address')),ip4:S(g(n,'IPv4 Address')),ip6:S(g(n,'IPv6 Address')),ntype:S(g(n,'Type'))});}
    for(const p of J.part.get(name)||[]){v.parts.push({disk:S(g(p,'Disk')),capMiB:N(g(p,'Capacity MiB','Capacity MB')),usedMiB:N(g(p,'Consumed MiB','Consumed MB')),freeMiB:N(g(p,'Free MiB','Free MB')),freePct:N(g(p,'Free %'))});}
    for(const s of J.snap.get(name)||[]){v.snaps.push({name:S(g(s,'Name')),desc:S(g(s,'Description')),date:S(g(s,'Date / time')),sizeMiB:N(g(s,'Size MiB (total)','Size MiB (vmsn)')),quiesced:B(g(s,'Quiesced')),state:S(g(s,'State'))});}
    for(const c of J.cd.get(name)||[]){v.cds.push({node:S(g(c,'Device Node')),connected:B(g(c,'Connected')),devType:S(g(c,'Device Type')),startConn:B(g(c,'Starts Connected'))});}
    vmMap.set(name,v);M.vms.push(v);dc.vms.push(v.id);if(cl)cl.vms.push(v.id);if(host)host.vms.push(v.id);if(folder)folder.vms.push(v.id);
    if(v.rp&&v.rp!=='Resources'&&rpMap.has(v.rp)){const rp=rpMap.get(v.rp);rp.vms.push(v.id);if(!rp.cluster&&cl)rp.cluster=cl.id;}
  }

  /* Networks: distributed switches and port groups */
  const dvsNames=new Set();for(const r of tbl('dvSwitch')){const n=S(g(r,'Switch','Name'));if(n)dvsNames.add(n);}
  const swMap=new Map(),pgMap=new Map();
  const ensureSW=(name,dcId)=>{name=S(name)||'vSwitch';let o=swMap.get(name);if(o){if(!o.dc&&dcId)o.dc=dcId;return o;}const isStd=dvsNames.size?!dvsNames.has(name):/^vswitch\d*$/i.test(name);o=reg({id:'dvs-'+(++seq),type:isStd?'vss':'dvs',name,dc:dcId||null,portgroups:[],hosts:new Set(),vms:new Set(),version:null,mtu:null,ports:null,vendor:'VMware, Inc.'});swMap.set(name,o);M.switches.push(o);return o;};
  const ensurePG=(name,swName,dcId)=>{name=S(name);if(!name)return null;const key=(swName||'')+'|'+name;let o=pgMap.get(key);if(o){if(!o.dc&&dcId)o.dc=dcId;return o;}const sw=ensureSW(swName,dcId);const vl=/vlan[-_ ]?(\d{1,4})/i.exec(name);o=reg({id:'pg-'+(++seq),type:sw.type==='vss'?'net':'pg',name,sw:sw.id,dc:dcId||sw.dc,vlan:vl?+vl[1]:null,vms:[],hosts:new Set(),ports:null,binding:'Static binding',pgtype:null});pgMap.set(key,o);sw.portgroups.push(o.id);M.portgroups.push(o);return o;};
  for(const r of tbl('dvSwitch')){const sw=ensureSW(g(r,'Switch','Name'),null);const dcn=S(g(r,'Datacenter'));if(dcn)sw.dc=ensureDC(dcn).id;sw.version=S(g(r,'Version'));sw.mtu=N(g(r,'Max MTU'));sw.ports=N(g(r,'# Ports'));sw.maxPorts=N(g(r,'Max Ports'));sw.nVMsRv=N(g(r,'# VMs'));sw.created=S(g(r,'Created'));sw.hostMembers=S(g(r,'Host members'));sw.vendor=S(g(r,'Vendor'))||sw.vendor;sw.lacp=S(g(r,'LACP Mode'));}
  for(const r of tbl('dvPort')){const pg=ensurePG(g(r,'Port'),g(r,'Switch'),null);if(!pg)continue;const vl=N(g(r,'VLAN'));if(vl!=null)pg.vlan=vl;else if(S(g(r,'VLAN')))pg.vlanText=S(g(r,'VLAN'));pg.ports=N(g(r,'# Ports'));pg.pgtype=S(g(r,'Type'));pg.blocked=B(g(r,'Blocked'));pg.speed=S(g(r,'Speed'));}
  for(const r of tbl('vPort')){const h=findHost(g(r,'Host'));const pg=ensurePG(g(r,'Port Group'),g(r,'Switch'),h?h.dc:null);if(!pg)continue;const vl=N(g(r,'VLAN'));if(vl!=null)pg.vlan=vl;if(h){pg.hosts.add(h.id);h.pgList.push({pg:pg.name,sw:S(g(r,'Switch')),vlan:vl,promisc:S(g(r,'Promiscuous Mode')),mac:S(g(r,'Mac Changes')),forged:S(g(r,'Forged Transmits'))});}}
  for(const v of M.vms){for(const n of v.nics){if(!n.network)continue;const pg=ensurePG(n.network,n.sw,v.dc);if(!pg)continue;n.pg=pg.id;v.networks.add(pg.id);if(!pg.vms.includes(v.id))pg.vms.push(v.id);if(v.host){pg.hosts.add(v.host);M.byId.get(v.host).networks.add(pg.id);}const sw=M.byId.get(pg.sw);sw.vms.add(v.id);if(v.host)sw.hosts.add(v.host);}}
  for(const sw of M.switches){if(!sw.dc){const cnt=new Map();for(const pid of sw.portgroups){const pg=M.byId.get(pid);for(const vid of pg.vms){const d=M.byId.get(vid).dc;cnt.set(d,(cnt.get(d)||0)+1);}}let best=null,bn=-1;cnt.forEach((n,d)=>{if(n>bn){bn=n;best=d;}});sw.dc=best||(M.dcs[0]&&M.dcs[0].id);}for(const pid of sw.portgroups){const pg=M.byId.get(pid);pg.dc=sw.dc;}}
  for(const sw of M.switches){const dc=M.byId.get(sw.dc);if(!dc)continue;if(sw.type==='dvs')dc.switches.push(sw.id);else for(const pid of sw.portgroups)dc.portgroups.push(pid);}

  /* Host-level config sheets */
  for(const r of tbl('vNIC')){const h=findHost(g(r,'Host'));if(h)h.nicList.push({dev:S(g(r,'Network Device')),driver:S(g(r,'Driver')),speed:S(g(r,'Speed')),duplex:S(g(r,'Duplex')),mac:S(g(r,'MAC')),pci:S(g(r,'PCI')),wol:S(g(r,'Wake On LAN'))});}
  for(const r of tbl('vHBA')){const h=findHost(g(r,'Host'));if(h)h.hbaList.push({dev:S(g(r,'Device')),htype:S(g(r,'Type')),status:S(g(r,'Status')),model:S(g(r,'Model')),driver:S(g(r,'Driver')),wwn:S(g(r,'WWN'))});}
  for(const r of tbl('vSC+VMK')){const h=findHost(g(r,'Host'));if(h)h.vmkList.push({dev:S(g(r,'Device')),pg:S(g(r,'Port Group')),mac:S(g(r,'Mac Address')),ip:S(g(r,'IP Address')),ip6:S(g(r,'IP 6 Address')),mask:S(g(r,'Subnet mask')),gw:S(g(r,'Gateway')),mtu:N(g(r,'MTU')),dhcp:S(g(r,'DHCP'))});}
  for(const r of tbl('vSwitch')){const h=findHost(g(r,'Host'));if(h)h.vswList.push({name:S(g(r,'Switch')),ports:N(g(r,'# Ports')),free:N(g(r,'Free Ports')),mtu:N(g(r,'MTU')),promisc:S(g(r,'Promiscuous Mode')),policy:S(g(r,'Policy'))});}
  for(const r of tbl('vMultiPath')){const h=findHost(g(r,'Host'));if(h)h.pathList.push({disk:S(g(r,'Disk')),display:S(g(r,'Display name')),policy:S(g(r,'Policy')),state:S(g(r,'Oper. State')),vendor:S(g(r,'Vendor')),model:S(g(r,'Model')),paths:[1,2,3,4].map(i=>S(g(r,'Path '+i))).filter(Boolean).length});}
  for(const r of tbl('vLicense')){(M.licenses=M.licenses||[]).push({name:S(g(r,'Name')),key:S(g(r,'Key')),total:N(g(r,'Total')),used:N(g(r,'Used')),unit:S(g(r,'Cost Unit')),expires:S(g(r,'Expiration Date')),labels:S(g(r,'Labels'))});}
  for(const r of tbl('vFileInfo')){const p=S(g(r,'Friendly Path Name'))||S(g(r,'Path'))||'';const pm=/^\[([^\]]+)\]/.exec(p);const ds=pm?findDS(pm[1]):null;if(ds)ds.files.push({name:S(g(r,'File Name')),ftype:S(g(r,'File type')),size:N(g(r,'File Size')),modified:S(g(r,'Date Modified')),path:p});}

  /* Datastore placement: datacentre, hosts, cluster membership */
  for(const d of M.datastores){
    const cnt=new Map();for(const vid of d.vms){const dc=M.byId.get(vid).dc;cnt.set(dc,(cnt.get(dc)||0)+1);}
    let best=null,bn=-1;cnt.forEach((n,k)=>{if(n>bn){bn=n;best=k;}});
    const cl=d.clusterName?clMap.get(d.clusterName):null;
    d.dc=best||(cl&&cl.dc)||(M.dcs[0]&&M.dcs[0].id);
    if(d.hostsRv){for(const hn of d.hostsRv.split(/[,;]\s*/)){const h=findHost(hn);if(h)d.hosts.add(h.id);}}
    if(cl)for(const hid of cl.hosts)d.hosts.add(hid);
    for(const vid of d.vms){const v=M.byId.get(vid);if(v.host)d.hosts.add(v.host);}
    for(const hid of d.hosts){const h=M.byId.get(hid);h.datastores.add(d.id);if(h.cluster)M.byId.get(h.cluster).datastores.add(d.id);}
    if(cl)cl.datastores.add(d.id);
    const dc=M.byId.get(d.dc);if(dc)dc.datastores.push(d.id);
  }
  for(const d of M.datastores){if(!d.files.length){for(const vid of d.vms){const v=M.byId.get(vid);for(const k of v.disks){if(k.ds===d.id&&k.file){const parts=k.file.split('/');d.files.push({name:parts[parts.length-1],folder:parts.length>1?parts[0]:null,ftype:'Virtual Disk',size:k.capMiB!=null?k.capMiB*1048576:null,modified:null,path:k.path,vm:v.id,derived:true});}}}}}

  if(!M.dcs.length)ensureDC('Datacenter');
  for(const c of M.clusters){if(!c.dc)c.dc=M.dcs[0].id;}
  for(const h of M.hosts){if(!h.dc)h.dc=M.dcs[0].id;}
  /* Sorting */
  const byName=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'});
  const sortIds=arr=>arr.sort((a,b)=>byName(M.byId.get(a),M.byId.get(b)));
  M.dcs.sort(byName);M.clusters.sort(byName);M.hosts.sort(byName);M.vms.sort(byName);M.datastores.sort(byName);M.switches.sort(byName);M.portgroups.sort(byName);M.folders.sort(byName);
  for(const dc of M.dcs){sortIds(dc.clusters);sortIds(dc.hosts);sortIds(dc.vms);sortIds(dc.datastores);sortIds(dc.switches);sortIds(dc.portgroups);sortIds(dc.folders);sortIds(dc.standalone);}
  for(const dc of M.dcs){dc.clusters=M.clusters.filter(c=>c.dc===dc.id).map(c=>c.id);}
  for(const c of M.clusters){sortIds(c.hosts);sortIds(c.vms);c.datastores=sortIds([...c.datastores]);}
  for(const h of M.hosts){sortIds(h.vms);h.datastores=sortIds([...h.datastores]);h.networks=sortIds([...h.networks]);}
  for(const f of M.folders){sortIds(f.folders);sortIds(f.vms);}
  for(const d of M.datastores){sortIds(d.vms);d.hosts=sortIds([...d.hosts]);}
  for(const sw of M.switches){sortIds(sw.portgroups);sw.hosts=sortIds([...sw.hosts]);sw.vms=sortIds([...sw.vms]);}
  for(const p of M.portgroups){sortIds(p.vms);p.hosts=sortIds([...p.hosts]);}
  for(const v of M.vms){v.datastores=sortIds([...v.datastores]);v.networks=sortIds([...v.networks]);}

  /* Capacity rollups */
  const hostCpuGhz=h=>{if(h.cores!=null&&h.ghz!=null)return h.cores*h.ghz;const cl=h.cluster?M.byId.get(h.cluster):null;if(cl&&cl.totalCpuMhz&&cl.hosts.length)return cl.totalCpuMhz/1000/cl.hosts.length;return null;};
  for(const h of M.hosts){h.cpuGhz=hostCpuGhz(h);h.cpuUsedGhz=h.cpuGhz!=null&&h.cpuPct!=null?h.cpuGhz*h.cpuPct/100:null;h.memUsedMiB=h.memMiB!=null&&h.memPct!=null?h.memMiB*h.memPct/100:null;const cl=h.cluster?M.byId.get(h.cluster):null;h.threads=h.htActive&&h.cores?h.cores*2:(cl&&cl.threads&&cl.hosts.length?Math.round(cl.threads/cl.hosts.length):h.cores);}
  const roll=ids=>{const o={cpuGhz:0,cpuUsed:0,memMiB:0,memUsed:0,cpuK:false,memK:false};for(const id of ids){const h=M.byId.get(id);if(h.cpuGhz!=null){o.cpuGhz+=h.cpuGhz;o.cpuK=true;}if(h.cpuUsedGhz!=null)o.cpuUsed+=h.cpuUsedGhz;if(h.memMiB!=null){o.memMiB+=h.memMiB;o.memK=true;}if(h.memUsedMiB!=null)o.memUsed+=h.memUsedMiB;}return o;};
  const dsRoll=ids=>{const o={cap:0,used:0,prov:0,k:false};for(const id of ids){const d=M.byId.get(id);if(d.capMiB!=null){o.cap+=d.capMiB;o.k=true;}if(d.usedMiB!=null)o.used+=d.usedMiB;if(d.provMiB!=null)o.prov+=d.provMiB;}return o;};
  for(const c of M.clusters){c.cap=roll(c.hosts);c.st=dsRoll(c.datastores);c.cores=c.cores!=null?c.cores:c.hosts.reduce((a,id)=>a+(M.byId.get(id).cores||0),0);c.threads=c.threads!=null?c.threads:c.hosts.reduce((a,id)=>a+(M.byId.get(id).threads||0),0);}
  for(const h of M.hosts){h.st=dsRoll(h.datastores);}
  for(const dc of M.dcs){dc.cap=roll(dc.hosts);dc.st=dsRoll(dc.datastores);}
  vc.cap=roll(M.hosts.map(h=>h.id));vc.st=dsRoll(M.datastores.map(d=>d.id));

  /* Alarms (vCenter default alarm definitions, default thresholds) */
  const A=M.alarms;const add=(obj,name,sev,detail)=>{A.push({id:'al-'+(A.length+1),obj:obj.id,name,sev,detail});obj.alarms=obj.alarms||[];obj.alarms.push(A[A.length-1]);};
  for(const d of M.datastores){if(d.capMiB&&d.usedMiB!=null){const p=d.usedMiB/d.capMiB*100;if(p>=85)add(d,'Datastore usage on disk','crit',p.toFixed(1)+'% used');else if(p>=75)add(d,'Datastore usage on disk','warn',p.toFixed(1)+'% used');}}
  for(const h of M.hosts){if(h.memPct!=null){if(h.memPct>=95)add(h,'Host memory usage','crit',h.memPct+'% consumed');else if(h.memPct>=90)add(h,'Host memory usage','warn',h.memPct+'% consumed');}if(h.cpuPct!=null){if(h.cpuPct>=90)add(h,'Host CPU usage','crit',h.cpuPct+'% consumed');else if(h.cpuPct>=75)add(h,'Host CPU usage','warn',h.cpuPct+'% consumed');}if(h.certStatus&&/expir/i.test(h.certStatus))add(h,'Host certificate status','warn',h.certStatus);}
  for(const v of M.vms){if(v.consolidate)add(v,'Virtual machine consolidation needed status','warn','Disk consolidation needed');if(v.memBalloon)add(v,'Virtual machine memory usage','warn',Math.round(v.memBalloon)+' MB ballooned');if(v.cfg&&/red|yellow/i.test(v.cfg))add(v,'VM configuration issue',/red/i.test(v.cfg)?'crit':'warn',v.cfg);}
  for(const o of M.byId.values()){o.status=o.alarms?(o.alarms.some(a=>a.sev==='crit')?'crit':'warn'):'ok';}
  return M;
}

/* ---------- Estate Insights: rule engine over the RVTools-derived model ---------- */
const CATS={cap:'Capacity and Headroom',res:'Resilience and Availability',perf:'Performance and Right-sizing',life:'Lifecycle and Support',sec:'Security and Hardening',stor:'Storage Efficiency',ops:'Operational Hygiene',lic:'Licensing and Cost'};
const SEVS={crit:'Critical',warn:'Warning',info:'Info',opp:'Opportunity'};
const SEV_RANK={crit:0,warn:1,opp:2,info:3};
function parseDate(s){if(s==null)return null;if(s instanceof Date)return s;const t=String(s).trim().replace(/\//g,'-').replace(' ','T');const d=new Date(t);return isNaN(d)?null:d;}
const daysBetween=(a,b)=>Math.floor((a-b)/86400000);
/* Guest OS lifecycle: pattern, end of support date, label */
const OS_LIFE=[
  [/windows server 2003|windows server 2008(?! r2)|windows server 2008 r2|windows 2000|windows xp|windows vista|windows 7|windows 8(?!\.1)|windows 8\.1/i,'2020-01-14','Microsoft extended support ended'],
  [/windows server 2012/i,'2023-10-10','Microsoft extended support ended'],
  [/windows server 2016/i,'2027-01-12','Microsoft extended support ends'],
  [/windows server 2019/i,'2029-01-09','Microsoft extended support ends'],
  [/windows 10/i,'2025-10-14','Microsoft support ended'],
  [/centos (4|5|6)\b/i,'2020-11-30','CentOS end of life'],
  [/centos 7/i,'2024-06-30','CentOS 7 end of life'],
  [/centos 8/i,'2021-12-31','CentOS 8 end of life'],
  [/red hat enterprise linux [4-6]\b/i,'2020-11-30','Red Hat maintenance support ended'],
  [/red hat enterprise linux 7/i,'2024-06-30','Red Hat maintenance support ended (ELS only)'],
  [/red hat enterprise linux 8/i,'2029-05-31','Red Hat maintenance support ends'],
  [/oracle linux [4-6]\b/i,'2021-03-01','Oracle premier support ended'],
  [/oracle linux 7/i,'2024-07-01','Oracle premier support ended'],
  [/suse linux enterprise (10|11)\b/i,'2019-03-31','SUSE general support ended'],
  [/suse linux enterprise 12/i,'2024-10-31','SUSE general support ended'],
  [/ubuntu linux.*(12|14)\.04/i,'2019-04-30','Ubuntu standard support ended'],
  [/ubuntu linux.*16\.04/i,'2021-04-30','Ubuntu standard support ended'],
  [/ubuntu linux.*18\.04/i,'2023-05-31','Ubuntu standard support ended'],
  [/debian gnu\/linux [5-9]\b/i,'2022-06-30','Debian LTS ended']
];
const ESX_LIFE=[[/^5\./,'2018-09-19'],[/^6\.0/,'2020-03-12'],[/^6\.5|^6\.7/,'2022-10-15'],[/^7\./,'2025-10-02'],[/^8\./,'2027-10-11']];

function runAnalysis(){
  const F=[];const ref=parseDate(M.meta.created)||new Date();
  const add=f=>{if(!f.objs||!f.objs.length)return;f.id=M.prefix+'f-'+(F.length+1);f.objs=[...new Set(f.objs)];F.push(f);};
  const vmsReal=M.vms.filter(v=>!v.template);
  const pctS=(a,b)=>b?Math.round(a/b*100):0;

  /* Resilience */
  for(const c of M.clusters){
    if(c.hosts.length<2)continue;
    const hs=c.hosts.map(id=>M.byId.get(id));
    if(c.cap.memK&&hs.every(h=>h.memMiB!=null)){const largest=Math.max(...hs.map(h=>h.memMiB));const remaining=c.cap.memMiB-largest;if(c.cap.memUsed>remaining)add({rule:'r1',cat:'res',sev:'crit',title:'Cluster '+c.name+' cannot absorb the loss of one host (memory)',obs:'Memory in use is '+fmtMiB(c.cap.memUsed)+'; capacity after losing the largest host would be '+fmtMiB(remaining)+' ('+pctS(c.cap.memUsed,remaining)+'% of N-1).',why:'vSphere HA would not be able to restart every VM after a host failure, and DRS would have no room to rebalance. Admission control, if enabled, will start refusing power-ons.',action:'Add a host, move workloads out, or right-size the largest memory consumers until N-1 utilisation is below 85%.',objs:[c.id],impact:'N-1 memory utilisation '+pctS(c.cap.memUsed,remaining)+'%'});else if(c.cap.memUsed>remaining*0.85)add({rule:'r2',cat:'res',sev:'warn',title:'Cluster '+c.name+' has thin N-1 memory headroom',obs:'After losing the largest host, memory utilisation would be '+pctS(c.cap.memUsed,remaining)+'%.',why:'Above 85% N-1 the cluster survives a host failure only with ballooning or swapping on the surviving hosts.',action:'Plan capacity now: the next VM growth cycle will push this cluster past its failover budget.',objs:[c.id],impact:'N-1 memory utilisation '+pctS(c.cap.memUsed,remaining)+'%'});}
    if(c.cap.cpuK){const largest=Math.max(...hs.map(h=>h.cpuGhz||0));const remaining=c.cap.cpuGhz-largest;if(remaining>0&&c.cap.cpuUsed>remaining*0.85)add({rule:'r3',cat:'res',sev:c.cap.cpuUsed>remaining?'crit':'warn',title:'Cluster '+c.name+' is short of N-1 CPU headroom',obs:'CPU in use is '+fmtGhz(c.cap.cpuUsed)+' against '+fmtGhz(remaining)+' available after a host failure ('+pctS(c.cap.cpuUsed,remaining)+'%).',why:'CPU contention after a failover shows up as CPU ready time on every VM in the cluster.',action:'Add CPU capacity or move burst-heavy VMs to a cluster with headroom.',objs:[c.id],impact:'N-1 CPU utilisation '+pctS(c.cap.cpuUsed,remaining)+'%'});}
  }
  { const off=M.clusters.filter(c=>c.ha===false);if(off.length)add({rule:'r4',cat:'res',sev:'warn',title:'vSphere HA is turned off on '+off.length+' cluster'+(off.length>1?'s':''),obs:off.map(c=>c.name).join(', ')+' run '+off.reduce((a,c)=>a+c.vms.length,0)+' VMs without automatic restart on host failure.',why:'A host failure leaves those VMs down until someone powers them on by hand.',action:'Enable vSphere HA with admission control sized for one host failure.',objs:off.map(c=>c.id)});
    const noDrs=M.clusters.filter(c=>c.drs===false);if(noDrs.length)add({rule:'r5',cat:'perf',sev:'warn',title:'DRS is turned off on '+noDrs.length+' cluster'+(noDrs.length>1?'s':''),obs:noDrs.map(c=>c.name).join(', '),why:'Without DRS, host load drifts apart and HA failovers are not rebalanced afterwards.',action:'Enable DRS; fully automated with the default migration threshold suits most workloads.',objs:noDrs.map(c=>c.id)});
    const semi=M.clusters.filter(c=>c.drs&&c.drsMode&&!/fully/i.test(c.drsMode));if(semi.length)add({rule:'r6',cat:'perf',sev:'info',title:'DRS is not fully automated on '+semi.length+' cluster'+(semi.length>1?'s':''),obs:semi.map(c=>c.name+' ('+c.drsMode+')').join(', '),why:'Manual or partial DRS only places VMs at power-on; imbalance builds up between maintenance windows.',action:'Move to fully automated unless a specific workload needs placement control (use VM overrides for those).',objs:semi.map(c=>c.id)});
    const small=M.clusters.filter(c=>c.hosts.length===2);if(small.length)add({rule:'r7',cat:'res',sev:'warn',title:small.length+' two-host cluster'+(small.length>1?'s':''),obs:small.map(c=>c.name).join(', '),why:'With two hosts, N+1 reserves 50% of the cluster, and one host in maintenance leaves no failover target at all.',action:'Grow to three hosts, or merge with a neighbouring cluster of the same hardware generation.',objs:small.map(c=>c.id)});
    const single=M.clusters.filter(c=>c.hosts.length===1);if(single.length)add({rule:'r8',cat:'res',sev:'crit',title:single.length+' single-host cluster'+(single.length>1?'s':''),obs:single.map(c=>c.name).join(', '),why:'No HA failover and no DRS; every VM on it has a single point of failure.',action:'Add hosts or migrate the workloads to a protected cluster.',objs:single.map(c=>c.id)});
    const oneDs=M.clusters.filter(c=>c.hosts.length>0&&c.datastores.length===1);if(oneDs.length)add({rule:'r9',cat:'res',sev:'warn',title:oneDs.length+' cluster'+(oneDs.length>1?'s':'')+' depend on a single datastore',obs:oneDs.map(c=>c.name+' ('+M.byId.get(c.datastores[0]).name+')').join(', '),why:'A datastore outage or a full datastore takes every VM in the cluster down at once, and there is nowhere to Storage vMotion to.',action:'Present at least a second datastore and spread VMs across them (or use a datastore cluster with SDRS).',objs:oneDs.map(c=>c.id)});
  }
  for(const c of M.clusters){const hs=c.hosts.map(id=>M.byId.get(id));if(hs.length<2)continue;
    const cpus=[...new Set(hs.map(h=>h.cpuModel).filter(Boolean))];if(cpus.length>1)add({rule:'r10',cat:'res',sev:'warn',title:'Mixed CPU generations in cluster '+c.name,obs:cpus.join(' / '),why:'vMotion between different CPU generations needs EVC; without it DRS and HA placements can fail.',action:'Confirm EVC mode is set to the oldest generation in the cluster, or separate generations into their own clusters.',objs:[c.id,...hs.map(h=>h.id)]});
    const models=[...new Set(hs.map(h=>(h.vendor||'')+' '+(h.model||'')).filter(x=>x.trim()))];if(models.length>1)add({rule:'r11',cat:'ops',sev:'info',title:'Mixed server models in cluster '+c.name,obs:models.join(', '),why:'Different firmware baselines, NIC drivers and support contracts inside one cluster complicate lifecycle management and vSAN or VCF image compliance.',action:'Standardise the cluster image (vLCM) and plan hardware refresh per model.',objs:[c.id]});
    const builds=[...new Set(hs.map(h=>h.build).filter(Boolean))];if(builds.length>1)add({rule:'r12',cat:'life',sev:'warn',title:'Hosts in cluster '+c.name+' run different ESXi builds',obs:'Builds '+builds.join(', '),why:'Mixed builds mean an interrupted or partial patch cycle; behaviour and security fixes differ between hosts.',action:'Finish the remediation with vSphere Lifecycle Manager so every host matches the cluster image.',objs:hs.map(h=>h.id)});
    const mems=[...new Set(hs.map(h=>h.memMiB).filter(x=>x!=null))];if(mems.length>1&&Math.max(...mems)/Math.min(...mems)>1.5)add({rule:'r13',cat:'cap',sev:'info',title:'Uneven host memory sizes in cluster '+c.name,obs:hs.map(h=>h.name.split('.')[0]+' '+fmtMiB(h.memMiB)).join(', '),why:'HA failover capacity is calculated on the largest host; smaller hosts cannot absorb its VMs.',action:'Level memory across the cluster or set admission control to a percentage that reflects the largest host.',objs:[c.id]});
  }

  /* Capacity and performance on hosts */
  { const over=M.hosts.filter(h=>{const r=h.ratio!=null?h.ratio:(h.vcpus&&h.cores?h.vcpus/h.cores:null);return r!=null&&r>4;});if(over.length)add({rule:'r14',cat:'perf',sev:'warn',title:over.length+' host'+(over.length>1?'s':'')+' above 4:1 vCPU to core overcommit',obs:over.map(h=>h.name.split('.')[0]+' '+fmtNum(h.ratio!=null?h.ratio:h.vcpus/h.cores,1)+':1').join(', '),why:'Beyond 4:1 on general workloads, CPU ready time climbs and latency-sensitive VMs notice first.',action:'Right-size VMs with idle vCPUs (most are over-allocated), or add cores to the cluster.',objs:over.map(h=>h.id)});
    const memOver=M.hosts.filter(h=>h.vram&&h.memMiB&&h.vram>h.memMiB*1.25);if(memOver.length)add({rule:'r15',cat:'cap',sev:'warn',title:memOver.length+' host'+(memOver.length>1?'s':'')+' with vRAM allocated above 125% of physical memory',obs:memOver.map(h=>h.name.split('.')[0]+' '+pctS(h.vram,h.memMiB)+'%').join(', '),why:'Memory overcommit is only free while VMs stay idle; under load it turns into ballooning and swapping.',action:'Trim VM memory allocations that never get touched, or add memory.',objs:memOver.map(h=>h.id)});
    const hot=M.hosts.filter(h=>h.memPct!=null&&h.memPct>=80);if(hot.length)add({rule:'r16',cat:'cap',sev:hot.some(h=>h.memPct>=90)?'crit':'warn',title:hot.length+' host'+(hot.length>1?'s':'')+' running above 80% memory',obs:hot.map(h=>h.name.split('.')[0]+' '+h.memPct+'%').join(', '),why:'Sustained host memory above 80% leaves no room for a neighbour\'s failover load.',action:'Let DRS rebalance, then address the cluster-level headroom finding.',objs:hot.map(h=>h.id)});
    const cpuHot=M.hosts.filter(h=>h.cpuPct!=null&&h.cpuPct>=70);if(cpuHot.length)add({rule:'r17',cat:'cap',sev:cpuHot.some(h=>h.cpuPct>=85)?'crit':'warn',title:cpuHot.length+' host'+(cpuHot.length>1?'s':'')+' running above 70% CPU',obs:cpuHot.map(h=>h.name.split('.')[0]+' '+h.cpuPct+'%').join(', '),why:'CPU demand above 70% at the point of export leaves little margin for peaks or failover.',action:'Check CPU ready on the VMs of these hosts; rebalance or add capacity.',objs:cpuHot.map(h=>h.id)});
  }
  /* Consolidation opportunity */
  for(const c of M.clusters){const hs=c.hosts.map(id=>M.byId.get(id));if(hs.length<3||!c.cap.cpuK||!c.cap.memK)continue;const perCpu=c.cap.cpuGhz/hs.length,perMem=c.cap.memMiB/hs.length;const need=Math.max(Math.ceil(c.cap.cpuUsed/(perCpu*0.7)),Math.ceil(c.cap.memUsed/(perMem*0.7)))+1;if(need<hs.length)add({rule:'r18',cat:'lic',sev:'opp',title:'Cluster '+c.name+' could run on '+need+' of its '+hs.length+' hosts',obs:'CPU '+pctS(c.cap.cpuUsed,c.cap.cpuGhz)+'% and memory '+pctS(c.cap.memUsed,c.cap.memMiB)+'% used at export time. Sized at 70% target utilisation plus one host for failover.',why:'Each surplus host carries '+(hs[0].cores?fmtNum(hs[0].cores,0)+' licensed cores':'licence')+' plus power, support and rack space.',action:'Validate against peak (not point-in-time) utilisation, then evacuate and repurpose '+(hs.length-need)+' host'+(hs.length-need>1?'s':'')+' or merge with another cluster.',objs:[c.id],impact:(hs.length-need)+' host'+(hs.length-need>1?'s':'')+' reclaimable'+(hs[0].cores?' ('+fmtNum(hs[0].cores*(hs.length-need),0)+' cores)':'')});}
  { const lowCore=M.hosts.filter(h=>h.sockets&&h.cores&&h.cores/h.sockets<16);if(lowCore.length)add({rule:'r19',cat:'lic',sev:'opp',title:lowCore.length+' host'+(lowCore.length>1?'s':'')+' below the 16-core-per-CPU licensing minimum',obs:lowCore.map(h=>h.name.split('.')[0]+' '+fmtNum(h.cores/h.sockets,0)+' cores/CPU').join(', '),why:'Per-core licensing bills a minimum of 16 cores per CPU, so these hosts pay for cores they do not have.',action:'Prefer fewer sockets with more cores at the next refresh; consolidate onto higher-core hosts now if licences are due.',objs:lowCore.map(h=>h.id),impact:fmtNum(lowCore.reduce((a,h)=>a+(16-h.cores/h.sockets)*h.sockets,0),0)+' licensed cores without silicon'});}

  /* Storage */
  { const full=M.datastores.filter(d=>d.capMiB&&d.usedMiB!=null&&d.usedMiB/d.capMiB>=0.75);if(full.length)add({rule:'r20',cat:'cap',sev:full.some(d=>d.usedMiB/d.capMiB>=0.85)?'crit':'warn',title:full.length+' datastore'+(full.length>1?'s':'')+' above 75% used',obs:full.map(d=>d.name+' '+pctS(d.usedMiB,d.capMiB)+'%').join(', '),why:'Thin disks and snapshots grow without warning; a full datastore pauses every VM on it.',action:'Storage vMotion the largest VMs to datastores with free space, delete stale snapshots, or expand the LUN.',objs:full.map(d=>d.id),impact:'Also raised as the "Datastore usage on disk" alarm'});
    const overp=M.datastores.filter(d=>d.capMiB&&d.provMiB&&d.provMiB>d.capMiB*1.5);if(overp.length)add({rule:'r21',cat:'stor',sev:'warn',title:overp.length+' datastore'+(overp.length>1?'s':'')+' over-provisioned beyond 150%',obs:overp.map(d=>d.name+' '+pctS(d.provMiB,d.capMiB)+'%').join(', '),why:'Thin provisioning ratios above 1.5:1 can fill the datastore from normal guest writes alone.',action:'Set a datastore usage alarm at 70% and keep a reclaim runbook (unmap, snapshot clean-up) for these datastores.',objs:overp.map(d=>d.id)});
    const dsVm=new Map();for(const d of M.datastores)for(const vid of d.vms){const v=M.byId.get(vid);if(v.dc!==d.dc)dsVm.set(d.id,(dsVm.get(d.id)||0)+1);}
    const thick=[];let thickMiB=0;for(const v of M.vms)for(const k of v.disks){if(k.thin===false&&!k.raw){thick.push(v.id);thickMiB+=k.capMiB||0;}}
    if(thick.length)add({rule:'r22',cat:'stor',sev:'opp',title:[...new Set(thick)].length+' VMs carry thick-provisioned disks',obs:fmtMiB(thickMiB)+' allocated thick.',why:'Thick disks reserve capacity the guest may never write; on flash arrays with inline dedup the reservation buys nothing.',action:'Convert to thin during the next Storage vMotion (change disk format), starting with the largest disks on the fullest datastores.',objs:[...new Set(thick)],impact:'Up to '+fmtMiB(thickMiB)+' thick allocation'});
    const snapOld=M.vms.filter(v=>v.snaps.some(s=>{const d=parseDate(s.date);return d&&daysBetween(ref,d)>7;}));const snapMiB=snapOld.reduce((a,v)=>a+v.snaps.reduce((b,s)=>b+(s.sizeMiB||0),0),0);
    if(snapOld.length)add({rule:'r23',cat:'ops',sev:snapOld.some(v=>v.snaps.some(s=>{const d=parseDate(s.date);return d&&daysBetween(ref,d)>30;}))?'warn':'info',title:snapOld.length+' VM'+(snapOld.length>1?'s':'')+' with snapshots older than 7 days',obs:'Total snapshot size '+fmtMiB(snapMiB)+'. Oldest: '+Math.max(...snapOld.flatMap(v=>v.snaps.map(s=>{const d=parseDate(s.date);return d?daysBetween(ref,d):0;})))+' days.',why:'Snapshots are delta chains, not backups: they slow the VM, grow until the datastore fills and make consolidation risky the longer they live.',action:'Consolidate or delete; set a vCenter alarm for snapshot age above 3 days.',objs:snapOld.map(v=>v.id),impact:fmtMiB(snapMiB)+' reclaimable'});
    const off=vmsReal.filter(v=>!v.on&&!v.susp);const offMiB=off.reduce((a,v)=>a+(v.provMiB||0),0);
    if(off.length)add({rule:'r24',cat:'stor',sev:'opp',title:off.length+' powered-off VMs hold '+fmtMiB(offMiB)+' of provisioned storage',obs:off.length+' of '+vmsReal.length+' VMs are powered off at export time.',why:'Powered-off VMs still consume datastore space, backup capacity and inventory attention; most are decommissioned systems nobody has deleted.',action:'Tag with an owner and expiry; archive to cheap storage or delete after 30 days without a claim.',objs:off.map(v=>v.id),impact:fmtMiB(offMiB)+' reclaimable'});
    const bigIdle=[];for(const v of M.vms)for(const p of v.parts){if(p.capMiB&&p.capMiB>=102400&&p.usedMiB!=null&&p.usedMiB/p.capMiB<0.1)bigIdle.push(v.id);}
    if(bigIdle.length)add({rule:'r25',cat:'stor',sev:'opp',title:[...new Set(bigIdle)].length+' VMs have guest partitions over 100 GB that are less than 10% used',obs:'Oversized guest disks on thick or lazy-zeroed storage waste capacity; on thin storage they still inflate backups and replication.',why:'Disk sizes set at build time rarely match what the application uses years later.',action:'Shrink at next rebuild or migrate the data to a right-sized disk.',objs:[...new Set(bigIdle)]});
    const dsNoVms=M.datastores.filter(d=>!d.vms.length&&d.capMiB);if(dsNoVms.length)add({rule:'r26',cat:'stor',sev:'info',title:dsNoVms.length+' datastore'+(dsNoVms.length>1?'s':'')+' with no VMs',obs:dsNoVms.map(d=>d.name+' '+(fmtMiB(d.capMiB)||'')).join(', '),why:'Empty datastores are either staging areas or forgotten LUNs still consuming array capacity.',action:'Confirm purpose; unmount and reclaim on the array if unused.',objs:dsNoVms.map(d=>d.id)});
  }
  /* Guest partitions */
  { const crit=[],warn=[];for(const v of M.vms)for(const p of v.parts){if(!p.capMiB||p.usedMiB==null)continue;const u=p.usedMiB/p.capMiB;if(u>=0.95)crit.push(v.id);else if(u>=0.9)warn.push(v.id);}
    if(crit.length)add({rule:'r27',cat:'cap',sev:'crit',title:[...new Set(crit)].length+' VMs have a guest partition above 95% full',obs:'Reported by VMware Tools at export time.',why:'A full system or data volume stops the application and, for Windows, can stop the OS booting.',action:'Extend the virtual disk and the guest partition, or clear logs and temp data now.',objs:[...new Set(crit)]});
    if(warn.length)add({rule:'r28',cat:'cap',sev:'warn',title:[...new Set(warn)].length+' VMs have a guest partition between 90% and 95% full',obs:'Reported by VMware Tools at export time.',why:'These will cross 95% within the normal growth cycle.',action:'Schedule disk extensions before they become incidents.',objs:[...new Set(warn)]});
  }
  /* Networking and VM configuration */
  { const e1000=M.vms.filter(v=>v.nics.some(n=>/e1000/i.test(n.adapter||'')));if(e1000.length)add({rule:'r29',cat:'perf',sev:'warn',title:e1000.length+' VMs use E1000 or E1000e network adapters',obs:e1000.length+' of '+M.vms.length+' VMs ('+pctS(e1000.length,M.vms.length)+'%).',why:'E1000 is an emulated Intel NIC: higher CPU cost per packet, lower throughput and no RSS or multiqueue. VMXNET3 is the paravirtual adapter VMware recommends for every supported guest.',action:'Replace with VMXNET3 (requires VMware Tools; the guest keeps its IP if you note the MAC and adapter settings first).',objs:e1000.map(v=>v.id)});
    const disc=M.vms.filter(v=>v.on&&v.nics.some(n=>n.connected===false));if(disc.length)add({rule:'r30',cat:'ops',sev:'info',title:disc.length+' powered-on VMs have a disconnected network adapter',obs:'Adapter present but not connected.',why:'Usually a leftover from troubleshooting or a half-finished migration; it confuses capacity and security reviews.',action:'Remove the adapter or reconnect it.',objs:disc.map(v=>v.id)});
    const cd=M.vms.filter(v=>v.cds.some(c=>c.connected));if(cd.length)add({rule:'r31',cat:'ops',sev:'warn',title:cd.length+' VMs have a CD/DVD device connected',obs:'ISO or client device still attached.',why:'A connected CD device blocks vMotion in some configurations and keeps ISO files pinned on datastores.',action:'Disconnect after installation; use a content library for ISOs.',objs:cd.map(v=>v.id)});
    const bios=vmsReal.filter(v=>v.firmware&&/bios/i.test(v.firmware));if(bios.length)add({rule:'r32',cat:'sec',sev:'info',title:bios.length+' VMs boot with legacy BIOS firmware',obs:pctS(bios.length,vmsReal.length)+'% of VMs.',why:'BIOS firmware rules out Secure Boot, vTPM and Windows 11 / Server 2025 requirements; it is also the default a VM keeps forever once built.',action:'Build new VMs with EFI; convert existing Windows VMs with MBR2GPT at the next maintenance window.',objs:bios.map(v=>v.id)});
    const noSB=vmsReal.filter(v=>v.firmware&&/efi/i.test(v.firmware)&&v.secureBoot===false);if(noSB.length)add({rule:'r33',cat:'sec',sev:'opp',title:noSB.length+' EFI VMs run without Secure Boot',obs:'Secure Boot is disabled in VM options.',why:'Secure Boot blocks unsigned boot loaders and kernel drivers; it is a one-click hardening for supported guests.',action:'Enable Secure Boot in VM options (confirm the guest OS supports it first).',objs:noSB.map(v=>v.id)});
    const maxHw=Math.max(...M.vms.map(v=>v.hwn||0));const allEsx8=M.hosts.length&&M.hosts.every(h=>h.esxVer&&/^8\./.test(h.esxVer));const target=allEsx8?20:maxHw;
    const oldHw=vmsReal.filter(v=>v.hwn&&v.hwn<target);if(oldHw.length&&target>0)add({rule:'r34',cat:'life',sev:'opp',title:oldHw.length+' VMs are below virtual hardware version '+target,obs:'Versions in use: '+[...new Set(oldHw.map(v=>v.hw))].sort().join(', ')+'. Hosts support vmx-21.',why:'Newer hardware versions unlock larger VMs, vNVMe, vTPM and the latest guest features; very old versions block some hosts upgrades.',action:'Schedule compatibility upgrades with the next guest patch cycle (requires a power cycle; take a snapshot first).',objs:oldHw.map(v=>v.id)});
    const noId=vmsReal.filter(v=>v.on&&!v.ip&&!v.dns&&!v.nics.some(n=>n.ip4));if(noId.length)add({rule:'r35',cat:'ops',sev:'info',title:noId.length+' powered-on VMs report no IP address or DNS name',obs:'VMware Tools is not returning guest identity.',why:'Without Tools data, vCenter cannot show guest state, quiesce backups or run guest operations.',action:'Install or repair VMware Tools (open-vm-tools on Linux).',objs:noId.map(v=>v.id)});
    const toolsBad=M.vms.filter(v=>v.toolsStatus&&/notinstalled|notrunning/i.test(v.toolsStatus)&&v.on);if(toolsBad.length)add({rule:'r36',cat:'ops',sev:'warn',title:toolsBad.length+' powered-on VMs without running VMware Tools',obs:'Status reported as not installed or not running.',why:'No graceful shutdown, no quiesced snapshots, no guest metrics.',action:'Install or start VMware Tools.',objs:toolsBad.map(v=>v.id)});
    const vers=M.vms.map(v=>parseInt(v.toolsVer,10)).filter(n=>isFinite(n));if(vers.length){const latest=Math.max(...vers);const old=M.vms.filter(v=>parseInt(v.toolsVer,10)<latest&&!v.template);if(old.length&&old.length<M.vms.length)add({rule:'r37',cat:'life',sev:'info',title:old.length+' VMs run an older VMware Tools build than the newest in the estate ('+latest+')',obs:'Builds in use: '+[...new Set(M.vms.map(v=>v.toolsVer).filter(Boolean))].sort().join(', '),why:'Tools carries the paravirtual drivers; old builds miss performance and security fixes.',action:'Set the Tools upgrade policy to upgrade at power cycle, or push through the guest patching tool.',objs:old.map(v=>v.id)});}
    const noCbt=vmsReal.filter(v=>v.cbt===false&&v.on);if(noCbt.length)add({rule:'r38',cat:'ops',sev:'opp',title:noCbt.length+' powered-on VMs have Changed Block Tracking disabled',obs:pctS(noCbt.length,vmsReal.length)+'% of VMs.',why:'Without CBT every backup reads the full disk; backup windows and array load grow with the estate.',action:'Enable CBT (ctkEnabled) through the backup product or PowerCLI; takes effect after a power cycle or snapshot.',objs:noCbt.map(v=>v.id)});
    const consol=M.vms.filter(v=>v.consolidate);if(consol.length)add({rule:'r39',cat:'ops',sev:'warn',title:consol.length+' VMs need disk consolidation',obs:'Delta disks remain after a snapshot removal failed.',why:'Unconsolidated deltas keep growing and slow the VM until consolidated.',action:'Run Snapshots > Consolidate during a low-I/O window.',objs:consol.map(v=>v.id)});
    const mis=[];for(const v of M.vms){const seen=new Set();for(const k of v.disks){const m=/^\[[^\]]+\]\s*([^/]+)\//.exec(k.path||'');if(m&&m[1]!==v.name&&!seen.has(v.id)){seen.add(v.id);mis.push(v.id);}}}
    if(mis.length)add({rule:'r40',cat:'ops',sev:'info',title:mis.length+' VMs store their files in a folder that does not match the VM name',obs:'Usually the result of a rename without a Storage vMotion.',why:'Makes datastore browsing, restores and troubleshooting error-prone.',action:'Storage vMotion the VM (even to the same datastore) to rename the folder.',objs:mis});
    const numa=[];for(const v of M.vms){if(!v.on||!v.host)continue;const h=M.byId.get(v.host);const cps=h.coresPer||(h.sockets&&h.cores?h.cores/h.sockets:null);if(cps&&v.cpus>cps)numa.push(v.id);}
    if(numa.length)add({rule:'r41',cat:'perf',sev:'info',title:numa.length+' VMs have more vCPUs than one physical socket on their host',obs:'These VMs span NUMA nodes.',why:'Memory access across NUMA nodes is slower; the guest only optimises for it if the vCPU topology matches (virtual sockets = NUMA nodes).',action:'Check the VM\'s cores-per-socket setting matches the host topology, or reduce vCPUs if the VM does not use them.',objs:numa});
  }
  /* Lifecycle */
  { const byOs=new Map();for(const v of vmsReal){const os=v.os||'';for(const [re,date,label] of OS_LIFE){if(re.test(os)){const k=date+'|'+label+'|'+os;if(!byOs.has(k))byOs.set(k,{date,label,os,ids:[]});byOs.get(k).ids.push(v.id);break;}}}
    const eol=[],soon=[];for(const e of byOs.values()){const d=parseDate(e.date);const days=daysBetween(d,ref);if(days<0)eol.push(e);else if(days<365)soon.push(e);}
    if(eol.length)add({rule:'r42',cat:'life',sev:'crit',title:eol.reduce((a,e)=>a+e.ids.length,0)+' VMs run a guest OS that is past end of support',obs:eol.map(e=>e.ids.length+' x '+e.os+' ('+e.label+' '+e.date+')').join('; '),why:'No security patches. These are the systems auditors and ransomware find first.',action:'Upgrade in place where the application allows, otherwise rebuild on a supported release; isolate on a restricted port group meanwhile.',objs:eol.flatMap(e=>e.ids)});
    if(soon.length)add({rule:'r43',cat:'life',sev:'warn',title:soon.reduce((a,e)=>a+e.ids.length,0)+' VMs run a guest OS whose support ends within 12 months',obs:soon.map(e=>e.ids.length+' x '+e.os+' ('+e.label+' '+e.date+')').join('; '),why:'Upgrade projects for application servers take longer than a year once testing is included.',action:'Start the upgrade programme now; prioritise internet-facing and regulated workloads.',objs:soon.flatMap(e=>e.ids)});
    const esxEol=[],esxSoon=[];for(const h of M.hosts){if(!h.esxVer)continue;for(const [re,date] of ESX_LIFE){if(re.test(h.esxVer)){const days=daysBetween(parseDate(date),ref);if(days<0)esxEol.push(h);else if(days<365)esxSoon.push(h);break;}}}
    if(esxEol.length)add({rule:'r44',cat:'life',sev:'crit',title:esxEol.length+' host'+(esxEol.length>1?'s':'')+' run an ESXi release past end of general support',obs:[...new Set(esxEol.map(h=>'ESXi '+h.esxVer))].join(', '),why:'No security patches without extended support; also blocks newer VM hardware and VCF alignment.',action:'Upgrade to ESXi 8.0 U3 (or the VCF 9 baseline) via vSphere Lifecycle Manager.',objs:esxEol.map(h=>h.id)});
    if(esxSoon.length)add({rule:'r45',cat:'life',sev:'warn',title:esxSoon.length+' host'+(esxSoon.length>1?'s':'')+' run an ESXi release whose general support ends within 12 months',obs:[...new Set(esxSoon.map(h=>'ESXi '+h.esxVer))].join(', '),why:'Plan the upgrade window before support lapses.',action:'Schedule the vLCM upgrade.',objs:esxSoon.map(h=>h.id)});
    const cert=M.hosts.filter(h=>h.certStatus&&/expir/i.test(h.certStatus));if(cert.length)add({rule:'r46',cat:'sec',sev:'warn',title:cert.length+' host'+(cert.length>1?'s':'')+' with an expiring or expired certificate',obs:cert.map(h=>h.name.split('.')[0]+(h.certExp?' '+h.certExp:'')).join(', '),why:'Expired host certificates break vCenter connectivity and backup proxies.',action:'Renew through vCenter (Certificates > Renew) before expiry.',objs:cert.map(h=>h.id)});
    const ntp=M.hosts.filter(h=>h.ntpd===false||(h.ntp===null&&h.ntpd===null&&false));if(ntp.length)add({rule:'r47',cat:'ops',sev:'warn',title:ntp.length+' host'+(ntp.length>1?'s':'')+' without a running NTP service',obs:ntp.map(h=>h.name.split('.')[0]).join(', '),why:'Clock drift breaks Kerberos, certificate validation and log correlation.',action:'Configure NTP (or PTP) and set the service to start with the host.',objs:ntp.map(h=>h.id)});
    const maint=M.hosts.filter(h=>h.maint);if(maint.length)add({rule:'r48',cat:'cap',sev:'info',title:maint.length+' host'+(maint.length>1?'s':'')+' in maintenance mode at export time',obs:maint.map(h=>h.name.split('.')[0]).join(', '),why:'Capacity figures exclude these hosts; if they are permanently parked they are wasted licences.',action:'Return to service or remove from the cluster.',objs:maint.map(h=>h.id)});
  }
  /* Large VMs */
  { const big=vmsReal.filter(v=>(v.cpus||0)>=16||(v.memMiB||0)>=131072);if(big.length)add({rule:'r49',cat:'perf',sev:'info',title:big.length+' large VMs (16+ vCPU or 128+ GB)',obs:'Largest: '+big.slice().sort((a,b)=>(b.cpus||0)-(a.cpus||0)).slice(0,5).map(v=>v.name+' ('+v.cpus+' vCPU, '+fmtMiB(v.memMiB)+')').join(', '),why:'Monster VMs limit DRS placement choices and dominate HA failover maths.',action:'Confirm they use what they have (CPU ready, active memory); right-size the ones that do not.',objs:big.map(v=>v.id)});}


  /* Usage-based right-sizing: only when the export carries usage columns */
  { const on=vmsReal.filter(v=>v.on);const hasCpu=on.some(v=>v.cpuUsedMhz!=null),hasMem=on.some(v=>v.memActive!=null);
    const perVcpu=v=>{const h=v.host?M.byId.get(v.host):null;return (h&&h.ghz?h.ghz:2)*1000;};
    const util=v=>v.cpuUsedMhz!=null&&v.cpus?v.cpuUsedMhz/(v.cpus*perVcpu(v)):null;
    if(hasCpu){
      const idle=on.filter(v=>v.cpuUsedMhz!=null&&v.cpuUsedMhz<100&&(!hasMem||v.memActive==null||!v.memMiB||v.memActive/v.memMiB<0.1));
      if(idle.length)add({rule:'u1',cat:'perf',sev:'opp',title:idle.length+' powered-on VMs are idle (under 100 MHz CPU'+(hasMem?', under 10% active memory':'')+')',obs:idle.reduce((x,v)=>x+(v.cpus||0),0)+' vCPU and '+fmtMiB(idle.reduce((x,v)=>x+(v.memMiB||0),0))+' allocated to VMs doing nothing at export time.',why:'Idle VMs still cost licence cores, backup capacity and DRS headroom; most are forgotten test systems or decommissioned services left powered on.',action:'Confirm with owners, then power off and reclaim after 30 days; keep a snapshot-free archive if retention requires it.',objs:idle.map(v=>v.id),impact:idle.reduce((x,v)=>x+(v.cpus||0),0)+' vCPU and '+fmtMiB(idle.reduce((x,v)=>x+(v.memMiB||0),0))+' reclaimable'});
      const overCpu=on.filter(v=>(v.cpus||0)>=4&&util(v)!=null&&util(v)<0.1&&!idle.includes(v));const reclaimCpu=overCpu.reduce((x,v)=>x+(v.cpus-Math.max(2,Math.ceil(v.cpus*util(v)/0.4))),0);
      if(overCpu.length)add({rule:'u2',cat:'perf',sev:'opp',title:overCpu.length+' VMs with 4 or more vCPUs use less than 10% of them',obs:'Right-sizing to a 40% target with a two-vCPU floor releases '+reclaimCpu+' vCPU.',why:'Over-allocated vCPUs raise co-scheduling cost on the host and inflate the vCPU:core ratio without making the VM faster.',action:'Reduce vCPUs at the next maintenance window (hot-remove where the guest allows); validate against peak with 30 days of metrics first.',objs:overCpu.map(v=>v.id),impact:reclaimCpu+' vCPU reclaimable'});
      const hot=on.filter(v=>util(v)!=null&&util(v)>0.8);
      if(hot.length)add({rule:'u3',cat:'perf',sev:'warn',title:hot.length+' VMs run above 80% CPU of their allocation',obs:hot.slice(0,6).map(v=>v.name+' '+Math.round(util(v)*100)+'%').join(', ')+(hot.length>6?' and more':''),why:'Sustained CPU saturation inside the guest means queued work and slow response; adding vCPUs only helps if the host has spare cores.',action:'Check guest process load and CPU ready; add vCPUs or move to a quieter host.',objs:hot.map(v=>v.id)});
    }
    if(hasMem){
      const overMem=on.filter(v=>(v.memMiB||0)>=8192&&v.memActive!=null&&v.memActive/v.memMiB<0.15&&!(v.cpuUsedMhz!=null&&v.cpuUsedMhz<100));
      const target=v=>Math.max(2048,Math.ceil(v.memActive*2.5/1024)*1024);const reclaimMem=overMem.reduce((x,v)=>x+Math.max(0,v.memMiB-target(v)),0);
      if(overMem.length)add({rule:'u4',cat:'perf',sev:'opp',title:overMem.length+' VMs with 8 GB or more use less than 15% of their memory',obs:'Right-sizing to 2.5x active memory with a 2 GB floor releases '+fmtMiB(reclaimMem)+'.',why:'Allocated but inactive memory is still reserved by the host for HA failover maths and ballooning, and it inflates licence and capacity planning.',action:'Reduce allocation after confirming the guest working set over a full business cycle (month-end, batch windows).',objs:overMem.map(v=>v.id),impact:fmtMiB(reclaimMem)+' memory reclaimable'});
    }
    const pressure=on.filter(v=>(v.memBalloon||0)>0||(v.memSwap||0)>0);
    if(pressure.length)add({rule:'u5',cat:'perf',sev:'warn',title:pressure.length+' VMs are ballooning or swapping',obs:pressure.slice(0,6).map(v=>v.name+(v.memSwap?' swap '+fmtMiB(v.memSwap):'')+(v.memBalloon?' balloon '+fmtMiB(v.memBalloon):'')).join(', '),why:'Host memory pressure has reached the guest; swapped pages are served from disk at a fraction of memory speed.',action:'Rebalance with DRS, remove memory limits, or add host memory; review the cluster headroom finding.',objs:pressure.map(v=>v.id)});
    const limited=on.filter(v=>(v.cpuLimit!=null&&v.cpuLimit>=0)||(v.memLimit!=null&&v.memLimit>=0));
    if(limited.length)add({rule:'u6',cat:'perf',sev:'warn',title:limited.length+' VMs have a CPU or memory limit set',obs:limited.slice(0,6).map(v=>v.name+(v.cpuLimit!=null&&v.cpuLimit>=0?' CPU '+fmtNum(v.cpuLimit,0)+' MHz':'')+(v.memLimit!=null&&v.memLimit>=0?' memory '+fmtMiB(v.memLimit):'')).join(', ')+(limited.length>6?' and more':''),why:'Limits throttle a VM even when the host is idle; a memory limit below the allocation forces ballooning. They are the most common cause of unexplained slowness.',action:'Remove the limit and right-size the allocation instead.',objs:limited.map(v=>v.id)});
    const fullRes=on.filter(v=>v.memRes!=null&&v.memMiB&&v.memRes>=v.memMiB);
    if(fullRes.length)add({rule:'u7',cat:'cap',sev:'info',title:fullRes.length+' VMs reserve all of their memory',obs:fmtMiB(fullRes.reduce((x,v)=>x+(v.memMiB||0),0))+' reserved and unavailable for overcommit.',why:'Full reservations are correct for latency-sensitive or vendor-mandated workloads, and wasteful elsewhere; HA admission control counts them in full.',action:'Keep reservations only where a vendor requires them.',objs:fullRes.map(v=>v.id)});
    const hostPressure=M.hosts.filter(h=>(h.swapped||0)>0||(h.ballooned||0)>0);
    if(hostPressure.length)add({rule:'u8',cat:'cap',sev:'warn',title:hostPressure.length+' host'+(hostPressure.length>1?'s':'')+' report ballooned or swapped VM memory',obs:hostPressure.map(h=>h.name.split('.')[0]+(h.ballooned?' balloon '+fmtMiB(h.ballooned):'')+(h.swapped?' swap '+fmtMiB(h.swapped):'')).join(', '),why:'The host has run out of free memory and is reclaiming from guests.',action:'Rebalance or add memory; check for VMs with limits.',objs:hostPressure.map(h=>h.id)});
  }
  F.sort((a,b)=>SEV_RANK[a.sev]-SEV_RANK[b.sev]||b.objs.length-a.objs.length);
  M.findings=F;
  M.findingsByObj=new Map();for(const f of F)for(const id of f.objs){if(!M.findingsByObj.has(id))M.findingsByObj.set(id,[]);M.findingsByObj.get(id).push(f);}
  return F;
}
/* Scope: ids of an object and everything beneath it in the inventory */
function scopeIds(o){
  const s=new Set([o.id]);
  switch(o.type){
    case 'vc':M.byId.forEach((_,k)=>s.add(k));break;
    case 'dc':o.clusters.forEach(i=>s.add(i));o.hosts.forEach(i=>s.add(i));o.vms.forEach(i=>s.add(i));o.datastores.forEach(i=>s.add(i));M.portgroups.filter(p=>p.dc===o.id).forEach(p=>s.add(p.id));break;
    case 'cluster':o.hosts.forEach(i=>s.add(i));o.vms.forEach(i=>s.add(i));o.datastores.forEach(i=>s.add(i));break;
    case 'host':o.vms.forEach(i=>s.add(i));break;
    case 'ds':o.vms.forEach(i=>s.add(i));break;
    case 'pg':case 'net':o.vms.forEach(i=>s.add(i));break;
    case 'dvs':case 'vss':o.portgroups.forEach(i=>{s.add(i);M.byId.get(i).vms.forEach(v=>s.add(v));});break;
    case 'folder':folderVMs(o).forEach(i=>s.add(i));o.folders.forEach(i=>s.add(i));break;
    case 'rp':o.vms.forEach(i=>s.add(i));break;
  }
  return s;
}
function findingsFor(o){const s=scopeIds(o);return M.findings.map(f=>{const hit=f.objs.filter(id=>s.has(id));return hit.length?{f,hit}:null;}).filter(Boolean);}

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

/* ---------- App state, routing, tree, header ---------- */
const $=id=>document.getElementById(id);
let M=null;
const st={page:'inv',view:'hc',obj:'vc',tab:'summary',sub:null,open:new Set(),strip:'tasks',stripOpen:false,hist:[]};
const VIEWS={hc:'Hosts and Clusters',vt:'VMs and Templates',st:'Storage',nw:'Networking'};
function viewOf(o){switch(o.type){case 'ds':return 'st';case 'pg':case 'net':case 'dvs':case 'vss':return 'nw';case 'folder':return 'vt';case 'cluster':case 'host':case 'rp':return 'hc';case 'vm':return (st.view==='vt'||st.view==='hc')?st.view:(o.host?'hc':'vt');default:return null;}}
function visibleIn(o,v){switch(o.type){case 'vc':case 'dc':return true;case 'vm':return v==='hc'||v==='vt';case 'cluster':case 'host':case 'rp':return v==='hc';case 'folder':return v==='vt';case 'ds':return v==='st';default:return v==='nw';}}

/* Routing: #<objId>.<tab>.<sub>  |  #home  #shortcuts  #lists.<cat>  #tasks  #events */
function parseHash(){const h=(location.hash||'').replace(/^#/,'');if(!h)return null;const p=h.split('.');return {a:p[0],b:p[1]||null,c:p[2]||null};}
/* What the vCenters came from. */
function exportsLabel(){const act=FLEET.exports.filter(e=>e.status==='active');const vcf=act.filter(e=>/VCF Operations/i.test(e.rv||'')).length;const k=act.length,s=k===1?'':'s';return vcf&&vcf===k?k+' VCF Operations view'+s:vcf?k+' exports (RVTools and VCF Operations)':k+' RVTools export'+s;}
function go(obj,tab,sub,replace){
  const h='#'+obj+(tab?'.'+tab:'')+(sub?'.'+sub:'');
  if(location.hash===h){route();return;}
  try{if(replace)history.replaceState(null,'',h);else location.hash=h;}catch(e){}
  if(replace)route();
}
window.addEventListener('hashchange',route);
function route(){
  const r=parseHash();closeMenus();
  if(!FLEET.models.length){st.page='fleet';st.sub='exports';renderPage();return;}
  if(!r){go('fleet',null,null,true);return;}
  if(r.a==='fleet'){st.page='fleet';st.sub=r.b;st.sub2=r.c;renderPage();return;}
  if(['home','shortcuts','lists','tasks','events','tags','na','insights'].includes(r.a)){const pm=modelOfId(r.b);if(pm)M=pm;if(!M)M=FLEET.models[0];st.page=r.a;st.sub=r.b;renderPage();return;}
  const hit=FLEET.byId.get(r.a);if(!hit){go('fleet',null,null,true);return;}
  M=hit.m;const o=hit.o;
  st.page='inv';st.obj=o.id;
  const tabs=TABS[o.type]||TABS.folder;const t=r.b&&tabs.some(x=>tabKey(x)===r.b)?r.b:'summary';
  st.tab=t;st.sub=r.c;
  const v=viewOf(o);if(v)st.view=v;
  expandTo(o);renderAll();
}

/* ---------- Tree ---------- */
function parentOf(o){
  switch(o.type){
    case 'dc':return M.vc;
    case 'cluster':return M.byId.get(o.dc);
    case 'host':return o.cluster?M.byId.get(o.cluster):M.byId.get(o.dc);
    case 'vm':if(st.view==='vt')return o.folder?M.byId.get(o.folder):M.byId.get(o.dc);return o.host?M.byId.get(o.host):(o.cluster?M.byId.get(o.cluster):M.byId.get(o.dc));
    case 'folder':return o.parent?M.byId.get(o.parent):M.byId.get(o.dc);
    case 'ds':return M.byId.get(o.dc);
    case 'dvs':case 'vss':return M.byId.get(o.dc);
    case 'pg':return M.byId.get(o.sw);
    case 'net':return M.byId.get(o.dc);
    case 'rp':return o.cluster?M.byId.get(o.cluster):M.vc;
    default:return null;
  }
}
function expandTo(o){let p=parentOf(o);let guard=0;while(p&&guard++<20){st.open.add(p.id);p=parentOf(p);}}
function childrenOf(o){
  const v=st.view;
  switch(o.type){
    case 'vc':return M.dcs.map(d=>d.id);
    case 'dc':if(v==='hc')return [...o.clusters,...o.standalone];if(v==='vt')return [...o.folders,...o.vms.filter(id=>!M.byId.get(id).folder)];if(v==='st')return o.datastores;if(v==='nw')return [...o.switches,...o.portgroups];return [];
    case 'cluster':return v==='hc'?[...M.rps.filter(r=>r.cluster===o.id).map(r=>r.id),...o.hosts]:[];
    case 'host':return v==='hc'?o.vms:[];
    case 'folder':return [...o.folders,...o.vms];
    case 'dvs':case 'vss':return o.portgroups;
    case 'rp':return o.vms;
    default:return [];
  }
}
const LIMIT=400;
function renderTree(){
  const out=[];
  const walk=(id,d)=>{
    const o=M.byId.get(id);const kids=childrenOf(o);const open=st.open.has(id);const leaf=!kids.length;
    const cnt=o.type==='host'||o.type==='folder'||o.type==='rp'?(kids.length?' <span class="cnt">'+kids.length+'</span>':''):'';
    out.push('<div class="tn'+(open?' open':'')+(st.page==='inv'&&st.obj===id?' sel':'')+'" style="--d:'+d+'" data-id="'+id+'" role="treeitem" aria-expanded="'+(leaf?'':open)+'" title="'+esc(o.name)+'"><span class="car'+(leaf?' leaf':'')+'" data-tog="'+id+'"><svg><use href="#i-car"/></svg></span>'+ico(o)+'<span class="lbl">'+esc(o.name)+'</span>'+(o.type==='vc'&&M.sample?' <span class="chipx">sample</span>':'')+cnt+'</div>');
    if(open){const n=kids.length;const lim=st.open.has(id+':all')?n:Math.min(n,LIMIT);for(let i=0;i<lim;i++)walk(kids[i],d+1);if(lim<n)out.push('<div class="tn" style="--d:'+(d+1)+'" data-more="'+id+'"><span class="car leaf"></span><span class="more">Show all '+n.toLocaleString()+' items</span></div>');}
  };
  out.push('<div class="tn root'+(st.page==='fleet'?' sel':'')+'" style="--d:0" data-id="fleet" role="treeitem" title="Fleet"><span class="car leaf"></span><span class="ico"><svg class="ic"><use href="#i-fleet"/></svg></span><span class="lbl">Fleet</span><span class="cnt">'+FLEET.models.length+' vCenter'+(FLEET.models.length===1?'':'s')+'</span></div>');
  const cur=M;for(const m of FLEET.models){M=m;walk(m.vc.id,1);}M=cur;
  $('tree').innerHTML=out.join('');
  document.querySelectorAll('.viewbar [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===st.view));
  $('viewTitle').textContent=VIEWS[st.view];
  const sel=$('tree').querySelector('.tn.sel');if(sel)sel.scrollIntoView({block:'nearest'});
}
$('tree').addEventListener('click',e=>{
  const tog=e.target.closest('[data-tog]');
  if(tog){const id=tog.dataset.tog;if(st.open.has(id))st.open.delete(id);else st.open.add(id);renderTree();return;}
  const more=e.target.closest('[data-more]');if(more){st.open.add(more.dataset.more+':all');renderTree();return;}
  const n=e.target.closest('.tn[data-id]');if(!n)return;
  const id=n.dataset.id;if(id==='fleet'){go('fleet');closeNav();return;}if(!st.open.has(id))st.open.add(id);
  go(id,'summary');closeNav();
});
$('tree').addEventListener('dblclick',e=>{const n=e.target.closest('.tn[data-id]');if(!n||n.dataset.id==='fleet')return;const id=n.dataset.id;if(st.open.has(id))st.open.delete(id);else st.open.add(id);renderTree();});
document.querySelector('.viewbar').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(!b)return;st.view=b.dataset.view;store.set('view',st.view);const o=M&&M.byId.get(st.obj);if(st.page!=='inv'||!o||!visibleIn(o,st.view))renderTree();else{expandTo(o);renderTree();}});
$('btnBack').addEventListener('click',()=>{history.back();});

/* ---------- Object header, tabs, body ---------- */
function crumbParent(o){switch(o.type){case 'vc':return null;case 'dc':return M.vc;case 'cluster':case 'ds':case 'dvs':case 'vss':case 'net':return M.byId.get(o.dc);case 'host':return o.cluster?M.byId.get(o.cluster):M.byId.get(o.dc);case 'vm':return o.host?M.byId.get(o.host):(o.cluster?M.byId.get(o.cluster):M.byId.get(o.dc));case 'folder':return o.parent?M.byId.get(o.parent):M.byId.get(o.dc);case 'pg':return M.byId.get(o.sw);case 'rp':return o.cluster?M.byId.get(o.cluster):M.vc;default:return null;}}
function renderAll(){renderTree();renderHeader();renderBody();renderStrip();}
function renderHeader(){
  const o=M.byId.get(st.obj);const tabs=TABS[o.type]||TABS.folder;
  let sub='';
  if(o.type==='vm')sub=(o.template?'VM Template':'Virtual Machine')+(o.host?' on '+esc(M.byId.get(o.host).name):'');
  else if(o.type==='host')sub='ESXi host'+(o.cluster?' in '+esc(M.byId.get(o.cluster).name):' (standalone)');
  else sub=TYPENAME[o.type]||'';
  if(o.type!=='vc')sub+=' <span class="vcctx">'+vcSwatch(M)+esc(M.vc.name)+'</span>';else sub+=' <span class="vcctx">'+vcSwatch(M)+(M.sample?'sample export':'export')+': '+esc(M.file||'')+'</span>';
  const chain=[];{let p=crumbParent(o);let g=0;while(p&&g++<12){chain.unshift(p);p=crumbParent(p);}}
  const crumbs='<nav class="crumbs" aria-label="Breadcrumb"><a href="#fleet">'+esc(SETTINGS.estate||'Fleet')+'</a>'+chain.map(c=>'<span>/</span><a href="#'+c.id+'">'+esc(c.name)+'</a>').join('')+'<span>/</span><b>'+esc(o.name)+'</b></nav>';
  $('objhdr').innerHTML=crumbs+'<div class="ttl">'+ico(o,true)+'<h1>'+esc(o.name)+'</h1><button type="button" class="btn-o" id="btnActions">Actions <svg class="ic" style="color:currentColor"><use href="#i-chev"/></svg></button><div class="sub">'+sub+'</div></div><div class="tabs" role="tablist">'+tabs.map(t=>'<button type="button" role="tab" data-tab="'+tabKey(t)+'" class="'+(tabKey(t)===st.tab?'on':'')+'" aria-selected="'+(tabKey(t)===st.tab)+'">'+esc(t)+'</button>').join('')+'</div>';
  $('btnActions').addEventListener('click',e=>{e.stopPropagation();openActions(o,e.currentTarget);});
  document.title='Fleet Console';
}
function renderBody(){const o=M.byId.get(st.obj);const tabs=TABS[o.type]||TABS.folder;const name=tabs.find(t=>tabKey(t)===st.tab)||'Summary';$('tabbody').innerHTML=renderTab(o,name,st.sub);$('tabbody').scrollTop=0;}
$('objhdr').addEventListener('click',e=>{const f=e.target.closest('[data-ftab]');if(f){go('fleet',f.dataset.ftab);return;}const b=e.target.closest('[data-tab]');if(b)go(st.obj,b.dataset.tab);});
$('tabbody').addEventListener('click',e=>{
  const sb=e.target.closest('[data-sub]');if(sb){if(st.page==='inv')go(st.obj,st.tab,sb.dataset.sub);return;}
  const ls=e.target.closest('[data-lists]');if(ls){go('lists',ls.dataset.lists);return;}
  const gob=e.target.closest('[data-go]');if(gob){const v=gob.dataset.go;if(v==='lists')go('lists','vms');else if(v==='x')go('na',null);else{st.view=v;go(M.vc.id,'summary');}return;}
  if(e.target.closest('[data-fleetexp]')){exportFleetMatrix();return;}
  const cr=e.target.closest('[data-copyreport]');if(cr){if(cr.dataset.copyreport==='md')copyText(reportMarkdown(),'Copied the executive report as Markdown');else copyText(fleetModelJson(),'Copied the fleet model as JSON');return;}
  if(e.target.closest('[data-planexp]')){exportPlan();return;}
  const vd=e.target.closest('[data-vcfd]');if(vd){const id=vd.dataset.vcfd;if(vcfOpen.has(id))vcfOpen.delete(id);else vcfOpen.add(id);rerenderPage();return;}
  if(e.target.closest('[data-vcfexp]')){exportVcf();return;}
  if(e.target.closest('#wlApply')){SETTINGS.delim=($('wlDelim').value||'-').slice(0,3);SETTINGS.envmap=$('wlEnv').value;saveSettings();rerenderPage();toast('Naming convention applied');return;}
  if(e.target.closest('[data-addexport]')){$('fileInput').click();return;}
  const rm=e.target.closest('[data-rmvc]');if(rm){const hit=FLEET.byId.get(rm.dataset.rmvc);if(hit){fleetRemove(hit.m);toast('Removed '+hit.m.vc.name+' from the fleet');afterFleetChange();}return;}
  const isev=e.target.closest('[data-isev]');if(isev){insState.sev=insState.sev===isev.dataset.isev?'all':isev.dataset.isev;rerenderPage();return;}
  const icat=e.target.closest('[data-icat]');if(icat){insState.cat=icat.dataset.icat;rerenderPage();return;}
  const fx=e.target.closest('[data-fexp]');if(fx){exportFinding(fx.dataset.fexp);return;}
  if(e.target.closest('[data-fexpall]')){exportAllFindings();return;}
  const act=e.target.closest('[data-act]');if(act){toast('Consoles are not available: this is a read-only view built from an RVTools export');return;}
  const gs=e.target.closest('th[data-gs]');if(gs){const key=gs.closest('[data-grid]').dataset.grid;const g=gridState[key];const i=+gs.dataset.gs;if(g.sort===i)g.dir=-g.dir;else{g.sort=i;g.dir=1;}g.page=0;rerenderPage();return;}
  const gp=e.target.closest('[data-gp]');if(gp&&!gp.disabled){const key=gp.closest('[data-grid]').dataset.grid;gridState[key].page+= +gp.dataset.gp;rerenderPage();return;}
  const gx=e.target.closest('[data-gexp]');if(gx){exportGrid(gx.dataset.gexp);return;}
});
$('tabbody').addEventListener('change',e=>{const t=e.target;if(t.classList.contains('tagin')){const m=FLEET.models.find(x=>x.key===t.dataset.tvc);if(m){setTag(m,t.dataset.tk,t.value.trim());FLEET.models.forEach(x=>{x.metrics=null;});toast('Saved');}return;}if(t.classList.contains('pin')){planUpdate(t.dataset.pk,t.dataset.pf,t.value);if(t.dataset.pf==='status')rerenderPage();return;}if(t.id==='capGrowth'||t.id==='capThr'){SETTINGS.growth=Math.max(0,Math.min(100,parseFloat($('capGrowth').value)||0));SETTINGS.threshold=Math.max(50,Math.min(100,parseFloat($('capThr').value)||85));saveSettings();rerenderPage();return;}});
$('tabbody').addEventListener('toggle',e=>{const d=e.target;if(d&&d.classList&&d.classList.contains('finding')){if(d.open)insState.open.add(d.dataset.f);else insState.open.delete(d.dataset.f);}},true);
$('tabbody').addEventListener('input',e=>{const q=e.target.closest('[data-gq]');if(!q)return;const key=q.dataset.gq;clearTimeout(q._t);q._t=setTimeout(()=>{gridState[key].q=q.value;gridState[key].page=0;const pos=q.selectionStart;rerenderPage();const nq=document.querySelector('[data-gq="'+CSS.escape(key)+'"]');if(nq){nq.focus();try{nq.setSelectionRange(pos,pos);}catch(x){}}},180);});
function rerenderPage(){const top=$('tabbody').scrollTop;if(st.page==='inv')renderBody();else renderPage();$('tabbody').scrollTop=top;}
function exportGrid(key){const g=gridState[key];if(!g)return;const q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;const lines=[g.cols.map(c=>q(c.t)).join(',')];for(const r of g.data)lines.push(r.map(c=>q(String(c.s!=null?c.s:(c.v==null?'':c.v)))).join(','));copyText(lines.join('\r\n'),'Copied '+g.data.length+' rows as CSV to the clipboard');}

/* Non-inventory pages */
function renderPage(){
  renderTree();
  const titles={home:'Home',shortcuts:'Shortcuts',lists:'Global Inventory Lists',tasks:'Tasks',events:'Events',tags:'Tags & Custom Attributes',na:'Not available',insights:'Estate Insights',fleet:'Fleet'};
  if(st.page==='fleet'){let cur=tabKey(st.sub||'overview');if(cur==='vcf')cur='vcf-readiness';const n=FLEET.models.length;$('objhdr').innerHTML='<nav class="crumbs"><b>'+esc(SETTINGS.estate||'Fleet')+'</b></nav><div class="ttl"><span class="big"><svg class="ic"><use href="#i-fleet"/></svg></span><h1>'+esc(SETTINGS.estate?SETTINGS.estate+' fleet':'Fleet')+'</h1><button type="button" class="btn-o" id="btnAddExport">Add export</button><button type="button" class="btn-o" id="btnSettings">Settings</button><div class="sub">'+n+' vCenter Server'+(n===1?'':'s')+' from '+exportsLabel()+'</div></div><div class="tabs" role="tablist">'+FLEET_TABS.map(t=>'<button type="button" role="tab" data-ftab="'+tabKey(t)+'" class="'+(tabKey(t)===cur?'on':'')+'">'+esc(t)+'</button>').join('')+'</div>';$('btnAddExport').addEventListener('click',()=>$('fileInput').click());$('btnSettings').addEventListener('click',openSettings);}
  else $('objhdr').innerHTML='<div class="ttl"><h1>'+esc(titles[st.page]||'')+'</h1><div class="sub">'+(M&&['home','insights','lists','tags'].includes(st.page)?'<span class="vcctx">'+vcSwatch(M)+esc(M.vc.name)+'</span>':'')+'</div></div><div class="tabs"></div>';
  let b='';
  switch(st.page){
    case 'fleet':b=fleetPage(st.sub,st.sub2);break;
    case 'home':b=homePage();break;
    case 'insights':b=insightsPage(st.sub);break;
    case 'shortcuts':b=shortcutsPage();break;
    case 'lists':b=listsPage(st.sub);break;
    case 'tasks':b='<div class="panel">'+grid('tasks',[{t:'Task Name'},{t:'Target'},{t:'Status'},{t:'Initiator'},{t:'Start Time'},{t:'Completion Time'}],[],{empty:'RVTools does not export the task history.'})+'</div>';break;
    case 'events':b='<div class="panel">'+grid('events',[{t:'Description'},{t:'Type'},{t:'Date Time'},{t:'Task'},{t:'Target'},{t:'User'}],[],{empty:'RVTools does not export events.'})+'</div>';break;
    case 'tags':b='<div class="panel"><h2>Custom Attributes</h2>'+(M.custom.length?grid('tagdefs',[{t:'Attribute'},{t:'Type'}],M.custom.map(c=>[C(c),C('Virtual Machine')])):none('No custom attribute definitions in this export'))+'<h4>Tags</h4>'+none('RVTools does not export tags or categories')+'</div>';break;
    default:b='<div class="panel"><div class="empty"><b>Not available in this reconstruction</b>This area needs a live vCenter Server; it has no counterpart in an RVTools export.</div></div>';
  }
  $('tabbody').innerHTML=b;$('tabbody').scrollTop=0;renderStrip();
  if(st.page==='insights'&&st.sub){const el=document.getElementById(st.sub);if(el)el.scrollIntoView({block:'start'});}
}

/* ---------- Menus ---------- */
let menuOpen=false;
function showMenu(items,x,y,alignRight){
  const dd=$('dd');
  dd.innerHTML=items.map((it,i)=>it.sep?'<div class="ms"></div>':(it.head?'<div class="mh">'+esc(it.head)+'</div>':'<div class="mi'+(it.dis?' dis':'')+'" data-i="'+i+'" role="menuitem">'+(it.icon?'<svg class="ic"><use href="#'+it.icon+'"/></svg>':'')+'<span>'+esc(it.l)+'</span>'+(it.sub?'<span class="sub">'+esc(it.sub)+'</span>':'')+'</div>')).join('');
  dd.classList.add('show');menuOpen=true;
  const r=dd.getBoundingClientRect();const vw=window.innerWidth,vh=window.innerHeight;
  let left=alignRight?x-r.width:x;left=Math.max(4,Math.min(left,vw-r.width-4));
  dd.style.left=left+'px';dd.style.top=Math.max(4,Math.min(y,vh-r.height-4))+'px';
  dd.onclick=e=>{const mi=e.target.closest('.mi');if(!mi||mi.classList.contains('dis'))return;const it=items[+mi.dataset.i];closeMenus();it.a&&it.a();};
}
function closeMenus(){$('dd').classList.remove('show');menuOpen=false;$('qdd').classList.remove('show');}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.dd')&&!e.target.closest('.srch'))closeMenus();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenus();closeNav();}});
window.addEventListener('resize',closeMenus);
const inert=l=>({l,a:()=>toast('"'+l+'" needs a live vCenter Server. This view is read-only, built from an RVTools export.')});
function openActions(o,btn){
  const r=btn.getBoundingClientRect();let items=[{head:TYPENAME[o.type]+': '+o.name}];
  switch(o.type){
    case 'vm':items=items.concat([inert('Power On'),inert('Power Off'),inert('Suspend'),inert('Reset'),{sep:1},inert('Open Remote Console'),inert('Launch Web Console'),{sep:1},inert('Migrate...'),inert('Clone'),inert('Fault Tolerance'),{sep:1},inert('VM Policies'),inert('Template'),inert('Compatibility'),inert('Export System Logs...'),{sep:1},inert('Edit Settings...'),inert('Move to folder...'),inert('Rename...'),inert('Edit Notes...'),inert('Tags & Custom Attributes'),{sep:1},inert('Add Permission...'),inert('Alarms'),{sep:1},inert('Remove from Inventory'),inert('Delete from Disk')]);break;
    case 'host':items=items.concat([inert('New Virtual Machine...'),inert('Deploy OVF Template...'),inert('New Resource Pool...'),inert('New vApp...'),{sep:1},inert('Import VMs'),inert('Maintenance Mode'),inert('Connection'),inert('Power'),inert('Certificates'),inert('Storage'),inert('Add Networking...'),inert('Host Profiles'),inert('Export System Logs...'),inert('Reconfigure for vSphere HA'),inert('Assign License...'),inert('Settings'),inert('Move To...'),inert('Tags & Custom Attributes'),inert('Remove from Inventory'),inert('Add Permission...'),inert('Alarms')]);break;
    case 'cluster':items=items.concat([inert('Add Hosts...'),inert('New Virtual Machine...'),inert('New Resource Pool...'),inert('Deploy OVF Template...'),inert('New vApp...'),inert('Import VMs'),{sep:1},inert('Storage'),inert('Host Profiles'),inert('Edit Default VM Compatibility...'),inert('Assign vSAN Cluster License...'),inert('Settings'),inert('Move To...'),inert('Rename...'),inert('Tags & Custom Attributes'),inert('Add Permission...'),inert('Alarms'),inert('Delete')]);break;
    case 'dc':items=items.concat([inert('Add Host...'),inert('New Cluster...'),inert('New Folder'),inert('Distributed Switch'),inert('New Virtual Machine...'),inert('Deploy OVF Template...'),inert('Storage'),inert('Edit Default VM Compatibility...'),inert('Migrate VMs to Another Network...'),inert('Move To...'),inert('Rename...'),inert('Tags & Custom Attributes'),inert('Add Permission...'),inert('Alarms'),inert('Delete')]);break;
    case 'ds':items=items.concat([inert('New Folder'),inert('Browse Files'),inert('Register VM...'),inert('Refresh Capacity Information'),inert('Increase Datastore Capacity...'),inert('Maintenance Mode'),inert('Configure Storage I/O Control...'),inert('Unmount Datastore...'),inert('Move To...'),inert('Rename...'),inert('Tags & Custom Attributes'),inert('Add Permission...'),inert('Alarms'),inert('Delete Datastore')]);break;
    case 'vc':items=items.concat([inert('New Datacenter...'),inert('New Folder'),inert('Distributed Switch'),inert('Export System Logs...'),inert('Assign License...'),inert('Tags & Custom Attributes'),inert('Add Permission...'),inert('Alarms'),inert('Update Manager')]);break;
    default:items=items.concat([inert('Edit Settings...'),inert('Rename...'),inert('Move To...'),inert('Tags & Custom Attributes'),inert('Add Permission...'),inert('Alarms'),inert('Delete')]);
  }
  showMenu(items,r.right,r.bottom+4,true);
}
$('btnMenu').addEventListener('click',e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();showMenu([{l:'Home',icon:'i-home',a:()=>go('home')},{l:'Shortcuts',icon:'i-list',a:()=>go('shortcuts')},{sep:1},{l:'Fleet',icon:'i-fleet',a:()=>go('fleet')},{l:'Inventory',icon:'i-hc',a:()=>go(M.vc.id,'summary')},{l:'Estate Insights',icon:'i-tag',a:()=>go('insights')},{l:'Content Libraries',icon:'i-lib',a:()=>go('na')},{l:'Workload Management',icon:'i-cluster',a:()=>go('na')},{l:'Global Inventory Lists',icon:'i-list',a:()=>go('lists','vms')},{sep:1},{l:'Policies and Profiles',icon:'i-gear',a:()=>go('na')},{l:'Auto Deploy',icon:'i-host',a:()=>go('na')},{l:'Hybrid Cloud Services',icon:'i-nw',a:()=>go('na')},{l:'Developer Center',icon:'i-gear',a:()=>go('na')},{sep:1},{l:'Administration',icon:'i-user',a:()=>go('na')},{l:'Tasks',icon:'i-task',a:()=>go('tasks')},{l:'Events',icon:'i-task',a:()=>go('events')},{sep:1},{l:'Tags & Custom Attributes',icon:'i-tag',a:()=>go('tags')},{l:'Lifecycle Manager',icon:'i-task',a:()=>go('na')},{sep:1},{l:'Fleet settings...',icon:'i-gear',a:openSettings},{l:'Add RVTools export...',icon:'i-folder',a:()=>$('fileInput').click()},{l:'Reload sample fleet',icon:'i-ds',a:()=>{loadSample().then(()=>toast('Sample fleet reloaded'));}}],r.left,r.bottom+2);});
$('btnHelp').addEventListener('click',e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();showMenu([{l:'Help',a:()=>toast('Help opens the vSphere documentation in a live client')},{l:'vSphere Documentation',a:()=>{const w=window.open('https://techdocs.broadcom.com/us/en/vmware-cis/vsphere.html','_blank');if(!w)toast('Documentation: techdocs.broadcom.com/us/en/vmware-cis/vsphere.html');}},{sep:1},{l:'About VMware vSphere',a:()=>{$('aboutBuild').textContent='Build date '+BUILD.date+', source commit '+BUILD.commit+'.';$('aboutVer').textContent='Your own vCenter: '+FLEET.models.length+' vCenter Server'+(FLEET.models.length===1?'':'s')+' reconstructed from RVTools exports ('+FLEET.models.map(m=>m.file).join(', ')+').';$('dlgAbout').showModal();}}],r.right,r.bottom+2,true);});
$('btnUser').addEventListener('click',e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();showMenu([{head:'administrator@vsphere.local'},inert('Change Password'),inert('My Preferences'),inert('My Recent Tasks'),{sep:1},inert('Logout')],r.right,r.bottom+2,true);});
$('btnFeedback').addEventListener('click',()=>toast('Feedback goes to Broadcom in a live client. For this reconstruction, tell Sam.'));
document.querySelectorAll('dialog [data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.addEventListener('click',e=>{const a=e.target.closest('a.olink');if(a){e.preventDefault();go(a.dataset.id,'summary');closeNav();}});

/* ---------- Search ---------- */
let qItems=[],qFocus=-1;
$('q').addEventListener('input',()=>{const q=$('q').value.trim().toLowerCase();const dd=$('qdd');if(q.length<2){dd.classList.remove('show');return;}qItems=[];for(const {o} of FLEET.byId.values()){if(o.name.toLowerCase().includes(q)){qItems.push(o);if(qItems.length>=12)break;}}qFocus=-1;dd.innerHTML=qItems.length?qItems.map((o,i)=>'<div class="it" data-i="'+i+'" role="option">'+ico(o)+'<span>'+esc(o.name)+'</span><span class="ty">'+(FLEET.models.length>1?vcSwatch(FLEET.byId.get(o.id).m)+' ':'')+esc(TYPENAME[o.type]||o.type)+'</span></div>').join(''):'<div class="none">No objects match "'+esc(q)+'"</div>';dd.classList.add('show');});
$('q').addEventListener('keydown',e=>{const dd=$('qdd');if(!dd.classList.contains('show'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();qFocus=Math.max(0,Math.min(qItems.length-1,qFocus+(e.key==='ArrowDown'?1:-1)));[...dd.children].forEach((c,i)=>c.classList.toggle('focus',i===qFocus));}else if(e.key==='Enter'){const o=qItems[qFocus>=0?qFocus:0];if(o){go(o.id,'summary');dd.classList.remove('show');$('q').value='';}}else if(e.key==='Escape'){dd.classList.remove('show');}});
$('qdd').addEventListener('click',e=>{const it=e.target.closest('.it');if(!it)return;const o=qItems[+it.dataset.i];go(o.id,'summary');$('qdd').classList.remove('show');$('q').value='';});
$('q').addEventListener('focus',()=>{if($('q').value.trim().length>=2)$('qdd').classList.add('show');});

/* ---------- Recent Tasks / Alarms strip ---------- */
function renderStrip(){
  const allAl=FLEET.models.flatMap(m=>m.alarms),allF=FLEET.models.flatMap(m=>m.findings||[]);
  const crit=allAl.filter(a=>a.sev==='crit').length,warn=allAl.length-crit;
  $('alarmCnt').innerHTML=(crit?'<span class="st st-crit"><svg class="ic" style="color:currentColor"><use href="#i-crit"/></svg>'+crit+'</span>':'')+(warn?'<span class="st st-warn"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>'+warn+'</span>':'');
  const fc=sevCounts(allF);$('insCnt').innerHTML=(fc.crit?'<span class="st st-crit"><svg class="ic" style="color:currentColor"><use href="#i-crit"/></svg>'+fc.crit+'</span>':'')+(fc.warn?'<span class="st st-warn"><svg class="ic" style="color:currentColor"><use href="#i-warn"/></svg>'+fc.warn+'</span>':'');
  document.querySelectorAll('.strip [data-strip]').forEach(b=>b.classList.toggle('on',b.dataset.strip===st.strip));
  $('strip').classList.toggle('open',st.stripOpen);
  $('stripTog').style.transform=st.stripOpen?'rotate(0)':'rotate(180deg)';
  if(!st.stripOpen){$('stripBody').innerHTML='';return;}
  $('stripBody').innerHTML=st.strip==='insights'?fleetInsightsStrip():st.strip==='tasks'?grid('strip-tasks',[{t:'Task Name'},{t:'Target'},{t:'Status'},{t:'Details'},{t:'Initiator'},{t:'Queued For'},{t:'Start Time'},{t:'Completion Time'},{t:'Server'}],[],{empty:'RVTools exports do not include the task history.',emptyTitle:'No recent tasks'}):fleetAlarmsGrid('strip-alarms');
}
$('strip').addEventListener('click',e=>{const b=e.target.closest('[data-strip]');if(b){if(st.strip===b.dataset.strip&&st.stripOpen)st.stripOpen=false;else{st.strip=b.dataset.strip;st.stripOpen=true;}renderStrip();return;}if(e.target.closest('#stripTog')){st.stripOpen=!st.stripOpen;renderStrip();}});
$('stripBody').addEventListener('click',e=>{const gs=e.target.closest('th[data-gs]');if(gs){const key=gs.closest('[data-grid]').dataset.grid;const g=gridState[key];const i=+gs.dataset.gs;if(g.sort===i)g.dir=-g.dir;else{g.sort=i;g.dir=1;}renderStrip();return;}const gp=e.target.closest('[data-gp]');if(gp&&!gp.disabled){const key=gp.closest('[data-grid]').dataset.grid;gridState[key].page+= +gp.dataset.gp;renderStrip();return;}const gx=e.target.closest('[data-gexp]');if(gx)exportGrid(gx.dataset.gexp);});
$('stripBody').addEventListener('input',e=>{const q=e.target.closest('[data-gq]');if(!q)return;const key=q.dataset.gq;gridState[key].q=q.value;gridState[key].page=0;const pos=q.selectionStart;renderStrip();const nq=$('stripBody').querySelector('[data-gq]');if(nq){nq.focus();try{nq.setSelectionRange(pos,pos);}catch(x){}}});

/* ---------- Settings ---------- */
function openSettings(){$('setEstate').value=SETTINGS.estate||'';$('setSla').value=SETTINGS.sla;$('setGrowth').value=SETTINGS.growth;$('dlgSettings').showModal();}
$('setSave').addEventListener('click',()=>{SETTINGS.estate=$('setEstate').value.trim();SETTINGS.sla=Math.max(1,parseInt($('setSla').value,10)||30);SETTINGS.growth=Math.max(0,Math.min(100,parseFloat($('setGrowth').value)||15));saveSettings();$('dlgSettings').close();updateBrand();rerenderPage();toast('Settings saved');});
function updateBrand(){$('brandSub').textContent=(SETTINGS.estate?SETTINGS.estate+' · ':'')+(FLEET.models.length===1?FLEET.models[0].vc.name:FLEET.models.length+' vCenters');}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();$('q').focus();}});

/* ---------- Phone drawer ---------- */
function closeNav(){$('nav').classList.remove('open');$('scrim').classList.remove('show');}
$('btnNav').addEventListener('click',()=>{$('nav').classList.toggle('open');$('scrim').classList.toggle('show',$('nav').classList.contains('open'));});
$('scrim').addEventListener('click',closeNav);

/* ---------- Clipboard, toast ---------- */
function copyText(text,msg){const done=()=>toast(msg);const fb=()=>{const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.left='-9999px';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}document.body.removeChild(ta);ok?done():toast('Copy failed in this browser');};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,fb);else fb();}
let tt=null;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2800);}

/* ---------- Loading data ---------- */
function addExport(raw,fileName){
  const res=fleetAdd(raw,fileName);
  if(res.model){const m=res.model;st.open.add(m.vc.id);m.dcs.forEach(d=>st.open.add(d.id));m.clusters.forEach(c=>st.open.add(c.id));m.switches.forEach(s=>st.open.add(s.id));if(!M)M=m;}
  return res;
}
function afterFleetChange(){
  insState.open=new Set();Object.keys(gridState).forEach(k=>delete gridState[k]);FLEET.models.forEach(m=>{m.metrics=null;});
  updateBrand();
  const r=parseHash();
  if(!r||(r.a!=='fleet'&&!FLEET.byId.has(r.a)&&!['home','shortcuts','lists','tasks','events','tags','na','insights'].includes(r.a)))go('fleet',null,null,true);else route();
}
/* The sample fleet is a file of the build (data/fleet-sample.json), read from the same server as the page. */
function loadSample(){
  return fetch(BASE+'data/fleet-sample.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(raw=>{
    fleetReset();const list=Array.isArray(raw)?raw:[raw];
    st.open=new Set();for(const r of list)addExport(r,r.meta&&r.meta.sourceFile);
    afterFleetChange();
  }).catch(err=>{console.error(err);toast('The sample fleet did not load: drop an RVTools export to start');afterFleetChange();});
}
function cellVal(v){if(v==null)return null;if(v instanceof Date){if(isNaN(v))return null;const p=n=>String(n).padStart(2,'0');return v.getFullYear()+'-'+p(v.getMonth()+1)+'-'+p(v.getDate())+' '+p(v.getHours())+':'+p(v.getMinutes())+':'+p(v.getSeconds());}if(typeof v==='boolean')return v?'True':'False';if(typeof v==='number')return v;const s=String(v).trim();return s===''?null:s;}
/* A file the reader adds shows the export register; `tab` null lands on the Fleet overview instead. */
function openFile(file,tab='exports'){
  if(!file)return;
  if(/\.json$/i.test(file.name)){toast('Drop an RVTools .xlsx export');return;}
  toast('Reading '+file.name+'...');
  const fr=new FileReader();fr.onerror=()=>toast('Could not read '+file.name);
  const finish=aoaBySheet=>{try{const sheets={};
    for(const name in aoaBySheet){const aoa=aoaBySheet[name];if(!aoa||!aoa.length)continue;let cols=aoa[0].map((c,i)=>c==null||String(c).trim()===''?'Column '+(i+1):String(c).trim());const n=cols.length;const rows=[];for(let i=1;i<aoa.length;i++){const r=aoa[i];const o=new Array(n);let any=false;for(let k=0;k<n;k++){const v=cellVal(r[k]);o[k]=v;if(v!=null)any=true;}if(any)rows.push(o);}sheets[name]={cols,rows};}
    if(!Object.keys(sheets).length){toast('No worksheets with data in '+file.name);return;}
    const res=addExport({meta:{sourceFile:file.name},sheets},file.name);afterFleetChange();toast(res.model?'Added '+res.model.vc.name+' to the fleet from '+file.name:(res.note||'Export not loaded'));if(res.model)go('fleet',tab);
  }catch(err){console.error(err);toast('Could not parse '+file.name+' as an RVTools export');}};
  const mainThread=buf=>{if(typeof XLSX==='undefined'){toast('The spreadsheet library did not load, so files cannot be opened here');return;}setTimeout(()=>{try{const wb=XLSX.read(new Uint8Array(buf),{type:'array',cellDates:true});const out={};for(const name of wb.SheetNames)out[name]=XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,raw:true,defval:null,blankrows:false});finish(out);}catch(err){console.error(err);toast('Could not parse '+file.name+' as an RVTools export');}},10);};
  fr.onload=()=>{const buf=fr.result;const copy=buf.slice(0);parseWorkbook(buf,finish,()=>mainThread(copy));};
  fr.readAsArrayBuffer(file);
}
$('fileInput').addEventListener('change',e=>{[...e.target.files].forEach(f=>openFile(f));e.target.value='';});
let dragDepth=0;
window.addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files')){dragDepth++;$('dropov').classList.add('show');}});
window.addEventListener('dragleave',()=>{dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)$('dropov').classList.remove('show');});
window.addEventListener('dragover',e=>{e.preventDefault();});
window.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;$('dropov').classList.remove('show');const fs=e.dataTransfer.files?[...e.dataTransfer.files]:[];fs.forEach(f=>openFile(f));});

/* ---------- Boot ---------- */
st.view=store.get('view','hc');
loadSample();

})();
