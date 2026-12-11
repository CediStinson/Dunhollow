// node rooms.js [ids|-] [worker n]  -> out/t/<id>.webp (midday | midnight side by side) + out/rooms.json (room rects on each layer image)
const {open,quiet}=require('../play.js'); const fs=require('fs'), OUT=require('path').join(__dirname,'out'); fs.mkdirSync(OUT+'/t',{recursive:true});
const only=process.argv[2]&&process.argv[2]!=='-'?process.argv[2].split(','):null, WK=+(process.argv[3]||0), WN=+(process.argv[4]||1);
(async()=>{ const {page,errors,close}=await open({viewport:{width:1200,height:800}}); await quiet(page);
 await page.evaluate(()=>{ Object.keys(AREAS).forEach(id=>visitedAreas[id]=true); dayClock=Math.floor(dayClock/DAY_LEN)*DAY_LEN+0.32*DAY_LEN; window.floatText=()=>{}; });
 // rects on the layer images, the same framing map2.js uses
 const sizes={0:[4800,3400],'-1':[2600,2000],'-2':[2600,2000],'-3':[2600,2000],'-4':[2000,1600],'-5':[2000,1600],'-6':[1600,1300],1:[2000,1600],2:[2000,1600],3:[2000,1600]};
 const rects=await page.evaluate(sizes=>{ const out=[]; window.__keep=JSON.stringify({g:CHOICE.vellGate??null,b:CHOICE.vellBoss??null}); CHOICE.vellGate=true; CHOICE.vellBoss={...(CHOICE.vellBoss||{}),twins:true,bell:true}; MAP_LAYOUT=null; for(const lay of [0,-1,-2,-3,-4,-5,-6,1,2,3]){ const [W,H]=sizes[lay]; BIGMAP.open=true; BIGMAP.layer=lay; const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
   const V={zoom:1,px:0,py:0,labels:true}; renderMap(cv,V); const L=mapLayout(), k=V.k;
   const ids=Object.keys(AREAS).filter(id=>L[id] && ((AREAS[id].layer||0)===lay)); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
   const fitIds=lay>0?[...ids,...Object.keys(AREAS).filter(id=>visitedAreas[id] && L[id] && !(AREAS[id].layer||0) && REGION_OF[id]===REGION_OF[ids.filter(i=>visitedAreas[i])[0]])]:ids;   // up a tower the map fits the whole castle, as the game's map does
   fitIds.forEach(id=>{ const A=AREAS[id], q=L[id]; x0=Math.min(x0,q.u); y0=Math.min(y0,q.v); x1=Math.max(x1,q.u+A.w); y1=Math.max(y1,q.v+A.h); });
   const ox=(W-(x1-x0)*k)/2-x0*k, oy=(H-(y1-y0)*k)/2-y0*k;
   ids.forEach(id=>{ const A=AREAS[id], q=L[id]; out.push({id,layer:lay,name:A.label||id,x:+(ox+q.u*k).toFixed(1),y:+(oy+q.v*k).toFixed(1),w:+(A.w*k).toFixed(1),h:+(A.h*k).toFixed(1),tw:A.w,th:A.h}); }); }
   BIGMAP.open=false; { const k=JSON.parse(window.__keep); if(k.g==null) delete CHOICE.vellGate; else CHOICE.vellGate=k.g; if(k.b==null) delete CHOICE.vellBoss; else CHOICE.vellBoss=k.b; MAP_LAYOUT=null; } return out; },sizes);   // seals back as they were, for the pictures
 if(WK===0) fs.writeFileSync(OUT+'/rooms.json',JSON.stringify(rects));
 const ids=(only||[...new Set(rects.map(r=>r.id))]).filter(id=>only||!fs.existsSync(OUT+'/t/'+id+'.webp')).filter((id,k)=>k%WN===WK); let n=0, bad=[];
 for(const id of ids){
   try{
   const url=await page.evaluate(async id=>{ const A=AREAS[id]; const ent=Object.keys(A.entries||{})[0]; window.startCombat=()=>{}; switchArea(id,ent); try{ if(combat.active) endCombatSilently(); }catch(e){} const calm=()=>{ for(let k=0;k<20;k++){ try{ if(typeof CS!=='undefined'&&CS.on) csSkip(); }catch(e){} } try{ if(typeof CS!=='undefined') CS.focus=null; }catch(e){} try{ closeDialog(); }catch(e){} }; calm();
     const w=A.w, h=A.h, m=A.inside?0:1, need=Math.max(((w+h)*TW/2+120+m*360)/1200, ((w+h)*TH/2+WALL_H+120+m*260)/800); ZOOMV=Math.max(0.6,need); resizeGame();
     player.x=-50; player.y=-50;   // out of the picture
     const cx=w/2, cy=h/2; cam.x=-(cx-cy)*TW/2; cam.y=gc.height/2-ORIGIN_Y-(cx+cy)*TH/2+WALL_H*0.35;
     const TIMES=[0,0.5], FW=1000, FH=Math.round(FW*gc.height/gc.width), o=document.createElement('canvas'); o.width=FW*TIMES.length; o.height=FH; const c=o.getContext('2d'); c.imageSmoothingQuality='high';
     for(let n=0;n<TIMES.length;n++){ dayClock=Math.floor(dayClock/DAY_LEN)*DAY_LEN+TIMES[n]*DAY_LEN;
       for(let k=0;k<(n?4:6);k++) await new Promise(r=>requestAnimationFrame(r)); await new Promise(r=>setTimeout(r,n?60:120));
       calm(); cam.x=-(cx-cy)*TW/2; cam.y=gc.height/2-ORIGIN_Y-(cx+cy)*TH/2+WALL_H*0.35; for(let k=0;k<3;k++) await new Promise(r=>requestAnimationFrame(r));
       c.drawImage(gc,n*FW,0,FW,FH); }
     return o.toDataURL('image/webp',0.7); },id);
   fs.writeFileSync(OUT+'/t/'+id+'.webp',Buffer.from(url.split(',')[1],'base64')); n++;
   }catch(e){ bad.push(id+': '+e.message.slice(0,120)); }
   if(n%40===0) console.log(n);
 }
 console.log('done',n,'bad',bad.length,bad.slice(0,5),errors.slice(0,5)); await close(); })();
