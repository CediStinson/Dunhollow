import json,re,os
H=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(H,'../../index.html')).read(); lines=src.split('\n')
items={i['id'] for i in json.load(open(os.path.join(H,'out/items.json')))['items']}
consts={}
for l in lines:
    for m in re.finditer(r"(?:const|let|var)\s+([A-Z_][A-Z0-9_]*)\s*=\s*(\(\)\s*=>\s*)?\[",l):
        name=m.group(1); seg=l[m.end()-1:m.end()+4000]
        consts[name]=[x for x in re.findall(r"'([a-z0-9_]+)'",seg.split(';')[0]) if x in items]
def ids_in(seg):
    out=[x for x in re.findall(r"'([a-z0-9_]+)'",seg) if x in items]
    for m in re.finditer(r"\.\.\.\(?([A-Z_][A-Z0-9_]*)",seg): out+=consts.get(m.group(1),[])
    return out
res={}
for n,l in enumerate(lines):
    for m in re.finditer(r"shopFrom\(\s*'([^']+)'\s*,",l):
        seg=l[m.end():m.end()+1500]; depth=0; end=len(seg)
        for k,ch in enumerate(seg):
            if ch=='[': depth+=1
            elif ch==']':
                depth-=1
                if depth==0: end=k+1; break
        res.setdefault(m.group(1),set()).update(ids_in(seg[:end]))
    for m in re.finditer(r"todaysStock\(\s*'([^']+)'\s*,",l):
        seg=l[m.end():m.end()+1500]; depth=0; end=len(seg)
        for k,ch in enumerate(seg):
            if ch=='[': depth+=1
            elif ch==']':
                depth-=1
                if depth==0: end=k+1; break
        res.setdefault('@'+m.group(1),set()).update(ids_in(seg[:end]))
m=re.search(r"const NO_COIN=new Set\(\[(.*?)\]\)",src,re.S); NOCOIN=set(re.findall(r"'(\w+)'",m.group(1))) if m else set()   # the game filters these out of every coin shop
res={k:{i for i in v if i not in NOCOIN} for k,v in res.items()}
json.dump({k:sorted(v) for k,v in res.items()},open(os.path.join(H,'out/sshops.json'),'w'),indent=1)
for k,v in res.items(): print(k,len(v))
