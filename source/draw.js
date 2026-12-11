/* ===== DESSIN ===== */
const cv=document.getElementById('cv'),g=cv.getContext('2d');
const IM={};let view='usine',cam={s:1,x:0,y:0},hover=null,tool='hand',pdir=0,moving=null,clock=0;
const WALL=96,AISLE=74,PW=150,PH=156,FTOP=136;
const worldSize=()=>{if(view==='usine'){const[w,h]=grid();return[w*48+32,WALL+h*48+AISLE]}return[6*PW+24,FTOP+Math.max(2,Math.ceil((S.plots.length+1)/6))*PH+16]};
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const spr=(k,x,y,s=48)=>{const i=IM[k];if(i&&i.complete&&i.naturalWidth){const m=Math.max(i.naturalWidth,i.naturalHeight),w=s*i.naturalWidth/m,h=s*i.naturalHeight/m;g.drawImage(i,Math.round(x-w/2),Math.round(y-h/2),w,h)}};
/* ----- Pokémon au travail : ils vont d'un poste à l'autre, sans traverser machines ni arbres ----- */
const walkers={},JOB={p66:['press','sell'],p81:['press'],p52:['sell'],p137:['sell'],p132:['press']};
const lane=r=>FTOP+(r+1)*PH+4,gapX=c=>12+c*PW,treeX=i=>12+(i%6)*PW+PW/2;
let lastAuto=-1;
// un Pokémon acheté plusieurs fois : p66, p66#1, p66#2...
const kind=id=>id.split('#')[0],crew=v=>Object.keys(TEAM).flatMap(k=>S.team[k]&&TEAM[k].w===v?Array.from({length:1+(S.dup[k]||0)},(_,n)=>n?k+'#'+n:k):[]);
function route(sx,sy,goal){const[w,h]=grid(),K=(x,y)=>y*w+x,q=[[sx,sy]],pr=new Map([[K(sx,sy),null]]);
 for(const[x,y]of q){if(goal(x,y)){const o=[];for(let k=K(x,y);k!==null;k=pr.get(k))o.unshift([k%w,Math.floor(k/w)]);return o}
  for(let d=0;d<4;d++){const X=x+DX[d],Y=y+DY[d];if(X<0||Y<0||X>=w||Y>h||pr.has(K(X,Y))||(Y<h?T(X,Y):X<aisle0(w)||X>w-4))continue;pr.set(K(X,Y),K(x,y));q.push([X,Y])}}return null}
