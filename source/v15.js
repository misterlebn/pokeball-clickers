/* ===== V00.15 : HISTORIQUE, ALERTES, BOURSE, ENTREPÔT, MÉTÉO, ARROSEURS, RUCHES, INSECTES, DÉFIS, NOËL ===== */
const pkT=k=>`<span class="pk" style="background-image:url(${typeof SRC!=='undefined'&&SRC[k]||''})"></span> `;
const rngS=s=>()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};
/* ----- 1. historique des revenus : une valeur par minute, 24 h gardées ----- */
const HMAX=1440;let histAcc=0,histT=0;
function histStep(dt){histT+=dt;if(histT<60)return;histT-=60;const h=S.hist||(S.hist=[]);h.push(Math.round(histAcc));histAcc=0;if(h.length>HMAX)h.splice(0,h.length-HMAX)}
function histBars(span){const h=S.hist||[],n=span==='10m'?10:span==='1h'?60:1440,g=span==='24h'?30:span==='1h'?3:1,L=h.slice(-n),P=Array(n-L.length).fill(-1).concat(L),o=[];for(let i=0;i<n;i+=g){const s=P.slice(i,i+g);o.push(s.every(v=>v<0)?-1:s.reduce((a,b)=>a+Math.max(0,b),0))}return{o,tot:L.reduce((a,b)=>a+b,0),min:L.length}}
/* ----- 2. alertes : presse bloquée, sans noigrumes, sans recette ; couleur qui va manquer ----- */
function alertStep(dt){for(const p of presses()){p.bt=p.out?(p.bt||0)+dt:0;p.ft=p.load&&p.r&&!p.mix.length&&!p.out?(p.ft||0)+dt:0}}
function alertOf(p){if(p.bt>4)return{k:'out',t:L('sortie bloquée','exit blocked')};if(p.ft>3){const n={};for(const c of BALLS[p.r].m)n[c]=(n[c]||0)+1;const m=Object.keys(n).filter(c=>S.stock[c]<n[c]);return{k:'feed',t:L('il manque ','missing ')+m.map(c=>tx(COL[c].n).toLowerCase()).join(', ')}}
 if(p.motor&&!p.r)return{k:'rec',t:L('aucune recette choisie','no recipe chosen')};return null}
function alerts(){const o=[];presses().forEach((p,i)=>{const a=alertOf(p);if(a)o.push({...a,t:L('Presse ','Press ')+(i+1)+' : '+a.t,p})});
 const cs=colStat();for(const c in cs){const q=cs[c],d=q.use-q.prod;if(d>0&&!(S.auto[c]&&S.up.contrat)&&S.stock[c]<d*2)o.push({k:'col',t:L(`Noigrume ${COL[c].n[0].toLowerCase()} : plus que ${S.stock[c]} en stock, il en manquera dans moins de 2 min`,`${COL[c].n[1]} Apricorn: only ${S.stock[c]} left, you will run out in under 2 min`)})}return o}
/* ----- 3. bourse : chaque heure, des balls montent et d'autres baissent ----- */
let MK={h:-1,n:-1,m:{}};
function mktUp(){const h=Math.floor(Date.now()/3.6e6),k=BK.filter(b=>S.known[b]),n=k.length;if(h===MK.h&&n===MK.n)return;MK={h,n,m:{}};const r=rngS(h*7919+13),L=(k.length>=9?k:BK).slice().sort(()=>r()-.5);
 L.slice(0,5).forEach(b=>MK.m[b]=1.2+Math.round(r()*8)*.05);L.slice(5,9).forEach(b=>MK.m[b]=.85-Math.round(r()*4)*.05)}
