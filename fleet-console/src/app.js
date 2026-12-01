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