const foot2=(x,y)=>{const h=grid()[1];return[px(x),y>=h?WALL+h*48+60:WALL+y*48+44]};
function nextJob(id,w){const k=kind(id),num=+(id.split('#')[1]||0);w.go=[];w.job=null;const rk=k==='p66'&&access?alive():[];
 if(TEAM[k].w==='usine'){const[gw,gh]=grid();if(w.cx===undefined||w.cx>=gw||w.cy>gh||(w.cy<gh&&T(w.cx,w.cy))){w.cx=aisle0(gw)+(Object.keys(TEAM).indexOf(k)+num*3)%Math.max(1,gw-3-aisle0(gw));w.cy=gh;[w.x,w.y]=foot2(w.cx,w.cy)}
  if(!access){w.wt=1;return}
  if(rk.length){const t=rk[num%rk.length];if(t.cx!==undefined){const p=route(w.cx,w.cy,(x,y)=>Math.abs(x-t.cx)+Math.abs(y-t.cy)<=1&&(x!==t.cx||y!==t.cy));if(p){w.go=p.map(([x,y])=>foot2(x,y));[w.cx,w.cy]=p[p.length-1];w.job={kind:'rocket',g:t,x:t.x,y:t.y-30};return}}}
  w.n=(w.n||num)+1;const kind=JOB[k][w.n%JOB[k].length],L=Object.keys(S.tiles).filter(t=>S.tiles[t].t===kind).sort(()=>Math.random()-.5);
  for(const t of L.slice(0,4)){const[tx,ty]=t.split(',').map(Number),p=route(w.cx,w.cy,(x,y)=>Math.abs(x-tx)+Math.abs(y-ty)===1);if(p){w.go=p.map(([x,y])=>foot2(x,y));[w.cx,w.cy]=p[p.length-1];w.job={kind,t,x:px(tx),y:py(ty)};return}}
  const p=route(w.cx,w.cy,(x,y)=>y>=gh&&x>=aisle0(gw)&&Math.random()<.4);if(p){w.go=p.map(([x,y])=>foot2(x,y));[w.cx,w.cy]=p[p.length-1]}return}
 const n=S.plots.length,rows=Math.ceil(n/6);if(w.x===undefined||w.r===undefined||w.r>=rows){w.r=0;w.x=gapX(1+(Object.keys(TEAM).indexOf(k)+num)%4);w.y=lane(0)}
 const grow=S.plots.map((p,i)=>p.t<1?i:-1).filter(i=>i>=0);let i=k==='p43'?(lastAuto>=0?lastAuto:S.plots.findIndex(p=>p.t>=1)):grow[Math.floor(Math.random()*grow.length)];if(i===undefined||i<0||i>=n)i=Math.floor(Math.random()*n);if(k==='p43')lastAuto=-1;
 const r=Math.floor(i/6),X=treeX(i)+(k==='p7'?-46:k==='p1'?46:0);if(r!==w.r){const g=gapX(Math.round((w.x-12)/PW));w.go.push([g,lane(w.r)],[g,lane(r)])}w.go.push([X,lane(r)]);w.r=r;w.job={kind:'tree',i,x:treeX(i),y:lane(r)-74}}
function walk(id,dt){const k=kind(id),w=walkers[id]||(walkers[id]={d:0,wt:0,v:1});if(w.gs!==S.up.usine+view){w.gs=S.up.usine+view;w.cx=w.x=w.r=undefined;nextJob(id,w)}if(!access&&k in JOB&&w.job){w.go=[];w.job=null;w.wt=1}
 const rk=k==='p66'&&access&&view==='usine'&&alive().length;if(w.job&&w.job.kind==='rocket'){const t=w.job.g;if(t.hp<=0)w.wt=0;else{w.job.x=t.x;w.job.y=t.y-30;if(!w.go.length)w.wt=Math.hypot(t.x-w.x,t.y-w.y)>90?0:1}}else if(rk&&!w.go.length)w.wt=0;
 let left=dt*(rk?150:TEAM[k].w==='usine'?70:95);w.mv=false;
 while(w.go.length&&left>0){const[X,Y]=w.go[0],dx=X-w.x,dy=Y-w.y,l=Math.hypot(dx,dy);if(l<=left){w.x=X;w.y=Y;left-=l;w.go.shift();if(!w.go.length)w.wt=2+Math.random()*1.5}else{w.x+=dx/l*left;w.y+=dy/l*left;left=0;w.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}w.mv=true}
 if(!w.mv){if((w.wt-=dt)<=0)nextJob(id,w);else if(w.job){const dx=w.job.x-w.x,dy=w.job.y-w.y+30;w.d=w.job.kind==='tree'?(Math.abs(dx)<10?3:dx<0?1:2):Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}}}
