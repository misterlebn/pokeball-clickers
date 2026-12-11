/* ===== CENTRE DE CONTRÔLE ET PARECOOL (V00.14) ===== */
/* ----- statistiques des 60 dernières secondes : ventes, achats auto, récoltes, baies ----- */
const STW=60,STA={s:[],c:[],f:[],y:[],t0:0};
function staPush(k,a){STA[k].push(a)}
function staPrune(){const m=simT-STW-1;for(const k of['s','c','f','y']){const L=STA[k];let i=0;while(i<L.length&&L[i][0]<m)i++;if(i)L.splice(0,i)}}
const staWin=()=>Math.max(5,Math.min(STW,simT-STA.t0));
const perMin=(k,f=a=>1)=>{const w=staWin(),m=simT-w;return STA[k].filter(a=>a[0]>=m).reduce((s,a)=>s+f(a),0)*60/w};

/* ----- cadences et rentabilité ----- */
const pressBps=p=>p&&p.motor&&p.r?motorRate(p)/(2+BALLS[p.r].m.length*1.5):0; // balls par seconde au moteur
function ballPrice(b){const w=staWin(),m=simT-w,L=STA.s.filter(a=>a[0]>=m&&a[1]===b);if(L.length)return L.reduce((s,a)=>s+a[2],0)/L.length;return BALLS[b].v*globalMult()*satF(b)}
function pressStat(p){const bps=pressBps(p),b=p.r,v=b?ballPrice(b):0,c=b?BALLS[b].c:0;return{bps,v,rev:bps*60*v,cost:bps*60*c,prof:bps*60*(v-c)}}
function colStat(){const o={};for(const c of CK)if(S.unl[c])o[c]={trees:0,prod:0,use:0};
 for(const p of S.plots){const q=o[p.c];if(!q)continue;q.trees++;q.prod+=yieldOf(p)*(1-rotP())/growT(p.c,p)*60}
 for(const p of presses()){const bps=pressBps(p);if(!bps||!p.load)continue;for(const c of BALLS[p.r].m)if(o[c])o[c].use+=bps*60}return o}
const berryMin=()=>S.plots.reduce((s,p)=>s+((p.b||[]).length<3?60*(1+.4*stage(p))/BERRY_T:0),0);

/* ----- améliorations une par une ou toutes ensemble ----- */
const UPM=['sell','polish','paint','laser','pack','chroma'];
const tKeys=f=>Object.keys(S.tiles).filter(k=>f(S.tiles[k]));
const BUY={
 motor(k){const p=S.tiles[k],c=p&&motorCost(p);if(!p||c===Infinity||!pay(c))return false;p.motor++;p.sp=(p.sp||0)+c;return true},
 load(k){const p=S.tiles[k],c=loadCost();if(!p||p.load||!pay(c))return false;p.load=1;p.sp=(p.sp||0)+c;return true},
 vat(k){const p=S.tiles[k];return !!p&&A.vat(p)},
 mup(k){const t=S.tiles[k],c=t&&mUpCost(t);if(!t||c===Infinity||!pay(c))return false;t.lv=(t.lv||0)+1;t.sp=(t.sp||0)+c;return true}};
const costOf={motor:k=>motorCost(S.tiles[k]),load:k=>S.tiles[k].load?Infinity:loadCost(),vat:k=>{const p=S.tiles[k];return vatOk((p.v||0)+1)?vatCost(p):Infinity},mup:k=>mUpCost(S.tiles[k])};
// une fois chacun (moins cher d'abord) ou au maximum de ce que l'argent permet
function buyAll(kind,keys,max){let n=0;if(!max){for(const k of keys.slice().sort((a,b)=>costOf[kind](a)-costOf[kind](b)))if(BUY[kind](k))n++;return n}
 for(let g=0;g<5000;g++){let best=null,bc=Infinity;for(const k of keys){const c=costOf[kind](k);if(c<bc){bc=c;best=k}}if(!best||bc>S.money||!BUY[kind](best))break;n++}return n}

/* ----- Parecool : règle les presses sur les balls que les clients demandent ----- */
const PARE_FR=3,PARE_MAX=5,pareCost=()=>(S.pare||0)>=PARE_MAX?Infinity:Math.round(5e7*4**(S.pare||0));
const fran=()=>S.st.fran||0,pareOk=()=>fran()>=PARE_FR;
let pareMsg='';
function pareWants(){const w=[];if(ev&&ev.t==='rush'&&ev.l>8)w.push({b:ev.b,why:L('client pressé','customer in a rush')});
 for(const o of S.orders)if(o.n<o.q&&!w.some(x=>x.b===o.b))w.push({b:o.b,why:typeof o.w==='number'?tx(CLIENTS[o.w]):o.w});
 return w.filter(x=>S.known[x.b]&&[...BALLS[x.b].m].every(c=>S.unl[c]))}
