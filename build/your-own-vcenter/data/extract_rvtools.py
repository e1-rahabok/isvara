import openpyxl, json, datetime, sys
src = sys.argv[1]
wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
def conv(v):
    if v is None: return None
    if isinstance(v, bool): return 'True' if v else 'False'
    if isinstance(v, (int, float)):
        if isinstance(v, float) and v.is_integer() and abs(v) < 1e15: return int(v)
        return v
    if isinstance(v, datetime.datetime): return v.strftime('%Y-%m-%d %H:%M:%S')
    if isinstance(v, datetime.date): return v.strftime('%Y-%m-%d')
    s = str(v)
    return s if s.strip() != '' else None
sheets = {}
for ws in wb.worksheets:
    rows = list(ws.iter_rows(values_only=True))
    if not rows: continue
    cols = [str(c) if c is not None else f'Column {i+1}' for i, c in enumerate(rows[0])]
    # trim trailing unnamed columns
    while cols and cols[-1].startswith('Column ') and all(r[len(cols)-1] is None for r in rows[1:]):
        cols.pop()
    n = len(cols)
    data = []
    for r in rows[1:]:
        r = list(r)[:n] + [None]*(n-len(r))
        if all(x is None for x in r): continue
        data.append([conv(x) for x in r])
    sheets[ws.title] = {'cols': cols, 'rows': data}
meta = {'sourceFile': src.split('/')[-1].split('-',1)[-1]}
if 'vMetaData' in sheets and sheets['vMetaData']['rows']:
    c = sheets['vMetaData']['cols']; r = sheets['vMetaData']['rows'][0]
    d = dict(zip(c, r))
    meta['version'] = d.get('RVTools version') or d.get('RVTools major version')
    meta['created'] = d.get('xlsx creation datetime')
    meta['server'] = d.get('Server')
if not meta.get('server') and 'vSource' in sheets and sheets['vSource']['rows']:
    meta['server'] = sheets['vSource']['rows'][0][0]
out = {'meta': meta, 'sheets': sheets}
js = json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
open('data.json', 'w').write(js)
print(meta, len(js)/1e6, 'MB')
for k, v in sheets.items(): print(k, len(v['cols']), len(v['rows']))
