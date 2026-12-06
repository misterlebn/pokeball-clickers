/* ===== DESSIN ===== */
const cv=document.getElementById('cv'),g=cv.getContext('2d');
const IM={};let view='usine',cam={s:1,x:0,y:0},hover=null,tool='hand',pdir=0,moving=null,clock=0;
const WALL=96,AISLE=74,PW=150,PH=156,FTOP=136;
const worldSize=()=>{if(view==='usine'){const[w,h]=grid();return[w*48+32,WALL+h*48+AISLE]}return[6*PW+24,FTOP+Math.max(2,Math.ceil((S.plots.length+1)/6))*PH+12]};
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const spr=(k,x,y,s=48)=>{const i=IM[k];if(i&&i.complete&&i.naturalWidth){const m=Math.max(i.naturalWidth,i.naturalHeight),w=s*i.naturalWidth/m,h=s*i.naturalHeight/m;g.drawImage(i,Math.round(x-w/2),Math.round(y-h/2),w,h)}};
const walkers={};
function drawWalk(k,area){const w=walkers[k]||(walkers[k]={x:area[0]+Math.random()*(area[2]),y:area[1]+Math.random()*area[3],tx:0,ty:0,w:0,d:0});
 w.w-=1/60;if(w.w<=0){w.w=2+Math.random()*4;w.tx=area[0]+Math.random()*area[2];w.ty=area[1]+Math.random()*area[3]}
 w.x=Math.max(area[0],Math.min(area[0]+area[2],w.x));if(w.y<area[1]-1||w.y>area[1]+area[3]+1){w.y=area[1]+Math.random()*area[3];w.w=0}
 const dx=w.tx-w.x,dy=w.ty-w.y,l=Math.hypot(dx,dy),mv=l>2;if(mv){w.x+=dx/l*.7;w.y+=dy/l*.7;w.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}
 const i=IM[k];if(i&&i.complete){const f=mv?Math.floor(clock*6)%4:0,c=i.naturalWidth/4;g.drawImage(i,f*c,w.d*c,c,c,Math.round(w.x-32),Math.round(w.y-56),64,64)}}
function resize(){const r=cv.parentNode.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d))}
function draw(dt){clock+=dt;const[W,H]=worldSize(),s=Math.min(cv.width/W,cv.height/H);cam={s,x:(cv.width-W*s)/2,y:(cv.height-H*s)/2};
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 if(view==='usine'){g.fillStyle='#17131a';g.fillRect(0,0,cv.width,cv.height)}else{g.fillStyle='#4a9c46';g.fillRect(0,0,cv.width,cv.height);const i=IM.grass;if(i&&i.complete){g.setTransform(s,0,0,s,0,0);g.fillStyle=g.createPattern(i,'repeat');g.fillRect(0,0,cv.width/s,cv.height/s)}}
 g.setTransform(s,0,0,s,cam.x,cam.y);view==='usine'?drawFactory(W,H):drawFields();drawFx(dt)}
function toCell(e){const r=cv.getBoundingClientRect(),k=cv.width/r.width,x=((e.clientX-r.left)*k-cam.x)/cam.s,y=((e.clientY-r.top)*k-cam.y)/cam.s;
 if(view==='usine')return{x:Math.floor((x-16)/48),y:Math.floor((y-WALL)/48)};const c=Math.floor((x-12)/PW),l=Math.floor((y-FTOP)/PH);return{i:c<0||c>5||l<0?-1:l*6+c}}
