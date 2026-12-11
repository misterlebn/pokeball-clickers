'use strict';
/* ===== LANGUE ===== [français, anglais] */
let EN=0;const tx=v=>Array.isArray(v)?v[EN]:v,L=(f,e)=>EN?e:f;
/* ===== DONNÉES (tout l'équilibrage est ici) ===== */
const VERSION='V00.15.01', KEY='pokeball-clickers';
const ap=(a,b,...c)=>[a+'APRICORN',b+'APRICORN',...c];
const COL={ // noigrumes : p prix d'achat, u déblocage, g pousse en secondes, x greffe (noigrumes à donner)
 R:{n:['Rouge','Red'],p:2,u:0,g:30,h:'#e0413a',f:ap('RED','RED','RED','ROUGE','NOIGRUMEROUGE')},
 W:{n:['Blanc','White'],p:2,u:0,g:30,h:'#f1efe6',f:ap('WHITE','WHT','WHITE','BLANC','NOIGRUMEBLANC')},
 B:{n:['Bleu','Blue'],p:6,u:200,g:45,h:'#22a9d8',f:ap('BLUE','BLU','BLUE','BLEU','NOIGRUMEBLEU')},
 Y:{n:['Jaune','Yellow'],p:14,u:2500,g:60,h:'#f2a51c',f:ap('YELLOW','YLW','YELLOW','JAUNE','NOIGRUMEJAUNE')},
 N:{n:['Noir','Black'],p:32,u:28000,g:90,h:'#4a4650',f:ap('BLACK','BLK','BLACK','NOIR','NOIGRUMENOIR')},
 C:{n:['Marron','Brown'],p:50,u:180000,x:{R:60,N:20},g:105,h:'#9c5a2c',f:ap('BROWN','BRN','BROWN','MARRON','NOIGRUMEMARRON')},
 G:{n:['Vert','Green'],p:75,u:800000,g:120,h:'#1f9a48',f:ap('GREEN','GRN','GREEN','VERT','NOIGRUMEVERT')},
 T:{n:['Turquoise','Turquoise'],p:120,u:1e7,x:{B:100,G:60},g:150,h:'#1fd6ae',f:ap('TURQUOISE','TRQ','TURQUOISE','NOIGRUMETURQUOISE')},
 P:{n:['Rose','Pink'],p:180,u:8e7,g:180,h:'#f08ab4',f:ap('PINK','PNK','PINK','ROSE','NOIGRUMEROSE')},
 V:{n:['Violet','Purple'],p:430,u:1e9,x:{R:150,B:150},g:210,h:'#7a35c0',f:ap('PURPLE','PRP','PURPLE','VIOLET','NOIGRUMEVIOLET')},
 M:{n:['Marine','Navy'],p:1000,u:8e9,x:{B:250,N:250},g:240,h:'#2340b8',f:ap('NAVY','NVY','NAVY','MARINE','NOIGRUMEMARINE')},
 E:{n:['Citron','Lime'],p:2400,u:5e10,x:{Y:400,G:400},g:300,h:'#a8d81e',f:ap('LIME','LIM','LIME','CITRON','NOIGRUMECITRON')},
 A:{n:['Argenté','Silver'],p:6000,u:4e11,x:{W:800,N:400,L:3},g:360,h:'#b9c6dc',f:ap('SILVER','SLV','SILVER','ARGENTE','NOIGRUMEARGENTE')},
 D:{n:['Doré','Golden'],p:15000,u:3e12,x:{Y:1500,E:800,A:400,L:5},g:420,h:'#e8b400',f:ap('GOLD','GLD','GOLD','DORE','NOIGRUMEDORE')}};
const CK=Object.keys(COL);
const LEG={n:['Légendaire','Legendary'],h:'#ffe27a'},colOf=c=>COL[c]||LEG;
const TREE={ // vitesse et quantité ont chacune leur niveau ; l'arbre grandit quand les DEUX atteignent at[]
 names:[['Petit arbre','Small tree'],['Arbre moyen','Medium tree'],['Grand arbre','Big tree']],at:[0,5,12],bonus:[1,1.5,2],
 vs:{n:['Vitesse','Speed'],c:40,k:1.6,max:20,e:.12},qt:{n:['Quantité','Yield'],c:60,k:1.7,max:15}};
const VAT={ // modèles de presse : nombre de noigrumes, prix pour passer au modèle
 n:[['Presse simple','Basic press'],['Presse avancée','Advanced press'],['Presse pro','Pro press'],['Presse experte','Expert press'],['Presse de maître','Master press']],c:[0,10000,2e6,1.5e8,8e9],need:[0,10,15,20,20], // need : recettes à découvrir avec une cuve plus petite d'un noigrume
 h:['#c44d4d','#4f78b8','#3f9a6a','#d39a2c','#7d4fb5']};
const ROT=.08, LEGP=.01, LEGLV=.005, COMPOST=10; // pourri : par noigrume ; légendaire : par récolte
const BERRY={ // w : fréquence, s : durée du boost, v : prix de base, r : secondes de revenu
 ORANBERRY:{n:['Baie Oran','Oran Berry'],w:40,s:45,v:20,r:1,d:['Arbres +25 %','Trees +25%']},
 CHERIBERRY:{n:['Baie Ceriz','Cheri Berry'],w:18,s:45,v:30,r:1.5,d:['Moteurs +30 %','Motors +30%']},
 PECHABERRY:{n:['Baie Pêcha','Pecha Berry'],w:18,s:45,v:30,r:1.5,d:['Convoyeurs +30 %','Belts +30%']},
 LEPPABERRY:{n:['Baie Mepo','Leppa Berry'],w:14,s:45,v:40,r:2,d:['Clics de presse ×3','Press clicks ×3']},
 RAWSTBERRY:{n:['Baie Fraive','Rawst Berry'],w:14,s:45,v:40,r:2,d:['Récoltes +2 noigrumes','Harvests +2 Apricorns']},
 SITRUSBERRY:{n:['Baie Sitrus','Sitrus Berry'],w:7,s:45,v:80,r:4,d:['Ventes +25 %','Sales +25%']},
 LUMBERRY:{n:['Baie Prine','Lum Berry'],w:3,s:90,v:250,r:10,d:['Aucun pourri, légendaires ×3','No rot, legendary ×3']}};
