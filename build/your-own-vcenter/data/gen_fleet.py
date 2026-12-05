import json, copy, re, random
base=json.load(open('rvtools-sample.json'))
def derive(src, cfg):
    d=copy.deepcopy(src); S=d['sheets']
    def col(sheet,name): return S[sheet]['cols'].index(name) if name in S[sheet]['cols'] else -1
    vinfo=S['vInfo']; vi_vm=col('vInfo','VM'); vi_dc=col('vInfo','Datacenter')
    rows=[r for r in vinfo['rows'] if r[vi_dc] in cfg['keep_dc']][cfg.get('skip',0):][:cfg['nvms']]
    keep=set(r[vi_vm] for r in rows); vinfo['rows']=rows
    for sh in ['vDisk','vNetwork','vSnapshot','vCPU','vMemory','vTools','vPartition']:
        c=col(sh,'VM'); S[sh]['rows']=[r for r in S[sh]['rows'] if r[c] in keep]
    h_dc=col('vHost','Datacenter'); S['vHost']['rows']=[r for r in S['vHost']['rows'] if r[h_dc] in cfg['keep_dc']]
    if cfg.get('drop_hosts'): S['vHost']['rows']=[r for r in S['vHost']['rows'] if r[col('vHost','Host')] not in cfg['drop_hosts']]
    clusters=set(r[col('vHost','Cluster')] for r in S['vHost']['rows'])
    S['vCluster']['rows']=[r for r in S['vCluster']['rows'] if r[col('vCluster','Name')] in clusters]
    S['vDatastore']['rows']=[r for r in S['vDatastore']['rows'] if r[col('vDatastore','Cluster name')] in clusters]
    ren=cfg['rename']; pat=re.compile('|'.join(re.escape(k) for k in sorted(ren,key=len,reverse=True)))
    rn=lambda s: pat.sub(lambda m: ren[m.group(0)], s)
    for name,sh in S.items():
        for r in sh['rows']:
            for i,v in enumerate(r):
                if isinstance(v,str): r[i]=rn(v)
    suf=cfg['vmsuffix']
    for sh in ['vInfo','vDisk','vNetwork','vSnapshot','vCPU','vMemory','vTools','vPartition']:
        c=col(sh,'VM')
        for r in S[sh]['rows']: r[c]=r[c]+suf
    c=col('vInfo','DNS Name')
    for r in S['vInfo']['rows']:
        if r[c]: h,_,dom=r[c].partition('.'); r[c]=h+suf+'.'+dom
    c=col('vDisk','Path')
    for r in S['vDisk']['rows']:
        if r[c]: r[c]=re.sub(r'\]\s*([^/]+)/([^/]+)\.vmdk', lambda m:'] '+m.group(1)+suf+'/'+m.group(2)+suf+'.vmdk', r[c])
    ce=col('vHost','ESX Version')
    for r in S['vHost']['rows']: r[ce]=cfg['esx']
    cu=col('vHost','CPU usage %'); cm=col('vHost','Memory usage %')
    for r in S['vHost']['rows']:
        if r[cu] is not None: r[cu]=round(min(97,r[cu]*cfg['cpu_x']),1)
        if r[cm] is not None: r[cm]=round(min(98,r[cm]*cfg['mem_x']),1)
    if cfg.get('vendor'):
        cv=col('vHost','Vendor'); cmo=col('vHost','Model')
        for r in S['vHost']['rows']: r[cv]=cfg['vendor'][0]; r[cmo]=cfg['vendor'][1]
    if cfg.get('cpu_model'):
        cc=col('vHost','CPU Model')
        for r in S['vHost']['rows']: r[cc]=cfg['cpu_model']
    if cfg.get('nics'):
        cn=col('vHost','# NICs')
        for r in S['vHost']['rows']: r[cn]=cfg['nics']
    chw=col('vInfo','HW version')
    for r in S['vInfo']['rows']:
        if cfg.get('hw_cap') and int(r[chw].split('-')[1])>cfg['hw_cap']: r[chw]='vmx-%d'%cfg['hw_cap']
        if cfg.get('hw_min') and int(r[chw].split('-')[1])<cfg['hw_min']: r[chw]='vmx-%d'%cfg['hw_min']
    if cfg.get('all_vmxnet'):
        ca=col('vNetwork','Adapter')
        for r in S['vNetwork']['rows']: r[ca]='Vmxnet3'
    if cfg.get('efi_all'):
        cf=col('vInfo','Firmware'); cs=col('vInfo','EFI Secure boot')
        for r in S['vInfo']['rows']: r[cf]='efi'; r[cs]='True'
    if cfg.get('cbt_on'):
        cb=col('vInfo','CBT')
        for r in S['vInfo']['rows']: r[cb]='True'
    if cfg.get('usage'):
        rnd=random.Random(cfg['usage'])
        ghz=cfg.get('ghz',2.0)
        vi_cpus=col('vInfo','CPUs'); vi_mem=col('vInfo','Memory'); vi_ps=col('vInfo','Powerstate')
        info={r[vi_vm]:(r[vi_cpus],r[vi_mem],r[vi_ps]) for r in S['vInfo']['rows']}
        c_vm=col('vCPU','VM'); c_over=col('vCPU','Overall'); c_lim=col('vCPU','Limit'); c_res=col('vCPU','Reservation')
        m_vm=col('vMemory','VM'); m_act=col('vMemory','Active'); m_con=col('vMemory','Consumed'); m_bal=col('vMemory','Ballooned'); m_lim=col('vMemory','Limit'); m_res=col('vMemory','Reservation')
        prof={}
        for vm,(cpus,mem,ps) in info.items():
            if ps!='poweredOn': prof[vm]=None; continue
            x=rnd.random()
            if x<0.04: u=rnd.uniform(0.002,0.01); a=rnd.uniform(0.02,0.06)
            elif x<0.55: u=rnd.uniform(0.03,0.15); a=rnd.uniform(0.08,0.3)
            elif x<0.9: u=rnd.uniform(0.15,0.5); a=rnd.uniform(0.25,0.6)
            else: u=rnd.uniform(0.5,0.92); a=rnd.uniform(0.5,0.85)
            prof[vm]=(u,a)
        for r in S['vCPU']['rows']:
            p=prof.get(r[c_vm]); cpus=info[r[c_vm]][0] or 1
            if p: r[c_over]=int(cpus*ghz*1000*p[0]); 
            else: r[c_over]=0
            r[c_lim]=-1; r[c_res]=0
            if p and rnd.random()<0.04: r[c_lim]=int(cpus*ghz*500)
        for r in S['vMemory']['rows']:
            p=prof.get(r[m_vm]); mem=info[r[m_vm]][1] or 1024
            if p:
                r[m_act]=int(mem*p[1]); r[m_con]=int(mem*max(p[1],rnd.uniform(0.45,0.95)))
            else: r[m_act]=0; r[m_con]=0
            r[m_bal]=0; r[m_lim]=-1; r[m_res]=0
            if p and rnd.random()<0.03: r[m_bal]=int(mem*rnd.uniform(0.05,0.2))
            if p and rnd.random()<0.03: r[m_res]=mem
    vs=S['vSource']; vs['rows'][0][col('vSource','Name')]=cfg['server']; vs['rows'][0][col('vSource','API version')]=cfg['api']; vs['rows'][0][col('vSource','Build')]=cfg['build']; vs['rows'][0][col('vSource','Version')]=cfg['api']
    md=S['vMetaData']; md['rows'][0]=['4', cfg['rv'], cfg['created'], cfg['server']]
    d['meta']={'sourceFile':cfg['file'],'server':cfg['server'],'version':cfg['rv'],'created':cfg['created'],'sample':True,'derivedFrom':'rvtools-sample.xlsx'}
    return d