const px=x=>16+x*48+24,py=y=>WALL+y*48+24;
function drawFactory(W,H){const[w,h]=grid();
 const tile=(k,x,y)=>{const i=IM[k];if(i&&i.complete)g.drawImage(i,Math.round(x),Math.round(y))},foot=(k,x,y)=>{const i=IM[k];if(i&&i.complete)g.drawImage(i,Math.round(x),Math.round(y-i.naturalHeight))};
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
 for(let r=0,y=WALL-20;y<H;y+=64,r++)for(let x=r%2?-48:0;x<W;x+=96)tile('slab',x,y);
 for(let x=0;x<W;x+=32)tile('wall',x,0);for(let x=32;x+86<W-120;x+=160)tile('win',x+5,24);
 tile('door',W-82,48);tile('mat',W-82,WALL);R('#1b1a2233',0,WALL,W,16);
 // ligne jaune au sol, comme sur la planche
 R('#e8b850',6,WALL+h*48+6,W-12,6);R('#d98c38',6,WALL+h*48+12,W-12,2);
 if(tool!=='hand'){g.fillStyle='#ffffff30';for(let x=0;x<=w;x++)g.fillRect(16+x*48-1,WALL,2,h*48);for(let y=0;y<=h;y++)g.fillRect(16,WALL+y*48-1,w*48,2)}
 g.restore();
 const ks=Object.keys(S.tiles).map(k=>{const a=k.split(',');return[+a[0],+a[1],S.tiles[k],k]}).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
 for(const[x,y,t]of ks)if(t.t!=='press'&&t.t!=='sell')drawLegs(x,y);
 for(const[x,y,t]of ks)if(t.t!=='press'&&t.t!=='sell')drawBelt(x,y,t);
 for(const it of items){const q=it.t<.5?it.t*2:(it.t-.5)*2,d=it.t<.5?it.f:it.o,o=it.t<.5?(q-1)*24:q*24,X=px(it.x)+DX[d]*o,Y=py(it.y)+DY[d]*o;
  R('#00000040',X-13,Y+11,26,5);spr('b_'+it.b,X,Y-3,48);if(it.sh)spark(X,Y-3)}
 for(const[x,y,t,k]of ks){if(t.t==='press')drawPress(x,y,t);else if(t.t==='sell')drawSell(x,y,t);else if(MACH[t.t].e)drawEnh(x,y,t);
  if(k===sel){g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([9,6]);g.lineDashOffset=-clock*14;g.strokeRect(16+x*48+1,WALL+y*48+1,46,46);g.setLineDash([])}}
 if(hover&&tool!=='hand'&&hover.x>=0&&hover.y>=0&&hover.x<w&&hover.y<h){const X=16+hover.x*48,Y=WALL+hover.y*48,t=T(hover.x,hover.y),bad=MACH[tool]?(t&&t.t!==tool&&t.t!=='belt'):!t;
  g.fillStyle=bad?'#cf3b3266':'#3aa05f66';g.fillRect(X,Y,48,48);if(MACH[tool]||(t&&tool==='rot'))arrow(X+24,Y+24,t&&(t.t==='belt'||tool==='rot')?t.d:pdir,'#fff')}
 foot('crate',14,H-4);foot('crateW',68,H-4);foot('plant',W-44,H-6);if(w>10){foot('crate',122,H-4);foot('crateY',176,H-4)}spr('cone',W-70,H-26,36);for(const k in TEAM)if(S.team[k]&&TEAM[k].w==='usine')drawWalk(k,[w>10?270:160,H-12,W-(w>10?370:260),8])}