const YK=Object.keys(BERRY),BERRY_T=150,BOMAX=600;
const mk=a=>[...a].sort().join('');
const BALLS={}, BYMIX={};
[['POKEBALL','Poké Ball','Poké Ball','RW'],['PREMIERBALL','Honor Ball','Premier Ball','WW'],['PUREBALL','Pure Ball','Pure Ball','BW'],['GREATBALL','Super Ball','Great Ball','BR'],
['DIVEBALL','Scuba Ball','Dive Ball','BB'],['HONEYBALL','Miel Ball','Honey Ball','WY'],['FASTBALL','Speed Ball','Fast Ball','RY'],['QUICKBALL','Rapide Ball','Quick Ball','BY'],
['SPORTBALL','Compét’Ball','Sport Ball','YY'],['PEBBLEBALL','Galet Ball','Pebble Ball','NW'],['ROCKETBALL','Rocket Ball','Rocket Ball','NR'],['HEAVYBALL','Masse Ball','Heavy Ball','NB'],
['ULTRABALL','Hyper Ball','Ultra Ball','NY'],['FROSTBALL','Givre Ball','Frost Ball','BBW'],['LUREBALL','Appât Ball','Lure Ball','BBR'],['SCORCHBALL','Brasier Ball','Scorch Ball','RRY'],
['TURBOBALL','Turbo Ball','Turbo Ball','WBY'],['STARBALL','Étoile Ball','Star Ball','BBY'],['REPEATBALL','Bis Ball','Repeat Ball','RYY'],['TIMERBALL','Chrono Ball','Timer Ball','NRW'],
['LEVELBALL','Niveau Ball','Level Ball','NRY'],['MOONBALL','Lune Ball','Moon Ball','NBY'],['NETBALL','Filet Ball','Net Ball','GBB'],['ORCHARDBALL','Verger Ball','Orchard Ball','GYR'],
['TRADEBALL','Échange Ball','Trade Ball','GNW'],['DUSKBALL','Sombre Ball','Dusk Ball','GNN'],['FRIENDBALL','Copain Ball','Friend Ball','GGR'],['NESTBALL','Faiblo Ball','Nest Ball','GGY'],
['MERMAIDBALL','Sirène Ball','Mermaid Ball','PPB'],['STATUSBALL','Statut Ball','Status Ball','NRYB'],['LUXURYBALL','Luxe Ball','Luxury Ball','NNRY'],['SAFARIBALL','Safari Ball','Safari Ball','GGNY'],
['HEALBALL','Soin Ball','Heal Ball','PPWB'],['DUOBALL','Duo Ball','Duo Ball','PPRB'],['GENDERBALL','Genre Ball','Gender Ball','PPBB'],['LOVEBALL','Love Ball','Love Ball','PPPR'],
['ABILITYBALL','Talent Ball','Ability Ball','VVBW'],['VIRUSBALL','Virus Ball','Virus Ball','VVPP'],['AMETHYSTBALL','Améthyste Ball','Amethyst Ball','VVVW'],['GLITCHBALL','Bug Ball','Glitch Ball','VVVP'],
['MISTBALL','Brume Ball','Mist Ball','MVVW'],['TOXICBALL','Toxik Ball','Toxic Ball','EVVG'],['JADEBALL','Jade Ball','Jade Ball','GGGBB'],['BURNBALL','Anti-Brûle Ball','Burn Heal Ball','PPRRR'],
['ICEHEALBALL','Antigel Ball','Ice Heal Ball','PPBBW'],['CHERISHBALL','Mémoire Ball','Cherish Ball','PPNRR'],['PARABALL','Anti-Para Ball','Paralyze Heal Ball','PPYYY'],['DREAMBALL','Rêve Ball','Dream Ball','PPPBY'],
['STATEBALL','Prisme Ball','Prism Ball','VVNYB'],['CARNIVALBALL','Carnaval Ball','Carnival Ball','VVGGY'],['ANTIDOTEBALL','Antidote Ball','Antidote Ball','VVPPW'],['AWAKENBALL','Réveil Ball','Awakening Ball','MMPBW'],
['SHINYBALL','Cosmos Ball','Cosmic Ball','MMVYY'],['CANDYBALL','Bonbon Ball','Candy Ball','MMMBW'],['SPARKBALL','Étincelle Ball','Spark Ball','EEYGR'],['BELLBALL','Grelot Ball','Bell Ball','DAAWN'],
['FULLHEALBALL','Total Soin Ball','Full Heal Ball','PPPBWW'],['MASTERBALL','Master Ball','Master Ball','VVVPPW'],['INVISIBALL','Invisible Ball','Invisible Ball','EEMWWW'],['PERFECTBALL','Parfaite Ball','Perfect Ball','DDEYWW'],
['GSBALL','GS Ball','GS Ball','AAADDD'],
// créées en changeant les couleurs d'autres balls
['RUBYBALL','Rubis Ball','Ruby Ball','RR'],
['ONYXBALL','Onyx Ball','Onyx Ball','NN'],
['CHOCOBALL','Choco Ball','Choco Ball','CC'],
['EMERALDBALL','Émeraude Ball','Emerald Ball','GG'],
['LAGOONBALL','Lagon Ball','Lagoon Ball','TT'],
['MARSHMALLOWBALL','Guimauve Ball','Marshmallow Ball','PP'],
['GRAPEBALL','Raisin Ball','Grape Ball','VV'],
['OCEANBALL','Océan Ball','Ocean Ball','MM'],
['KIWIBALL','Kiwi Ball','Kiwi Ball','EE'],
['NUGGETBALL','Pépite Ball','Nugget Ball','DD'],
['SILVERBALL','Argent Ball','Silver Ball','AA'],
['LATTEBALL','Latte Ball','Latte Ball','CWW'],
['CARAMELBALL','Caramel Ball','Caramel Ball','CYY'],
['FORESTBALL','Forêt Ball','Forest Ball','GCC'],
['MINTBALL','Menthe Ball','Mint Ball','TTW'],
['FLAMINGOBALL','Flamant Ball','Flamingo Ball','PTT'],
['AUTUMNBALL','Automne Ball','Autumn Ball','CCRY'],
['CORALBALL','Corail Ball','Coral Ball','PTTR'],
['CAPTAINBALL','Capitaine Ball','Captain Ball','MMRW'],
['HORNETBALL','Frelon Ball','Hornet Ball','EENN'],
['PHARAOHBALL','Pharaon Ball','Pharaoh Ball','DDMM'],
['VOLCANOBALL','Volcan Ball','Volcano Ball','NNRRY'],
['AURORABALL','Aurore Ball','Aurora Ball','VTTTP'],
['ATOMICBALL','Atomique Ball','Atomic Ball','EEENN'],
['COMETBALL','Comète Ball','Comet Ball','AAWWB'],
['RAINBOWBALL','Arc-en-ciel Ball','Rainbow Ball','VPGBYR'],
['ABYSSBALL','Abysse Ball','Abyss Ball','MMMVVN'],
['ECLIPSEBALL','Éclipse Ball','Eclipse Ball','AAANNV']].forEach(([k,n,e,m])=>{
 const c=[...m].reduce((s,x)=>s+COL[x].p,0), v=Math.round(c*(2.6+.6*m.length)*(k==='MASTERBALL'||k==='GSBALL'?2:1));
 BALLS[k]={k,n:[n,e],m,c,v}; BYMIX[mk(m)]=k;});
