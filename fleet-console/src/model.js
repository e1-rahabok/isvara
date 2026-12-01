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
