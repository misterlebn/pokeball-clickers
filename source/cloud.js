/* ===== COMPTE GOOGLE, SAUVEGARDE EN LIGNE, DISCORD =====
   Firebase : projet pokeball-clickers, connexion Google, Firestore saves/{uid} = {data, rev, sid, updated}
   S.srev = numéro de la version en ligne dont la partie descend, S.cuid = compte propriétaire, S.off = secondes jouées depuis le dernier envoi */
const FB_CONFIG={apiKey:'AIzaSyDgJhbL0SbbnH2YmylgvOxV-wASgCPRv0A',authDomain:'pokeball-clickers.firebaseapp.com',projectId:'pokeball-clickers',storageBucket:'pokeball-clickers.firebasestorage.app',messagingSenderId:'495513415797',appId:'1:495513415797:web:371e4f03927e8390a0483c'};
const DISCORD='https://discord.gg/V9TYeA4MC',PLAY_URL='https://misterlebn.github.io/pokeball-clickers/',FB_URL='https://cdn.jsdelivr.net/npm/firebase@10.12.2/';
const CL={user:null,db:null,auth:null,busy:false,hold:false,err:'',t:0,remote:null},SID=Math.random().toString(36).slice(2),BAK=KEY+'-secours';
const onWeb=()=>/^https?:$/.test(location.protocol),cloudOK=()=>!!FB_CONFIG.apiKey&&onWeb();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const script=u=>new Promise((ok,ko)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=ko;document.head.append(e)});
const isFresh=()=>S.srev===undefined&&S.st.sold<30&&!S.stars;
const ref=()=>CL.db.collection('saves').doc(CL.user.uid);
const parse=d=>{try{const o=JSON.parse(d.data);return o&&o.tiles&&o.stock?o:null}catch(e){return null}};
function backup(){try{localStorage.setItem(BAK,JSON.stringify(S))}catch(e){}}
function adopt(o,rev){const set={...o.set,en:S.set.en,sfx:S.set.sfx,mus:S.set.mus};S=hydrate(o);S.set={...S.set,...set};S.srev=rev;S.cuid=CL.user?CL.user.uid:S.cuid;S.off=0;items=[];occ={};selP=0;brush='';tshown=-1;selectPress();const g=offline();save();for(const k in last)delete last[k];return g}
async function cloudInit(){if(!cloudOK()||CL.auth)return;try{await script(FB_URL+'firebase-app-compat.js');await script(FB_URL+'firebase-auth-compat.js');await script(FB_URL+'firebase-firestore-compat.js');
  firebase.initializeApp(FB_CONFIG);CL.auth=firebase.auth();CL.db=firebase.firestore();
  CL.auth.onAuthStateChanged(async u=>{CL.user=u;CL.hold=false;CL.ok=false;CL.remote=null;CL.err='';if(u)await cloudPull();acctRefresh()})}catch(e){CL.err='net';acctRefresh()}}
// à la connexion : on reprend la bonne partie sans jamais en écraser une autre en silence
async function cloudPull(){CL.hold=true;try{const d=await ref().get(),D=d.exists?d.data():null,o=D&&parse(D),mine=!S.cuid||S.cuid===CL.user.uid;
  if(!D){if(!mine){backup();const set=S.set;S=fresh({set:{...set}});items=[];occ={};selP=0;selectPress()}S.srev=0;S.cuid=CL.user.uid;CL.hold=false;CL.ok=true;await cloudPush();return}
  if(!o){CL.err='read';return}CL.ok=true;
  if(isFresh()){adopt(o,D.rev);CL.hold=false;UI.toast(L('Partie en ligne chargée.','Online game loaded.'),null,'good')}
  else if(!mine){backup();adopt(o,D.rev);CL.hold=false;UI.toast(L('Partie de ce compte chargée.','This account’s game loaded.'),null,'good')}
  else if(S.cuid&&S.srev===D.rev){CL.hold=false;await cloudPush()}
  else if(S.cuid&&(S.off||0)<120){backup();adopt(o,D.rev);CL.hold=false;UI.toast(L('Partie plus récente chargée.','Newer game loaded.'),null,'good')}
  else conflict(D)}catch(e){CL.err=e&&e.code==='permission-denied'?'rules':'net';CL.hold=false}}
