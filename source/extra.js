/* ===== ÉVOLUTIONS, ÉTOILES, COLLECTION, MISSIONS, ÉVÉNEMENTS, COPIE (V00.12) ===== */
const EVOB=.25, EVO={ // [numéro, niveau, nom] ; chaque évolution ajoute EVOB à l'effet
 p1:[[2,10,['Herbizarre','Ivysaur']],[3,20,['Florizarre','Venusaur']]],p43:[[44,10,['Ortide','Gloom']],[45,20,['Rafflesia','Vileplume']]],
 p66:[[67,10,['Machopeur','Machoke']],[68,20,['Mackogneur','Machamp']]],p81:[[82,10,['Magnéton','Magneton']],[462,20,['Magnézone','Magnezone']]],
 p7:[[8,8,['Carabaffe','Wartortle']],[9,16,['Tortank','Blastoise']]],p52:[[53,12,['Persian','Persian']]],
 p137:[[233,8,['Porygon2','Porygon2']],[474,16,['Porygon-Z','Porygon-Z']]],p132:[]};
const evo=k=>{const l=S.team[k];return EVO[k].reduce((n,e)=>n+(l>=e[1]),0)},sk=k=>{const n=evo(k);return n?'p'+EVO[k][n-1][0]:k},tn=k=>{const n=evo(k);return n?EVO[k][n-1][2]:TEAM[k].n};
/* ----- étoiles à dépenser : c(l) = prix du niveau suivant ; s = effet au début d'une usine, donné aussi à l'achat ----- */
const CAP=[1e3,1e4,1e5,1e6,1e7],PERK={
 kit:{n:['Presse équipée','Geared press'],i:'crates',max:1,c:()=>1,s:1,d:()=>L('Ta première presse a déjà un bras chargeur et un moteur.','Your first press already has a loader arm and a motor.')},
 col:{n:['Couleurs de départ','Starting colours'],i:'n_B',max:3,c:l=>l+1,s:1,d:l=>L('Chaque usine commence avec ','Every factory starts with ')+(l<3?tx(COL['BYN'[l]].n).toLowerCase()+L(' débloqué.',' unlocked.'):L('bleu, jaune et noir.','blue, yellow and black.'))},
 cap:{n:['Capital de départ','Starting cash'],i:'gold',max:5,c:l=>l+1,s:1,d:l=>L('Chaque usine commence avec ','Every factory starts with ')+(l<5?`${fmt(CAP[l])} ₽`:fmt(CAP.reduce((a,b)=>a+b))+' ₽')+L(' de plus.',' more.')},
 mod:{n:['Presse de départ','Starting press'],i:'stool',max:3,c:l=>l+2,s:1,d:l=>L(`Ta première presse mélange déjà ${Math.min(5,l+3)} noigrumes.`,`Your first press already mixes ${Math.min(5,l+3)} Apricorns.`)},
 arb:{n:['Terre fertile','Fertile soil'],i:'seed',max:10,c:l=>l+1,d:l=>L(`Arbres +10 % plus rapides par niveau (+${l*10} %).`,`Trees 10% faster per level (+${l*10}%).`)},
 leg:{n:['Main chanceuse','Lucky hand'],i:'n_L',max:4,c:l=>l+2,d:l=>L(`Légendaires +25 % par niveau (+${l*25} %).`,`Legendaries +25% per level (+${l*25}%).`)},
 off:{n:['Équipe de nuit','Night shift'],i:'cone',max:5,c:l=>l+1,d:l=>L(`Jeu fermé, l’usine tourne à ${50+l*10} % de son rythme. +10 par niveau.`,`With the game closed, the factory runs at ${50+l*10}% speed. +10 per level.`)},
 fid:{n:['Équipe fidèle','Loyal team'],i:'b_FRIENDBALL',max:5,c:l=>l+2,d:l=>L(`À la prochaine franchise, tes Pokémon gardent ${l*10} % de leurs niveaux. +10 par niveau.`,`At your next franchise, your Pokémon keep ${l*10}% of their levels. +10 per level.`)}};