// versions + et ++ : la même recette avec un puis deux noigrumes de plus (clé de la ball suivie de 1 ou 2, image faite par plusSpr)
{const O=Object.keys(COL),base=Object.values(BALLS).sort((a,b)=>a.m.length-b.m.length||a.c-b.c);
 for(const l of[1,2])for(const b of base){const p=l===1?b:BALLS[b.k+1];if(!p||p.m.length>5)continue;
  const u=[...new Set(b.m)].sort((x,y)=>(O.indexOf(x)-O.indexOf(y))*(l===1?1:-1)),x=u.find(c=>!BYMIX[mk(p.m+c)]);if(!x)continue;
  const m=p.m+x,c=p.c+COL[x].p,k=b.k+l;BALLS[k]={k,n:b.n.map(n=>n+(l===1?' +':' ++')),m,c,v:Math.round(c*(2.6+.6*m.length)*(b.k==='MASTERBALL'||b.k==='GSBALL'?2:1)),of:b.k,pl:l};BYMIX[mk(m)]=k}}
BALLS.FAIL={k:'FAIL',n:['Ball ratée','Failed ball'],m:'',c:0,v:1};
const BK=Object.keys(BALLS).filter(k=>k!=='FAIL');
const GRID=[[9,6],[11,7],[13,8],[16,10],[20,12],[24,14]];
const MACH={
 belt:{n:['Convoyeur','Conveyor'],c:5,k:1.05,d:['Glisse pour tracer un parcours.','Drag to lay a path.']},
 press:{n:['Presse','Press'],c:250,k:3,d:['Transforme un mélange de noigrumes en ball.','Turns an Apricorn mix into a ball.']},
 sell:{n:['Vente','Shipping'],c:300,k:3,d:['Vend les balls qui arrivent.','Sells every ball that arrives.'],up:1500,uk:2.4,max:10},
 split:{n:['Aiguillage','Splitter'],c:60,k:1.3,d:['Partage une ligne en deux ou trois : chaque ball part vers une sortie différente, à tour de rôle.','Splits one line into two or three: each ball takes a different exit in turn.']},
 cross:{n:['Croisement','Crossing'],c:60,k:1.3,d:['Comme un carrefour : deux lignes se traversent, chaque ball continue tout droit.','Like a crossroads: two lines pass through each other, every ball goes straight on.']},
 polish:{n:['Polisseuse','Polisher'],c:300,k:2,e:1.25,s:.05,up:400,uk:1.9,max:10,h:'#4aa3b5',d:['Fait briller la ball.','Makes the ball shine.']},
 paint:{n:['Peinture','Paint booth'],c:8000,k:2,e:1.4,s:.07,up:7000,uk:1.9,max:10,h:'#e07b39',d:['Ajoute une couche de laque.','Adds a coat of lacquer.']},
 laser:{n:['Gravure laser','Laser engraver'],c:2e5,k:2,e:1.6,s:.09,up:1.5e5,uk:1.9,max:10,h:'#c03a5b',d:['Grave un numéro de série.','Engraves a serial number.']},
 pack:{n:['Emballeuse','Packer'],c:4e6,k:2,e:2,s:.12,up:3e6,uk:1.9,max:10,h:'#b58a3c',d:['Met la ball en coffret.','Puts the ball in a gift box.']},
 chroma:{n:['Chromatiseur','Shinifier'],c:6e7,k:2,e:1,s:0,up:5e7,uk:2,max:10,h:'#7d5fc2',d:['Petite chance de ball chromatique, vendue ×10.','Small chance of a shiny ball, sold for ×10.']}};
const TOOLS=['belt','press','sell','polish','paint','laser','pack','chroma','split','cross'];
const UPS={
 gants:{n:['Gants d’artisan','Crafter’s gloves'],i:'b_POKEBALL',d:()=>L('Chaque clic sur la presse avance de +1.','Each press click does +1 work.'),c:60,k:2.1,max:15},
 tapis:{n:['Tapis rapides','Faster belts'],i:'stool',d:()=>L('Convoyeurs +25 % plus rapides.','Belts move 25% faster.'),c:350,k:2.1,max:12},
 contrat:{n:['Contrat grossiste','Supplier contract'],i:'crates',d:()=>L('Débloque l’achat automatique, couleur par couleur.','Unlocks auto-buy for each colour.'),c:400,k:1,max:1},
 usine:{n:['Agrandir l’usine','Expand the factory'],i:'cone',d:l=>l<5?L(`Passe à ${GRID[l+1][0]} × ${GRID[l+1][1]} cases.`,`Grows to ${GRID[l+1][0]} × ${GRID[l+1][1]} tiles.`):L('Taille maximale.','Maximum size.'),l:[2000,50000,1.5e6,4e7,1e9],max:5},
 parcelle:{n:['Nouvelle parcelle','New plot'],i:'seed',d:()=>L('Un arbre à noigrumes de plus dans les champs.','One more Apricorn tree in the fields.'),c:80,k:1.55,max:20},
 engrais:{n:['Engrais','Fertilizer'],i:'mulch',d:()=>L('+1 noigrume à chaque récolte.','+1 Apricorn per harvest.'),c:700,k:2.3,max:10},
 arro:{n:['Carapuce à O','Squirt Bottle'],i:'bottle',d:l=>L(`Arroser un arbre le fait avancer de ${4+l} %.`,`Watering a tree moves it ${4+l}% forward.`)+(l<10?L(' +1 par niveau.',' +1 per level.'):''),c:150,k:2,max:10},
 pub:{n:['Publicité','Advertising'],i:'gold',d:()=>L('Les prix baissent moins quand tu vends beaucoup de la même ball.','Prices drop less when you sell a lot of the same ball.'),c:3000,k:2.5,max:10}};
const TEAM={
 p1:{n:['Bulbizarre','Bulbasaur'],d:['Les arbres poussent 15 % plus vite.','Trees grow 15% faster.'],c:250,k:1.7,max:25,w:'champs'},
 p43:{n:['Mystherbe','Oddish'],d:['Récolte et replante tout seul, plus vite à chaque niveau.','Harvests and replants alone, faster each level.'],c:600,k:1.65,max:25,w:'champs'},
 p66:{n:['Machoc','Machop'],d:['Convoyeurs +6 %.','Belts +6%.'],c:1500,k:1.7,max:25,w:'usine'},
 p81:{n:['Magnéti','Magnemite'],d:['Moteurs des presses +12 %.','Press motors +12%.'],c:4000,k:1.85,max:25,w:'usine'},
 p7:{n:['Carapuce','Squirtle'],d:['Arrose : une chance sur quatre par niveau d’un noigrume en plus.','Waters trees: 25% chance per level of an extra Apricorn.'],c:6000,k:1.75,max:20,w:'champs'},
 p52:{n:['Miaouss','Meowth'],d:['Prix de vente +5 %.','Sale prices +5%.'],c:15000,k:1.9,max:25,w:'usine'},
 p137:{n:['Porygon','Porygon'],d:['Récompense des commandes +15 %.','Order rewards +15%.'],c:50000,k:1.8,max:20,w:'usine'},
 p132:{n:['Métamorph','Ditto'],d:['2 % de chance par niveau de copier la ball pressée.','2% chance per level to copy the pressed ball.'],c:3e5,k:2,max:15,w:'usine'}};
