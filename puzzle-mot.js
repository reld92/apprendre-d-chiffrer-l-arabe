/* Jeu « Reconstruis le mot » : l'enfant met les lettres seules à leur place (de droite à gauche), touche « J'ai fini »,
   puis les lettres s'ouvrent et s'étendent jusqu'à la suivante : le mot est attaché. Rien ne se déplace, la main ne tire pas (Randa).
   3 tours : 1 le mot est en gris dans les cases, 2 les cases sont vides, 3 une lettre en trop.
   Rien n'est jugé avant « J'ai fini » ; une lettre posée se touche (ou se glisse dehors) pour être enlevée.
   PuzzleMot(el, {mot, son, sons:{lettres:{ref:url}, essaie}, consigne, dire, fin}) ; retourne {arrete(), etat()}. Aucune voix de synthèse. Styles : trace-mot.css + puzzle-mot.css. */
const PUZZLE_THABATA=(()=>{
 /* corps : [seule, ouverte, attachée], mêmes commandes (M + 4 C) pour passer de l'une à l'autre ; deco = points et fatha, sans changement */
 const tha=[[1122,350,1140,412,1136,480,1078,498,1050,506,1020,507,990,507,945,507,900,503,874,482,850,458,846,410,856,352],
  [1122,350,1146,420,1136,500,1066,500,1036,500,1010,500,985,500,955,500,925,500,900,500,890,500,882,500,875,500],
  [1122,350,1146,420,1136,500,1066,500,1036,500,1000,500,975,500,940,500,900,500,870,500,845,500,820,500,792,500]];
 const ba=[[768,345,784,412,786,480,730,498,705,506,685,507,655,507,620,507,582,503,560,482,536,458,530,410,540,352],
  [768,345,784,420,800,500,736,500,712,500,690,500,668,500,640,500,612,500,590,500,580,500,570,500,560,500],
  [768,345,784,420,800,500,736,500,700,500,670,500,650,500,620,500,590,500,560,500,535,500,510,500,490,500]];
 return{vue:'80 130 1120 510',base:527,ordre:['tha','ba','ta'],cases:[[822,146,1168,644],[512,146,806,644],[112,146,496,644]],
  lettres:{tha:{ar:'ثَ',c:0,corps:tha,pts:[[1005,372],[929,372],[967,306]],fat:'M1022 190L912 230',vue:'810 150 360 390'},
   ba:{ar:'بَ',c:1,corps:ba,pts:[[655,592]],fat:'M710 250L600 290',vue:'474 230 360 390'},
   ta:{ar:'تَ',c:2,d:'M462 350C474 400 496 474 440 495C390 513 320 511 262 497C186 478 142 442 150 404C156 374 186 356 220 348',pts:[[378,372],[302,372]],fat:'M395 262L285 302',vue:'116 190 400 390'},
   alif:{ar:'أَ',c:3,d:'M300 330V500',extra:'M322 236C308 214 270 218 270 246C270 270 302 274 330 266L258 300',fat:'M330 160L240 196',vue:'105 130 390 390'}}}})();