async function cloudPush(){if(!CL.user||!CL.ok||CL.busy||CL.hold||S.srev===undefined||S.cuid!==CL.user.uid)return false;CL.busy=true;save();const o0=S.off||0,uid=CL.user.uid;
 try{const r=await CL.db.runTransaction(async tx=>{const d=await tx.get(ref()),rr=d.exists?d.data().rev||0:0;if(rr!==S.srev)return{c:d.data()||null};
   const o=JSON.parse(JSON.stringify(S));o.srev=rr+1;o.off=0;tx.set(ref(),{data:JSON.stringify(o),rev:rr+1,sid:SID,updated:firebase.firestore.FieldValue.serverTimestamp()});return{rev:rr+1}});
  if(r.rev){if(S.cuid===uid){S.srev=r.rev;S.off=Math.max(0,(S.off||0)-o0);save()}CL.t=Date.now();CL.err='';return true}
  if(r.c&&parse(r.c))conflict(r.c);else if(!r.c){S.srev=0}return false}
 catch(e){CL.err=e&&e.code==='permission-denied'?'rules':'net';return false}finally{CL.busy=false;acctRefresh()}}
const sum=o=>`<p><b>${fmt(o.money)} ₽</b></p><p class="mut">${BK.filter(k=>(o.known||{})[k]).length} ${L('recettes','recipes')}, ${fmt((o.st||{}).sold||0)} ${L('balls vendues','balls sold')}, ${o.stars||0} ${L('étoiles','stars')}<br>${o.last?new Date(o.last).toLocaleString(L('fr-FR','en-US'),{dateStyle:'short',timeStyle:'short'}):''}</p>`;
function conflict(D){CL.hold=true;CL.remote=D;const o=parse(D);modal(`<h2>${L('Deux parties différentes','Two different games')}</h2><p>${L('Ce compte a aussi été joué sur un autre appareil. Laquelle veux-tu garder ?','This account was also played on another device. Which one do you want to keep?')}</p><div class="row two"><div><h3>${L('Cet appareil','This device')}</h3>${sum(S)}<button class="bt g" data-a="keep:local">${L('Garder celle-ci','Keep this one')}</button></div><div><h3>${L('En ligne','Online')}</h3>${sum(o)}<button class="bt g" data-a="keep:remote">${L('Garder celle-ci','Keep this one')}</button></div></div><p class="mut">${L('Si tu gardes celle en ligne, celle de cet appareil reste récupérable depuis « Compte ».','If you keep the online one, this device’s game can still be recovered from “Account”.')}</p>`)}
let acct=false;
function account(){acct=true;const u=CL.user,E={net:L('Connexion impossible pour le moment. Ta partie reste enregistrée ici.','Can’t connect right now. Your game is still saved here.'),rules:L('La sauvegarde en ligne est refusée par le serveur.','The server refused the online save.'),popup:L('Ton navigateur a bloqué la fenêtre de Google. Clique sur l’icône de fenêtre bloquée, à droite de la barre d’adresse, choisis « Toujours autoriser », puis réessaie.','Your browser blocked the Google window. Click the blocked window icon at the right of the address bar, choose “Always allow”, then try again.'),domain:L('Google refuse la connexion depuis cette adresse. Joue sur la version en ligne du jeu.','Google refuses sign-in from this address. Play the online version of the game.'),read:L('La partie en ligne est illisible. Rien n’a été remplacé.','The online game can’t be read. Nothing was replaced.')}[CL.err];
 let h=false;try{h=!!localStorage.getItem(BAK)}catch(e){}
 modal(`<h2>${L('Compte','Account')}</h2>${u?`<p>${L('Connecté :','Signed in:')} <b>${esc(u.displayName||u.email)}</b></p><p class="mut">${CL.hold?L('Envoi en pause : choisis d’abord quelle partie garder.','Paused: choose which game to keep first.'):CL.t?L('Dernière sauvegarde en ligne : ','Last online save: ')+new Date(CL.t).toLocaleTimeString(L('fr-FR','en-US')):L('Sauvegarde en ligne automatique, chaque minute.','Automatic online save, every minute.')}</p><div class="row"><button class="bt g" data-a="csave">${L('Sauvegarder maintenant','Save now')}</button><button class="bt" data-a="cout">${L('Se déconnecter','Sign out')}</button></div>`
 :cloudOK()?`<p>${L('Connecte-toi pour retrouver ta partie sur tous tes appareils.','Sign in to find your game on all your devices.')}</p><div class="row"><button class="bt b" data-a="cin" ${CL.auth?'':'disabled'}>${L('Se connecter avec Google','Sign in with Google')}</button></div><p class="mut">${L('Seule ta partie est enregistrée en ligne. Sans compte, elle reste dans ce navigateur.','Only your game is stored online. Without an account, it stays in this browser.')}</p>`
 :`<p>${L('La connexion Google fonctionne seulement sur la version en ligne du jeu. Ici, ta partie est enregistrée dans ce navigateur.','Google sign-in only works in the online version of the game. Here, your game is saved in this browser.')}</p>`}
 ${E?`<p style="color:#a3322a"><b>${E}</b></p>`:''}${h?`<div class="row"><button class="bt" data-a="cbak">${L('Récupérer la partie remplacée','Recover the replaced game')}</button></div>`:''}
 <h3>${L('Communauté','Community')}</h3><p>${L('Bugs, idées, recettes : viens en parler sur le Discord Mister BN’s Games.','Bugs, ideas, recipes: come and chat on the Mister BN’s Games Discord.')}</p><div class="row"><a class="bt b lk" href="${DISCORD}" target="_blank" rel="noopener">${L('Rejoindre le Discord','Join the Discord')}</a></div><div class="row" style="margin-top:16px"><button class="bt g" data-a="close">${L('Fermer','Close')}</button></div>`)}