function arrow(x,y,d,c){g.save();g.translate(x,y);g.rotate(d*Math.PI/2);g.fillStyle=c;g.beginPath();g.moveTo(13,0);g.lineTo(-5,-11);g.lineTo(-5,11);g.fill();g.restore()}
function spark(x,y){for(let i=0;i<3;i++){const a=clock*3+i*2.1,q=4+2*Math.sin(clock*8+i);const X=x+Math.cos(a)*18,Y=y+Math.sin(a)*16;R('#fff6b0',X-q/2,Y-1,q,2);R('#fff6b0',X-1,Y-q/2,2,q)}}
function feeds(x,y){const r=[];for(let d=0;d<4;d++){const n=T(x-DX[d],y-DY[d]);if(!n||n.t==='sell')continue;if(n.t==='split'||n.t==='cross'?true:n.d===d)r.push(d)}return r}
const RO=['#5a5a70','#c3c6c9','#eeeeef','#45414c'];
function drawLegs(x,y){const n=T(x,y+1);if(n&&n.t!=='press'&&n.t!=='sell')return;const X=16+x*48,Y=WALL+y*48+48;R('#1b1a2255',X,Y,48,14);R('#2c2423',X+8,Y,6,12);R('#5a5560',X+10,Y,2,10);R('#2c2423',X+34,Y,6,12);R('#5a5560',X+36,Y,2,10)}
function drawBelt(x,y,t){const X=16+x*48,Y=WALL+y*48,free=t.t==='split'||t.t==='cross',f=feeds(x,y).filter(d=>free||d!==(t.d+2)%4);
 R('#45414c',X,Y,48,48);const open=[free,free,free,free];if(!free){open[t.d]=true;for(const d of f)open[(d+2)%4]=true;if(!f.length)open[(t.d+2)%4]=true}
 const ph=Math.floor(clock*beltV()*24)%8;
 // rouleaux perpendiculaires au sens de marche
 const roll=(d,a,b)=>{const s=d<2?1:-1;g.save();g.beginPath();d%2===0?g.rect(X+(s>0?a:48-b),Y,b-a,48):g.rect(X,Y+(s>0?a:48-b),48,b-a);g.clip();for(let q=-8;q<56;q+=8)for(let i=0;i<4;i++){const p=q+i*2+(s>0?ph:-ph+8);d%2===0?R(RO[i],X+p,Y,2,48):R(RO[i],X,Y+p,48,2)}g.restore()};
 if(!free)roll(t.d,0,48);
 else{R('#8a8c9c',X,Y,48,48);R('#b4b7c4',X+6,Y+6,36,34);if(t.t==='split'){for(let d=0;d<4;d++)arrow(X+24+DX[d]*11,Y+24+DY[d]*11,d,'#e8b850');R('#2c2423',X+18,Y+18,12,12);R('#e8b850',X+20,Y+20,8,8)}else{R('#45414c',X+19,Y,10,48);R('#45414c',X,Y+19,48,10);R('#c3c6c9',X+21,Y,6,48);R('#c3c6c9',X,Y+21,48,6)}}
 // rails bleus
 const rail=(a,b,w,h,v)=>{R('#33384f',a,b,w,h);if(v){R('#5267c8',a+2,b,w-4,h);R('#4e427a',a+w/2-1,b,2,h)}else{R('#5267c8',a,b+2,w,h-4);R('#4e427a',a,b+h/2-1,w,2)}};
 if(!open[3])rail(X,Y,48,8,0);if(!open[1]){rail(X,Y+38,48,8,0);R('#2c2423',X,Y+46,48,2)}if(!open[2])rail(X,Y,8,48,1);if(!open[0])rail(X+40,Y,8,48,1)}
function drawEnh(x,y,t){const X=16+x*48,Y=WALL+y*48,c=MACH[t.t].h,hz=t.d%2===0;g.save();
 const it=occ[ky(x,y)],on=it&&it.t>.15&&it.t<.85;
 if(hz){R('#00000033',X+6,Y+42,38,6);R('#2c3740',X+8,Y-4,32,50);R(c,X+10,Y-12,28,40);R('#ffffff40',X+10,Y-12,28,5);R('#00000033',X+10,Y+24,28,4);R('#1c252c',X+12,Y+28,24,14);R('#56636c',X+8,Y+42,32,4)}
 else{R('#00000033',X+2,Y+42,46,5);R('#2c3740',X+1,Y+2,46,42);R(c,X+2,Y-10,44,36);R('#ffffff40',X+2,Y-10,44,5);R('#00000033',X+2,Y+22,44,4);R('#56636c',X+1,Y+28,6,18);R('#56636c',X+41,Y+28,6,18);R('#1c252c',X+8,Y+26,32,12)}
 const cx=X+24,cy=Y+7;
 if(t.t==='polish'){g.translate(cx,cy);g.rotate(on?clock*14:0);for(let i=0;i<6;i++){g.rotate(Math.PI/3);R('#e8fbff',3,-2,8,4)}R('#17505c',-3,-3,6,6)}
 else if(t.t==='paint'){[['#e0413a',-8],['#f2c230',0],['#3f7fe0',8]].forEach(([k,o],i)=>{const b=on?Math.sin(clock*12+i)*2:0;R('#4a2410',cx+o-4,cy-7,8,14);R(k,cx+o-3,cy-4+b,6,10-b)})}
 else if(t.t==='laser'){R('#4d1020',cx-9,cy-7,18,14);R(on?'#fff':'#ff8b9d',cx-2,cy-5,4,10);if(on){g.globalAlpha=.6+.4*Math.sin(clock*40);R('#ff3355',cx-1,cy+5,3,32)}}
 else if(t.t==='pack'){R('#e6c58a',cx-9,cy-7,18,15);R('#c03a32',cx-2,cy-7,4,15);R('#c03a32',cx-9,cy-2,18,4)}
 else{const q=on?1.2:1;['#ff9d9d','#ffe08a','#a3e8b0','#9fd0ff'].forEach((k,i)=>{g.save();g.translate(cx,cy);g.rotate(clock*(on?5:.6)+i*Math.PI/2);R(k,2,-3,8*q,6);g.restore()});R('#fff',cx-3,cy-3,6,6)}
 g.restore();pips(X,Y,t.lv)}