const DUP=3; // exemplaires en plus par Pokémon, chacun ajoute la moitié de l'effet
const CLIENTS=[['Boutique de Jadielle','Viridian Mart'],['Boutique d’Argenta','Pewter Mart'],['Centre Pokémon d’Azuria','Cerulean Pokémon Center'],['Port de Carmin','Vermilion Harbor'],['Magasin de Céladopole','Celadon Dept. Store'],['Parc Safari','Safari Zone'],['Arène de Safrania','Saffron Gym'],['Labo de Cramois’Île','Cinnabar Lab'],['Ligue Indigo','Indigo League'],['Boutique de Doublonville','Goldenrod Mart']];
const QUESTS=[
 [['Mets un noigrume rouge et un blanc dans la cuve.','Put one red and one white Apricorn in the vat.'],s=>s.st.added>=2,20],
 [['Clique sur le gros bouton rouge jusqu’à sortir une ball.','Click the big red button until a ball comes out.'],s=>s.st.made>=1,20],
 [['Vends 3 balls. Elles roulent toutes seules jusqu’à la caisse.','Sell 3 balls. They roll to the crate on their own.'],s=>s.st.sold>=3,60],
 [['Va dans les Champs et récolte un arbre mûr.','Go to the Fields and harvest a ripe tree.'],s=>s.st.harv>=1,40],
 [['Installe un bras chargeur : il remplit la cuve pour toi.','Install a loader arm: it fills the vat for you.'],s=>presses().some(p=>p.load),100],
 [['Installe un moteur : la presse tourne sans cliquer.','Install a motor: the press runs without clicking.'],s=>presses().some(p=>p.motor),120],
 [['Découvre une deuxième recette en testant un autre mélange.','Discover a second recipe by trying another mix.'],s=>nk()>=2,150],
 [['Débloque le noigrume bleu.','Unlock the blue Apricorn.'],s=>s.unl.B,200],
 [['Pose une polisseuse sur un convoyeur.','Place a polisher on a conveyor.'],s=>has('polish'),300],
 [['Embauche un Pokémon dans l’onglet Équipe.','Hire a Pokémon in the Team tab.'],s=>Object.values(s.team).some(x=>x),400],
 [['Dans les Champs, améliore un arbre : vitesse ou quantité.','In the Fields, upgrade a tree: speed or yield.'],s=>s.plots.some(p=>p.vs||p.qt),400],
 [['Ramasse une baie au pied d’un arbre, puis utilise-la ou vends-la.','Pick up a berry under a tree, then use or sell it.'],s=>s.st.bused>=1,500],
 [['Termine une commande.','Complete an order.'],s=>s.st.orders>=1,600],
 [['Pose une deuxième presse et relie-la à la caisse.','Place a second press and connect it to the crate.'],s=>presses().length>=2,1000],
 [['Fais grandir un arbre : vitesse 5 et quantité 5.','Grow a tree: speed 5 and yield 5.'],s=>s.plots.some(p=>stage(p)>=1),2500],
 [['Agrandis l’usine.','Expand the factory.'],s=>s.up.usine>=1,3000],
 [['Découvre 10 recettes à 2 noigrumes : teste tous les mélanges.','Discover 10 two-Apricorn recipes: try every mix.'],()=>knownN(2)>=10,4000],
 [['Améliore une presse en Presse avancée pour mélanger 3 noigrumes.','Upgrade a press to an Advanced press to mix 3 Apricorns.'],()=>maxSlots()>=3,8000],
 [['Fais tourner 3 presses avec 3 balls différentes.','Run 3 presses making 3 different balls.'],()=>new Set(presses().filter(p=>p.motor&&p.r).map(p=>p.r)).size>=3,10000],
 [['Découvre 10 recettes.','Discover 10 recipes.'],s=>nk()>=10,20000],
 [['Pose une gravure laser.','Place a laser engraver.'],s=>has('laser'),40000],
 [['Vends une ball chromatique.','Sell a shiny ball.'],s=>s.st.shiny>=1,1e6],
 [['Greffe un noigrume violet.','Graft a purple Apricorn.'],s=>s.unl.V,2e7],
 [['Fabrique une Master Ball.','Craft a Master Ball.'],s=>s.known.MASTERBALL,5e7],
 [['Ouvre une franchise (onglet Succès).','Open a franchise (Awards tab).'],s=>s.stars>=1,0],
 [['Dépense une étoile dans l’onglet Succès.','Spend a star in the Awards tab.'],s=>Object.values(s.perk).some(x=>x),5000],
 [['Complète la collection d’une couleur (onglet Recettes, ★).','Complete a colour collection (Recipes tab, ★).'],()=>CO.s>0,50000]];
