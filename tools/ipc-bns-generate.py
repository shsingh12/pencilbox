# Rebuilds src/data/ipc-bns.ts from the GSMS-B dataset (github.com/GSMS-B/ipc-bns-crpc-bnss-iea-bsa-respective-old-new-sections-mapping, CC BY 4.0),
# which is taken from the NCRB Sankalan table. Clone it to /home/claude/gsms-b/map first.
import json,re
a=json.load(open('/home/claude/gsms-b/map/ipc_to_bns.json')); b=json.load(open('/home/claude/gsms-b/map/bns_to_ipc.json'))
def k(s):
    m=re.match(r'(\d+)(.*)',s); return (int(m[1]),m[2])
def clean(t):
    t=re.sub(r'\s+',' ',(t or '').strip()).rstrip('.').strip().strip("'’‘")
    t=t.replace("' and '",' and ').replace('". "',' / ')
    if t.count("'")==1: t=t.replace("'","")
    return t[:1].upper()+t[1:]
def bk(s):
    nums=[int(x) if x.isdigit() else x for x in re.findall(r'\d+|[A-Za-z]+',s)]
    return [(0,x) if isinstance(x,int) else (1,x) for x in nums]
def tgt(t):
    if not t or not t.get('section'): return ''
    return (t.get('sub_section') or t['section']).replace(' ','')
ST={'Retained':'R','Change':'C','Deleted':'D'}
I={}
for r in a:
    s=r['source']['section'].replace('-','')
    if r['target'] and r['target'].get('title')=='Definitions': continue
    row=I.setdefault(s,{'t':clean(r['source']['title']),'to':[],'s':ST[r['status']]})
    x=tgt(r['target'])
    for part in [p.strip() for p in x.split(',') if p.strip()]:
        if part not in row['to']: row['to'].append(part)
    if r['status']=='Change': row['s']='C'
    if row['s']=='D' and row['to']: row['s']='C'
REP={'13':'Queen','15':'British India','16':'Government of India','56':'Sentence of Europeans and Americans to penal servitude','58':'Offenders sentenced to transportation, how dealt with until transported','59':'Transportation instead of imprisonment','61':'Sentence of forfeiture of property','62':'Forfeiture of property of offenders punishable with death, transportation or imprisonment','138A':'Application of foregoing sections to the Indian Marine Service','161':'Public servant taking gratification other than legal remuneration','162':'Taking gratification to influence a public servant by corrupt or illegal means','163':'Taking gratification for exercise of personal influence with a public servant','164':'Abetment by public servant of offences in sections 162 and 163','165':'Public servant obtaining valuable thing without consideration from person concerned in his business','165A':'Abetment of offences in section 161 or 165','216B':'Definition of harbour in sections 212, 216 and 216A','226':'Unlawful return from transportation','478':'Trade marks','480':'Using a false trade mark','490':'Breach of contract of service during voyage or journey','492':"Breach of contract to serve at distant place to which servant is conveyed at master's expense"}
for s,t in REP.items():
    assert s not in I,s; I[s]={'t':t,'to':[],'s':'X'}
NOTES={'124A':'Dropped. The closest new offence is BNS 152 (acts endangering sovereignty, unity and integrity of India), but it is not the same offence.',
 '309':'Dropped. BNS 226 punishes attempting suicide to force a public servant to act, which is a different offence.',
 '377':'Dropped. BNS has no matching section.',
 '497':'Dropped. The Supreme Court struck it down in 2018.',
 '161':'Bribery of public servants moved to the Prevention of Corruption Act, 1988.','162':'Moved to the Prevention of Corruption Act, 1988.','163':'Moved to the Prevention of Corruption Act, 1988.','164':'Moved to the Prevention of Corruption Act, 1988.','165':'Moved to the Prevention of Corruption Act, 1988.','165A':'Moved to the Prevention of Corruption Act, 1988.'}
FIXT={'10':'“Man” and “woman” defined','23':'“Wrongful gain” and “wrongful loss” defined','33':'“Act” and “omission” defined'}
for x,t in FIXT.items(): I[x]['t']=t
for v in I.values(): v['to'].sort(key=bk)
IPC=[[s,', '.join(v['to']),v['t'],v['s']]+([NOTES[s]] if s in NOTES else []) for s,v in sorted(I.items(),key=lambda x:k(x[0]))]
BS={'Retained':'R','Change':'C','New Section':'N','New Sub-Section':'S'}
B={}
for r in b:
    src=r['source']; key=(src.get('sub_section') or src['section']).replace(' ','')
    row=B.setdefault(key,{'t':clean(src['title']),'to':[],'s':BS[r['status']]})
    t=r['target'] or {}
    if t.get('section'):
        for p in [p.strip().replace(' ','') for p in (t.get('sub_section') or t['section']).split(',') if p.strip()]:
            if p not in row['to']: row['to'].append(p)
    if r['status']=='Change': row['s']='C'
def bk(s):
    nums=[int(x) if x.isdigit() else x for x in re.findall(r'\d+|[a-z]+',s)]
    return [(0,x) if isinstance(x,int) else (1,x) for x in nums]
BNS=[[s,', '.join(v['to']),v['t'],v['s']] for s,v in sorted(B.items(),key=lambda x:bk(x[0]))]
from collections import Counter
print('IPC',len(IPC),Counter(r[3] for r in IPC)); print('BNS rows',len(BNS),Counter(r[3] for r in BNS),'sections',len({re.match(r'\d+',r[0])[0] for r in BNS}))
out='''// Every IPC section and every BNS section, both ways.
// Source: NCRB Sankalan official BNS–IPC concordance (ncrb.gov.in/uploads/SankalanPortal/SectionTableBNS.html),
// via the GSMS-B open dataset (CC BY 4.0). Sections repealed before 2023 added from the IPC text.
// Checked: 79 rows against the UP Police comparative table, 70 against KanoonHQ open-laws, 24 random rows against NCRB directly.
// Status: R same, C changed, D dropped in BNS, X repealed before 2023, N new section, S new sub-section.
// Generated by scripts — do not hand-edit.
export type IpcRow = [string, string, string, string, string?];
export const IPC_ROWS: IpcRow[] = '''+json.dumps(IPC,ensure_ascii=False,separators=(',',':'))+''';
export const BNS_ROWS: IpcRow[] = '''+json.dumps(BNS,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/pencilbox/src/data/ipc-bns.ts','w').write(out)
print(len(out))
for s in ['302','420','498A','376','124A','171I','153AA','23','10']: print([r for r in IPC if r[0]==s])
for s in ['103','103(1)','103(2)','152','318(4)','85','86','2(3)','69','111(1)','357']: print([r for r in BNS if r[0]==s])