function pips(X,Y,l){for(let i=0;i<Math.min(10,l||0);i++)R('#ffe08a',X+5+(i%10)*4,Y+44,3,3)}
function drawPress(x,y,p){const X=16+x*48,Y=WALL+y*48,q=p.mix.length?Math.min(1,p.prog/need(p)):0,busy=p.motor&&p.prog>0;
 R('#00000033',X+2,Y+44,46,5);R('#2c2423',X-1,Y-18,50,66);R('#722c3c',X+1,Y-16,46,6);R('#c44d4d',X+1,Y-10,46,20);R('#edf0e2',X+1,Y+10,46,36);R('#9aa39c',X+1,Y+38,46,8);
 R('#26303a',X+6,Y-8,36,13);p.mix.forEach((c,i)=>{const w=34/Math.max(p.mix.length,1);R(colOf(c).h,X+7+i*w,Y-6+(busy?Math.sin(clock*9+i)*1.5:0),w-1,10)});
 const z=p.out?0:Math.abs(Math.sin(q*Math.PI*3))*5;R('#26303a',X+7,Y+8,34,30);R('#aab6bd',X+12,Y+8,24,4+z);
 const b=p.out?p.out.b:p.r;if(b){g.globalAlpha=p.out?1:.45+.55*q;spr('b_'+b,X+24,Y+25+z/2,40);g.globalAlpha=1}
 R('#2c2423',X+3,Y+39,42,6);R('#f3b72f',X+4,Y+40,40*q,4);
 if(p.load){R('#f3b72f',X-3,Y-10,5,26);R('#b5841a',X-3,Y-14,14,5)}
 if(p.motor){g.save();g.translate(X+43,Y-12);g.rotate(busy?clock*Math.min(20,4+p.motor):0);R('#dfe6ea',-6,-2,12,4);R('#dfe6ea',-2,-6,4,12);g.restore()}
 arrow(px(x)+DX[p.d]*25,py(y)+DY[p.d]*25,p.d,'#ffe08a')}