const ACH=[[['Premier client','First customer'],['Vendre 1 ball','Sell 1 ball'],s=>s.st.sold>=1],[['Petit atelier','Small workshop'],['Vendre 100 balls','Sell 100 balls'],s=>s.st.sold>=100],[['Grande série','Mass production'],['Vendre 2 500 balls','Sell 2,500 balls'],s=>s.st.sold>=2500],[['Industriel','Industrialist'],['Vendre 50 000 balls','Sell 50,000 balls'],s=>s.st.sold>=5e4],
[['Mains d’acier','Hands of steel'],['500 clics sur la presse','500 press clicks'],s=>s.st.clicks>=500],[['Infatigable','Tireless'],['5 000 clics sur la presse','5,000 press clicks'],s=>s.st.clicks>=5000],
[['Main verte','Green thumb'],['Récolter 100 noigrumes','Harvest 100 Apricorns'],s=>s.st.fruit>=100],[['Verger','Orchard'],['Récolter 5 000 noigrumes','Harvest 5,000 Apricorns'],s=>s.st.fruit>=5000],
[['Curieux','Curious'],['5 recettes','5 recipes'],()=>nk()>=5],[['Chimiste','Chemist'],['15 recettes','15 recipes'],()=>nk()>=15],[['Maître artisan','Master crafter'],['Toutes les recettes','Every recipe'],()=>nk()>=BK.length],
[['Fournisseur','Supplier'],['10 commandes livrées','10 orders delivered'],s=>s.st.orders>=10],[['Partenaire officiel','Official partner'],['100 commandes livrées','100 orders delivered'],s=>s.st.orders>=100],
[['Ça brille','So shiny'],['Vendre une ball chromatique','Sell a shiny ball'],s=>s.st.shiny>=1],[['Chasseur de pièces','Coin hunter'],['Attraper 10 pièces bonus','Catch 10 bonus coins'],s=>s.st.bonus>=10],
[['Millionnaire','Millionaire'],['Gagner 1 million de ₽','Earn ₽1 million'],s=>s.st.total>=1e6],[['Milliardaire','Billionaire'],['Gagner 1 milliard de ₽','Earn ₽1 billion'],s=>s.st.total>=1e9],[['Oups','Oops'],['Rater 5 mélanges','Fail 5 mixes'],s=>s.st.fail>=5],
[['Équipe au complet','Full team'],['Embaucher les 8 Pokémon','Hire all 8 Pokémon'],s=>Object.keys(TEAM).every(k=>s.team[k])],
[['Coup de chance','Lucky find'],['Récolter un noigrume légendaire','Harvest a legendary Apricorn'],s=>s.st.leg>=1],[['Rien ne se perd','Waste not'],['Faire 5 composts','Make 5 composts'],s=>s.st.comp>=5],[['Cueilleur','Forager'],['Ramasser 100 baies','Pick 100 berries'],s=>s.st.berry>=100],[['Verger royal','Royal orchard'],['Avoir 10 grands arbres','Own 10 big trees'],s=>s.plots.filter(p=>stage(p)>=2).length>=10],
[['Botaniste','Botanist'],['Débloquer toutes les couleurs','Unlock every colour'],s=>CK.every(c=>s.unl[c])],
[['Garde du corps','Bodyguard'],['Chasser 10 fois la Team Rocket','Chase off Team Rocket 10 times'],s=>s.st.rocket>=10],[['Dernière évolution','Final form'],['Avoir un Mackogneur','Own a Machamp'],()=>evo('p66')>=2],[['Collectionneur','Collector'],['Compléter 5 collections de couleur','Complete 5 colour collections'],()=>CO.s>=5],[['Employé du mois','Employee of the month'],['Réussir 30 missions du jour','Complete 30 daily missions'],s=>s.st.day>=30],[['Carnet bien rempli','Full notebook'],['Noter 100 mélanges ratés','Record 100 failed mixes'],s=>Object.keys(s.bad).length>=100]];
const STAR_AT=2.5e8;

/* ===== ÉTAT ===== */
const DX=[1,0,-1,0],DY=[0,1,0,-1],ky=(x,y)=>x+','+y;
let S,items=[],occ={},fx=[],sel=null,frenzy=0,incAcc=0,costAcc=0,rateT=0;
const zero=o=>Object.fromEntries(Object.keys(o).map(k=>[k,0]));
function startTiles(){const t={'1,2':{t:'press',d:0,v:0,mix:[],prog:0,motor:0,load:0,r:null,out:0,sp:0},'6,2':{t:'sell',d:0,lv:0,sp:0}};for(let x=2;x<6;x++)t[x+',2']={t:'belt',d:0};return t}
function fresh(o){return{v:1,tv:1,money:30,run:0,stock:{...zero(COL),L:0,X:0,R:20,W:20},by:zero(BERRY),bo:{},unl:{R:1,W:1},auto:{},up:zero(UPS),team:zero(TEAM),dup:zero(TEAM),tiles:startTiles(),
 plots:['R','W','R','W'].map((c,i)=>({c,t:i<2?.75:.2})),known:{},sat:{},orders:[],ach:{},quest:0,stars:0,rate:0,ht:0,last:Date.now(),
 perk:{},bad:{},day:null,got:null,tip:null,pare:0,pareAcc:0,hist:[],wh:{},wx:{k:'sun',l:300},wk:null,sb:{},pod:null,
 st:{fran:0,rocket:0,rush:0,day:0,total:0,sold:0,made:0,clicks:0,added:0,harv:0,fruit:0,orders:0,shiny:0,bonus:0,fail:0,leg:0,rot:0,comp:0,berry:0,bused:0},set:{sfx:1,mus:1,vol:.25,mv:1,en:undefined,tut:undefined},...o}}
const presses=()=>Object.values(S.tiles).filter(t=>t.t==='press');
const has=k=>Object.values(S.tiles).some(t=>t.t===k);
const cnt=k=>Object.values(S.tiles).filter(t=>t.t===k).length;
const nk=()=>BK.filter(k=>S.known[k]).length;
const slots=p=>2+((p&&p.v)||0),maxSlots=()=>Math.max(2,...presses().map(slots));
const knownN=n=>BK.filter(k=>S.known[k]&&BALLS[k].m.length===n).length;
// un modèle se débloque en découvrant des recettes avec le modèle d'avant
const vatOk=v=>!v||knownN(v+1)>=VAT.need[v]||presses().some(p=>(p.v||0)>=v);
const vatCost=p=>(p.v||0)>=4?Infinity:VAT.c[(p.v||0)+1];
const pressCost=v=>machCost('press')+VAT.c.slice(1,v+1).reduce((a,b)=>a+b,0);
const grid=()=>GRID[S.up.usine];
const upCost=k=>{const u=UPS[k],l=S.up[k];return l>=u.max?Infinity:u.l?u.l[l]:Math.round(u.c*u.k**l)};
const teamCost=k=>S.team[k]>=TEAM[k].max?Infinity:Math.round(TEAM[k].c*TEAM[k].k**S.team[k]);
const machCost=(k,more=0)=>{const m=MACH[k],n=cnt(k)+more;if(k==='sell'&&!n)return 0;return m.k?Math.round(m.c*m.k**Math.max(0,n-(k==='press'||k==='sell'?1:k==='belt'?4:0))):m.c};
const mUpCost=t=>{const m=MACH[t.t];return !m.up||(t.lv||0)>=m.max?Infinity:Math.round(m.up*m.uk**(t.lv||0))};
const loadCost=()=>Math.round(120*2.5**presses().filter(p=>p.load).length);
const motorCost=p=>p.motor>=20?Infinity:Math.round(90*1.9**p.motor);
const dupCost=k=>!S.team[k]||S.dup[k]>=DUP?Infinity:TEAM[k].c*1000*40**S.dup[k];
// l'équipe de l'usine doit pouvoir marcher de l'allée du bas jusqu'à une zone de vente, sinon elle s'arrête
let access=true,accT=0;const aisle0=w=>w>10?5:3; // caisses du bas
function checkAccess(){const[w,h]=grid(),seen=new Set(),q=[];const go=(x,y)=>{const k=ky(x,y);if(x<0||y<0||x>=w||y>h||seen.has(k)||(y<h?T(x,y):x<aisle0(w)||x>w-4))return;seen.add(k);q.push([x,y])};
 for(let x=aisle0(w);x<=w-4;x++)go(x,h);for(const[x,y]of q){for(let d=0;d<4;d++){const t=T(x+DX[d],y+DY[d]);if(t&&t.t==='sell')return access=true}for(let d=0;d<4;d++)go(x+DX[d],y+DY[d])}return access=false}