function drawWalker(id){if(id==='pare')return drawPare();if(id[0]==='r')return drawRocket(ev&&ev.g[+id.slice(1)]);const k=kind(id),w=walkers[id],i=IM[sk(k)]||IM[k];if(!w||w.x===undefined||!i||!i.complete)return;const c=i.naturalWidth/4,work=!w.mv&&w.job,hop=work?Math.abs(Math.sin(clock*7))*(k==='p81'?3:6):0,f=w.mv||work?Math.floor(clock*7)%4:0;
 R('#00000030',w.x-13,w.y-4,26,6);const y=w.y-hop-(k==='p81'?8:0);g.drawImage(i,f*c,w.d*c,c,c,Math.round(w.x-32),Math.round(y-56),64,64);
 if(!access&&k in JOB){R('#2c2423',w.x-9,y-80,18,24);R('#fff8e4',w.x-7,y-78,14,20);R('#cf3b32',w.x-2,y-75,4,9);R('#cf3b32',w.x-2,y-64,4,4)}
 if(k==='p66'&&w.mv&&w.job&&w.job.kind==='press')spr('crateR',w.x,y-54,26);
 if(!work)return;const t=clock*2.2,J=w.job,P=n=>(t+n/3)%1;
 for(let n=0;n<3;n++){const q=P(n),X=w.x+(J.x-w.x)*q,Y=w.y-34+(J.y-w.y+34)*q-Math.sin(q*Math.PI)*18;
  if(J.kind==='rocket'){if(n===0){const a=Math.floor(clock*9)%4,X=J.x-16+a*11,Y=J.y-10+(a%2)*16;R('#fff6a0',X-9,Y-2,18,4);R('#fff6a0',X-2,Y-9,4,18);R('#ff8a2c',X-3,Y-3,6,6)}}
  else if(k==='p7'){R('#1f6fd0',X-3,Y-4,6,8);R('#9fe0ff',X-2,Y-3,3,4)}
  else if(k==='p1'){const Z=J.y+30-q*70,O=J.x+Math.sin(q*6+n*2)*34;R('#2f7a2a',O-4,Z-3,8,6);R('#b4f06a',O-2,Z-2,4,3)}
  else if(k==='p43'){if(n===0){const a=S.plots[J.i];if(a)spr('n_'+a.c,J.x+(w.x-J.x)*q,J.y+(w.y-50-J.y)*q-Math.sin(q*Math.PI)*20,30)}}
  else if(k==='p66'){if(n===0)spr(J.kind==='press'?'n_R':'crate',X,Y,22)}
  else if(k==='p81'){const s=Math.floor(clock*16+n*3)%4,A=J.x-18+s*10,B=J.y-26+((s*7+n*11)%22);R('#fff6a0',A,B,4,9);R('#ffd21f',A+3,B+7,4,9)}
  else if(k==='p52'){if(n<2)spr(n?'silver':'gold',J.x+(w.x-J.x)*q,J.y+(w.y-40-J.y)*q-Math.sin(q*Math.PI)*24,20)}
  else if(k==='p137'){if(n===0){R('#2c2423',w.x-9,y-74,18,20);R('#fff8e4',w.x-7,y-72,14,16);for(let l=0;l<Math.floor(q*4);l++)R('#3c7030',w.x-5,y-69+l*4,10,2)}}
  else if(k==='p132'){if(n===0){const a=S.tiles[J.t];if(a&&a.r){g.globalAlpha=.35+.65*Math.abs(Math.sin(clock*4));spr('b_'+a.r,w.x,y-58,28);g.globalAlpha=1}}}}}
/* ----- Team Rocket : les sbires marchent vers les convoyeurs, se font chasser, puis filent ----- */
function rocketWalk(g,n,dt){const[gw,gh]=grid();if(g.x===undefined){g.cx=gw-4;g.cy=gh;[g.x,g.y]=foot2(gw-4,gh);g.x+=90+n*46;g.go=[[...foot2(gw-4,gh)]];g.d=1;g.wt=0}
 if(g.hp<=0){g.out+=dt;g.x+=dt*230;g.y-=dt*20;g.d=2;g.mv=true;return}
 if(!g.go.length&&(g.wt-=dt)<=0){g.wt=1.6+Math.random();const L=Object.keys(S.tiles).filter(t=>S.tiles[t].t==='belt').sort(()=>Math.random()-.5);for(const t of L.slice(0,4)){const[tx,ty]=t.split(',').map(Number),p=route(g.cx,g.cy,(x,y)=>Math.abs(x-tx)+Math.abs(y-ty)===1);if(p){g.go=p.map(([x,y])=>foot2(x,y));[g.cx,g.cy]=p[p.length-1];break}}}
 let left=dt*85;g.mv=false;while(g.go.length&&left>0){const[X,Y]=g.go[0],dx=X-g.x,dy=Y-g.y,l=Math.hypot(dx,dy);if(l<=left){g.x=X;g.y=Y;left-=l;g.go.shift()}else{g.x+=dx/l*left;g.y+=dy/l*left;left=0;g.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}g.mv=true}}
