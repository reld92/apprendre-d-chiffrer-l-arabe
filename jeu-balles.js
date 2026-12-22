/* Jeu « Lance les balles ! » : l'enfant entend un son et lance les balles pour rendre ses points à la lettre.
   JeuBalles(el, {sons:{ba,ta,essaie,consigne}, tours:8, fin:()=>{}}) ; retourne {arrete()}
   Avec sons.tha (leçon 4) : 3 lettres, et le jeu ne juge RIEN avant que l'enfant touche « J'ai fini » (demande de Randa) : toute balle reste où il la lance,
   en haut comme en bas ; il touche une balle posée pour l'enlever.
   Une balle se lance d'un geste, se dépose, ou part quand on touche au-dessus / en dessous de la lettre.
   Clavier : flèche haut, flèche bas, Retour arrière (enlever), Entrée (« J'ai fini »). Aucune voix de synthèse : seulement les fichiers de `sons`. */
function JeuBalles(el,{sons,tours=sons.tha?9:8,fin}={}){
 const LETTRES=['ba','ta','tha'].filter(k=>sons[k]),TROIS=!!sons.tha;
 const NS='http://www.w3.org/2000/svg';
 // corps du ba / ta dessiné comme à la main : les deux bords symétriques et à la même hauteur (demande de Randa), dans le repère 400 x 400
 const CORPS='M50 172C54 163 67 165 66 176C62 215 84 233 152 233C220 233 242 215 238 176C237 165 250 163 254 172C272 224 246 268 152 268C58 268 32 224 50 172Z';
 const POINT='M521 726Q591 679 636 611L521 497Q476 562 407 611Z',FATHA='M-46 1024 0 1152 302 1303 258 1176Z';
 // repère 400 x 400 : lettre à gauche, réserve de balles à droite, à mi-hauteur (ni plus près du haut, ni du bas)
 const E=.19,LX=36,LY=268,DEP={x:340,y:206},R=20;
 const PLACES={ba:[{x:152,y:322}],ta:[{x:125,y:150},{x:179,y:150}],tha:[{x:125,y:150},{x:179,y:150},{x:152,y:110}]};  // les points ne se touchent jamais
 const POSES={haut:PLACES.tha,bas:[{x:152,y:322},{x:98,y:322},{x:206,y:322}]}; // leçon 4 : jusqu'à 3 balles de chaque côté
 const COTE={ba:'bas',ta:'haut',tha:'haut'},CIBLE={haut:{x:152,y:146},bas:{x:152,y:322}};
 const COUL=['#E63973','#FFD166','#3DB489','#F4823A','#9B6BD3'];
 const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const point=p=>`<path d="${POINT}" fill="#1565D8" transform="translate(${p.x} ${p.y}) scale(.19 -.19) translate(-521.5 -611.5)"/>`;
 const fatha=k=>`<path d="${FATHA}" fill="#1565D8" transform="translate(${LX+431*E} ${LY+220*E-14-(k=='tha'?27:0)}) scale(${E} ${-E})"/>`;
 const corps=`<path class="jb-corps" d="${CORPS}"/>`;
 const mini=k=>`<svg viewBox="${TROIS?'20 18 265 324':'30 40 245 300'}" aria-hidden="true"><g class="jb-bleu">${corps}${PLACES[k].map(point).join('')}${fatha(k)}</g></svg>`;
 const balle=c=>`<circle r="${R}" fill="${c}" stroke="#6B3E26" stroke-width="3"/><path d="M${-R+3} -5Q0 6 ${R-3} -5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="-7" cy="-11" rx="5" ry="3" fill="#fff" opacity=".8" transform="rotate(-30 -7 -11)"/>`;
 const zone=(n,y,h=0)=>['jb-zone','jb-bord'].map(c=>`<rect class="${c}" data-z="${n}" x="42" y="${y-37-h}" width="220" height="${74+h}" rx="37"/>`).join(''); // h : zone du haut plus grande pour 3 balles
 const HP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#6B3E26"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#6B3E26" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
 el.innerHTML=`<div class="jb${TROIS?' jb3':''}"><div class="jb-tete">${sons.consigne?`<button class="jb-spk" aria-label="Écouter la consigne">${HP}</button>`:""}<h2>Écoute, puis lance les balles pour faire les points de la lettre.${TROIS?" Quand tu as fini, touche «\u00a0J'ai\u00a0fini\u00a0».":''}</h2></div>
 <ol class="jb-suite"></ol>
 <div class="jb-scene" tabindex="0" role="application" aria-label="Lance la balle au-dessus ou en dessous de la lettre. Flèche haut ou flèche bas au clavier."><svg viewBox="0 0 400 400" aria-hidden="true">
  <path d="M-900 340Q-500 300 -200 338T200 366T600 340T1300 350V500H-900Z" fill="#A9DBA0"/><path d="M-900 378Q-300 352 100 382T1300 376V500H-900Z" fill="#8CCB86"/>
  ${zone('haut',146,TROIS?34:0)}${zone('bas',322)}
  <path d="M22 ${LY+2}H282" stroke="#E8A07A" stroke-width="4" stroke-linecap="round"/>
  <g class="jb-pose"><g class="jb-lettre">${corps}<g class="jb-pts"></g></g></g><g class="jb-ind"></g>
  <path d="M314 -20V150Q314 164 340 164T366 150V-20Z" fill="#fff" fill-opacity=".45" stroke="#6B3E26" stroke-width="4"/><g class="jb-file"></g>
  <path d="M306 244Q340 226 374 244" stroke="#6B3E26" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M306 244Q340 226 374 244" stroke="#FFD166" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M340 238V420" stroke="#6B3E26" stroke-width="8"/>
  <g class="jb-traj"></g><g class="jb-act"></g><g class="jb-main" opacity="0"><path d="M0 0c-4-9-13-7-11 2l9 27c-6-5-13-3-11 3l15 21c3 5 7 7 13 7h11c9 0 14-6 15-14l2-22c0-7-9-8-10-2-1-8-10-9-12-2-1-7-10-8-12-1z" fill="#FFF6E9" stroke="#6B3E26" stroke-width="3" stroke-linejoin="round"/></g><g class="jb-pluie"></g>
 </svg><svg class="jb-coche" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="jb-voile"><button class="jb-btn">Jouer</button></div></div>
 ${TROIS?'':'<p class="jb-msg" aria-live="polite"></p>'}<div class="jb-bas"><button class="jb-rep" disabled>${HP}Répète</button>${TROIS?'<button class="jb-ok" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5 9-11" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>J\'ai fini</button>':''}</div>${TROIS?'<p class="jb-msg" aria-live="polite"></p>':''}</div>`;
 const $=s=>el.querySelector(s),scene=$('.jb-scene'),svg=$('.jb-scene>svg'),lettre=$('.jb-lettre'),pose=$('.jb-pose'),act=$('.jb-act'),main=$('.jb-main'),msg=$('.jb-msg'),voile=$('.jb-voile'),btn=$('.jb-btn'),ok=$('.jb-ok');
 let suite=[],n=0,pos=0,rate=0,etat='arret',nb=0,mises=[],tire=null,mort=false,geste=0,expliquee=false; // etat : arret, consigne, attend, vol, fini

 /* ---- sons ---- */
 let voix=null,ctx=null;
 function dis(src,apres){if(voix){voix.onended=null;voix.pause()}
  if(!src){apres&&apres();return}
  const a=voix=new Audio(src);let fait=0;const f=()=>{if(!fait&&voix===a&&!mort){fait=1;apres&&apres()}};a.onended=f;a.play().catch(f)}
 function bruit(f1,f2,d,vol=.16){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state=='suspended')ctx.resume();
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start();o.stop(t+d)}catch(e){}}
 const sonTour=()=>{const s=$('.jb-rep');s.classList.remove('dit');void s.offsetWidth;s.classList.add('dit');dis(sons[suite[n]])};

 /* ---- minuteries et mouvements ---- */
 const mins=new Set();const dans=(ms,f)=>{const t=setTimeout(()=>{mins.delete(t);if(!mort)f()},ms);mins.add(t);return t};
 const oublie=t=>{clearTimeout(t);mins.delete(t)};
 function anime(ms,pas,apres){const t0=performance.now();ms=calme?Math.min(ms,160):ms;const f=t=>{if(mort)return;const u=Math.min(1,Math.max(0,(t-t0)/ms));pas(u);u<1?requestAnimationFrame(f):apres&&apres()};requestAnimationFrame(f)}
 const bouge=(g,x,y,r=0)=>g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
 const arc=(g,a,b,h,ms,apres)=>anime(ms,u=>bouge(g,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u-h*4*u*(1-u),-540*u),apres);
 const classe=c=>{lettre.classList.remove('saute','non','touche','jb-attend');void lettre.getBoundingClientRect();c&&lettre.classList.add(c)};
 const coul=()=>COUL[pos%COUL.length];
 function reserve(){act.innerHTML=balle(coul());act.style.display='';bouge(act,DEP.x,DEP.y);
  $('.jb-file').innerHTML=[1,2,3].map(k=>`<g transform="translate(340 ${182-k*42})">${balle(COUL[(pos+k)%COUL.length])}</g>`).join('')}
 function vise(z,p){for(const e of el.querySelectorAll('[data-z]'))e.classList.toggle('vise',e.dataset.z===z);
  $('.jb-traj').innerHTML=z&&p?[.2,.4,.6,.8].map(u=>`<circle class="jb-vite" r="5" cx="${p.x+(CIBLE[z].x-p.x)*u}" cy="${p.y+(CIBLE[z].y-p.y)*u-60*u*(1-u)}"/>`).join(''):''}

 /* ---- aide : la main montre le geste (en haut ET en bas, sans donner la réponse) ; après 2 erreurs, on montre la place ---- */
 let tMain=0,tSon=0;
 function veille(){oublie(tMain);oublie(tSon);main.setAttribute('opacity',0);geste++;if(etat!='attend')return;
  tMain=dans(n==0&&!rate&&!nb?1800:7000,()=>{if(ok&&nb)ok.classList.add('bat');else montre(geste)});
  tSon=dans(12000,()=>{if(etat=='attend'&&!tire){sonTour();veille()}})}
 function montre(id){const va=(b,suite)=>anime(1100,u=>{if(id!==geste)return;const e=u*u*(3-2*u);main.setAttribute('opacity',u<.85?1:0);bouge(main,DEP.x+(b.x-DEP.x)*e,DEP.y+(b.y-DEP.y)*e)},()=>id===geste&&suite&&dans(250,()=>id===geste&&suite()));
  va({x:230,y:130},()=>va({x:230,y:300}))}
 /* « J'ai fini » : possible dès qu'une balle est posée, juste ou non ; il bat si l'enfant attend, jamais pour dire que c'est bon */
 const bouton=()=>{if(!ok)return;ok.disabled=!(etat=='attend'&&nb>0);ok.classList.remove('bat')};
 function indice(){bouton();const k=suite[n],libres=()=>TROIS?PLACES[k].filter((_,i)=>!mises.some(b=>b.z==COTE[k]&&b.i==i)):PLACES[k].slice(nb);
  $('.jb-ind').innerHTML=rate>=2&&etat!='fini'&&etat!='arret'?libres().map(p=>`<circle class="jb-aide" cx="${p.x}" cy="${p.y}" r="${R}"/>`).join(''):''}

 /* ---- déroulé ---- */
 function melange(){let s;do{s=Array.from({length:tours},(_,i)=>LETTRES[i%LETTRES.length]);for(let i=s.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]]}}while(s.some((x,i)=>i>1&&x==s[i-1]&&x==s[i-2]));return s}
 function progres(){$('.jb-suite').innerHTML=suite.map((k,i)=>`<li class="${i<n?'ok':i==n?'cur':''}" aria-label="${i<n?'trouvée':'à trouver'}">${i<n?mini(k):''}</li>`).join('')}
 function depart(){suite=melange();n=0;$('.jb-pluie').innerHTML='';voile.hidden=true;$('.jb-rep').disabled=false;scene.focus({preventScroll:true});tour(true)}
 function tour(premier){nb=0;mises=[];rate=0;etat='attend';pose.classList.remove('jb-bleu');$('.jb-pts').innerHTML='';$('.jb-coche').classList.remove('on');msg.textContent='';msg.classList.remove('oui');classe();indice();progres();reserve();
  if(premier&&sons.consigne&&!expliquee){expliquee=true;etat='consigne';consigne();dans(9000,()=>etat=='consigne'&&commence())}else dans(350,sonTour);veille()}
 /* la première fois, on ne peut lancer (et le son à trouver ne part) qu'après la consigne ; « Répète » la saute */
 function commence(){if(etat=='consigne')etat='attend';if(etat=='attend'){sonTour();veille()}}
 function consigne(){dis(sons.consigne,()=>dans(300,commence))}
 function lance(z,de){if(etat!='attend')return;etat='vol';bouton();vise();veille();bruit(300,720,.16,.09);
  if(TROIS){pose3(z,de);return}
  const k=suite[n],bon=z===COTE[k]&&nb<PLACES[k].length,but=bon?PLACES[k][nb]:CIBLE[z];
  arc(act,de,but,bon?34:26,430,()=>bon?colle(but):rebond(z,but))}
 function colle(p){const c=coul();pos++;nb++;bruit(520,180,.14,.22);
  $('.jb-pts').insertAdjacentHTML('beforeend',`<g transform="translate(${p.x} ${p.y})">${balle(c)}</g>`);act.style.display='none';
  const k=suite[n];
  if(nb<PLACES[k].length){classe('touche');msg.textContent='';dans(300,()=>{reserve();etat='attend';indice();classe('jb-attend');veille()});return}
  gagne()}
 function gagne(){const k=suite[n];act.style.display='none';etat='fini';indice();veille();classe('touche');dans(320,()=>{ // les balles deviennent les vrais points de la lettre, la fatha arrive
   $('.jb-pts').innerHTML=PLACES[k].map(point).join('')+fatha(k);pose.classList.add('jb-bleu');classe('saute');$('.jb-coche').classList.add('on');bruit(520,1040,.25,.12);
   msg.classList.remove('info');msg.classList.add('oui');msg.textContent=['Bravo !','Oui, bien joué !','Super !'][n%3];
   n++;progres();dans(1700,()=>n<suite.length?tour():final())})}
 /* ---- leçon 4 : poser, enlever, puis « J'ai fini » ---- */
 const dessine=()=>{nb=mises.length;$('.jb-pts').innerHTML=mises.map(b=>`<g transform="translate(${b.x} ${b.y})">${balle(b.c)}</g>`).join('')};
 function pose3(z,de){const i=POSES[z].findIndex((_,i)=>!mises.some(b=>b.z==z&&b.i==i));
  if(i<0){retour(de);return} // plus de place de ce côté : la balle revient, sans rien dire
  const p=POSES[z][i];arc(act,de,p,30,430,()=>{mises.push({z,i,...p,c:coul()});pos++;dessine();bruit(520,180,.14,.22);classe('touche');act.style.display='none';
   msg.classList.remove('oui');msg.classList.toggle('info',n==0);msg.textContent=n==0?'Pour enlever une balle, touche-la.':'';
   dans(260,()=>{reserve();etat='attend';indice();veille()})})}
 function enleve(b){if(etat!='attend'||!b)return;mises=mises.filter(x=>x!==b);dessine();msg.textContent='';bruit(420,220,.12,.12);etat='vol';bouton();
  const g=document.createElementNS(NS,'g');g.innerHTML=balle(b.c);$('.jb-pluie').append(g);
  arc(g,b,{x:DEP.x,y:DEP.y-60},40,300,()=>{g.remove();etat='attend';indice();veille()})}
 function valide(){if(etat!='attend'||!nb||tire)return;const k=suite[n];
  if(nb==PLACES[k].length&&mises.every(b=>b.z==COTE[k])){gagne();return}
  etat='vol';bouton();veille();faux(); // ce n'est pas bon : on le dit, puis les balles retombent et on recommence
  dans(700,()=>{const gs=[...$('.jb-pts').children],l=mises;anime(450,u=>gs.forEach((g,i)=>bouge(g,l[i].x,l[i].y+(430-l[i].y)*u*u,200*u)),()=>{mises=[];dessine();etat='attend';indice();veille()})})}
 function faux(){rate++;bruit(240,90,.25,.22);classe('non');msg.classList.remove('oui','info');msg.textContent='Essaie encore\u00a0!';
  const ici=n;dis(sons.essaie,()=>{if(n===ici&&etat!='fini'&&etat!='arret')dans(250,()=>n===ici&&etat!='fini'&&sonTour())})}
 function rebond(z,p){faux();
  const sol={x:270,y:z=='haut'?250:352};
  arc(act,p,sol,40,380,()=>{bruit(200,110,.12,.14);arc(act,sol,DEP,60,420,()=>{etat='attend';indice();veille()})})}
 function retour(de){etat='vol';vise();bruit(260,200,.1,.1);arc(act,de,DEP,18,260,()=>{etat='attend';bouton();veille()})}
 function final(){etat='arret';bouton();$('.jb-rep').disabled=true;veille();act.style.display='none';msg.textContent='Bravo ! La lettre a retrouvé tous ses points.';msg.classList.add('oui');
  const P=$('.jb-pluie');P.innerHTML=Array.from({length:14},(_,i)=>`<g>${balle(COUL[i%5])}</g>`).join('');
  [...P.children].forEach((g,i)=>{const x=14+i*28.5,h=200+(i*53)%120,d=(i*137)%600;bouge(g,x,-40);dans(d,()=>anime(1900,u=>{const s=u<.36?1-(u/.36)**2:u<.7?.45*(1-((u-.53)/.17)**2):u<.9?.14*(1-((u-.8)/.1)**2):0;bouge(g,x,372-h*0-(412)*Math.max(0,s),u*400)}))});
  [0,150,300].forEach((t,i)=>dans(t,()=>bruit(440+i*130,560+i*130,.25,.12)));classe('saute');
  btn.textContent='Rejouer';voile.classList.add('fin');dans(1500,()=>{voile.hidden=false});fin&&dans(1500,fin)}

 /* ---- gestes : très tolérants ---- */
 const lieu=e=>{const m=svg.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return{x:p.x,y:p.y,t:performance.now()}};
 const bord=p=>{const b=svg.getScreenCTM(),r=scene.getBoundingClientRect(),g=(r.left-b.e)/b.a+R,d=(r.right-b.e)/b.a-R;return{x:Math.min(d,Math.max(g,p.x)),y:Math.min(380,Math.max(R,p.y))}};
 /* où la balle irait : on prolonge le geste jusqu'à la lettre ; null = trop court ou en plein milieu */
 function direction(){const t=tire,q=t.pts,b=q[q.length-1];let a=b;for(const p of q)if(b.t-p.t<=110){a=p;break}
  const dt=Math.max(16,b.t-a.t),frais=performance.now()-b.t<90,vx=frais?(b.x-a.x)/dt:0,vy=frais?(b.y-a.y)/dt:0;
  const p={x:t.b.x+vx*170,y:t.b.y+vy*170},dx=p.x-DEP.x,dy=p.y-DEP.y;
  if(Math.hypot(dx,dy)<30)return null;
  let y=p.y;if(p.x>235)y=dx<-8?DEP.y+dy*Math.min(3,(DEP.x-200)/-dx):DEP.y+dy*3; // pas encore sur la lettre : on suit la direction
  return y<194?'haut':y>232?'bas':null}
 function bas(e){if(etat!='attend'||tire||e.button>0||e.target.closest('button'))return;e.preventDefault();scene.focus({preventScroll:true});
  const p=lieu(e),sur=Math.hypot(p.x-DEP.x,p.y-DEP.y)<62;
  tire={id:e.pointerId,p0:p,sur,b:{...DEP},pts:[p],loin:0};veille();oublie(tMain);oublie(tSon);
  try{scene.setPointerCapture(e.pointerId)}catch(_){}
  if(sur){scene.classList.add('tire');tire.b=bord(p);bouge(act,tire.b.x,tire.b.y)}}
 function suit(e){if(!tire||e.pointerId!==tire.id)return;const p=lieu(e),t=tire;t.pts.push(p);if(t.pts.length>40)t.pts.shift();
  t.loin=Math.max(t.loin,Math.hypot(p.x-t.p0.x,p.y-t.p0.y));
  t.b=t.sur?bord(p):bord({x:DEP.x+p.x-t.p0.x,y:DEP.y+p.y-t.p0.y}); // même si le doigt part à côté, la balle suit
  if(t.loin>8){bouge(act,t.b.x,t.b.y);vise(direction(),t.b)}}
 function haut(e){if(!tire||e.pointerId!==tire.id)return;const t=tire;let z=null;
  if(t.loin<=8&&TROIS&&!t.sur){const b=mises.find(b=>Math.hypot(b.x-t.p0.x,b.y-t.p0.y)<25);if(b){tire=null;enleve(b);return}}
  if(t.loin<=8){if(!t.sur&&t.p0.x<290)z=t.p0.y<206?'haut':t.p0.y>232?'bas':null}else z=direction();
  tire=null;scene.classList.remove('tire');z?lance(z,t.b):retour(t.b)}
 function perdu(e){if(tire&&e.pointerId===tire.id){const b=tire.b;tire=null;scene.classList.remove('tire');retour(b)}}
 scene.addEventListener('pointerdown',bas);scene.addEventListener('pointermove',suit);scene.addEventListener('pointerup',haut);scene.addEventListener('pointercancel',perdu);
 scene.addEventListener('keydown',e=>{if(e.key=='Enter'&&ok){e.preventDefault();valide();return}if(e.key=='Backspace'&&TROIS){e.preventDefault();if(!tire)enleve(mises[mises.length-1]);return}const z={ArrowUp:'haut',ArrowDown:'bas'}[e.key];if(z&&etat=='attend'&&!tire){e.preventDefault();lance(z,DEP)}});
 $('.jb-rep').addEventListener('click',commence); // redit le son à trouver
 if(sons.consigne)$('.jb-spk').addEventListener('click',()=>{if(etat!='vol'&&etat!='fini'){consigne();veille()}});
 if(ok)ok.addEventListener('click',valide);
 btn.addEventListener('click',depart);
 suite=Array(tours).fill('ba');n=-1;progres();n=0;reserve();
 return{arrete(){mort=true;mins.forEach(clearTimeout);if(voix)voix.pause();el.innerHTML=''},etat:()=>({etat,n,nb,rate,k:suite[n]})}}