const tm=k=>TEAM[k].w==='usine'&&!access?0:S.team[k]*(1+.5*(S.dup[k]||0))*(1+EVOB*evo(k));
const motorRate=p=>p.motor?.7*1.3**(p.motor-1)*(1+.12*tm('p81'))*(on('CHERIBERRY')?1.3:1)*(wxK('storm')?1.2:1):0;
const beltV=()=>1.6*(1+.25*S.up.tapis)*(1+.06*tm('p66'))*(on('PECHABERRY')?1.3:1);
const need=p=>2+p.mix.length*1.5;
const globalMult=()=>(1+.05*tm('p52'))*(1+.15*S.stars)*(1+.01*Object.keys(S.ach).length)*(1+SETB*CO.s)*(1+.02*(S.st.wkb||0));
const satF=b=>{const s=S.sat[b]||0;return 1-.5*s/(s+150*1.4**S.up.pub)};
const enh=t=>{const m=MACH[t.t];return m.e+m.s*(t.lv||0)};
const chromaP=t=>.03+.01*(t.lv||0);
const on=k=>S.bo[k]>0;
const growT=(c,p)=>COL[c].g/(1+.15*tm('p1'))/(1+.1*perk('arb'))/(on('ORANBERRY')?1.25:1)/(on('COMPOST')?1.5:1)/(1+TREE.vs.e*((p&&p.vs)||0))/sprinkG()/wxGrow();
const treeLow=p=>Math.min(p.vs||0,p.qt||0),stage=p=>Math.max(p.sz||0,treeLow(p)>=TREE.at[2]?2:treeLow(p)>=TREE.at[1]?1:0);
const treeCost=(p,k)=>(p[k]||0)>=TREE[k].max?Infinity:Math.round(TREE[k].c*TREE[k].k**(p[k]||0));
const yieldOf=p=>Math.floor((3+S.up.engrais+(p.qt||0))*TREE.bonus[stage(p)]);
const rotP=()=>on('LUMBERRY')?0:ROT*(wxK('heat')?2:1), legP=p=>(LEGP+LEGLV*stage(p))*(on('LUMBERRY')?3:1)*(1+.25*perk('leg'))*(wxK('rainbow')?3:1);
const bSell=k=>Math.round(Math.max(BERRY[k].v,S.rate*BERRY[k].r));
// un légendaire remplace n'importe quelle couleur : on garde la ball la plus chère possible avec les couleurs débloquées
function matchMix(m){const l=m.filter(c=>c==='L').length;if(!l){const r=BYMIX[mk(m)];return r==='XMASBALL'&&!xmas()?undefined:r}let best;
 for(const k of BK){const r=[...BALLS[k].m];if(r.length!==m.length||r.some(c=>!S.unl[c]))continue;if(m.every(c=>{if(c==='L')return true;const i=r.indexOf(c);if(i<0)return false;r.splice(i,1);return true})&&(!best||BALLS[k].v>BALLS[best].v))best=k}return best}
const pay=c=>{if(S.money<c)return false;S.money-=c;return true};
const earn=v=>{S.money+=v;S.run+=v;S.st.total+=v;histAcc+=v};
const T=(x,y)=>S.tiles[ky(x,y)];

/* ===== SIMULATION ===== */
// passage à tour de rôle : une case servie par plusieurs lignes alterne entre celles qui attendent
let simT=0,LANE={};
function accept(x,y,dir){const t0=T(x,y);if(!t0||t0.t==='press')return false;if(t0.t==='sell')return true;if(t0.t==='store')return whRoom()>0;const k=ky(x,y),q=LANE[k]||(LANE[k]={w:[-9,-9,-9,-9],s:[0,0,0,0]});if(!canEnter(x,y,dir))return occ[k]&&(q.w[dir]=simT),false;
 if(q.w.some((w,d)=>d!==dir&&simT-w<.15&&q.s[d]<q.s[dir])){q.w[dir]=simT;return false}return true}
function canEnter(x,y,dir){const t=T(x,y);if(!t||t.t==='press')return false;if(t.t==='sell')return true;if(t.t==='store')return whRoom()>0;
 if(occ[ky(x,y)])return false;if(t.t==='split'||t.t==='cross')return true;return (t.d+2)%4!==dir}
function enter(it,x,y,dir){const t=T(x,y);if(t.t==='sell'){sell(it,t,x,y);return false}if(t.t==='store'){storeIn(it);return false}
 const q=LANE[ky(x,y)];if(q){q.s[dir]=simT;q.w[dir]=-9}it.x=x;it.y=y;it.f=dir;it.o=t.t==='cross'?dir:t.t==='split'?dir:t.d;it.t=0;it.ap=0;occ[ky(x,y)]=it;return true}
function sell(it,t,x,y){const b=BALLS[it.b];S.sb=S.sb||{};S.sb[it.b]=(S.sb[it.b]||0)+1;let v=b.v*it.m*mkt(it.b)*globalMult()*(1+.1*(t.lv||0))*satF(it.b)*(it.sh?10:1)*(on('SITRUSBERRY')?1.25:1)*(frenzy>0?5:1)*(CO.f[b.of||it.b]?1+FAMB:1);const rush=ev&&ev.t==='rush'&&ev.b===it.b;if(rush)v*=5;
 v=Math.max(1,Math.round(v));earn(v);incAcc+=v;staPush('s',[simT,it.b,v]);S.st.sold++;if(it.sh)S.st.shiny++;S.sat[it.b]=(S.sat[it.b]||0)+1;if(rush){ev.v+=v;S.st.rush++}
 UI.sale(x,y,v,it);
 for(const o of S.orders)if(o.b===it.b&&o.n<o.q){o.n++;if(o.n>=o.q){const r=orderPay(o);earn(r);S.st.orders++;UI.toast(L('Commande livrée','Order delivered')+` : +${fmt(r)} ₽`,'b_'+o.b,'good');S.orders=S.orders.filter(z=>z!==o)}break}}
const orderPay=o=>Math.round(o.r*(1+.15*tm('p137')));
function newOrder(){const ks=BK.filter(k=>S.known[k]&&!S.orders.some(o=>o.b===k));if(!ks.length)return;
 const b=ks[Math.max(0,ks.length-1-Math.floor(Math.random()**1.5*ks.length))],q=5*(1+Math.floor(Math.random()*4+Math.min(16,S.st.orders/4)));
 S.orders.push({b,q,n:0,w:Math.floor(Math.random()*CLIENTS.length),r:Math.round(BALLS[b].v*q*1.5*globalMult())})}
function finish(p){const id=matchMix(p.mix)||'FAIL',lg=p.mix.includes('L')&&id!=='FAIL';if(id==='FAIL'&&!p.mix.includes('L'))S.bad[mk(p.mix)]=1; // carnet d'essais
 p.mix=[];p.prog=0;S.st.made++;
 if(id==='FAIL'){S.st.fail++;UI.toast(L('Mélange raté, la ball ne vaut presque rien.','Bad mix: this ball is nearly worthless.'),'b_FAIL','bad')}
 else{if(!S.known[id]){S.known[id]=1;UI.found(id)}p.r=id}
 p.out={b:id,g:lg?3:1,n:1+(Math.random()<.02*tm('p132')?1:0)};UI.made(p)}
