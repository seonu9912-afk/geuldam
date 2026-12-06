#!/usr/bin/env python3
"""Generate public grade assets from the pinned official XLSX (KOGL type 1).
No dictionary examples or student information are included."""
import collections, hashlib, json, pathlib, re, sys, unicodedata, zipfile, xml.etree.ElementTree as ET
source=pathlib.Path(sys.argv[1]); out=pathlib.Path(sys.argv[2])
expected='6eec715bca39d1006702da020f5c61a7a1f3db81fdb6101619f68d0b0ff70b53'
assert hashlib.sha256(source.read_bytes()).hexdigest()==expected,'Unexpected source version; review before changing hash'
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
def plain(s): return unicodedata.normalize('NFC',str(s or '')).strip()
rows=collections.defaultdict(list)
with zipfile.ZipFile(source) as z:
    ss=[''.join(t.text or '' for t in x.iterfind('.//m:t',ns)) for x in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns)]
    sheets=ET.fromstring(z.read('xl/workbook.xml')).find('m:sheets',ns)
    assert '40,000' in sheets[5].get('name','')
    root=ET.fromstring(z.read('xl/worksheets/sheet6.xml'))
    for row in root.findall('m:sheetData/m:row',ns):
        vals={}
        for cell in row.findall('m:c',ns):
            v=cell.findtext('m:v',namespaces=ns)
            if v is not None: vals[re.sub(r'\d','',cell.get('r'))]=ss[int(v)] if cell.get('t')=='s' else v
        if not re.fullmatch('[1-5]등급',vals.get('A','')): continue
        grade=int(vals['A'][0])
        entry={'id':int(row.get('r')),'grade':grade,**{name:plain(vals.get(col)) for col,name in zip('BCDEFGH',['word','homonym','pos','word_type','origin','definition','field'])}}
        assert entry['word'] and entry['definition']
        rows[grade].append(entry)
assert {g:len(v) for g,v in rows.items()}=={1:5000,2:2500,3:5500,4:10000,5:17000}
out.mkdir(parents=True,exist_ok=True)
for grade,entries in rows.items():
    (out/f'grade-{grade}.json').write_text(json.dumps(entries,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
(out/'source.json').write_text(json.dumps({'title':'국어 기초 어휘 선정 및 어휘 등급화 목록 전체','publisher':'국립국어원','year':2023,'license':'공공누리 제1유형','source_url':'https://www.korean.go.kr/front/reportData/reportDataView.do?report_seq=1160','source_sha256':expected,'counts':{g:len(v) for g,v in rows.items()}},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Validated 40,000 rows:',{g:len(v) for g,v in rows.items()})
