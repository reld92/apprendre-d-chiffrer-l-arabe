/* Écran « Trace le mot » : le mot entier, trois fois. 1 repasser sur le modèle, 2 modèle très léger, 3 tout seul.
   TraceMot(el, {mot, son, consigne, dire, fin}) ; retourne {arrete(), etat()}. Aucune voix de synthèse.
   mot.traits = [chemin, sorte, lettre] dans l'ordre d'écriture : chaque lettre avec ses points, puis les fatha (Randa, 24/12).
   sorte : c = corps de la lettre, p = point, f = fatha.
   L'enfant peut lever le doigt au milieu d'une lettre : il reprend là où il s'est arrêté. */
/* formes d'après le dessin de Randa (24/12) : chaque lettre commence en haut de sa dent ; une couleur par lettre */
const THABATA={ar:'ثَبَتَ',vue:'80 130 1120 510',base:527,lettres:['ث','ب','ت'],
 traits:[['M1122 350C1146 420 1136 500 1066 500H792','c',0],['M1005 372l.5 0','p',0],['M929 372l.5 0','p',0],['M967 306l.5 0','p',0],
  ['M768 345C784 420 800 500 736 500H490','c',1],['M625 592l.5 0','p',1],
  ['M462 350C474 400 496 474 440 495C390 513 320 511 262 497C186 478 142 442 150 404C156 374 186 356 220 348','c',2],['M378 372l.5 0','p',2],['M302 372l.5 0','p',2],
  ['M1022 190L912 230','f',0],['M695 250L585 290','f',1],['M395 262L285 302','f',2]]};