function drawRocket(g_){if(!g_||g_.x===undefined||g_.out>1.4)return;const i=IM[g_.i];if(!i||!i.complete)return;const f=g_.mv?Math.floor(clock*9)%4:0,s=g_.hit&&clock-g_.hit<.12?4:0;R('#00000030',g_.x-13,g_.y-4,26,6);g.globalAlpha=g_.hp>0?1:Math.max(0,1-g_.out/1.4);g.drawImage(i,f*64,g_.d*64,64,64,Math.round(g_.x-36+s),Math.round(g_.y-68),72,72);g.globalAlpha=1;
 if(g_.hp>0){R('#2c2423',g_.x-22,g_.y-80,44,9);R('#cf3b32',g_.x-20,g_.y-78,40*g_.hp/g_.m,5);if(g_.nb){spr('b_POKEBALL',g_.x+26,g_.y-38,22);g.font='700 14px Bahnschrift,system-ui';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#1b2730';g.strokeText('×'+g_.nb,g_.x+35,g_.y-32);g.fillStyle='#fff';g.fillText('×'+g_.nb,g_.x+35,g_.y-32)}}}
function resize(){const r=cv.parentNode.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d))}
function draw(dt){clock+=dt;crew(view).forEach(k=>walk(k,dt));if(view==='usine'&&S.pare)pareWalk(dt);if(ev&&ev.g&&view==='usine')ev.g.forEach((g,n)=>rocketWalk(g,n,dt));const[W,H]=worldSize(),s=Math.min(cv.width/W,cv.height/H);cam={s,x:(cv.width-W*s)/2,y:(cv.height-H*s)/2};
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 if(view==='usine'){g.fillStyle='#17131a';g.fillRect(0,0,cv.width,cv.height)}else{g.fillStyle='#4a9c46';g.fillRect(0,0,cv.width,cv.height);const i=IM.grass;if(i&&i.complete){g.setTransform(s,0,0,s,0,0);g.fillStyle=g.createPattern(i,'repeat');g.fillRect(0,0,cv.width/s,cv.height/s)}}
 g.setTransform(s,0,0,s,cam.x,cam.y);view==='usine'?drawFactory(W,H):drawFields();if(padOn)drawCur();drawFx(dt)}
const toWorld=e=>{const r=cv.getBoundingClientRect(),k=cv.width/r.width;return[((e.clientX-r.left)*k-cam.x)/cam.s,((e.clientY-r.top)*k-cam.y)/cam.s]};
function toCell(e){const[x,y]=toWorld(e);
 if(view==='usine')return{x:Math.floor((x-16)/48),y:Math.floor((y-WALL)/48)};const c=Math.floor((x-12)/PW),l=Math.floor((y-FTOP)/PH);return{i:c<0||c>5||l<0?-1:l*6+c}}
const px=x=>16+x*48+24,py=y=>WALL+y*48+24;
function drawFactory(W,H){const[w,h]=grid();
 const tile=(k,x,y)=>{const i=IM[k];if(i&&i.complete)g.drawImage(i,Math.round(x),Math.round(y))},foot=(k,x,y)=>{const i=IM[k];if(i&&i.complete)g.drawImage(i,Math.round(x),Math.round(y-i.naturalHeight))};
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
 for(let r=0,y=WALL-20;y<H;y+=64,r++)for(let x=r%2?-48:0;x<W;x+=96)tile('slab',x,y);
 for(let x=0;x<W;x+=32)tile('wall',x,0);for(let x=32;x+86<W-120;x+=160)tile('win',x+5,24);
 tile('door',W-82,48);tile('mat',W-82,WALL);if(xmas())drawXmasWall(W);R('#1b1a2233',0,WALL,W,16);
 // ligne jaune au sol, comme sur la planche
 R('#e8b850',6,WALL+h*48+6,W-12,6);R('#d98c38',6,WALL+h*48+12,W-12,2);
 if(tool!=='hand'){g.fillStyle='#ffffff30';for(let x=0;x<=w;x++)g.fillRect(16+x*48-1,WALL,2,h*48);for(let y=0;y<=h;y++)g.fillRect(16,WALL+y*48-1,w*48,2)}
 g.restore();
 const ks=Object.keys(S.tiles).map(k=>{const a=k.split(',');return[+a[0],+a[1],S.tiles[k],k]}).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
 for(const[x,y,t]of ks)if(t.t!=='press'&&t.t!=='sell'&&t.t!=='store')drawLegs(x,y);
 for(const[x,y,t]of ks)if(t.t!=='press'&&t.t!=='sell'&&t.t!=='store')drawBelt(x,y,t);
 for(const it of items){const q=it.t<.5?it.t*2:(it.t-.5)*2,d=it.t<.5?it.f:it.o,o=it.t<.5?(q-1)*24:q*24,X=px(it.x)+DX[d]*o,Y=py(it.y)+DY[d]*o;
  R('#00000040',X-13,Y+11,26,5);spr('b_'+it.b,X,Y-3,48);if(it.sh)spark(X,Y-3)}
 const wy=k=>k==='pare'?PW_.y:k[0]==='r'?ev.g[+k.slice(1)].y:walkers[k].y,ws=crew('usine').filter(k=>walkers[k]&&walkers[k].y!==undefined).concat(S.pare&&PW_.y!==undefined?['pare']:[]).concat(ev&&ev.g?ev.g.map((g,n)=>'r'+n).filter((k,n)=>ev.g[n].y!==undefined):[]).sort((a,b)=>wy(a)-wy(b));
 for(const[x,y,t,k]of ks){while(ws.length&&wy(ws[0])<WALL+y*48+46)drawWalker(ws.shift());if(t.t==='press'){drawPress(x,y,t);const a=alertOf(t);if(a)alertMark(x,y,a)}else if(t.t==='sell')drawSell(x,y,t);else if(t.t==='store')drawStore(x,y,t);else if(MACH[t.t].e)drawEnh(x,y,t);
  if(k===sel){g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([9,6]);g.lineDashOffset=-clock*14;g.strokeRect(16+x*48+1,WALL+y*48+1,46,46);g.setLineDash([])}}
 if(tool==='copy'&&copyL&&hover){const p=planLine(copyL,hover.x,hover.y),bad=!p.ok||p.cost>S.money;for(const c of p.o){g.fillStyle=c.no?'#cf3b3299':c.same?'#ffffff55':bad?'#e8923266':'#3aa05f77';g.fillRect(16+c.a*48+1,WALL+c.b*48+1,46,46);if(c.t)arrow(16+c.a*48+24,WALL+c.b*48+24,c.t.d,c.t.t==='press'?'#ffe08a':'#fff')}}
 else if(hover&&tool!=='hand'&&hover.x>=0&&hover.y>=0&&hover.x<w&&hover.y<h){const X=16+hover.x*48,Y=WALL+hover.y*48,t=T(hover.x,hover.y),bad=MACH[tool]?(t&&t.t!==tool&&t.t!=='belt'):!t;
  g.fillStyle=bad?'#cf3b3266':'#3aa05f66';g.fillRect(X,Y,48,48);if(MACH[tool]||(t&&tool==='rot'))arrow(X+24,Y+24,t&&(t.t==='belt'||tool==='rot')?t.d:pdir,'#fff')}
 foot('crate',14,H-4);foot('crateW',68,H-4);if(xmas())drawXmasTree(W-44,H-6);else foot('plant',W-44,H-6);if(w>10){foot('crate',122,H-4);foot('crateY',176,H-4)}spr('cone',W-70,H-26,36);ws.forEach(drawWalker)}
function arrow(x,y,d,c){g.save();g.translate(x,y);g.rotate(d*Math.PI/2);g.fillStyle=c;g.beginPath();g.moveTo(13,0);g.lineTo(-5,-11);g.lineTo(-5,11);g.fill();g.restore()}
function spark(x,y){for(let i=0;i<3;i++){const a=clock*3+i*2.1,q=4+2*Math.sin(clock*8+i);const X=x+Math.cos(a)*18,Y=y+Math.sin(a)*16;R('#fff6b0',X-q/2,Y-1,q,2);R('#fff6b0',X-1,Y-q/2,2,q)}}
function feeds(x,y){const r=[];for(let d=0;d<4;d++){const n=T(x-DX[d],y-DY[d]);if(!n||n.t==='sell'||n.t==='store')continue;if(n.t==='split'||n.t==='cross'?true:n.d===d)r.push(d)}return r}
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
 R('#00000033',X+2,Y+44,46,5);R('#2c2423',X-1,Y-18,50,66);R('#3a2a33',X+1,Y-16,46,6);for(let i=0;i<=(p.v||0);i++)R('#ffd95a',X+5+i*8,Y-15,5,4);R(VAT.h[p.v||0],X+1,Y-10,46,20);R('#edf0e2',X+1,Y+10,46,36);R('#9aa39c',X+1,Y+38,46,8);
 R('#26303a',X+6,Y-8,36,13);p.mix.forEach((c,i)=>{const w=34/Math.max(p.mix.length,1);R(colOf(c).h,X+7+i*w,Y-6+(busy?Math.sin(clock*9+i)*1.5:0),w-1,10)});
 const z=p.out?0:Math.abs(Math.sin(q*Math.PI*3))*5;R('#26303a',X+7,Y+8,34,30);R('#aab6bd',X+12,Y+8,24,4+z);
 const b=p.out?p.out.b:p.r;if(b){g.globalAlpha=p.out?1:.45+.55*q;spr('b_'+b,X+24,Y+25+z/2,40);g.globalAlpha=1}
 R('#2c2423',X+3,Y+39,42,6);R('#f3b72f',X+4,Y+40,40*q,4);
 if(p.load){R('#f3b72f',X-3,Y-10,5,26);R('#b5841a',X-3,Y-14,14,5)}
 if(p.motor){g.save();g.translate(X+43,Y-12);g.rotate(busy?clock*Math.min(20,4+p.motor):0);R('#dfe6ea',-6,-2,12,4);R('#dfe6ea',-2,-6,4,12);g.restore()}
 arrow(px(x)+DX[p.d]*25,py(y)+DY[p.d]*25,p.d,'#ffe08a')}