function autoFill(p){if(p.mix.length||!p.r)return false;const n={};for(const c of BALLS[p.r].m)n[c]=(n[c]||0)+1;
 for(const c in n)if(S.stock[c]<n[c]){if(S.auto[c]&&S.up.contrat){const q=Math.max(10,n[c]),k=q*COL[c].p;if(pay(k)){S.stock[c]+=q;costAcc+=k;staPush('c',[simT,k])}else return false}else return false}
 for(const c in n)S.stock[c]-=n[c];p.mix=[...BALLS[p.r].m];return true}
const waterP=()=>.04+.01*S.up.arro;
function harvest(pl){const n=yieldOf(pl)+(on('RAWSTBERRY')?2:0)+Math.floor(tm('p7')/4)+(Math.random()<(tm('p7')%4)/4?1:0);const r={q:0,x:0,l:0,b:pick(pl)};
 for(let i=0;i<n;i++)Math.random()<rotP()?r.x++:r.q++;if(Math.random()<legP(pl)){r.l=1;if(r.q)r.q--}
 staPush('f',[simT,n]);S.stock[pl.c]+=r.q;S.stock.X+=r.x;S.stock.L+=r.l;S.st.harv++;S.st.fruit+=n;S.st.rot+=r.x;S.st.leg+=r.l;pl.t=0;if(r.l)UI.legend(r.l);return r}
function pick(pl){const b=pl.b||[];for(const k of b){S.by[k]++;S.st.berry++}pl.b=[];return b}
function rndBerry(){let z=Math.random()*YK.reduce((s,k)=>s+BERRY[k].w,0);return YK.find(k=>(z-=BERRY[k].w)<0)||YK[0]}
function step(dt){simT+=dt;if((accT-=dt)<=0){accT=.5;checkAccess();collUp();dayUp();staPrune();wkUp()}evStep(dt);pareStep(dt);v15Step(dt);
 if(frenzy>0)frenzy-=dt;
 for(const k in S.tiles){const p=S.tiles[k];if(p.t!=='press')continue;const[x,y]=k.split(',').map(Number);
  if(p.out){const nx=x+DX[p.d],ny=y+DY[p.d];if(accept(nx,ny,p.d)){const it={b:p.out.b,m:p.out.g||1,sh:0,done:{}};if(enter(it,nx,ny,p.d))items.push(it);if(--p.out.n<=0)p.out=0}}
  if(!p.out){if(p.load&&!p.mix.length)autoFill(p);
   if(p.motor&&p.r&&p.mix.length&&mk(p.mix)===mk(BALLS[p.r].m)){p.prog+=motorRate(p)*dt;if(p.prog>=need(p))finish(p)}}}
 const v=beltV();let dead=false;
 for(const it of items){const t=T(it.x,it.y);if(!t||t.t==='press'||t.t==='sell'){it.dead=dead=true;if(occ[ky(it.x,it.y)]===it)delete occ[ky(it.x,it.y)];continue}
  if(it.t<1){it.t+=v*dt;if(it.t>=.5&&!it.ap){it.ap=1;it.o=t.t==='cross'?it.f:t.t==='split'?it.o:t.d;const m=MACH[t.t];
    if(m.e&&!it.done[t.t]){it.done[t.t]=1;it.m*=enh(t);if(t.t==='chroma'&&Math.random()<chromaP(t))it.sh=1}}
   if(it.t>1)it.t=1}
  if(it.t>=1){let outs=[t.t==='cross'?it.f:t.d];if(t.t==='split'){t.rr=((t.rr||0)+1)%4;outs=[0,1,2,3].map(i=>(i+t.rr)%4).filter(d=>d!==(it.f+2)%4)}
   for(const d of outs){const nx=it.x+DX[d],ny=it.y+DY[d];if(accept(nx,ny,d)){delete occ[ky(it.x,it.y)];it.o=d;if(!enter(it,nx,ny,d))it.dead=dead=true;break}}}}
 if(dead)items=items.filter(i=>!i.dead);
 for(const k in S.bo)if((S.bo[k]-=dt)<=0)delete S.bo[k];
 for(const pl of S.plots){if(pl.t<1)pl.t=Math.min(1,pl.t+dt/growT(pl.c,pl));
  if((pl.b||(pl.b=[])).length<3){pl.bt=(pl.bt===undefined?Math.random()*.5:pl.bt)+dt*(1+.4*stage(pl))/BERRY_T;if(pl.bt>=1){pl.bt=0;pl.b.push(rndBerry())}else pl.bt+=dt*(1+.4*stage(pl))/BERRY_T*(hiveB()*(wxK('heat')?1.5:1)-1)}}
 if(S.team.p43){S.ht+=dt*tm('p43')/5;while(S.ht>=1){const r=S.plots.find(p=>p.t>=1);if(!r){S.ht=1;break}{const z=harvest(r);UI.auto(S.plots.indexOf(r),r.c,z)}S.ht-=1}}
 const dk=Math.exp(-dt/86);for(const b in S.sat)S.sat[b]*=dk;
 rateT+=dt;if(rateT>=2){const r=(incAcc-costAcc)/rateT;S.rate+=(r-S.rate)*.12;incAcc=costAcc=0;rateT=0;
  if(S.st.sold>=15&&S.orders.length<3)newOrder();
  ACH.forEach((a,i)=>{if(!S.ach[i]&&a[2](S)){S.ach[i]=1;UI.toast(L('Succès : ','Award: ')+tx(a[0])+L(' (ventes +1 %)',' (sales +1%)'),'gold','good')}})}
}
/* ===== ACTIONS ===== */
const A={
 add(p,c){if(p.out&&p.mix.length)return;if(p.prog>0||p.mix.length>=slots(p)||S.stock[c]<1)return;S.stock[c]--;p.mix.push(c);S.st.added++;return true},
 takeOut(p,i){if(p.prog>0||!p.mix[i])return;S.stock[p.mix[i]]++;p.mix.splice(i,1)},
 empty(p){for(const c of p.mix)S.stock[c]++;p.mix=[];p.prog=0},
 click(p){if(p.out||!p.mix.length)return false;p.prog+=(1+S.up.gants)*(on('LEPPABERRY')?3:1);S.st.clicks++;if(p.prog>=need(p))finish(p);return true},
 buy(c,q){if(pay(COL[c].p*q)){S.stock[c]+=q;return true}},
 place(k,x,y,d,v=0){const[w,h]=grid();if(x<0||y<0||x>=w||y>=h)return false;const o=T(x,y);
  if(o){if(o.t===k){o.d=d;return true}if(!(o.t==='belt'&&k!=='belt'))return false;d=MACH[k].e?o.d:d}
  if(k==='press'&&!vatOk(v))return false;const c=k==='press'?pressCost(v):machCost(k);if(!pay(c)){UI.toast(L('Pas assez de Pokédollars.','Not enough Pokédollars.'),null,'bad');return false}
  if(o)S.money+=o.sp===undefined?MACH.belt.c:o.sp;
  S.tiles[ky(x,y)]=k==='press'?{t:k,d,v,mix:[],prog:0,motor:0,load:0,r:null,out:0,sp:c}:{t:k,d,lv:0,sp:c};return true},
 remove(x,y){const t=T(x,y);if(!t)return;if(t.t==='press'){if(presses().length<2){UI.toast(L('Garde au moins une presse.','Keep at least one press.'),null,'bad');return}A.empty(t)}
  S.money+=t.sp===undefined?(MACH[t.t].c):t.sp;delete S.tiles[ky(x,y)];const i=occ[ky(x,y)];if(i){i.dead=1;delete occ[ky(x,y)];items=items.filter(z=>!z.dead)}return true},
 move(a,b){if(!S.tiles[a]||(S.tiles[b]&&S.tiles[b].t!=='belt')||a===b)return;const old=S.tiles[b];S.tiles[b]=S.tiles[a];delete S.tiles[a];if(old)S.money+=old.sp===undefined?5:old.sp;return true},
 tree(p,k){const c=treeCost(p,k);if(c===Infinity||!pay(c))return false;p[k]=(p[k]||0)+1;return true},
 vat(p){const c=vatCost(p);if(c===Infinity||!vatOk((p.v||0)+1)||!pay(c))return false;p.v=(p.v||0)+1;p.sp=(p.sp||0)+c;return true},
 useBerry(k){if(!S.by[k]||(S.bo[k]||0)>BOMAX-BERRY[k].s)return false;S.by[k]--;S.bo[k]=(S.bo[k]||0)+BERRY[k].s;S.st.bused++;return true},
 sellBerry(k){const v=bSell(k)*S.by[k];if(!S.by[k])return 0;S.by[k]=0;S.st.bused++;earn(v);return v},
 unlock(c){const C=COL[c];if(S.unl[c]||S.money<C.u)return false;for(const k in C.x||{})if(S.stock[k]<C.x[k])return false;pay(C.u);for(const k in C.x||{})S.stock[k]-=C.x[k];S.unl[c]=1;S.stock[c]+=10;return true},
 compost(){if(S.stock.X<COMPOST||(S.bo.COMPOST||0)>BOMAX-60)return false;S.stock.X-=COMPOST;S.bo.COMPOST=(S.bo.COMPOST||0)+60;S.st.comp++;return true},
 franchise(){const g=starGain();if(!g)return;const k=S;k.st.fran=(k.st.fran||0)+1;S=fresh({pare:k.pare||0,hist:k.hist,wk:k.wk,wx:k.wx,pod:k.pod,tip:k.tip,perk:k.perk,bad:k.bad,day:k.day,got:k.got,known:k.known,ach:k.ach,quest:k.quest,stars:k.stars+g,st:k.st,set:k.set,srev:k.srev,cuid:k.cuid,off:k.off,pseudo:k.pseudo,gift:k.gift});for(const t in TEAM)S.team[t]=Math.floor(k.team[t]*.1*perk('fid'));startAll();items=[];occ={};ev=null;sel='1,2';save()}};