const mkt=b=>{mktUp();return MK.m[b]||1},mktLeft=()=>3600-Math.floor(Date.now()/1000)%3600;
/* ----- 4. entrepôt : garde les balls au lieu de les vendre ----- */
const whCap=()=>Object.values(S.tiles).filter(t=>t.t==='store').reduce((s,t)=>s+100*(1+(t.lv||0)),0);
const whN=()=>Object.values(S.wh||{}).reduce((s,w)=>s+w.n,0),whRoom=()=>whCap()-whN();
function storeIn(it){const w=S.wh||(S.wh={}),k=it.b+(it.sh?'*':''),e=w[k]||(w[k]={n:0,m:0});e.n++;e.m+=it.m;S.st.stored=(S.st.stored||0)+1}
function whSell(k,n){const e=(S.wh||{})[k];if(!e||!e.n)return 0;n=Math.min(n,e.n);const b=k.replace('*',''),sh=k.endsWith('*'),m=e.m/e.n,lv=Math.max(0,...Object.values(S.tiles).filter(t=>t.t==='sell').map(t=>t.lv||0)),st=Object.keys(S.tiles).find(q=>S.tiles[q].t==='store')||'1,1',[x,y]=st.split(',').map(Number);let v0=S.money;
 for(let i=0;i<n;i++)sell({b,m,sh:sh?1:0},{lv},x,y);e.n-=n;e.m-=m*n;if(e.n<=0)delete S.wh[k];return S.money-v0}
function whValue(k){const e=S.wh[k],b=k.replace('*','');return BALLS[b].v*(e.m/e.n)*globalMult()*satF(b)*mkt(b)*(k.endsWith('*')?10:1)*(ev&&ev.t==='rush'&&ev.b===b?5:1)}
/* ----- 7. météo des champs ----- */
const WX={sun:{n:['Beau temps','Sunny'],i:'☀️',w:50,l:[300,540],d:['Normal.','Normal.']},rain:{n:['Pluie','Rain'],i:'🌧️',w:25,l:[180,360],d:['Arbres +30 %.','Trees +30%.']},
 heat:{n:['Canicule','Heatwave'],i:'🔥',w:15,l:[150,300],d:['Deux fois plus de pourris, baies +50 %.','Twice as many rotten, berries +50%.']},rainbow:{n:['Arc-en-ciel','Rainbow'],i:'🌈',w:6,l:[60,120],d:['Légendaires ×3.','Legendaries ×3.']},
 storm:{n:['Orage','Storm'],i:'⛈️',w:4,l:[90,180],d:['Arbres +15 %, moteurs +20 % (l’éclair recharge l’usine).','Trees +15%, motors +20% (lightning charges the factory).']}};
const wxK=k=>S.wx&&S.wx.k===k;
function wxStep(dt){const w=S.wx||(S.wx={k:'sun',l:300});if((w.l-=dt)>0)return;let z=Math.random()*Object.values(WX).reduce((s,x)=>s+x.w,0);const k=Object.keys(WX).find(q=>(z-=WX[q].w)<0)||'sun',d=WX[k];
 const was=w.k;w.k=k;w.l=d.l[0]+Math.random()*(d.l[1]-d.l[0]);if(k!==was&&typeof UI!=='undefined'&&S.st.harv>=3)UI.toast(`${d.i} ${tx(d.n)} : ${tx(d.d)}`,null,k==='sun'?'':'good')}
const wxGrow=()=>wxK('rain')?1.3:wxK('storm')?1.15:1;
/* ----- 8. arroseurs, ruches, Dardargnan et insectes ----- */
UPS.arros={n:['Arroseurs','Sprinklers'],i:'bottle',d:l=>L(`Arrosent tout seuls : arbres +${6*(l+1)} % au niveau suivant (actuellement +${6*l} %).`,`Water on their own: trees +${6*(l+1)}% at next level (now +${6*l}%).`),c:4000,k:2.3,max:10};
UPS.ruche={n:['Ruches','Beehives'],i:'seed',d:l=>L(`Baies +25 % par niveau et un Dardargnan de plus qui défend les champs contre les insectes (${l} pour l’instant).`,`Berries +25% per level and one more Beedrill guarding the fields against bugs (${l} now).`),c:25000,k:2.6,max:6};
const sprinkG=()=>1+.06*(S.up.arros||0),hiveB=()=>1+.25*(S.up.ruche||0);
let bev=null,bevT=300;
const BUGS=[{i:'p10',n:['Chenipan','Caterpie'],h:1,v:45},{i:'p13',n:['Aspicot','Weedle'],h:1.2,v:50},{i:'p12',n:['Papilusion','Butterfree'],h:1.8,v:85,fly:1}];
const bugsAlive=()=>bev?bev.g.filter(b=>b.hp>0):[],beeDps=()=>(S.up.ruche||0)*2.2*(1+.25*(S.up.ruche||0));
function bugStart(){if(bev||S.plots.length<4)return;const n=Math.min(6,2+Math.floor(S.plots.length/5)),h=12+S.plots.length*1.5;
 bev={l:45,g:Array.from({length:n},(_,i)=>{const t=BUGS[i===n-1&&n>3?2:i%2];return{...t,hp:h*t.h,m:h*t.h,eat:0,st:4+i,x:i%2?-40:6*PW+60,y:lane(0)+i*12,tg:-1,d:i%2?2:1}}),bees:[]};
 if(typeof UI!=='undefined')UI.toast(pkT('p10')+L('Des insectes attaquent les champs ! Clique dessus pour les chasser.','Bugs are raiding the fields! Click them to chase them off.')+(S.up.ruche?L(' Les Dardargnan arrivent.',' The Beedrill are coming.'):''),null,'bad')}