SG={'keep_dc':['DC-Auckland','DC-Wellington'],'nvms':320,'vmsuffix':'-sg','rename':{'DC-Auckland':'DC-SG-East','DC-Wellington':'DC-SG-West','CL-AKL-':'CL-SGE-','CL-WLG-':'CL-SGW-','DS-AKL-':'DS-SGE-','DS-WLG-':'DS-SGW-','esx':'sgesx','customer.example':'sg.customer.example','dvs-main':'dvs-sg-core'},'esx':'VMware ESXi 7.0.3 build-21930508','cpu_x':1.35,'mem_x':1.18,'vendor':('HPE','ProLiant DL380 Gen10'),'cpu_model':'Intel(R) Xeon(R) Gold 6248R CPU @ 3.00GHz','hw_cap':19,'nics':4,'usage':11,'ghz':3.0,'server':'vcenter-sg01.sg.customer.example','api':'7.0.3.0','build':'22837322','rv':'4.7.1','created':'2026-08-14 09:12:00','file':'rvtools-vcenter-sg01-sample.xlsx'}
SYD={'keep_dc':['DC-Auckland'],'nvms':180,'vmsuffix':'-au','rename':{'DC-Auckland':'DC-Sydney','CL-AKL-':'CL-SYD-','DS-AKL-':'DS-SYD-','esx':'sydesx','customer.example':'au.customer.example','dvs-main':'dvs-syd-core'},'esx':'VMware ESXi 8.0.3 build-24022510','cpu_x':0.55,'mem_x':0.62,'vendor':('Dell Inc.','PowerEdge R760'),'cpu_model':'Intel(R) Xeon(R) Platinum 8462Y+ @ 2.80GHz','hw_min':21,'all_vmxnet':True,'efi_all':True,'cbt_on':True,'nics':4,'usage':23,'ghz':2.8,'server':'vcenter-syd01.au.customer.example','api':'8.0.3.0','build':'24022515','rv':'4.7.1','created':'2026-10-02 18:40:00','file':'rvtools-vcenter-syd01-sample.xlsx'}
SYD_OLD=dict(SYD,nvms=160,skip=12,drop_hosts=['esx19.customer.example'],esx='VMware ESXi 8.0.2 build-22380479',api='8.0.2.0',build='22617221',cpu_x=0.5,mem_x=0.56,hw_min=20,efi_all=False,cbt_on=False,usage=5,created='2026-07-01 08:05:00',file='rvtools-vcenter-syd01-2026-07-sample.xlsx')
base2=copy.deepcopy(base); base2['meta']['sample']=True
fleet=[base2,derive(base,SG),derive(base,SYD_OLD),derive(base,SYD)]
js=json.dumps(fleet,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
open('fleet-sample.json','w').write(js)
print('fleet data', round(len(js)/1e6,2),'MB')
