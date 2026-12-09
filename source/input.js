// Clavier et manette : un curseur se déplace sur l'usine ou les champs, et la manette sait aussi parcourir les menus.
let padOn=false,padMenu=false,padSeen=false,padPrev=[],padRep={},padHold=false,keyHold=false;
const plotMax=()=>Math.min(24,S.plots.length+1)-1;
function curMove(dx,dy){padOn=true;padMenu=false;
 if(view==='champs'){let i=hover&&hover.i>=0?hover.i:selP||0;i=Math.max(0,Math.min(plotMax(),i+dx+dy*6));hover={i};return}
 const[w,h]=grid();let c=hover&&hover.x!==undefined&&hover.x>=0?{x:hover.x,y:hover.y}:{x:Math.floor(w/2),y:Math.floor(h/2)};
 if(hover&&hover.x!==undefined)c={x:Math.max(0,Math.min(w-1,c.x+dx)),y:Math.max(0,Math.min(h-1,c.y+dy))};hover=c;
 if(drag&&(padHold||keyHold)&&(c.x!==drag.x||c.y!==drag.y)){cell(c,false);drag=c}}
function curAct(){padOn=true;if(!hover||(view==='champs'?hover.i===undefined:hover.x===undefined))curMove(0,0);
 if(view==='usine'&&rocketAt(px(hover.x),py(hover.y)+30,56)){down=false;render();return}actAt(hover)}
function drawCur(){if(!hover)return;let X,Y,W,H;
 if(view==='champs'){if(hover.i===undefined||hover.i<0)return;X=12+(hover.i%6)*PW+PW/2-66;Y=FTOP+Math.floor(hover.i/6)*PH+PH-140;W=132;H=146}
 else{if(hover.x===undefined)return;const[w,h]=grid();if(hover.x<0||hover.y<0||hover.x>=w||hover.y>=h)return;X=16+hover.x*48;Y=WALL+hover.y*48;W=H=48}
 const k=10+2*Math.sin(clock*6);g.fillStyle='#ffe08a';
 for(const[a,b,sx,sy]of[[X,Y,1,1],[X+W,Y,-1,1],[X,Y+H,1,-1],[X+W,Y+H,-1,-1]]){g.fillRect(a-(sx<0?4:0),b-(sy<0?4:0),k*sx,4*sy);g.fillRect(a-(sx<0?4:0),b-(sy<0?4:0),4*sx,k*sy)}}
const cycle=(id,d)=>{const b=[...document.querySelectorAll('#'+id+' [data-a]')].filter(e=>!e.disabled&&e.offsetParent);if(!b.length)return;const i=b.findIndex(e=>e.classList.contains('on'));b[((i<0?(d>0?-1:0):i)+d+b.length)%b.length].click()};
function rotKey(){const t=hover&&view==='usine'&&hover.x!==undefined&&T(hover.x,hover.y);if(t){t.d=(t.d+1)%4;beep(520,.04)}else pdir=(pdir+1)%4}
function cancel(){tool='hand';moving=copyL=null;drag=null;render()}
// ----- clavier -----
const KD={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const onField=()=>{const a=document.activeElement;return!a||a===document.body||a===cv||a===document.documentElement};
addEventListener('keydown',e=>{if(dlg.open||!$('tut').hidden&&/Enter| /.test(e.key)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
 if(KD[e.code]&&(onField()||e.code.startsWith('Key'))){e.preventDefault();const[x,y]=KD[e.code];curMove(x,y);return}
 if((e.key==='Enter'||e.key===' ')&&onField()){e.preventDefault();if(!e.repeat){keyHold=true;curAct()}return}
 if(e.key==='v'||e.key==='V'){ACT.view(view==='usine'?'champs':'usine');render();return}
 if(/^[1-9]$/.test(e.key)){const b=[...document.querySelectorAll('#tools [data-a]')].filter(x=>x.offsetParent)[+e.key-1];if(b&&!b.disabled)b.click()}});
addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' '){keyHold=false;drag=null}});
// ----- manette -----
function navEls(){const r=dlg.open?dlg:document;return[...r.querySelectorAll('button,select,input,a[href]')].filter(e=>!e.disabled&&e.offsetParent&&!e.closest('#tools')&&e.getClientRects().length)}
function padFocus(e){document.querySelectorAll('.padf').forEach(x=>x.classList.remove('padf'));if(!e)return;e.focus({preventScroll:true});e.classList.add('padf');e.scrollIntoView({block:'nearest',inline:'nearest'})}
function padNav(dx,dy){const a=document.activeElement,L=navEls();if(!L.length)return;const cur=L.includes(a)?a:null;
 if(cur&&cur.type==='range'&&dx){cur.value=+cur.value+dx*(+cur.step||1)*5;cur.dispatchEvent(new Event('input',{bubbles:true}));cur.dispatchEvent(new Event('change',{bubbles:true}));return}
 if(!cur){padFocus(dlg.open?L[0]:$('shop').querySelector('button:not([disabled])')||L[0]);return}
 const o=cur.getBoundingClientRect(),ox=o.left+o.width/2,oy=o.top+o.height/2;let best=null,bs=1e9;
 for(const e of L){if(e===cur)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2-ox,y=r.top+r.height/2-oy,m=dx?x*dx:y*dy,s=dx?y:x;if(m<4)continue;const sc=m+Math.abs(s)*2.5;if(sc<bs){bs=sc;best=e}}
 if(best)padFocus(best)}