// prochaine tâche : régler une presse sur une ball demandée, ou remettre une presse comme avant quand la demande est finie
function pareThink(){const W=pareWants(),want=new Set(W.map(x=>x.b)),P=tKeys(t=>t.t==='press');
 for(const x of W){if(P.some(k=>S.tiles[k].r===x.b))continue;const n=BALLS[x.b].m.length;
  const c=P.filter(k=>{const p=S.tiles[k];return slots(p)>=n&&!(p.r&&want.has(p.r))&&!p.out}).sort((a,b)=>{const A=S.tiles[a],B=S.tiles[b];return (B.load&&B.motor?1:0)-(A.load&&A.motor?1:0)||(A.r?BALLS[A.r].v:0)-(B.r?BALLS[B.r].v:0)});
  if(c.length)return{t:c[0],b:x.b,why:x.why}}
 for(const k of P){const p=S.tiles[k];if(p.pr&&!want.has(p.r))return{t:k,b:p.pr0&&S.known[p.pr0]?p.pr0:null,back:1}}return null}
function pareApply(j){const p=S.tiles[j.t];if(!p||p.t!=='press')return false;if(j.back){if(!p.pr)return false;A.empty(p);p.r=j.b;delete p.pr;delete p.pr0;pareMsg=L('Presse remise comme avant.','Press set back as it was.');return true}
 if(!pareWants().some(x=>x.b===j.b)||p.r===j.b||slots(p)<BALLS[j.b].m.length)return false;
 if(!p.pr){p.pr=1;p.pr0=p.r}A.empty(p);p.r=j.b;if(p.load)autoFill(p);
 pareMsg=L(`Presse ${presses().indexOf(p)+1} réglée sur ${BALLS[j.b].n[0]} (${j.why}).`,`Press ${presses().indexOf(p)+1} set to ${BALLS[j.b].n[1]} (${j.why}).`);
 if(typeof UI!=='undefined')UI.toast(L('Parecool : ','Slakoth: ')+pareMsg,'b_'+j.b,'good');return true}
// jeu ouvert sur l'usine : il marche jusqu'à la presse (lent). Ailleurs ou onglet caché : une tâche de temps en temps, encore plus lentement.
const pareSeen=()=>view==='usine'&&!document.hidden;
const pareAway=()=>240/(1+.5*((S.pare||1)-1));
function pareStep(dt){if(!S.pare||pareSeen())return;S.pareAcc=(S.pareAcc||0)+dt;if(S.pareAcc>=pareAway()){S.pareAcc=0;const j=pareThink();if(j)pareApply(j)}}
function pareOffline(dt){if(!S.pare)return;const n=Math.min(3,Math.floor(dt/pareAway()));for(let i=0;i<n;i++){const j=pareThink();if(!j||!pareApply(j))break}}
/* marche dans l'usine (appelé par draw quand on regarde l'usine) */
const PW_={};const pareSpd=()=>20+6*(S.pare||1);
function pareWalk(dt){const w=PW_,[gw,gh]=grid();if(w.gs!==S.up.usine){w.gs=S.up.usine;w.cx=undefined}
 if(w.cx===undefined||w.cx>=gw||w.cy>gh||(w.cy<gh&&T(w.cx,w.cy))){w.cx=Math.max(aisle0(gw),gw-4);w.cy=gh;[w.x,w.y]=foot2(w.cx,w.cy);w.go=[];w.job=null;w.wt=2;w.d=0}
 w.mv=false;let left=dt*pareSpd();
 while(w.go.length&&left>0){const[X,Y]=w.go[0],dx=X-w.x,dy=Y-w.y,l=Math.hypot(dx,dy);if(l<=left){w.x=X;w.y=Y;left-=l;w.go.shift();if(!w.go.length&&w.job){w.job.arr=1;w.wt=Math.max(1.2,5-.7*(S.pare||1))}}else{w.x+=dx/l*left;w.y+=dy/l*left;left=0;w.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}w.mv=true}
 if(w.mv)return;if((w.wt-=dt)>0){if(w.job&&w.job.arr){const dx=w.job.x-w.x;w.d=Math.abs(dx)<20?3:dx<0?1:2}return}
 if(w.job&&w.job.arr){pareApply(w.job);w.job=null;w.wt=3+Math.random()*3;return}
 const j=pareThink();if(j){const[tx,ty]=j.t.split(',').map(Number),p=route(w.cx,w.cy,(x,y)=>Math.abs(x-tx)+Math.abs(y-ty)===1);
  if(p){w.go=p.map(([x,y])=>foot2(x,y));[w.cx,w.cy]=p[p.length-1];w.job={...j,x:px(tx),y:py(ty)};if(!w.go.length){w.job.arr=1;w.wt=2}return}
  pareApply(j);w.wt=6;return}
 w.job=null;w.wt=5+Math.random()*4;const p=route(w.cx,w.cy,(x,y)=>y>=gh&&x>=aisle0(gw)&&Math.random()<.3);if(p){w.go=p.map(([x,y])=>foot2(x,y));[w.cx,w.cy]=p[p.length-1]}}