function bugHit(b,d){if(b.hp<=0)return;b.hp-=d;b.hit=clock;if(b.hp>0)return;b.hp=0;b.out=0;const r=Math.max(40,Math.round(S.rate*25));earn(r);if(typeof fx!=='undefined')fx.push({v:'champs',x:b.x,y:b.y-60,t:0,l:1.3,i:'gold',s:'+'+fmt(r)});
 if(!bugsAlive().length){S.st.bug=(S.st.bug||0)+1;const k=rndBerry();S.by[k]+=2;if(typeof UI!=='undefined')UI.toast(L(`Champs protégés : prime et 2 ${BERRY[k].n[0].toLowerCase()}s.`,`Fields saved: reward and 2 ${BERRY[k].n[1]}s.`),'y_'+k,'good');bev.l=Math.min(bev.l,1.5)}}
function bugStep(dt){if(!bev){if(S.plots.length>=4&&S.st.harv>=10&&(bevT-=dt)<=0){bevT=300+Math.random()*240;bugStart()}return}
 bev.l-=dt;const a=bugsAlive();
 // Dardargnan : un par niveau de ruche, ils piquent l'insecte le plus proche
 while(bev.bees.length<(S.up.ruche||0))bev.bees.push({x:40+bev.bees.length*30,y:40,d:2});
 for(const e of bev.bees){const t=a.sort((p,q)=>Math.hypot(p.x-e.x,p.y-e.y)-Math.hypot(q.x-e.x,q.y-e.y))[0];if(!t){e.y-=dt*60;continue}const dx=t.x-e.x,dy=t.y-40-e.y,l=Math.hypot(dx,dy);if(l>20){e.x+=dx/l*Math.min(l,170*dt);e.y+=dy/l*Math.min(l,170*dt);e.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}else bugHit(t,beeDps()*dt/Math.max(1,bev.bees.length))}
 for(const b of bev.g){if(b.hp<=0){b.out+=dt;b.y-=dt*30;b.x+=dt*(b.d===1?-140:140);continue}
  if(b.tg<0||!S.plots[b.tg]){const L=S.plots.map((p,i)=>[p.t,i]).sort((p,q)=>q[0]-p[0]);b.tg=L[Math.floor(Math.random()*Math.min(4,L.length))][1]}
  const i=b.tg,X=treeX(i)+(b.x<treeX(i)?-30:30),Y=lane(Math.floor(i/6))-10,dx=X-b.x,dy=Y-b.y,l=Math.hypot(dx,dy);
  if(l>4){const s=Math.min(l,b.v*dt);b.x+=dx/l*s;b.y+=dy/l*s;b.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);b.mv=1}else{b.mv=0;b.d=b.x<treeX(i)?2:1;if((b.st-=dt)<=0){b.st=3;const p=S.plots[i];if(p){const was=p.t;p.t=Math.max(0,p.t-.18);if(was>=1&&S.stock[p.c]>0)S.stock[p.c]=Math.max(0,S.stock[p.c]-1);b.eat++;if(typeof fx!=='undefined'&&view==='champs')fx.push({v:'champs',x:b.x,y:b.y-50,t:0,l:.9,i:'n_'+p.c,z:26,s:'-',c:'#ff9a8a'})}b.tg=-1}}}
 if(bev.l<=0||(!a.length&&bev.g.every(b=>b.out>1.4))){if(a.length&&typeof UI!=='undefined')UI.toast(pkT('p12')+L('Les insectes sont partis… repus.','The bugs left… full.'),null,'bad');bev=null}}