function acctRefresh(){if(dlg.open&&acct&&!CL.remote)account();render()}
dlg.addEventListener('close',()=>{acct=false;if(CL.remote){const D=CL.remote;setTimeout(()=>conflict(D))}});
Object.assign(ACT,{account,cin(){if(CL.sign)return;CL.err='';
  // la fenêtre est ouverte tout de suite, pendant le clic : Firebase l'ouvre trop tard et Edge, Safari ou Firefox la bloquent
  const real=window.open,w=real.call(window,'','pbc_google',`width=500,height=640,left=${Math.max(0,screenX+(outerWidth-500)/2)},top=${Math.max(0,screenY+(outerHeight-640)/2)}`);
  if(!w){CL.err='popup';account();return}
  try{w.document.title='Google';w.document.body.style.cssText='font:18px sans-serif;display:grid;place-items:center;min-height:90vh';w.document.body.textContent=L('Ouverture de Google…','Opening Google…')}catch(e){}
  const back=()=>{if(window.open!==real)window.open=real};
  window.open=(u,n)=>{back();if(w.closed)return null;try{if(n)w.name=n}catch(e){}if(u)w.location.href=u;return w};
  const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});CL.sign=true;
  CL.auth.signInWithPopup(p).catch(e=>{const c=e&&e.code||'';try{w.close()}catch(x){}if(/closed|cancelled/.test(c))return;CL.err=/popup-blocked/.test(c)?w.closed?'':'popup':/unauthorized-domain/.test(c)?'domain':'net'}).finally(()=>{back();CL.sign=false;acctRefresh()})},
 async cout(){await cloudPush();await CL.auth.signOut();CL.t=0},async csave(){if(await cloudPush())UI.toast(L('Partie sauvegardée en ligne.','Game saved online.'),null,'good')},
 keep(w){const D=CL.remote;if(!D)return;CL.remote=null;backup();if(w==='remote')adopt(parse(D),D.rev);else{S.srev=D.rev;S.cuid=CL.user.uid}CL.hold=false;dlg.close();cloudPush()},
 cbak(){let o=null;try{o=JSON.parse(localStorage.getItem(BAK))}catch(e){}if(!o||!o.tiles)return;const rev=S.srev,u=S.cuid;backup();adopt(o,rev);S.cuid=u;save();dlg.close();cloudPush();UI.toast(L('Partie récupérée. L’autre reste récupérable.','Game recovered. The other one can still be recovered.'),null,'good')}});
setInterval(()=>{S.off=(S.off||0)+1},1000);setInterval(()=>{if(document.hidden||!CL.user)return;if(CL.ok)cloudPush();else if(CL.err!=='read'&&!CL.hold)cloudPull().then(acctRefresh)},60000);document.addEventListener('visibilitychange',()=>{if(document.hidden)cloudPush()});