function drawPare(){const w=PW_,i=IM.p287;if(!S.pare||w.x===undefined||!i||!i.complete||!i.naturalWidth)return;const c=i.naturalWidth/4,work=!w.mv&&w.job&&w.job.arr,f=w.mv?Math.floor(clock*4)%4:0,hop=work?Math.abs(Math.sin(clock*3))*3:0;
 R('#00000030',w.x-13,w.y-4,26,6);g.drawImage(i,f*c,w.d*c,c,c,Math.round(w.x-32),Math.round(w.y-56-hop),64,64);
 if(work&&w.job.b){g.globalAlpha=.5+.5*Math.abs(Math.sin(clock*3));spr('b_'+w.job.b,w.x,w.y-70,26);g.globalAlpha=1}
 else if(!w.mv&&!w.job){const z=(clock*.8)%3;g.font='700 13px Bahnschrift,system-ui';g.fillStyle='#ffffffcc';g.textAlign='center';g.fillText('z'+(z>1?'z':'')+(z>2?'z':''),w.x+16,w.y-58)}}

/* ----- fenêtre Centre de contrôle ----- */
let dashOn=false,dashT='all';
function dashH(){const P=tKeys(t=>t.t==='press'),Ps=P.map(k=>[k,S.tiles[k],pressStat(S.tiles[k])]),rev=perMin('s',a=>a[2]),sold=perMin('s'),cost=perMin('c',a=>a[1]),w=Math.round(staWin());
 const th=(a)=>`<tr>${a.map(x=>`<th>${x}</th>`).join('')}</tr>`,b=(a,ok,lab,c)=>`<button class="bt ${ok&&c<Infinity?'g':''}" style="padding:3px 6px;font-size:12px;flex:0 0 auto" data-a="${a}" ${dis(c)}>${c===Infinity?lab+' ✓':lab+' '+price(c)}</button>`;
 // revenus des 60 dernières secondes, par tranches de 5 s
 const bars=Array.from({length:12},(_,i)=>{const a=simT-STW+i*5;return STA.s.filter(x=>x[0]>=a&&x[0]<a+5).reduce((s,x)=>s+x[2],0)}),bm=Math.max(1,...bars);
 const byB={};for(const x of STA.s)if(x[0]>=simT-staWin())(byB[x[1]]=byB[x[1]]||{n:0,v:0}),byB[x[1]].n++,byB[x[1]].v+=x[2];const BB=Object.keys(byB).sort((a,c)=>byB[c].v-byB[a].v),f=60/staWin();
 const cs=colStat(),nb=n=>n>=100?fmt(n):num(n,1);
 const sumBps=Ps.reduce((s,x)=>s+x[2].bps,0),prof=Ps.reduce((s,x)=>s+x[2].prof,0);
 const M=tKeys(t=>UPM.includes(t.t)),mt=UPM.filter(k=>M.some(t=>S.tiles[t].t===k));
 const allMot=P.reduce((m,k)=>Math.min(m,motorCost(S.tiles[k])),Infinity),noLoad=P.filter(k=>!S.tiles[k].load),allVat=P.filter(k=>costOf.vat(k)<Infinity);
 return`<h2>📊 ${L('Centre de contrôle','Control centre')}</h2>
 <div class="dash">
 <div class="kpi"><div><small>${L('Revenus','Income')}</small><b>${fmt(rev)} ₽</b><small>${L('par minute','per minute')}</small></div><div><small>${L('Ventes','Sales')}</small><b>${nb(sold)}</b><small>${L('balls / min','balls / min')}</small></div><div><small>${L('Achats auto','Auto-buy')}</small><b>${fmt(cost)} ₽</b><small>${L('par minute','per minute')}</small></div><div><small>${L('Bénéfice','Profit')}</small><b style="color:${rev-cost>=0?'#2f7d3a':'#a3432f'}">${fmt(rev-cost)} ₽</b><small>${L('par minute','per minute')}</small></div><div><small>${L('Presses','Presses')}</small><b>${nb(sumBps*60)}</b><small>${L('balls / min au moteur','balls / min by motor')}</small></div><div><small>${L('Champs','Fields')}</small><b>${nb(perMin('f',a=>a[1]))}</b><small>${L('noigrumes récoltés / min','Apricorns picked / min')}</small></div></div>
 <div class="spark" title="${L('Revenus des 60 dernières secondes, par tranches de 5 s','Income over the last 60 seconds, in 5 s slices')}">${bars.map(v=>`<i style="height:${Math.max(2,v/bm*100)}%"></i>`).join('')}</div><p class="mut" style="margin:2px 0 8px">${L(`Mesuré sur les ${w} dernières secondes.`,`Measured over the last ${w} seconds.`)}</p>
 <div class="dtabs">${[['all',L('Tout','All')],['hist',L('Historique','History')],['alert',L('Alertes','Alerts')+(alerts().length?' ('+alerts().length+')':'')],['press',L('Presses','Presses')],['sales',L('Ventes','Sales')],['bourse',L('Bourse','Market')],['wh',L('Entrepôt','Warehouse')],['mach',L('Machines','Machines')],['field',L('Champs','Fields')],['pare','Parecool']].map(([k,n])=>`<button class="bt ${dashT===k?'on':''}" data-a="dtab:${k}">${n}</button>`).join('')}</div>
 ${dashT==='all'||dashT==='hist'?histH():''}${dashT==='all'||dashT==='alert'?alertH():''}
 ${dashT==='all'||dashT==='press'?`<h3>${L('Presses','Presses')} (${P.length}) <span class="lv">${L('bénéfice estimé','estimated profit')} ${fmt(prof)} ₽/min</span></h3>
 <div class="row wrap">${b('dall:motor|0',1,L('Moteurs +1 partout','Motors +1 everywhere'),P.reduce((s,k)=>s+(motorCost(S.tiles[k])<Infinity?motorCost(S.tiles[k]):0),0)||Infinity)}${b('dall:motor|1',0,L('Moteurs au max','Max motors'),allMot)}${noLoad.length?b('dall:load|0',1,L('Bras partout','Arms everywhere'),loadCost()):''}${allVat.length?b('dall:vat|0',1,L('Modèle supérieur partout','Next model everywhere'),allVat.reduce((s,k)=>s+costOf.vat(k),0)):''}</div>
 <div class="tw"><table class="lb dt">${th(['#',L('Presse','Press'),L('Recette','Recipe'),L('Cadence','Rate'),L('Revenu','Income'),L('Rentabilité','Profit'),L('Améliorer','Upgrade')])}
 ${Ps.map(([k,p,s],i)=>`<tr ${k===sel?'class="me"':''}><td>${i+1}</td><td>${tx(VAT.n[p.v||0])}<br><span class="lv">${slots(p)} ${L('noig.','apr.')} · ${p.load?L('bras ✓','arm ✓'):L('sans bras','no arm')}${p.pr?' · 🦥':''}</span></td><td>${p.r?`${im('b_'+p.r,'mi')} ${tx(BALLS[p.r].n)}`:'<span class="lv">'+L('libre','free')+'</span>'}</td><td>${s.bps?nb(s.bps*60)+'/min':`<span class="lv">${p.motor?L('pas de recette','no recipe'):L('sans moteur','no motor')}</span>`}<br><span class="lv">${L('moteur','motor')} ${p.motor}</span></td><td>${s.bps?fmt(s.rev)+' ₽':'-'}</td><td style="color:${s.prof>=0?'#2f7d3a':'#a3432f'}">${s.bps?fmt(s.prof)+' ₽':'-'}</td>
  <td class="ab">${b('d1:motor|'+k,0,'⚙',motorCost(p))}${p.load?'':b('d1:load|'+k,0,L('Bras','Arm'),loadCost())}${costOf.vat(k)<Infinity?b('d1:vat|'+k,0,(slots(p)+1)+' '+L('noig.','apr.'),costOf.vat(k)):''}</td></tr>`).join('')}</table></div>
 <p class="mut">${L('Revenu = cadence du moteur × prix de vente moyen mesuré (machines, demande et bonus compris). Rentabilité = revenu moins le prix d’achat des noigrumes.','Income = motor rate × measured average sale price (machines, demand and bonuses included). Profit = income minus the Apricorns’ purchase price.')}</p>`:''}
 ${dashT==='all'||dashT==='sales'?`<h3>${L('Ventes par ball','Sales by ball')}</h3>${BB.length?`<div class="tw"><table class="lb dt">${th(['',L('Ball','Ball'),L('Ventes','Sales'),L('Revenu','Income'),L('Prix moyen','Avg price'),L('Demande','Demand')])}${BB.map(k=>`<tr><td>${im('b_'+k,'mi')}</td><td>${tx(BALLS[k].n)}</td><td>${nb(byB[k].n*f)}/min</td><td>${fmt(byB[k].v*f)} ₽</td><td>${fmt(byB[k].v/byB[k].n)} ₽</td><td ${satF(k)<.85?'style="color:#a3432f"':''}>${Math.round(satF(k)*100)} %</td></tr>`).join('')}</table></div>`:`<p class="mut">${L('Aucune vente dans la dernière minute.','No sales in the last minute.')}</p>`}`:''}
 ${dashT==='all'||dashT==='bourse'?bourseH():''}${dashT==='all'||dashT==='wh'?whH():''}
 ${dashT==='all'||dashT==='mach'?`<h3>${L('Machines','Machines')} (${M.length})</h3>${M.length?`<div class="row wrap">${b('dall:mup|0|all',1,L('Toutes +1','All +1'),M.reduce((s,k)=>s+(mUpCost(S.tiles[k])<Infinity?mUpCost(S.tiles[k]):0),0)||Infinity)}${b('dall:mup|1|all',0,L('Toutes au max','All to max'),M.reduce((m,k)=>Math.min(m,mUpCost(S.tiles[k])),Infinity))}</div>
 ${mt.map(ty=>{const K=M.filter(k=>S.tiles[k].t===ty),lv=K.map(k=>S.tiles[k].lv||0),mc=K.reduce((m,k)=>Math.min(m,mUpCost(S.tiles[k])),Infinity);return`<details ${dashOpen[ty]?'open':''} data-d="${ty}"><summary>${tx(MACH[ty].n)} ×${K.length} <span class="lv">${L('niveaux','levels')} ${Math.min(...lv)}${Math.min(...lv)!==Math.max(...lv)?L(' à ',' to ')+Math.max(...lv):''} / ${MACH[ty].max}</span> ${b('dall:mup|0|'+ty,1,'+1',K.reduce((s,k)=>s+(mUpCost(S.tiles[k])<Infinity?mUpCost(S.tiles[k]):0),0)||Infinity)}${b('dall:mup|1|'+ty,0,'max',mc)}</summary>
  <div class="row wrap">${K.map((k,i)=>`<span class="mchip">${i+1} · ${L('niv.','lv.')} ${S.tiles[k].lv||0} ${b('d1:mup|'+k,0,'+1',mUpCost(S.tiles[k]))}</span>`).join('')}</div></details>`}).join('')}`:`<p class="mut">${L('Pas encore de machine à améliorer.','No upgradable machine yet.')}</p>`}`:''}
 ${dashT==='all'||dashT==='field'?`<h3>${L('Champs : production et consommation','Fields: production and use')}</h3><div class="tw"><table class="lb dt">${th(['',L('Couleur','Colour'),L('Arbres','Trees'),L('Production','Yield'),L('Presses','Presses'),L('Bilan','Balance'),L('Stock','Stock')])}
 ${Object.keys(cs).map(c=>{const q=cs[c],d=q.prod-q.use;return`<tr><td>${im('n_'+c,'mi')}</td><td>${tx(COL[c].n)}</td><td>${q.trees}</td><td>${nb(q.prod)}/min</td><td>${nb(q.use)}/min</td><td style="color:${d>=0?'#2f7d3a':'#a3432f'}">${d>=0?'+':''}${nb(d)}/min${d<0&&S.auto[c]&&S.up.contrat?`<br><span class="lv">${L('achat auto','auto-buy')} ${fmt(-d*COL[c].p)} ₽/min</span>`:''}</td><td>${fmt(S.stock[c])}</td></tr>`}).join('')}</table></div>
 <p class="mut">${L(`Production possible si chaque arbre est récolté dès qu’il est mûr (Mystherbe ou toi), pourris déduits. Baies : environ ${num(berryMin(),1)} par minute.`,`Possible yield if every tree is harvested when ripe (Oddish or you), rotten ones removed. Berries: about ${num(berryMin(),1)} per minute.`)}</p>`:''}
 ${dashT==='all'||dashT==='pare'?pareH(true):''}
 </div><div class="row"><button class="bt" data-a="close">${L('Fermer','Close')}</button></div>`}
