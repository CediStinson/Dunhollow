import json,re,os
H=os.path.dirname(os.path.abspath(__file__)); P=lambda f:os.path.join(H,f)
exec(open(P('sources.py')).read())
L=open(P('../../index.html')).read()
lines=L.split('\n')
shops={}
for k,v in json.load(open(P('out/sshops.json'))).items(): shops.setdefault(k,set()).update(v)
for k,v in json.load(open(P('out/shops.json'))).items(): shops.setdefault(k,set()).update(v['ids'])
shops.pop('Gratis the Goblin',None)
sold={}
for k,v in shops.items():
    for i in v: sold.setdefault(i,[]).append(k)
D=json.load(open(P('out/items.json')))
for it in D['items']: it['tip']=re.sub(r' <small>\(made for [^)]*\)</small>','',it['tip'])
WHERE={'Marta the Trader':"Marta's Hut",'Bess the Tailor':"Bess's Tailoring",'Oswin the Armourer':"Oswin's Smithy",'Mother Hild':'Hollowmere, Castle Ward',
 'Bertha of the Wheatsheaf':'The Wheatsheaf','Factor Isolde':'Gold Brothers Mother House','Ilka, Spirit of the Forge':'the Sunken Forge','Corwin the Peddler':'travels the roads',
 'Yusra the Trader':"Sefa's Well",'Tamir the Bladesmith':"Sefa's Well",'Imra Who Listens':'the Hidden Oasis','Master Smith Gorm':'Varrowdeep Great Hall','Ulla the Trader':'Varrowdeep Great Hall',
 'Marta of the Halfway Lantern':'the Long Meadow','Yusra the Water-Seller':'the Scrublands','Gall the Chandler':"Gall's Chandlery",'Ashmira':'the Hollow Choir rite, at night',
 'Maelis the Weaver':"Sylvhaven, her weaving tent",'Elven Gardener':'Sylvhaven','Gisla the Herb-Wife':'the Mill Track','Gerd the Grocer':'Hollowmere, Market Ward',
 'Magister Orvell':'The Wheatsheaf','Tessaly':"with Magister Orvell",'Mama Saltlick':'the Bilge & Barnacle, Wrackhaven'}
ALIAS={'@marta':'Marta the Trader','@bess':'Bess the Tailor','@bess_cl':'Bess the Tailor','@oswin':'Oswin the Armourer','@oswin_sh':'Oswin the Armourer','@isolde':'Factor Isolde',
 '@peddler':'Corwin the Peddler','@yusra':'Yusra the Trader','@tamir':'Tamir the Bladesmith','@gorm':'Master Smith Gorm','@maelisworn':'Maelis the Weaver'}
LISTS={}
for l in lines:
    for m in re.finditer(r"(?:const|let|var)\s+([A-Z][A-Z0-9_]*)\s*=",l):
        LISTS.setdefault(m.group(1),l[m.end():m.end()+3000].split(';')[0])
LTXT={'FARM_LOOT':"Turns up in farm crates and loot.",'RW_MELEE':"Possible job-board reward.",'CASTER_LOOT':"Random drop from mage foes; possible job-board reward.",
 'UNDER_LOOT':"Loot in the maze under the Ember Pass.",'UC_DEEP_LOOT':"Found in the Undercity's deep tunnels.",'OW_DEEP_LOOT':"Found in Varrowdeep's deep tunnels.",
 'RC_DEEP_LOOT':"Found in Rootdeep's tunnels.",'SK_LOOT':"Loot in Silkhollow.",'LOOT_TIERS':"Dropped by road foes now and then.",'GRAVE_LOOT':"Found in old graves.",
 'JUNK_FINE':"Finer junk from rich crates and sacks; sells for a little more."}