function padPress(){const a=document.activeElement;if(!a||a===document.body)return;if(a.tagName==='SELECT'){a.selectedIndex=(a.selectedIndex+1)%a.options.length;a.dispatchEvent(new Event('change',{bubbles:true}))}else if(a.type==='checkbox'){a.click()}else if(a.type!=='range')a.click();setTimeout(()=>{if(padMenu&&!navEls().includes(document.activeElement))padNav(0,0)},60)}
function setMenu(on){padMenu=on;if(on){padOn=false;padFocus($('shop').querySelector('button:not([disabled])')||document.querySelector('#tabs .on')||navEls()[0])}else{padFocus(null);document.activeElement&&document.activeElement.blur&&document.activeElement.blur();padOn=true;curMove(0,0)}}
function padPoll(){const P=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=P[0];if(!p){padPrev=[];return}
 if(!padSeen){padSeen=true;UI.toast(L('Manette détectée. A : agir, B : annuler, X : tourner, Y : champs ou usine, LB et RB : outils, LT et RT : onglets, Select : menus, Start : réglages.','Controller found. A: act, B: cancel, X: rotate, Y: fields or factory, LB and RB: tools, LT and RT: tabs, Select: menus, Start: settings.'),null,'good')}
 const B=p.buttons.map(b=>b.pressed||b.value>.5),ax=p.axes[0]||0,ay=p.axes[1]||0,now=performance.now();
 const hit=i=>B[i]&&!padPrev[i];
 const dir=[['l',B[14]||ax<-.5,-1,0],['r',B[15]||ax>.5,1,0],['u',B[12]||ay<-.5,0,-1],['d',B[13]||ay>.5,0,1]];
 const inMenu=padMenu||dlg.open;
 for(const[k,on,x,y]of dir){if(!on){delete padRep[k];continue}const t=padRep[k];if(t===undefined||now>=t){padRep[k]=now+(t===undefined?320:110);inMenu?padNav(x,y):curMove(x,y)}}
 if(dlg.open&&!padMenu&&hit(0)&&!navEls().includes(document.activeElement))padNav(0,0);
 else if(hit(0)){inMenu?padPress():(padHold=true,curAct())}
 if(!B[0]&&padHold){padHold=false;drag=null}
 if(hit(1)){if(dlg.open)dlg.close();else if(padMenu)setMenu(false);else cancel()}
 if(!inMenu){if(hit(2))rotKey();if(hit(3)){ACT.view(view==='usine'?'champs':'usine');render();curMove(0,0)}}
 if(hit(4))cycle('tools',-1);if(hit(5))cycle('tools',1);
 if(hit(6)){cycle('tabs',-1);if(padMenu)setTimeout(()=>padNav(0,0),60)}if(hit(7)){cycle('tabs',1);if(padMenu)setTimeout(()=>padNav(0,0),60)}
 if(hit(8)&&!dlg.open)setMenu(!padMenu);
 if(hit(9)){if(dlg.open)dlg.close();else{ACT.settings();setTimeout(()=>padNav(0,0),60)}}
 padPrev=B}
addEventListener('gamepadconnected',()=>{padSeen=false});
