const {open}=require('../play.js'); const fs=require('fs');
const OUT=__dirname+'/out/'; fs.mkdirSync(OUT+'r',{recursive:true});
(async()=>{ const {page,errors,close}=await open({});
  const meta=await page.evaluate(()=>{
    const ids=Object.keys(ITEMS).filter(id=>!/^[tw]_/.test(id));
    const ORDER=['weapon','offhand','head','torso','armor','cloak','shoulders','hands','legs','feet','neck','special','food','misc'];
    ids.sort((a,b)=>(ORDER.indexOf(ITEMS[a].slot)-ORDER.indexOf(ITEMS[b].slot)) || (ITEMS[a].name||a).localeCompare(ITEMS[b].name||b));
    // tooltips, the game's own: hover a fake shop slot
    const keep=player.opts.equip; player.opts.equip={}; const slot=document.createElement('div'); slot.className='shop-slot'; slot.style.cssText='position:fixed;left:5px;top:5px;width:20px;height:20px'; document.body.appendChild(slot);
    const tipEl=()=>document.getElementById('item-tip');
    const recs=ids.map((id,k)=>{ slot.dataset.item=id; let tip=''; try{ slot.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',clientX:10,clientY:10})); tip=tipEl()?tipEl().innerHTML:''; }catch(e){}
      const it=ITEMS[id]; let st=null; try{ st=itemStat(id); }catch(e){}
      const sets=[]; try{ [['RUNE_SET','Runeforged'],['MAGISTER_SET','Magister'],['EMBER_SET','Emberforged'],['STARFALL_SET','Starfall'],['ARCH_SET','Arch-Magister'],['TIDE_SET','Tidewrack'],['SILK_SET','Silkweave'],['DUEL_SET',"Duellist's Leafguard"],['VARROW_SET','Varrow-Forged'],['WYRM_SET','Wormscale'],['FENWITCH_SET','Fen-Witch'],['MOON_SET','Moonthread'],['SCARAB_SET','Scarab Chitin'],['SUN_SET','Sun-Scorched'],['PAIR_DROWNED','The Drowned Court (pair)'],['PAIR_KING','The Dead Kneel (pair)'],['PAIR_CORSAIR',"Corsair's Luck (pair)"],['PAIR_CRYSTAL','Heartcrystal (pair)'],['PAIR_BEAR',"The Bear's Fury (pair)"],['PAIR_WOLF','Wolf-Bite (pair)'],['PAIR_DEEP','The Deep Tide (pair)']].forEach(([v,n])=>{ const S=window[v]||eval('typeof '+v+'!=="undefined"?'+v+':null'); if(S && S.includes && (S.includes(id) || ((typeof SET_LOOK_IN!=='undefined' && SET_LOOK_IN[v])||[]).includes(id))) sets.push(n); }); }catch(e){}
      let rar=0, rarN='', rarC=''; try{ rar=rarityOf(id); rarN=rarityName(id); rarC=rarityCol(id); }catch(e){} let lvl=0; try{ lvl=wearLevel(id)||0; }catch(e){}
      return {id, name:it.name||id, slot:it.slot, slotName:(SLOT_NAMES[it.slot]||it.slot), price:PRICES[id]||0, stat:st&&st.short||'', stats:Object.assign({},ITEM_STATS[id]||{}), rar, rarN, rarC, lvl, tip, base:it.base||'', sets}; });
    slot.remove(); player.opts.equip=keep; document.getElementById('item-tip').style.display='none';
    // the tooltip's own CSS
    let css=''; for(const sh of document.styleSheets){ try{ for(const r of sh.cssRules){ if(/item-tip/.test(r.selectorText||'')) css+=r.cssText+'\n'; } }catch(e){} }
    return {recs, css};
  });
  console.log('items',meta.recs.length,'tip empty',meta.recs.filter(r=>!r.tip).length);
  // icon atlas
  const IC=64, COLS=24;
  const icon=await page.evaluate(([ids,IC,COLS])=>{ const rows=Math.ceil(ids.length/COLS), cv=document.createElement('canvas'); cv.width=IC*COLS; cv.height=IC*rows; const c=cv.getContext('2d');
    ids.forEach((id,k)=>{ const ic=document.createElement('canvas'); ic.width=ic.height=40; try{ paintItemArt(ic.getContext('2d'),id,40); }catch(e){} c.imageSmoothingEnabled=true; c.drawImage(ic,(k%COLS)*IC+2,Math.floor(k/COLS)*IC+2,IC-4,IC-4); });
    return cv.toDataURL('image/png'); },[meta.recs.map(r=>r.id),IC,COLS]);
  fs.writeFileSync(OUT+'icons.png',Buffer.from(icon.split(',')[1],'base64'));
  // renders: wearables, 16 views each, 12 items per sheet
  const WEAR=new Set(['weapon','offhand','head','torso','armor','cloak','shoulders','hands','legs','feet','neck','special']);
  const wear=meta.recs.filter(r=>WEAR.has(r.slot)); const CW=130, CH=190, S=1.65, PER=12; let sheet=0;
  for(let i=0;i<wear.length;i+=PER){ const chunk=wear.slice(i,i+PER).map(r=>[r.id,r.slot]);
    const url=await page.evaluate(([chunk,CW,CH,S])=>{ const cv=document.createElement('canvas'); cv.width=CW*16; cv.height=CH*chunk.length; const c=cv.getContext('2d');
      chunk.forEach(([id,slot],r)=>{ ['f','m'].forEach((g,gi)=>{ for(let d=0;d<8;d++){ const eq={head:null,torso:null,armor:null,cloak:null,shoulders:null,hands:null,legs:null,feet:null,weapon:null,offhand:null,neck:null,special:null}; eq[slot]=id;
        c.save(); c.beginPath(); c.rect((gi*8+d)*CW,r*CH,CW,CH); c.clip(); c.translate((gi*8+d)*CW+CW/2,r*CH+CH-8); c.scale(S,S);
        try{ drawChar(c,0,0,{gender:g,race:'human',skin:2,hair:1,hairColor:4,beard:g==='m'?1:0,face:0,equip:eq},0,d); }catch(e){} c.restore(); } }); });
      return cv.toDataURL('image/webp',0.88); },[chunk,CW,CH,S]);
    fs.writeFileSync(OUT+'r/s'+sheet+'.webp',Buffer.from(url.split(',')[1],'base64'));
    wear.slice(i,i+PER).forEach((r,k)=>{ r.sheet=sheet; r.row=k; }); sheet++; }
  // sets: the game's own (with their bonus), then matching outfits from outfits.json
  const SRC=fs.readFileSync(__dirname+'/../../index.html','utf8'), bonus={};
  for(const m of SRC.matchAll(/\[typeof ((?:\w+_SET)|(?:PAIR_\w+))!=='undefined'&&\1,(?:'([^']+)'|"([^"]+)"),'([^']+)'\]/g)) if(!bonus[m[1]]) bonus[m[1]]={name:m[2]||m[3], text:m[4]};
  const formal=await page.evaluate(names=>names.map(n=>{ try{ const look=(typeof SET_LOOK_IN!=='undefined' && SET_LOOK_IN[n])||[]; return [n, eval(n).slice().concat(look), look]; }catch(e){ return [n,null]; } }).filter(x=>x[1]), Object.keys(bonus));
  const SETS=[...formal.map(([n,ids,look])=>({key:n, name:bonus[n].name, bonus:bonus[n].text, ids, look, formal:true})), ...JSON.parse(fs.readFileSync(__dirname+'/outfits.json','utf8')).map(o=>({key:o.name, name:o.name, bonus:o.note, ids:o.ids, formal:false}))];
  const setUrl=await page.evaluate(([SETS,CW,CH,S])=>{ const cv=document.createElement('canvas'); cv.width=CW*4; cv.height=CH*SETS.length; const c=cv.getContext('2d');
    SETS.forEach((st,r)=>{ const eq={head:null,torso:null,armor:null,cloak:null,shoulders:null,hands:null,legs:null,feet:null,weapon:null,offhand:null,neck:null,special:null};
      st.ids.forEach(id=>{ const sl=ITEMS[id]&&ITEMS[id].slot; if(sl && sl in eq && !eq[sl]) eq[sl]=id; });
      [['f',0],['f',1],['m',0],['m',1]].forEach(([g,d],k)=>{ c.save(); c.beginPath(); c.rect(k*CW,r*CH,CW,CH); c.clip(); c.translate(k*CW+CW/2,r*CH+CH-8); c.scale(S,S);
        try{ drawChar(c,0,0,{gender:g,race:'human',skin:2,hair:1,hairColor:4,beard:g==='m'?1:0,face:0,equip:eq},0,d); }catch(e){} c.restore(); }); });
    return cv.toDataURL('image/webp',0.88); },[SETS,CW,CH,S]);
  fs.writeFileSync(OUT+'sets.webp',Buffer.from(setUrl.split(',')[1],'base64'));
  // stages: items whose look changes as you use them, drawn at each step (the Kingroot Staff heals with every spell cast through it)
  const STAGED={ staff_kingroot:{ set:'krUses', vals:[0,125,250,375,500], labels:['Rotten (0 casts)','125 casts','250 casts','375 casts','Renewed (500 casts)'] }, brinetooth:{ set:'btUses', vals:[0,150,300,450,600], labels:['Crusted (0 blows)','150 blows','300 blows','450 blows','Clean (600 blows)'], sword:true },
    eye_of_deep:{ win:'EYE_FORCE', vals:[0,1,2,3], labels:['Dim','Waking (carried into the Fane)','Open (the three paintings)','Seeing (the Keeper and the Moulting Grotto)'], icon:true } };
  const stagesOf={}; fs.mkdirSync(OUT+'st',{recursive:true});
  for(const [id,S0] of Object.entries(STAGED)){ const SW=180, SH=S0.icon?180:420;
    const url=await page.evaluate(([id,S0,SW,SH])=>{ const cv=document.createElement('canvas'); cv.width=SW*S0.vals.length; cv.height=SH; const c=cv.getContext('2d'); const keep=CHOICE[S0.set]; const FZ=window.FIG_FREEZE;
      const keepW=S0.win?window[S0.win]:null;
      S0.vals.forEach((v,n)=>{ if(S0.win) window[S0.win]=v; else CHOICE[S0.set]=v; c.save(); c.beginPath(); c.rect(n*SW,0,SW,SH); c.clip();
        if(S0.icon){ const t=document.createElement('canvas'); t.width=t.height=SW-20; try{ paintItemIcon(t.getContext('2d'),id,SW-20); }catch(e){} c.drawImage(t,n*SW+10,10); }
        else { c.translate(n*SW+SW/2,SH-70); c.scale(5.6,5.6); try{ drawWeapon(c,0,0,-Math.PI/2,id,1); }catch(e){} } c.restore(); });
      if(S0.win) window[S0.win]=keepW; else CHOICE[S0.set]=keep; return cv.toDataURL('image/webp',0.9); },[id,S0,SW,SH]);
    fs.writeFileSync(OUT+'st/'+id+'.webp',Buffer.from(url.split(',')[1],'base64')); stagesOf[id]={file:'st/'+id+'.webp', labels:S0.labels, cell:[SW,SH]}; }
  meta.recs.forEach(r=>{ if(stagesOf[r.id]) r.stages=stagesOf[r.id]; });
  const data={sets:SETS, generated:new Date().toISOString().slice(0,10), iconSize:IC, iconCols:COLS, cell:[CW,CH], items:meta.recs.map((r,k)=>({...r, icon:k}))};
  fs.writeFileSync(OUT+'items.json',JSON.stringify(data)); fs.writeFileSync(OUT+'tip.css',meta.css);
  console.log('sheets',sheet,'errors',errors.slice(0,3)); await close(); })();