EXTRA={'blackmail':"The Baron's guard sergeant sometimes drops armour when the guards turn on you.",
 'helm_full':"The Baron's guard sergeant drops his great helm 20% of the time.",
 'elf_cloak':"Lady Aerwen's gift of Sylvhaven (choose it); Calandor gives one once Maren is laid to rest; also Maelis for Silver Leaves and in Rootdeep's tunnels.",
 'shovel':"One lies in a dug pit in the barrow.",'staff_oak':"Orvell makes it from the Limb of Storm-Oak (his staff quest).",
 'straw_hat':"One lies in the farmhouse at the start; Tuck the Rat-catcher sells his 'genuine rat-catcher's hat' for 3 copper.",
 'sword':"One lies in Mara Blackthorn's camp.",'tunic_gold':"Alaric Craban gives the Gold Brothers' livery once you are a Partner of the Company (the last Gold Brothers rank). Not sold anywhere.",
 'tunic_red':"Aldo the Clothier's reward in the stripped-traveller quest.",'cooked_meat':"Gunnar keeps a roast for you once a day after his romance; cook raw meat at a campfire."}
# quest rewards in kind, chest finds and the Ashen Forge: read from the game so they stay current
QG={}; m=re.search(r"var QUEST_GEAR=\{(.*?)\};",L,re.S)
if m:
    for q in re.finditer(r"""(['"])(.+?)\1\s*:\s*'(\w+)'""",m.group(1)): QG.setdefault(q.group(3),[]).append(q.group(2))
NOCOIN=set(re.findall(r"'(\w+)'",(re.search(r"const NO_COIN=new Set\(\[(.*?)\]\)",L,re.S) or re.search('(x)^','')).group(1))) if 'const NO_COIN' in L else set()
CF={}; m=re.search(r"const CHEST_FINDS=\{(.*?)\};",L,re.S)
if m:
    for q in re.finditer(r"'([^']+)':\[([^\]]*)\]",m.group(1)):
        for i in re.findall(r"'(\w+)'",q.group(2)): CF[i]=q.group(1)
ASH=set(re.findall(r"'(\w+)'",(re.search(r"const ASH_FORGE=\[(.*?)\]",L) or re.search('(x)?','')).group(1) or ''))
for it in D['items']:
    i=it['id']; src=[]
    shops=[]
    for k in sold.get(i,[]):
        n=ALIAS.get(k,k)
        if n not in shops: shops.append(n)
    if shops: src.append('Sold by '+'; '.join(n+(' ('+WHERE[n]+')' if n in WHERE else '') for n in shops)+'.')
    if i in M: src.append(M[i])
    if i in EXTRA: src.append(EXTRA[i])
    for q in QG.get(i,[]): src.append('The fighter\'s reward for finishing “'+q+'” (a staff-wielder is offered a caster\'s piece instead).')
    if i in CF: src.append('Sometimes found, once only, in a chest, crate or barrel '+('on the Wrack Coast' if CF[i]=='The Wrack Coast' else 'in the desert')+'.')
    if i in ASH and EMBER not in src: src.append(EMBER)
    if i not in M:
        for k,t in LTXT.items():
            seg=LISTS.get(k,'')
            if k=='RW_MELEE' and i in NOCOIN: continue
            if re.search(r"'"+i+r"'",seg) and t not in src: src.append(t)
        if i in ('kettle','jerkin','mail','gloves','hood','boots','shirt','trousers','dagger','sword','morningstar','shield','studded','gambeson','hood_red','riding_boots') and LTXT['LOOT_TIERS'] not in src: src.append(LTXT['LOOT_TIERS'])
    if not src: src.append('Source not traced yet.')
    it['src']=src
    it['shop']=bool(shops)
    it['npcOnly']=any(t.startswith('Not obtainable') for t in src)
json.dump(D,open(P('out/items.json'),'w'))
miss=[it['id'] for it in D['items'] if it['src']==['Source not traced yet.']]
auto=[it['id'] for it in D['items'] if it['id'] not in M and it['id'] not in sold and it['id'] not in EXTRA and it['id'] not in QG and it['id'] not in CF and it['id'] not in ASH]
print(len(D['items']),'items;',len(miss),'with no source:',miss)
if auto: print('Only auto-detected sources (check and add a line to sources.py):',auto)
# rarity is set by hand (how hard a thing is to come by): RARITY_LIST in the game. Items missing from it only get a guess.
m=re.search(r"const RARITY_LIST=\{(.*?)\};",L,re.S); listed=set(re.findall(r"[a-z0-9_]+",' '.join(re.findall(r"`([^`]*)`",m.group(1))))) if m else set()
norar=[it['id'] for it in D['items'] if it['id'] not in listed]
if norar: print('No rarity line in RARITY_LIST (add one, by how hard it is to get):',norar)