const dashOpen={};
function pareH(dash){const ok=pareOk(),c=pareCost();
 if(!ok)return dash?`<h3>🦥 Parecool</h3><p class="mut">${L(`Se débloque après ${PARE_FR} franchises (${fran()}/${PARE_FR}).`,`Unlocks after ${PARE_FR} franchises (${fran()}/${PARE_FR}).`)}</p>`:`<div class="card" style="opacity:.6"><span class="ic"><span class="pk" style="background-image:url(${SRC.p287||''})"></span></span><span class="nm">Parecool</span><span class="ds">${L(`Règle tout seul tes presses sur les balls que les clients demandent. Se débloque après ${PARE_FR} franchises : ${fran()}/${PARE_FR}.`,`Sets your presses to the balls customers ask for. Unlocks after ${PARE_FR} franchises: ${fran()}/${PARE_FR}.`)}</span></div>`;
 const lv=S.pare||0,d=lv?L(`Niveau ${lv}/${PARE_MAX}. Il marche jusqu’à une presse et la règle sur la ball d’un client pressé ou d’une commande (recette connue, presse assez grande), puis la remet comme avant. Hors de l’usine, une tâche toutes les ${Math.round(pareAway()/60)} min environ.`,`Level ${lv}/${PARE_MAX}. He walks to a press and sets it to the ball of a rush customer or an order (known recipe, big enough press), then sets it back. Away from the factory, one task about every ${Math.round(pareAway()/60)} min.`):L('Règle tout seul tes presses sur les balls que les clients demandent. Il est lent… surtout quand tu ne regardes pas l’usine.','Sets your presses to the balls customers ask for. He is slow… especially when you are not watching the factory.');
 return`${dash?'<h3>🦥 Parecool</h3>':''}<div class="card by"><span class="ic"><span class="pk" style="background-image:url(${SRC.p287||''})"></span></span><span class="nm">Parecool ${lv?`<span class="lv">${L('niv. ','lv. ')}${lv}/${PARE_MAX}</span>`:''}</span><span class="ds">${d}${lv&&pareMsg?`<br><b>${pareMsg}</b>`:''}</span><span class="act"><button class="bt g" data-a="pare" ${dis(c)}>${lv?L('Plus rapide','Faster'):L('Embaucher','Hire')} ${price(c)}</button></span></div>`}