const perk=k=>S.perk[k]||0,perkCost=k=>perk(k)>=PERK[k].max?Infinity:PERK[k].c(perk(k));
const starsLeft=()=>S.stars-Object.keys(PERK).reduce((s,k)=>{for(let l=0;l<perk(k);l++)s+=PERK[k].c(l);return s},0);
function startPerk(k,l){const p=presses()[0];if(k==='cap')S.money+=CAP[l];else if(k==='col'){const c='BYN'[l];if(!S.unl[c]){S.unl[c]=1;S.stock[c]+=10}}else if(k==='kit'){p.load=1;p.motor=Math.max(1,p.motor)}else if(k==='mod')p.v=Math.max(p.v||0,l+1)}
function buyPerk(k){if(perkCost(k)>starsLeft())return false;const l=perk(k);S.perk[k]=l+1;if(PERK[k].s)startPerk(k,l);return true}
function startAll(){for(const k in PERK)if(PERK[k].s)for(let l=0;l<perk(k);l++)startPerk(k,l)}
/* ----- collection : une ball appartient à la couleur de son noigrume le plus rare ----- */
const SETB=.05,FAMB=.1,SETS=Object.fromEntries(CK.map(c=>[c,[]]));BK.forEach(k=>SETS[CK[Math.max(...[...BALLS[k].m].map(c=>CK.indexOf(c)))]].push(k));
const FAM={};BK.forEach(k=>{const b=BALLS[k].of||k;(FAM[b]=FAM[b]||[]).push(k)});for(const b in FAM)if(FAM[b].length<2)delete FAM[b];
let CO={s:0,f:{}};
function collUp(){const sets=CK.filter(c=>SETS[c].every(k=>S.known[k])),fam=Object.keys(FAM).filter(b=>FAM[b].every(k=>S.known[k]));CO={s:sets.length,f:Object.fromEntries(fam.map(b=>[b,1]))};
 if(!S.got){S.got={};for(const x of[...sets,...fam])S.got[x]=1;return}
 for(const c of sets)if(!S.got[c]){S.got[c]=1;UI.toast(L(`Collection ${COL[c].n[0].toLowerCase()} complète : ventes +5 % pour toujours !`,`${COL[c].n[1]} collection complete: sales +5% forever!`),'n_'+c,'good')}
 for(const b of fam)if(!S.got[b]){S.got[b]=1;UI.toast(L(`Famille ${BALLS[b].n[0]} complète : ces balls se vendent +10 %.`,`${BALLS[b].n[1]} family complete: these balls sell for +10%.`),'b_'+b,'good')}}
/* ----- missions du jour : avancée = compteur actuel - compteur au début ----- */
const DAYM={sold:[()=>100*(1+2*S.up.usine),q=>L(`Vends ${q} balls`,`Sell ${q} balls`)],fruit:[()=>60+20*S.plots.length,q=>L(`Récolte ${q} noigrumes`,`Harvest ${q} Apricorns`)],orders:[()=>3,q=>L(`Livre ${q} commandes`,`Deliver ${q} orders`)],
 clicks:[()=>150,q=>L(`Clique ${q} fois sur une presse`,`Click a press ${q} times`)],berry:[()=>6,q=>L(`Ramasse ${q} baies`,`Pick ${q} berries`)],bonus:[()=>3,q=>L(`Attrape ${q} pièces bonus`,`Catch ${q} bonus coins`)],rec:[()=>3,q=>L(`Découvre ${q} recettes`,`Discover ${q} recipes`)]};