/* consigne : voix de Randa, lue une fois à l'arrivée si dire, puis avec le haut-parleur ; son : le mot */
function TraceMot(el,{mot,son,consigne,dire,fin}={}){
 const NS='http://www.w3.org/2000/svg',N=3,X=mot.traits,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const AIDE=['Regarde le crayon, puis repasse sur le mot.','Le modèle est plus léger. Suis le chemin.','Tout seul ! Commence toujours au point rose.'];
 const PAS=([,q,i])=>q=='f'?'Pour finir, ajoute la fatha sur chaque lettre, en commençant par la droite.':q=='p'?(X.filter(t=>t[1]=='p'&&t[2]==i).length>1?'Pose ses points.':'Pose son point.'):`${i?'Maintenant, écris':"D'abord, écris"} <b class="ar l${i}" lang="ar">${mot.lettres[i]}</b>`;
 const ICO={etoile:'<path d="M12 2.500l2.900 6.100 6.600.8-4.900 4.600 1.300 6.600L12 17.300 6.100 20.600l1.300-6.600L2.500 9.400l6.600-.8z" fill="#FFD166" stroke="#6B3E26" stroke-width="1.600" stroke-linejoin="round"/>',
  son:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="#6B3E26"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" stroke="#6B3E26" stroke-width="2" fill="none" stroke-linecap="round"/>',
  oeil:'<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z" fill="none" stroke="#6B3E26" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#6B3E26"/>',
  redo:'<path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="#6B3E26" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>'};
 const ico=n=>`<svg class="tm-ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
 const ligne=`<path class="tm-ligne" d="M96 ${mot.base}H1184"/>`,chemins=c=>X.map(t=>`<path class="tm-t ${t[1]} l${t[2]} ${c}" d="${t[0]}"/>`).join('');
 const vign=(j,n)=>`<svg viewBox="${mot.vue}" aria-hidden="true">${ligne}${j<n?chemins('fait'):j<2?chemins('n'+j):''}</svg>`;
 let n=0,cur=0,ink=[],svg,gT,gEncre,pt=null,longs=[],pos=0,trait=null,demoId=0,vivant=true,bloque=false,A=null,tt=0;
 const $=q=>el.querySelector(q),msg=t=>{const m=$('.tm-msg');if(m)m.innerHTML=t};
 const joue=(u=son,q='[data-tm="mot"],.tm-mot')=>{if(!u)return;if(A)A.pause();A=new Audio(u);A.play().catch(()=>{});const b=$(q);if(b){b.classList.remove('parle');void b.offsetWidth;b.classList.add('parle')}};
 const dans=(f,ms)=>{clearTimeout(tt);tt=setTimeout(()=>{if(vivant)f()},ms)};
 function page(){demoId++;cur=0;pos=0;ink=[];trait=null;bloque=false;const fini=n>=N;
  el.innerHTML=`<div class="tm"><div class="tm-tete">${consigne||son?`<button class="tm-spk${consigne?'':' tm-mot'}" type="button" aria-label="${consigne?'Écouter la consigne':'Écoute le mot'}">${ico('son')}</button>`:''}<h2>Trace le mot</h2></div>
  <div class="tm-carte"><svg class="tm-grand niv${n}${fini?' fini':''}" viewBox="${mot.vue}" role="img" aria-label="${fini?'Le mot tracé':'Trace le mot avec ton doigt'}">${ligne}<g class="tm-traits">${chemins(fini?'fait':'n'+n)}</g><g class="tm-encre"></g></svg>
  <ol class="tm-pas" aria-label="Tracé ${Math.min(n+1,N)} sur ${N}">${[0,1,2].map(j=>`<li class="${j<n?'ok':j==n?'cur':''}"><span class="tm-num">${j<n?ico('etoile'):j+1}</span>${vign(j,n)}</li>`).join('')}</ol>
  <div class="tm-txt"><h3>${fini?'Bravo ! Tu sais écrire le mot tout seul.':AIDE[n]}</h3><p class="tm-msg" aria-live="polite">${fini?'':PAS(X[0])}</p>
  <span class="tm-btn">${consigne&&son?`<button class="btn alt" type="button" data-tm="mot">${ico('son')} Écoute le mot</button>`:''}${fini?`<button class="btn alt" type="button" data-tm="tout">${ico('redo')} Recommencer</button>`:`<button class="btn alt" type="button" data-tm="demo">${ico('oeil')} Montre-moi</button><button class="btn alt" type="button" data-tm="redo">${ico('redo')} Effacer</button>`}</span></div></div></div>`;
  svg=$('.tm-grand');gT=$('.tm-traits');gEncre=$('.tm-encre');
  if(fini)return;
  longs=[...gT.children].map(p=>{const len=p.getTotalLength(),K=Math.max(2,Math.round(len/18));return{p,len,pts:len<5?[[p.getPointAtLength(0).x,p.getPointAtLength(0).y]]:Array.from({length:K+1},(_,j)=>{const q=p.getPointAtLength(len*j/K);return[q.x,q.y]})}});
  pt=document.createElementNS(NS,'circle');pt.setAttribute('class','tm-pt');pt.setAttribute('r',20);svg.appendChild(pt);maj();
  svg.addEventListener('pointerdown',bas);svg.addEventListener('pointermove',bouge);svg.addEventListener('pointerup',haut);svg.addEventListener('pointercancel',haut);
  if(n==0)dans(demo,700)}
 function maj(){longs.forEach((l,i)=>{l.p.classList.toggle('fait',i<cur);l.p.classList.toggle('cur',i==cur)});if(cur>=X.length){pt.style.display='none';return}
  const q=longs[cur].pts[Math.min(pos,longs[cur].pts.length-1)];pt.setAttribute('cx',q[0]);pt.setAttribute('cy',q[1]);pt.style.display=''}
 const P=e=>{const m=svg.getScreenCTM(),q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const r=q.matrixTransform(m.inverse());return[r.x,r.y,m.a]};
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),tol=k=>Math.max(n==2?58:46,24/k); // au moins 24 pixels : le doigt sur un téléphone
 const dessine=()=>trait.l.setAttribute('points',trait.pts.map(a=>a[0].toFixed(1)+','+a[1].toFixed(1)).join(' '));
 function stopDemo(){demoId++;clearTimeout(tt);const g=svg&&svg.querySelector('.tm-demo');if(g)g.remove();if(pt)pt.style.visibility=''}
 function bas(e){if(bloque||trait||e.button)return;stopDemo();const p=P(e),l=longs[cur];
  if(d(p,l.pts[pos])>tol(p[2])*1.5){msg('Commence sur le point rose.');return}
  e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(_){}
  const L=document.createElementNS(NS,'polyline');L.setAttribute('class',`${X[cur][1]} l${X[cur][2]}`);gEncre.appendChild(L);trait={id:e.pointerId,l:L,pts:[p]};msg('');pt.style.visibility='hidden';
  if(l.len<5){pos=1;L.remove();return}suit(p);dessine()}
 function suit(p){const l=longs[cur],r=tol(p[2]);while(pos<l.pts.length&&d(p,l.pts[pos])<r)pos++}
 function bouge(e){if(!trait||e.pointerId!=trait.id||longs[cur].len<5)return;for(const x of(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])){const p=P(x);trait.pts.push(p);suit(p)}dessine()}
 function haut(e){if(!trait||e.pointerId!=trait.id)return;const l=longs[cur],T=trait;trait=null;pt.style.visibility='';
  if(pos<l.pts.length){ // le doigt s'est levé : on reprend au point rose
   pos=Math.max(0,pos-1);if(pos<2){pos=0;T.l.remove();msg('Suis bien le chemin, à partir du point rose.')}else{
    let k=T.pts.length-1;while(k>0&&d(T.pts[k],l.pts[pos])>tol(T.pts[k][2]))k--;T.pts.length=k+1;trait=T;dessine();trait=null;ink.push(T.l);msg('Continue à partir du point rose.')}maj();return}
  ink.forEach(x=>x.remove());ink=[];T.l.remove();const av=X[cur];cur++;pos=0;maj();
  if(cur<X.length){const z=X[cur];if(z[1]!=av[1])msg(PAS(z));return}
  bloque=true;svg.classList.add('fini');n++;msg(['Bravo !','Super !','Bravo !'][n-1]);joue();dans(()=>{page();if(n>=N&&fin)fin()},1900)}
 /* un crayon montre tout le mot dans l'ordre : le corps, les points, les fatha */
 function demo(){if(!svg||bloque||trait||n>=N)return;stopDemo();const id=demoId,g=document.createElementNS(NS,'g');g.setAttribute('class','tm-demo');
  g.innerHTML=X.slice(cur).map(t=>`<path class="tm-t ${t[1]} l${t[2]} fait" d="${t[0]}"/>`).join('')+'<g class="tm-crayon"><g transform="rotate(35) scale(2.4)"><polygon points="0,0 -6,-14 6,-14" fill="#F6D7A7" stroke="#6B3E26" stroke-width="1.6" stroke-linejoin="round"/><polygon points="0,0 -2.2,-5 2.2,-5" fill="#6B3E26"/><rect x="-6" y="-58" width="12" height="44" rx="2" fill="#FFD166" stroke="#6B3E26" stroke-width="1.6"/><rect x="-6" y="-66" width="12" height="9" rx="3" fill="#F2A1B4" stroke="#6B3E26" stroke-width="1.6"/></g></g>';
  svg.appendChild(g);pt.style.visibility='hidden';const Q=[...g.querySelectorAll('.tm-t')],cr=g.querySelector('.tm-crayon'),D=Q.map(p=>p.getTotalLength());Q.forEach((p,k)=>{p.style.strokeDasharray=D[k]+' 9999';p.style.strokeDashoffset=D[k];p.style.opacity=0});
  let k=0,t0=performance.now();const du=()=>calme?1:D[k]<5?420:D[k]<200?650:D[k]*3.4;
  const pas=now=>{if(id!=demoId||!vivant)return;const u=Math.min(1,(now-t0)/du()),e=u<.5?2*u*u:1-(-2*u+2)**2/2,p=Q[k],q=p.getPointAtLength(D[k]*e);
   p.style.opacity=D[k]<5&&u<.4?0:1;p.style.strokeDashoffset=D[k]*(1-e);cr.setAttribute('transform',`translate(${q.x} ${q.y})`);
   if(u>=1){k++;t0=now+120;if(k>=Q.length){cr.remove();dans(()=>stopDemo(),900);return}}requestAnimationFrame(pas)};requestAnimationFrame(pas)}
 const clic=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('tm-spk'))return consigne?joue(consigne,'.tm-spk'):joue();const a=b.dataset.tm;if(a=='mot')return joue();
  if(a=='demo')demo();else if(a=='redo'&&!bloque){clearTimeout(tt);const x=n;page();if(x==0){clearTimeout(tt)}}else if(a=='tout'){n=0;page()}};
 el.addEventListener('click',clic);page();if(consigne&&dire)setTimeout(()=>{if(vivant)joue(consigne,'.tm-spk')},350);
 return{arrete(){vivant=false;demoId++;clearTimeout(tt);if(A)A.pause();el.removeEventListener('click',clic)},etat:()=>({n,cur,pos,bloque,demo:!!el.querySelector('.tm-demo'),pts:longs[cur]&&longs[cur].pts})}}