function bugAt(X,Y){if(view!=='champs'||!bugsAlive().length)return false;const b=bugsAlive().find(b=>Math.abs(X-b.x)<34&&Y>b.y-70&&Y<b.y+14);if(!b)return false;bugHit(b,clickR()*2);beep(520,.06,'square',.04,260);return true}
function drawBugs(){if(!bev)return;for(const b of bev.g){if(b.out>1.4)continue;const i=IM[b.i];if(!i||!i.complete||!i.naturalWidth)continue;const c=i.naturalWidth/4,f=Math.floor(clock*(b.fly?10:6))%4,s=b.hit&&clock-b.hit<.12?3:0,fy=b.fly?Math.sin(clock*5+b.m)*6+18:0;
  g.globalAlpha=b.hp>0?1:Math.max(0,1-b.out/1.4);R('#00000030',b.x-12,b.y-4,24,6);g.drawImage(i,f*c,b.d*c,c,c,Math.round(b.x-36+s),Math.round(b.y-68-fy),72,72);g.globalAlpha=1;
  if(b.hp>0){R('#2c2423',b.x-20,b.y-70-fy,40,8);R('#7ac943',b.x-18,b.y-68-fy,36*b.hp/b.m,4)}}
 const bi=IM.p15;for(const e of bev.bees){if(!bi||!bi.complete||!bi.naturalWidth)break;const c=bi.naturalWidth/4,f=Math.floor(clock*12)%4;g.drawImage(bi,f*c,e.d*c,c,c,Math.round(e.x-28),Math.round(e.y-28+Math.sin(clock*9+e.x)*3),56,56)}}
function drawHives(){const n=Math.min(3,S.up.ruche||0);for(let k=0;k<n;k++){const X=20+k*44,Y=FTOP-30;R('#5a3a1e',X+14,Y+2,4,30);R('#d99a2b',X,Y-30,32,32);R('#f2c24a',X+3,Y-27,26,26);for(let j=0;j<3;j++)R('#b77b1d',X+3,Y-21+j*8,26,2);R('#5a3a1e',X+12,Y-8,8,6);const t=clock*3+k;R('#f6d04a',X+16+Math.cos(t)*18,Y-30+Math.sin(t*1.3)*10,4,3)}}
function drawSprinklers(){if(!S.up.arros)return;const t=clock*2;S.plots.forEach((p,i)=>{if(i>=24)return;const X=12+(i%6)*PW+PW/2+52,Y=FTOP+Math.floor(i/6)*PH+PH-10;R('#5a5560',X-2,Y-14,4,14);R('#9aa3ab',X-5,Y-18,10,5);if(p.t<1){g.strokeStyle='#9fe0ff99';g.lineWidth=2;for(let a=0;a<3;a++){const q=(t+a/3)%1;g.beginPath();g.arc(X,Y-16,10+q*30,Math.PI*1.1,Math.PI*1.6);g.stroke()}}})}
/* météo dessinée sur les champs */
function drawWx(W,H){if(!S.wx)return;const k=S.wx.k;if(k==='rain'||k==='storm'){g.strokeStyle='#cfe8ff88';g.lineWidth=2;for(let i=0;i<90;i++){const x=(i*97+clock*120)%(W+60)-30,y=(i*53+clock*520)%(H+40)-20;g.beginPath();g.moveTo(x,y);g.lineTo(x-6,y+16);g.stroke()}R(k==='storm'?'#1a2a4a40':'#22446620',0,0,W,H);if(k==='storm'&&Math.sin(clock*1.7)>.995)R('#ffffffaa',0,0,W,H)}
 else if(k==='heat'){R('#ff8a2a1c',0,0,W,H)}else if(k==='rainbow'){const c=['#e0413a','#f2a51c','#f6e04a','#3aa05f','#22a9d8','#7a35c0'];g.lineWidth=7;c.forEach((s,j)=>{g.strokeStyle=s+'99';g.beginPath();g.arc(W*.62,H*.95,W*.42-j*7,Math.PI*1.05,Math.PI*1.95);g.stroke()})}}