function drawSell(x,y,t){const X=16+x*48,Y=WALL+y*48,i=IM[!S.st.sold?'crate0':(t.lv||0)>=7?'crateY':(t.lv||0)>=3?'crateB':'crateR'];R('#1b1a2255',X+4,Y+40,50,10);if(i&&i.complete)g.drawImage(i,Math.round(X+24-i.naturalWidth/2),Y+48-i.naturalHeight);spr('gold',X+24,Y+33,24);pips(X,Y,t.lv)}
const treeKey=p=>'tr_'+'bvq'[stage(p)]+'_'+p.c;
const treeZ=p=>[1.5,1.75,.88][stage(p)];
function drawFields(){const[FW]=worldSize();if(IM.pine&&IM.pine.complete){const w=IM.pine.naturalWidth*1.9,h=IM.pine.naturalHeight*1.9,n=Math.floor(FW/(w+8)),st=FW/n;for(let i=0;i<n;i++)g.drawImage(IM.pine,Math.round(st*(i+.5)-w/2),4,w,h)}
 drawHives();const ws=crew('champs').filter(k=>walkers[k]&&walkers[k].y!==undefined).sort((a,b)=>walkers[a].y-walkers[b].y);
 for(const[i,p]of[...S.plots,null].entries()){if(i>=24)break;if(i%6===0)while(ws.length&&walkers[ws[0]].y<lane(i/6)-PH/3)drawWalker(ws.shift());const X=12+(i%6)*PW+PW/2,Y=FTOP+Math.floor(i/6)*PH+PH;
  if(IM.dirt&&IM.dirt.complete){g.globalAlpha=p?1:.5;g.drawImage(IM.dirt,X-56,Y-74,112,70);g.globalAlpha=1}
  if(!p){R('#6b4a2c',X-3,Y-50,6,26);R('#fff3cb',X-52,Y-92,104,44);g.fillStyle='#26303a';g.textAlign='center';g.font='700 17px Bahnschrift,system-ui';g.fillText(L('Parcelle','Plot'),X,Y-74);g.fillStyle=S.money>=upCost('parcelle')?'#2f7d4f':'#a3432f';g.fillText(fmt(upCost('parcelle'))+' ₽',X,Y-55);continue}
  const q=p.t,tr=IM[treeKey(p)];if(i===selP){g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([9,6]);g.lineDashOffset=-clock*14;g.strokeRect(X-60,Y-78,120,78);g.setLineDash([])}if(q<.12){for(let k=-1;k<2;k++){R('#4b3119',X+k*20-6,Y-40,12,6);R('#8fd05a',X+k*20-1,Y-46,3,7)}}
  else if(tr&&tr.complete){const z=q>=1?1:q<.4?.4:q<.75?.65:.85,b=q>=1?Math.sin(clock*2+i)*1.5:0,tw=tr.naturalWidth*treeZ(p),th=tr.naturalHeight*treeZ(p);g.drawImage(tr,X-tw/2*z,Y-18-th*z+b,tw*z,th*z-b);
   if(q>=1)[[[-19,-62],[20,-54],[2,-98]],[[-.3,.62],[.28,.6],[.02,.8],[.34,.82]].map(([a,c])=>[a*tw,-18-c*th]),[[-.28,.56],[.28,.55],[0,.76],[-.13,.36],[.15,.38]].map(([a,c])=>[a*tw,-18-c*th])][stage(p)].forEach(([a,c])=>spr('n_'+p.c,X+a,Y+c+b,stage(p)?40:32))}
  (p.b||[]).forEach((k,j)=>spr('y_'+k,X-46+j*28+(j?14:0),Y-26,36));
  if(p.vs||p.qt){g.font='700 14px Bahnschrift,system-ui';g.textAlign='right';g.lineWidth=4;g.strokeStyle='#2c2423';[[`V ${p.vs||0}`,'#8fe0ff',X+26],[`Q ${p.qt||0}`,'#ffd95a',X+60]].forEach(([s,c,x])=>{g.strokeText(s,x,Y-5);g.fillStyle=c;g.fillText(s,x,Y-5)})}
  if(q<1){R('#26303a',X-60,Y-12,64,8);R(COL[p.c].h,X-58,Y-10,60*q,4)}}
 ws.forEach(drawWalker);drawSprinklers();drawBugs();const FH=worldSize()[1];drawWx(FW,FH);if(xmas())drawSnow(FW,FH)}
function drawFx(dt){fx=fx.filter(f=>(f.t+=dt)<f.l);for(const f of fx){if(f.v!==view)continue;const q=f.t/f.l;g.globalAlpha=q>.7?(1-q)/.3:1;const y=f.y-q*46-Math.sin(Math.min(1,q*2)*Math.PI)*14;if(f.i)spr(f.i,f.x-(f.s?20:0),y,f.z||28);
  if(f.s){g.font='700 17px Bahnschrift,system-ui';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#1b2730';g.strokeText(f.s,f.x-2,y+6);g.fillStyle=f.c||'#ffe08a';g.fillText(f.s,f.x-2,y+6)}g.globalAlpha=1}}