function drawSell(x,y,t){const X=16+x*48,Y=WALL+y*48,i=IM[!S.st.sold?'crate0':(t.lv||0)>=7?'crateY':(t.lv||0)>=3?'crateB':'crateR'];R('#1b1a2255',X+4,Y+40,50,10);if(i&&i.complete)g.drawImage(i,Math.round(X+24-i.naturalWidth/2),Y+48-i.naturalHeight);spr('gold',X+24,Y+33,24);pips(X,Y,t.lv)}
const treeKey=p=>'tr_'+(!p.lv?'b':p.br==='V'?'v':'q')+'_'+p.c;
const treeZ=p=>!p.lv?1.6:p.br==='V'?[1.6,1.85,2.1][p.lv-1]:[.75,.88,1.02][p.lv-1];
function drawFields(){const[FW]=worldSize();if(IM.pine&&IM.pine.complete){const w=IM.pine.naturalWidth*1.9,h=IM.pine.naturalHeight*1.9,n=Math.floor(FW/(w+8)),st=FW/n;for(let i=0;i<n;i++)g.drawImage(IM.pine,Math.round(st*(i+.5)-w/2),4,w,h)}
 for(const[i,p]of[...S.plots,null].entries()){if(i>=24)break;const X=12+(i%6)*PW+PW/2,Y=FTOP+Math.floor(i/6)*PH+PH;
  if(IM.dirt&&IM.dirt.complete){g.globalAlpha=p?1:.5;g.drawImage(IM.dirt,X-56,Y-74,112,70);g.globalAlpha=1}
  if(!p){R('#6b4a2c',X-3,Y-50,6,26);R('#fff3cb',X-52,Y-92,104,44);g.fillStyle='#26303a';g.textAlign='center';g.font='700 17px Bahnschrift,system-ui';g.fillText(L('Parcelle','Plot'),X,Y-74);g.fillStyle=S.money>=upCost('parcelle')?'#2f7d4f':'#a3432f';g.fillText(fmt(upCost('parcelle'))+' ₽',X,Y-55);continue}
  const q=p.t,tr=IM[treeKey(p)];if(i===selP){g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([9,6]);g.lineDashOffset=-clock*14;g.strokeRect(X-60,Y-78,120,78);g.setLineDash([])}if(q<.12){for(let k=-1;k<2;k++){R('#4b3119',X+k*20-6,Y-40,12,6);R('#8fd05a',X+k*20-1,Y-46,3,7)}}
  else if(tr&&tr.complete){const z=q>=1?1:q<.4?.4:q<.75?.65:.85,b=q>=1?Math.sin(clock*2+i)*1.5:0,tw=tr.naturalWidth*treeZ(p),th=tr.naturalHeight*treeZ(p);g.drawImage(tr,X-tw/2*z,Y-18-th*z+b,tw*z,th*z-b);
   if(q>=1)(!p.lv?[[-19,-62],[20,-54],[2,-98]]:p.br==='Q'?[[-.28,.56],[.28,.55],[0,.76],[-.13,.36],[.15,.38]].slice(0,p.lv+2).map(([a,c])=>[a*tw,-18-c*th]):[[-.3,.62],[.28,.6],[.02,.8],[.34,.82],[-.16,.86]].slice(0,p.lv+2).map(([a,c])=>[a*tw,-18-c*th])).forEach(([a,c])=>spr('n_'+p.c,X+a,Y+c+b,p.lv?40:32))}
  (p.b||[]).forEach((k,j)=>spr('y_'+k,X-46+j*28+(j?14:0),Y-26,36));
  for(let s=0;s<(p.lv||0);s++){g.fillStyle='#2c2423';g.beginPath();g.arc(X+30+s*13,Y-12,6,0,7);g.fill();g.fillStyle='#ffd95a';g.beginPath();g.arc(X+30+s*13,Y-12,4,0,7);g.fill()}
  if(q<1){R('#26303a',X-60,Y-12,64,8);R(COL[p.c].h,X-58,Y-10,60*q,4)}}
 const[W,H]=worldSize();for(const k in TEAM)if(S.team[k]&&TEAM[k].w==='champs')drawWalk(k,[60,H*.45,W-120,H*.5])}
function drawFx(dt){fx=fx.filter(f=>(f.t+=dt)<f.l);for(const f of fx){if(f.v!==view)continue;const q=f.t/f.l;g.globalAlpha=q>.7?(1-q)/.3:1;const y=f.y-q*46-Math.sin(Math.min(1,q*2)*Math.PI)*14;if(f.i)spr(f.i,f.x-(f.s?20:0),y,f.z||28);
  if(f.s){g.font='700 17px Bahnschrift,system-ui';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#1b2730';g.strokeText(f.s,f.x-2,y+6);g.fillStyle=f.c||'#ffe08a';g.fillText(f.s,f.x-2,y+6)}g.globalAlpha=1}}