const DAYI={sold:'b_POKEBALL',fruit:'n_R',orders:'crates',clicks:'b_GREATBALL',berry:'y_ORANBERRY',bonus:'silver',rec:'b_ULTRABALL'};
const dval=k=>k==='rec'?nk():S.st[k]||0,dprog=m=>Math.max(0,Math.min(m.q,dval(m.k)-m.s)),dayOf=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dayUp(){if(S.st.sold<15)return;const t=dayOf();if(S.day&&S.day.d===t)return;if(S.day)S.day.m.forEach((m,i)=>{if(!m.got&&dprog(m)>=m.q)dayGet(i)});
 const ks=Object.keys(DAYM).filter(k=>k!=='rec'||nk()<BK.length-6).sort(()=>Math.random()-.5).slice(0,3);S.day={d:t,m:ks.map(k=>({k,q:DAYM[k][0](),s:dval(k)}))}}
const dayCash=()=>Math.max(100,Math.round(S.rate*120));
function dayGet(i){const m=S.day&&S.day.m[i];if(!m||m.got||dprog(m)<m.q)return false;m.got=1;S.st.day++;const c=dayCash(),b=[rndBerry(),rndBerry()];earn(c);b.forEach(k=>S.by[k]++);UI.toast(L(`Mission réussie : +${fmt(c)} ₽ et 2 baies.`,`Mission complete: +${fmt(c)} ₽ and 2 berries.`),'y_'+b[0],'good');
 if(S.day.m.every(z=>z.got)){S.stock.L++;S.by.LUMBERRY++;UI.toast(L('Les 3 missions du jour : 1 noigrume légendaire et 1 baie Prine !','All 3 daily missions: 1 legendary Apricorn and 1 Lum Berry!'),'n_L','good')}return true}
/* ----- événements : client pressé, Team Rocket (rien n'est gardé dans la sauvegarde) ----- */
let ev=null,evT=240;
const ROCKT=45,RDEF=[.4,1.2,3],defend=()=>!access||!S.team.p66?0:(1+(S.dup.p66||0))*RDEF[evo('p66')]*(1+.04*S.team.p66),clickR=()=>1+.25*S.up.gants;
function evStart(t){if(ev)return;if(t==='rush'){const a=presses().map(p=>p.r).filter(Boolean),k=BK.filter(b=>S.known[b]&&BALLS[b].m.length<=maxSlots()&&[...BALLS[b].m].every(c=>S.unl[c])),b=a.length&&Math.random()<.6?a[Math.floor(Math.random()*a.length)]:k[Math.floor(Math.random()*k.length)];
  if(!b)return;ev={t,b,l:60,w:Math.floor(Math.random()*CLIENTS.length),v:0}}
 else{const n=Math.min(3,1+Math.floor(S.up.usine/2)),h=15+10*S.up.usine;ev={t,l:ROCKT,g:Array.from({length:n},(_,i)=>({hp:h,m:h,bag:0,nb:0,st:5+i*1.3,i:i%2?'rocketf':'rocketm'}))}}UI.event(ev)}
const alive=()=>ev&&ev.t==='rocket'?ev.g.filter(g=>g.hp>0):[];
function hitR(g,d){if(g.hp<=0)return;g.hp-=d;if(g.hp>0)return;g.hp=0;g.out=0;if(g.bag)earn(g.bag);const r=Math.max(50,Math.round(S.rate*45));earn(r);UI.rocketOut(g,r+g.bag);if(!alive().length){S.st.rocket++;const b=rndBerry();S.by[b]++;UI.evEnd(true,b);ev.l=Math.min(ev.l,1.6)}}
function evStep(dt){if(!ev)return;ev.l-=dt;if(ev.t==='rush'){if(ev.l<=0){UI.evEnd(true);ev=null}return}
 const a=alive();if(a.length&&ev.l<ROCKT-4)hitR(a[0],defend()*dt);
 for(const g of alive())if((g.st-=dt)<=0){g.st=3;const L=items.filter(i=>!i.dead&&i.b!=='FAIL'),it=L[Math.floor(Math.random()*L.length)];if(it){it.dead=1;if(occ[ky(it.x,it.y)]===it)delete occ[ky(it.x,it.y)];items=items.filter(z=>z!==it);g.bag+=Math.round(BALLS[it.b].v*it.m*globalMult()*(it.sh?10:1));g.nb++;UI.steal(g,it)}}
 if(ev.l<=0){if(alive().length)UI.evEnd(false,alive().reduce((s,g)=>s+g.bag,0));ev=null}}