/* ----- 10. défis de la semaine ----- */
const wkOf=()=>{const d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),n=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-n+3);const y=t.getUTCFullYear(),f=new Date(Date.UTC(y,0,4));return y+'-W'+String(1+Math.round(((t-f)/864e5-3+((f.getUTCDay()+6)%7))/7)).padStart(2,'0')};
const WKM={sold:[()=>Math.round(800*(1+S.up.usine)**1.3/50)*50,q=>L(`Vends ${fmt(q)} balls`,`Sell ${fmt(q)} balls`),'b_POKEBALL'],
 earn:[()=>Math.max(5e4,Math.round(S.rate*3*3600/1000)*1000),q=>L(`Gagne ${fmt(q)} ₽`,`Earn ${fmt(q)} ₽`),'gold'],fruit:[()=>300+150*S.plots.length,q=>L(`Récolte ${fmt(q)} noigrumes`,`Harvest ${fmt(q)} Apricorns`),'n_R'],
 orders:[()=>15,q=>L(`Livre ${q} commandes`,`Deliver ${q} orders`),'crates'],rocket:[()=>4,q=>L(`Chasse ${q} fois la Team Rocket`,`Chase off Team Rocket ${q} times`),'b_ROCKETBALL'],
 bug:[()=>4,q=>L(`Protège ${q} fois les champs des insectes`,`Save the fields from bugs ${q} times`),'seed'],shiny:[()=>3,q=>L(`Vends ${q} balls chromatiques`,`Sell ${q} shiny balls`),'b_STARBALL'],stored:[()=>500,q=>L(`Range ${q} balls dans l’entrepôt`,`Store ${q} balls in the warehouse`),'crates']};
const wval=k=>k==='earn'?S.st.total:S.st[k]||0,wprog=m=>Math.max(0,Math.min(m.q,wval(m.k)-m.s));
function wkUp(){if(S.st.sold<100)return;const w=wkOf();if(S.wk&&S.wk.w===w)return;if(S.wk)S.wk.m.forEach((m,i)=>{if(!m.got&&wprog(m)>=m.q)wkGet(i)});
 const ok=Object.keys(WKM).filter(k=>(k!=='shiny'||has('chroma'))&&(k!=='stored'||has('store'))&&(k!=='bug'||S.plots.length>=4)&&(k!=='rocket'||S.st.sold>=60)),r=rngS(w.split('-W').join('')*7+S.st.sold%97),ks=ok.sort(()=>r()-.5).slice(0,3);
 S.wk={w,m:ks.map(k=>({k,q:WKM[k][0](),s:wval(k)}))}}
const wkCash=()=>Math.max(1000,Math.round(S.rate*1800));
function wkGet(i){const m=S.wk&&S.wk.m[i];if(!m||m.got||wprog(m)<m.q)return false;m.got=1;const c=wkCash();earn(c);S.stock.L+=2;if(typeof UI!=='undefined')UI.toast(L(`Défi de la semaine réussi : +${fmt(c)} ₽ et 2 noigrumes légendaires.`,`Weekly challenge done: +${fmt(c)} ₽ and 2 legendary Apricorns.`),'n_L','good');
 if(S.wk.m.every(z=>z.got)){S.st.wkb=(S.st.wkb||0)+1;if(typeof UI!=='undefined')UI.toast(L('Les 3 défis de la semaine : ventes +2 % pour toujours !','All 3 weekly challenges: sales +2% forever!'),'gold','good')}return true}
const wkLeft=()=>{const d=new Date(),n=new Date(d);n.setHours(24,0,0,0);n.setDate(n.getDate()+(7-((d.getDay()+6)%7)-1));return(n-d)/1000};
/* ----- 11. Noël : du 1er décembre au 6 janvier ----- */
const xmas=()=>{const d=new Date(),m=d.getMonth(),j=d.getDate();return m===11||(m===0&&j<=6)};
const XMIX='GRW';
if(!BYMIX[mk(XMIX)]){BALLS.XMASBALL={k:'XMASBALL',n:['Ball de Noël','Christmas Ball'],m:XMIX,c:[...XMIX].reduce((s,x)=>s+COL[x].p,0),v:0,ev:1};BALLS.XMASBALL.v=Math.round(BALLS.XMASBALL.c*(2.6+.6*3)*3);BYMIX[mk(XMIX)]='XMASBALL'}
let giftT=150;
function giftStep(dt){if(!xmas()||document.hidden||(giftT-=dt)>0)return;giftT=180+Math.random()*120;if(typeof gift==='function')gift()}
/* ----- 5. et 12. : Électhor et commandes entre joueurs, voir cloud.js ----- */
function v15Step(dt){if(S.rate>(S.st.prate||0))S.st.prate=S.rate;histStep(dt);alertStep(dt);wxStep(dt);bugStep(dt);giftStep(dt)}