function dashR(){if(!dashOn||!dlg.open)return;const sc=dlg.scrollTop;$('dlg').innerHTML=dashH();dlg.scrollTop=sc}
setInterval(()=>{if(dashOn&&dlg.open&&!down&&!document.hidden)dashR()},1000);
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.d)dashOpen[d.dataset.d]=d.open},true);
const ACT2={
 dash(){dashOn=true;dlg.classList.add('wide');modal(dashH());dlg.addEventListener('close',()=>{dashOn=false;dlg.classList.remove('wide')},{once:true})},dtab(k){dashT=k;dashR()},
 d1(a){const[kind,...r]=a.split('|');if(BUY[kind](r.join('|')))beep(600,.08,'triangle',.05,900);dashR()},
 dall(a){const[kind,mx,ty]=a.split('|'),K=kind==='mup'?tKeys(t=>UPM.includes(t.t)&&(ty==='all'||t.t===ty)):tKeys(t=>t.t==='press'),n=buyAll(kind,K,mx==='1');UI.toast(n?n+L(' améliorations achetées.',' upgrades bought.'):L('Pas assez de Pokédollars.','Not enough Pokédollars.'),null,n?'good':'bad');if(n)beep(700,.15,'triangle',.05,1200);dashR()},
 pare(){const c=pareCost();if(pareOk()&&pay(c)){S.pare=(S.pare||0)+1;UI.toast(S.pare===1?L('Parecool rejoint l’usine… à son rythme.','Slakoth joins the factory… at his own pace.'):L('Parecool va un peu plus vite.','Slakoth moves a bit faster.'),null,'good');beep(400,.25,'triangle',.05,700)}dashR()}};
