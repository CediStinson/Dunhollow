const {open,quiet}=require('/home/user/Dunhollow/tools/play.js');
(async()=>{ const {page,errors,close}=await open({}); await quiet(page);
 await page.evaluate(()=>{ Object.keys(AREAS).forEach(id=>visitedAreas[id]=true); CHOICE.vellGate=true; CHOICE.vellBoss={...(CHOICE.vellBoss||{}),twins:true,bell:true}; MAP_LAYOUT=null; });   // every door open, so every room is on the map
 const PINS={};
 const sizes={0:[4800,3400],'-1':[2600,2000],'-2':[2600,2000],'-3':[2600,2000],'-4':[2000,1600],'-5':[2000,1600],'-6':[1600,1300],1:[2000,1600],2:[2000,1600],3:[2000,1600]};
 for(const lay of [0,-1,-2,-3,-4,-5,-6,1,2,3]){ const [W,H]=sizes[lay];
   const url=await page.evaluate(([lay,W,H,PINS])=>{ BIGMAP.open=true; BIGMAP.layer=lay; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); c.fillStyle='#0e0904'; c.fillRect(0,0,W,H);
     const V={zoom:1,px:0,py:0,labels:true}; renderMap(cv,V); const L=mapLayout(), k=V.k;
     const ids=Object.keys(AREAS).filter(id=>visitedAreas[id] && L[id] && (AREAS[id].layer||0)===lay); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
     ids.forEach(id=>{ const A=AREAS[id], q=L[id]; x0=Math.min(x0,q.u); y0=Math.min(y0,q.v); x1=Math.max(x1,q.u+A.w); y1=Math.max(y1,q.v+A.h); });
     const ox=(W-(x1-x0)*k)/2-x0*k, oy=(H-(y1-y0)*k)/2-y0*k;
     if(lay===0) for(const [id,ch] of Object.entries(PINS)){ const q=L[id], A=AREAS[id]; if(!q) continue; const px=ox+(q.u+A.w/2)*k, py=oy+(q.v+A.h/2)*k-34;
       c.fillStyle='#ff4a1c'; c.strokeStyle='#fff'; c.lineWidth=4; c.beginPath(); c.arc(px,py,26,0,Math.PI*2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(px-10,py+22); c.lineTo(px,py+44); c.lineTo(px+10,py+22); c.fill();
       c.fillStyle='#fff'; c.font='bold 30px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(ch,px,py+1); }
     BIGMAP.open=false; return cv.toDataURL('image/png'); },[lay,W,H,PINS]);
   require('fs').writeFileSync(`${require('path').join(__dirname,'out')}/layer${lay}.png`,Buffer.from(url.split(',')[1],'base64')); }
 console.log(errors.slice(0,5)); await close(); })();