/* consigne : voix de Randa, lue une fois à l'arrivée si dire, puis avec le haut-parleur du titre */
function PuzzleMot(el,{mot=PUZZLE_THABATA,son,sons={},consigne,dire,fin}={}){
 const NS='http://www.w3.org/2000/svg',N=3,calme=matchMedia('(prefers-reduced-motion:reduce)').matches,H=sons.lettres||{};
 const BAC=[['ba','ta','tha'],['ba','ta','tha'],['alif','ba','ta','tha']]; // toujours dans l'ordre أ ب ت ث, à partir de la droite
 const AIDE=['Mets chaque lettre à sa place.','Écoute le mot, puis mets les lettres à leur place.','Attention, il y a une lettre en trop !'];
 const IC={son:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="#6B3E26"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#6B3E26" stroke-width="2" fill="none" stroke-linecap="round"/>',
  redo:'<path d="M19 12a7 7 0 1 1-2.2-5.1M19 3v5h-5" fill="none" stroke="#6B3E26" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  etoile:'<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#FFD166" stroke="#6B3E26" stroke-width="1.6" stroke-linejoin="round"/>'};
 const ico=n=>`<svg class="tm-ico" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
 const GARCON=`<g transform="translate(0.0 0.0) scale(1) rotate(-4.0)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-15.0 -78.0Q-10.5 -44.0 -6.0 -10.0" stroke="#6B3E26" stroke-width="28"/><path d="M-15.0 -78.0Q-10.5 -44.0 -6.0 -10.0" stroke="#3F6FB5" stroke-width="20"/><path d="M15.0 -78.0Q16.8 -60.4 34.0 -56.0" stroke="#6B3E26" stroke-width="28"/><path d="M15.0 -78.0Q16.8 -60.4 34.0 -56.0" stroke="#3F6FB5" stroke-width="20"/><path d="M-21.0 2.0q-4 -18 14 -18q18 0 16 18z" fill="#fff" stroke="#6B3E26" stroke-width="4" transform="rotate(0 -6.0 0.0)"/><path d="M19.0 -44.0q-4 -18 14 -18q18 0 16 18z" fill="#fff" stroke="#6B3E26" stroke-width="4" transform="rotate(0 34.0 -46.0)"/><path d="M-27.0 -144.0Q-54.9 -152.7 -84.0 -150.0" stroke="#6B3E26" stroke-width="22"/><path d="M-27.0 -144.0Q-54.9 -152.7 -84.0 -150.0" stroke="#F6CFA8" stroke-width="14"/><path d="M27.0 -144.0Q56.3 -140.5 82.0 -126.0" stroke="#6B3E26" stroke-width="22"/><path d="M27.0 -144.0Q56.3 -140.5 82.0 -126.0" stroke="#F6CFA8" stroke-width="14"/><path d="M-26 -158Q0 -168 26 -158Q40 -152 38 -128L36 -72Q0 -62 -36 -72L-38 -128Q-40 -152 -26 -158Z" fill="#F4823A" stroke="#6B3E26" stroke-width="4.5"/><g transform="translate(0 -208.0) rotate(0.0 0 50) scale(1 1)"><ellipse cx="-58" cy="6" rx="10" ry="13" fill="#F6CFA8" stroke="#6B3E26" stroke-width="4"/><ellipse cx="58" cy="6" rx="10" ry="13" fill="#F6CFA8" stroke="#6B3E26" stroke-width="4"/><path d="M-58 -6C-60 -52 -34 -66 0 -66C34 -66 60 -52 58 -6C58 36 36 60 0 60C-36 60 -58 36 -58 -6Z" fill="#F6CFA8" stroke="#6B3E26" stroke-width="4.5"/><ellipse cx="-27" cy="2" rx="7.5" ry="10.0" fill="#33303A"/><circle cx="-24.5" cy="-2.0" r="3" fill="#fff"/><ellipse cx="17" cy="2" rx="7.5" ry="10.0" fill="#33303A"/><circle cx="19.5" cy="-2.0" r="3" fill="#fff"/><ellipse cx="-39" cy="21" rx="10" ry="6.500" fill="#F2A08E" opacity=".6"/><ellipse cx="33" cy="21" rx="10" ry="6.500" fill="#F2A08E" opacity=".6"/><path d="M-9 14q4 5 8 0" stroke="#A96C45" stroke-width="3.5"/><path d="M-18 30q13 13 26 0" stroke="#6B3E26" stroke-width="4"/><path d="M-59 -4C-64 -58 -34 -74 2 -74C40 -74 64 -54 59 -4C54 -20 48 -30 38 -36C22 -26 -4 -28 -16 -42C-26 -28 -50 -26 -59 -4Z" fill="#5A3522" stroke="#6B3E26" stroke-width="4.5"/></g></g><g transform="translate(-16.0 -206.0) rotate(0) scale(0.55)"><g transform="scale(-0.35 1)"><path d="M2 -4C14 -40 50 -34 40 -8C36 4 16 4 2 0Z" fill="#8E63C7" stroke="#6B3E26" stroke-width="4"/><path d="M2 2C18 4 32 12 24 26C16 36 4 20 2 4Z" fill="#F7A8C4" stroke="#6B3E26" stroke-width="4"/><circle cx="27" cy="-17" r="5" fill="#FFD23F"/></g><g transform="scale(0.35 1)"><path d="M2 -4C14 -40 50 -34 40 -8C36 4 16 4 2 0Z" fill="#8E63C7" stroke="#6B3E26" stroke-width="4"/><path d="M2 2C18 4 32 12 24 26C16 36 4 20 2 4Z" fill="#F7A8C4" stroke="#6B3E26" stroke-width="4"/><circle cx="27" cy="-17" r="5" fill="#FFD23F"/></g><path d="M0 -12V20" stroke="#6B3E26" stroke-width="7" stroke-linecap="round"/><path d="M-2 -14q-6 -12 -14 -14M2 -14q6 -12 14 -14" stroke="#6B3E26" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
 const MAIN='<path d="M0 -14Q-10 -16 -14 -10L-30 -14Q-36 -12 -32 -6L-16 -2L-34 2Q-38 8 -32 10L-14 8L-28 16Q-30 22 -24 22L-8 16Q6 14 6 0Q6 -12 0 -14Z" fill="#F6D2B0" stroke="#6B3E26" stroke-width="3.5" stroke-linejoin="round"/><path d="M-6 -12L-14 -26Q-18 -32 -12 -32L0 -16" fill="#F6D2B0" stroke="#6B3E26" stroke-width="3.5" stroke-linejoin="round"/>';
 const L=mot.lettres,chem=a=>`M${a[0]} ${a[1]}`+[0,1,2,3].map(i=>'C'+a.slice(2+6*i,8+6*i).map(v=>v.toFixed(1)).join(' ')).join('');
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const dess=(x,d)=>{const l=L[x];return `<path class="tm-t c" d="${d||l.d||chem(l.corps[0])}"/>${l.extra?`<path class="tm-t mp-hz" d="${l.extra}"/>`:''}${l.pts?l.pts.map(p=>`<path class="tm-t p" d="M${p[0]} ${p[1]}l.5 0"/>`).join(''):''}<path class="tm-t f" d="${l.fat}"/>`};
 const place=(x,k)=>{if(mot.ordre[k]==x)return'';const v=L[x].vue.split(' ').map(Number),c=mot.cases[k];return `translate(${(c[0]+c[2])/2-(v[0]+v[2]/2)} 0)`}; // une lettre posée dans une autre case y est centrée, sur la même ligne
 const attache=mot.ordre.map((x,i)=>`<g class="l${i} fait">${dess(x,L[x].corps?chem(L[x].corps[2]):0)}</g>`).join('');
 const ligne=`<path class="tm-ligne" d="M96 ${mot.base}H1184"/>`;
 let n=0,mis=[null,null,null],err=0,bloque=false,vivant=true,A=null,tt=0,D=null,anim=0,clicT=0;
 const $=q=>el.querySelector(q),$$=q=>[...el.querySelectorAll(q)],msg=t=>{const m=$('.tm-msg');if(m)m.textContent=t};
 const joue=(u,f)=>{if(A){A.onended=null;A.pause()}if(!u){f&&f();return}A=new Audio(u);if(f)A.onended=()=>{if(vivant)f()};A.play().catch(()=>{})};
 const dans=(f,ms)=>{clearTimeout(tt);tt=setTimeout(()=>{if(vivant)f()},ms)};
 function page(){anim++;mis=[null,null,null];err=0;bloque=false;D=null;const fini=n>=N;
  el.innerHTML=`<div class="tm mp"><div class="tm-tete"><button class="tm-spk" type="button" aria-label="${consigne?'Écouter la consigne':'Écoute le mot'}">${ico('son')}</button><h2>Reconstruis le mot</h2></div>
  <div class="tm-carte"><div class="tm-txt"><h3>${fini?'Bravo ! Tu as reconstruit le mot.':AIDE[n]}</h3></div>
  <svg class="tm-grand mp-scene${fini?' fini':''}" viewBox="${mot.vue}" role="group" aria-label="Les trois places du mot, de droite à gauche">${ligne}${fini?attache:`<g class="mp-cases">${mot.cases.map((c,k)=>`<g class="mp-case" data-k="${k}"><rect x="${c[0]}" y="${c[1]}" width="${c[2]-c[0]}" height="${c[3]-c[1]-14}" rx="26"/></g>`).join('')}</g><g class="mp-gris">${n==0?mot.ordre.map(x=>dess(x)).join(''):''}</g><g class="mp-mis"></g>`}</svg>
  <div class="mp-bas"><div class="mp-bac${fini?' cache':''}">${fini?'':BAC[n].map(x=>`<button type="button" class="mp-l" data-l="${x}" aria-label="La lettre ${L[x].ar}"><svg viewBox="${L[x].vue}" aria-hidden="true">${dess(x)}</svg></button>`).join('')}</div>${fini?`<svg class="mp-garcon" viewBox="-130 -290 260 310" role="img" aria-label="Le garçon qui n'a pas bougé">${GARCON}</svg>`:''}</div>
  <p class="tm-msg" aria-live="polite">${fini?'':'Commence par la droite.'}</p>
  <span class="tm-btn">${consigne?`<button class="btn alt" type="button" data-mp="mot">${ico('son')} Écoute le mot</button>`:''}${fini?`<button class="btn alt" type="button" data-mp="tout">${ico('redo')} Rejouer</button>`:`<button class="btn mp-ok" type="button" data-mp="ok" disabled>J'ai fini</button>`}</span>
  <ol class="mp-pas" aria-label="${Math.min(n+1,N)} sur ${N}">${[0,1,2].map(j=>`<li class="${j<n?'ok':j==n?'cur':''}">${j<n?ico('etoile'):j+1}</li>`).join('')}</ol></div></div>`;
  if(!fini&&n>0)dans(()=>joue(son),500)}
 function maj(){$('.mp-mis').innerHTML=mis.map((x,k)=>x?`<g class="mp-p" data-k="${k}" transform="${place(x,k)}">${dess(x)}</g>`:'').join('');
  $$('.mp-case').forEach((c,k)=>c.classList.toggle('plein',!!mis[k]));$$('.mp-l').forEach(b=>b.classList.toggle('pris',mis.includes(b.dataset.l)));
  $$('.mp-gris>*').forEach(e=>e.remove());if(n==0||err>1)$('.mp-gris').innerHTML=mot.ordre.map((x,k)=>mis[k]?'':dess(x)).join('');
  const p=mis.every(Boolean);$('.mp-ok').disabled=!p;if(p)msg('Regarde bien, puis touche « J\'ai fini ».')}
 const pose=(x,k)=>{const o=mis.indexOf(x);if(o>=0)mis[o]=mis[k]&&o!=k?mis[k]:null;mis[k]=x;msg('');joue(H[x]);maj()},enleve=k=>{mis[k]=null;msg('');maj()};
 function valide(){if(bloque||!mis.every(Boolean))return;
  const faux=mis.map((x,k)=>x!=mot.ordre[k]);
  if(faux.some(Boolean)){bloque=true;err++;msg('Essaie encore !');$$('.mp-p').forEach(g=>{if(faux[+g.dataset.k])g.classList.add('non')});const id=anim;
   joue(sons.essaie,()=>dans(()=>joue(son),200));setTimeout(()=>{if(!vivant||id!=anim)return;mis=mis.map((x,k)=>faux[k]?null:x);bloque=false;maj();msg(err>1?'Regarde le mot en gris pour t\'aider.':'Les lettres bien placées sont restées. Continue !')},900);return}
  bloque=true;msg('Oui !');$('.mp-ok').disabled=true;attacher()}
 /* une lettre après l'autre : elle s'ouvre, puis s'étend jusqu'à toucher la suivante */
 function attacher(){const id=++anim,s=$('.mp-scene'),g=$('.mp-mis');s.classList.add('gagne');$('.mp-bac').classList.add('cache');
  /* la dernière lettre dessinée passe par-dessus la précédente, comme dans « Trace le mot » */
  g.innerHTML=mot.ordre.map((x,i)=>`<g class="l${i} fait" data-i="${i}">${dess(x)}</g>`).join('')+'<g class="mp-main" opacity="0">'+MAIN+'</g><g class="mp-et"></g>';
  const main=g.querySelector('.mp-main'),et=g.querySelector('.mp-et'),e=u=>u<.5?2*u*u:1-(-2*u+2)**2/2;let i=0,t0=0;const DU=[600,900,500];
  const pas=now=>{if(!vivant||id!=anim)return;t0=t0||now;const l=L[mot.ordre[i]],t=now-t0;
   if(!l.corps){main.setAttribute('opacity',0);et.innerHTML='';joue(son);msg('Bravo !');s.classList.add('dit');dans(()=>{n++;page();if(n>=N){joue(son);fin&&fin()}},2600);return}
   const a=calme?1:Math.min(1,t/DU[0]),b=calme?1:Math.max(0,Math.min(1,(t-DU[0])/DU[1])),c=calme?1:Math.max(0,Math.min(1,(t-DU[0]-DU[1])/DU[2]));
   const C=b>0?mix(l.corps[1],l.corps[2],e(b)):mix(l.corps[0],l.corps[1],e(a));g.querySelector(`[data-i="${i}"] .c`).setAttribute('d',chem(C));
   main.setAttribute('transform',`translate(${C[24]-20} ${C[25]}) scale(1.5)`);main.setAttribute('opacity',a<1?0:1-c);
   et.innerHTML=c>0&&c<1?[0,1,2,3,4].map(q=>`<path transform="translate(${C[24]+Math.cos(q*1.257-1.57)*85*c} ${500+Math.sin(q*1.257-1.57)*85*c}) scale(${2.4*Math.sin(Math.PI*c)})" d="M0 -9l2.6 5.500 6 .8-4.400 4.200 1.100 6L0 3.700l-5.300 2.800 1.100-6L-8.600 -2.700l6-.8z" fill="#FFD166" stroke="#6B3E26" stroke-width="1.200"/>`).join(''):'';
   if(c>=1){i++;t0=now}requestAnimationFrame(pas)};
  dans(()=>requestAnimationFrame(pas),350)}
 /* glisser au doigt ou à la souris, ou toucher la lettre : elle va dans la prochaine place vide */
 const cible=(x,y)=>{const s=$('.mp-scene');if(!s)return-1;const r=s.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top-30||y>r.bottom+20)return-1;
  return $$('.mp-case').findIndex(c=>{const q=c.getBoundingClientRect();return x>=q.left-8&&x<=q.right+8})};
 const bas=ev=>{if(bloque||D||ev.button)return;const b=ev.target.closest('.mp-l:not(.pris)');let k=-1,x;if(b)x=b.dataset.l;else{const s=ev.target.closest('.mp-scene');if(!s||n>=N)return;k=cible(ev.clientX,ev.clientY);if(k<0||!mis[k])return;x=mis[k]}
  ev.preventDefault();D={id:ev.pointerId,x,k,x0:ev.clientX,y0:ev.clientY,f:null};el.setPointerCapture&&el.setPointerCapture(ev.pointerId)};
 const bouge=ev=>{if(!D||ev.pointerId!=D.id)return;const dx=ev.clientX-D.x0,dy=ev.clientY-D.y0;
  if(!D.f){if(Math.hypot(dx,dy)<8)return;const m=$('.mp-scene').getScreenCTM().a,v=L[D.x].vue.split(' ').map(Number);D.f=document.createElement('div');D.f.className='mp-vol';D.f.style.width=v[2]*m+'px';D.f.innerHTML=`<svg viewBox="${L[D.x].vue}">${dess(D.x)}</svg>`;document.body.appendChild(D.f);
   if(D.k>=0){mis[D.k]=null;maj()}else $(`.mp-l[data-l="${D.x}"]`).classList.add('pris')}
  D.f.style.left=ev.clientX+'px';D.f.style.top=ev.clientY+'px';const c=cible(ev.clientX,ev.clientY);$$('.mp-case').forEach((e,k)=>e.classList.toggle('vise',k==c))};
 const haut=ev=>{if(!D||ev.pointerId!=D.id)return;const d=D;D=null;clicT=Date.now();$$('.mp-case').forEach(e=>e.classList.remove('vise'));
  if(!d.f){if(ev.type!='pointerup')return;if(d.k>=0)enleve(d.k);else{const v=mis.indexOf(null);if(v>=0)pose(d.x,v);else msg('Pour enlever une lettre, touche-la.')}return}
  d.f.remove();const c=ev.type=='pointerup'?cible(ev.clientX,ev.clientY):-1;if(c>=0)pose(d.x,c);else maj()};
 const clic=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.classList.contains('tm-spk'))return joue(consigne||son);if(b.dataset.mp=='mot')return joue(son);if(b.dataset.mp=='ok')valide();else if(b.dataset.mp=='tout'){n=0;page()}
  else if(b.dataset.l&&!ev.detail&&!bloque&&!mis.includes(b.dataset.l)){const v=mis.indexOf(null);if(v>=0)pose(b.dataset.l,v)}}; // clavier
 const E=[['pointerdown',bas],['pointermove',bouge],['pointerup',haut],['pointercancel',haut],['click',clic]];E.forEach(([t,f])=>el.addEventListener(t,f));page();if(consigne&&dire)setTimeout(()=>{if(vivant&&!A)joue(consigne)},350);
 return{arrete(){vivant=false;anim++;clearTimeout(tt);if(A){A.onended=null;A.pause()}if(D&&D.f)D.f.remove();D=null;E.forEach(([t,f])=>el.removeEventListener(t,f))},etat:()=>({n,mis:[...mis],err,bloque})}}