/* ----- copier une ligne : la presse et tout ce qui suit jusqu'à la caisse ou un aiguillage ----- */
function lineOf(k){const[x0,y0]=k.split(',').map(Number),p=S.tiles[k],o=[{x:0,y:0,t:p}],seen=new Set([k]);let d=p.d,x=x0+DX[d],y=y0+DY[d];
 for(let i=0;i<400;i++){const q=ky(x,y),t=S.tiles[q];if(!t||t.t==='press'||t.t==='split'||seen.has(q))break;seen.add(q);if(t.t==='cross')o.push({x:x-x0,y:y-y0,t:{t:'belt',d}});else{o.push({x:x-x0,y:y-y0,t});if(t.t==='sell'||t.t==='store')break;d=t.d}x+=DX[d];y+=DY[d]}return o}
// cellules à poser, prix de chacune (chaque achat augmente le suivant) ; une caisse ou un convoyeur identique déjà en place est réutilisé
function planLine(L,X,Y){const[w,h]=grid(),n={},o=[];let ok=true,cost=0,ld=presses().filter(p=>p.load).length;
 for(const{x,y,t}of L){const a=X+x,b=Y+y,c=T(a,b);if(a<0||b<0||a>=w||b>=h){ok=false;o.push({a,b,no:1});continue}if(c){if(c.t===t.t&&(t.t==='sell'||t.t==='store'||t.t==='belt'&&c.d===t.d)){o.push({a,b,same:1});continue}ok=false;o.push({a,b,no:1});continue}
  let s=machCost(t.t,n[t.t]||0);n[t.t]=(n[t.t]||0)+1;if(t.t==='press'){for(let i=1;i<=(t.v||0);i++)s+=VAT.c[i];if(t.load)s+=Math.round(120*2.5**ld++);for(let i=0;i<t.motor;i++)s+=motorCost({motor:i})}else for(let i=0;i<(t.lv||0);i++)s+=mUpCost({t:t.t,lv:i});
  cost+=s;o.push({a,b,t,s})}return{ok,cost,o}}
function putLine(L,X,Y){const p=planLine(L,X,Y);if(!p.ok||!pay(p.cost))return false;for(const{a,b,t,s}of p.o)if(t)S.tiles[ky(a,b)]=t.t==='press'?{t:'press',d:t.d,v:t.v||0,mix:[],prog:0,motor:t.motor,load:t.load,r:t.r,out:0,sp:s}:{t:t.t,d:t.d,lv:t.lv||0,sp:s};return p}
// Recette du jour : une recette faisable mais pas encore trouvée, achetable une fois par jour.
const tipOk=k=>{const b=BALLS[k];return!S.known[k]&&b.m.length<=maxSlots()&&[...b.m].every(c=>S.unl[c])&&(!b.of||S.known[b.of])};
const tipCost=k=>Math.max(400,Math.round(BALLS[k].v*200/50)*50);
function tipNow(){const t=dayOf();if(S.tip&&S.tip.d===t&&S.tip.got)return S.tip;
 if(!S.tip||S.tip.d!==t||!S.tip.k||!tipOk(S.tip.k)){const a=BK.filter(tipOk);S.tip={d:t,k:a.length?a[Math.floor(Math.random()*a.length)]:null,got:0}}
 return S.tip.k?S.tip:null}
function buyTip(){const p=tipNow();if(!p||p.got||!tipOk(p.k)||!pay(tipCost(p.k)))return false;S.known[p.k]=1;p.got=1;UI.found(p.k);return true}