const starGain=()=>Math.floor(Math.sqrt(S.run/STAR_AT));
/* ===== SAUVEGARDE ===== */
let wiping=false;
function save(){if(wiping)return;S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function hydrate(o){const f=fresh();if(o.st&&o.st.fran===undefined)o.st.fran=o.stars>0?1:0; // avant V00.14 : nombre de franchises pas compté
for(const k in o.bad||{})if(BYMIX[k])delete o.bad[k]; // recettes ajoutées depuis
if(o.set&&!o.set.mv)o.set={...o.set,mus:1,mv:1}; // V00.10 : musique activée par défaut

 // balls retirées du jeu ou recettes changées (V00.08) : on rend les noigrumes et on oublie la recette
 for(const t of Object.values(o.tiles||{}))if(t.t==='press'){if(t.out&&!BALLS[t.out.b])t.out=0;const r=t.r;if(r&&!BALLS[r])t.r=null;if(r&&t.mix&&t.mix.length&&(!t.r||mk(t.mix)!==mk(BALLS[r].m))){for(const c of t.mix)if(o.stock)o.stock[c]=(o.stock[c]||0)+1;t.mix=[];t.prog=0}}
 for(const k of['known','sat'])for(const b in o[k]||{})if(!BALLS[b])delete o[k][b];if(o.orders)o.orders=o.orders.filter(q=>BALLS[q.b]);
for(const k of['stock','by','up','team','dup','st','set'])o[k]={...f[k],...o[k]};o.up.cuve=o.up.cuve||0;
 for(const k in o.tiles){const t=o.tiles[k];if(t.t==='press'&&t.v===undefined)t.v=Math.min(4,o.up.cuve)}delete o.up.cuve; // avant V00.06 : cuve commune à toutes les presses
 for(const p of o.plots||[])if(p.lv!==undefined){if(p.lv&&p.vs===undefined)[p.vs,p.qt]=(p.br==='V'?[[8,2],[14,4],[18,8]]:[[3,7],[6,11],[12,14]])[p.lv-1];delete p.lv;delete p.br} // anciens niveaux d'arbre
 if(!o.tv){for(const p of o.plots||[]){const n=(p.vs||0)+(p.qt||0);if(n>=10)p.sz=n>=25?2:1}o.tv=1} // avant V00.07 : taille selon le total, on garde la taille acquise
 return{...f,...o}}
function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}S=o&&o.tiles?hydrate(o):fresh();items=[];occ={};sel=Object.keys(S.tiles).find(k=>S.tiles[k].t==='press');return !!o}
function offline(){const dt=Math.min(8*3600,(Date.now()-S.last)/1000);S.last=Date.now();if(dt<60)return 0;for(const p of S.plots)p.t=Math.min(1,p.t+dt/growT(p.c,p));
 pareOffline(dt);const auto=presses().some(p=>p.motor&&p.load);const g=auto?Math.max(0,Math.round(S.rate*dt*(.5+.1*perk('off')))):0;if(g)earn(g);return{g,dt}}
function fmt(n){if(n===Infinity)return'max';const a=Math.abs(n);if(a<1e4)return Math.floor(n).toLocaleString(L('fr-FR','en-US'));
 const u=EN?['k','M','B','T','Qa','Qi','Sx']:['k','M','Md','Bn','Bd','Tn','Td'];let i=-1;let v=n;while(Math.abs(v)>=1000&&i<u.length-1){v/=1000;i++}return v.toLocaleString(L('fr-FR','en-US'),{maximumFractionDigits:v<100?1:0})+' '+u[i]}
