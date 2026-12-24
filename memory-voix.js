/* Jeu « Memory des voix » (leçon 4) : remplace « Écoute et répète » (les mots) et « Quel mot entends-tu ? ».
   Une paire = une carte dessin (muette : l'enfant cherche le nom) + une carte voix (la voix de Randa dit le mot). 3 paires, puis toutes.
   Les dessins sont d'un côté, les voix de l'autre (Randa, 24/12) ; sur téléphone, les dessins en haut et les voix en bas.
   MemoryVoix(el, {mots:[{ar,fr,svg,audio}], html:ar=>…, consigne, dire, fin}) ; retourne {arrete(), etat()}. Aucune voix de synthèse. */
/* morceaux des dessins du site à enlever (fond et traits de lettre), clé = nom du son */
const MEMO_SANS={arnab:['0','1','4.3','4.4','4.5','4.6','4.8','4.9'],asad:['0','1'],baqara:['0','1','32','33'],bayt:['0'],tamr:['0','1','2','12'],thalab:['0','1','2','3','4','5','23']};
function MemoryVoix(el,{mots,html=x=>x,consigne,dire,fin}={}){
 const IC={son:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  image:'<rect x="3" y="5" width="18" height="14" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.500" cy="10" r="1.800" fill="currentColor"/><path d="M5 17l5-4 3 2.500 3.500-4L20 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  redo:'<path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
  etoile:'<path d="M12 2.500l2.900 6.100 6.600.8-4.900 4.600 1.300 6.600L12 17.300 6.100 20.600l1.300-6.600L2.500 9.400l6.600-.8z" fill="#FFD166" stroke="#6B3E26" stroke-width="1.600" stroke-linejoin="round"/>'};
 const ico=n=>`<svg class="mv-ico" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
 let num=0;const nom=m=>/([a-z]+)\.mp3/.exec(m.audio)[1];
 /* dessin du site sans son fond ; les identifiants internes sont rendus uniques */
 const dessin=m=>{const d=document.createElement('div');d.innerHTML=m.svg;const s=d.querySelector('svg');(MEMO_SANS[nom(m)]||[]).map(p=>p.split('.').reduce((e,i)=>e&&e.children[+i],s)).forEach(e=>e&&e.remove());
  const u='mv'+(++num)+'-';return `<svg viewBox="0 0 ${nom(m)=='thalab'?306:240} 200" aria-hidden="true">${s.innerHTML.replace(/id="([^"]+)"/g,`id="${u}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${u}$1)`)}</svg>`};
 const hasard=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const FERME={d:'Carte dessin, fermée',v:'Carte voix, fermée'};
 let tour=0,cartes=[],ouverte=null,trouves=[],err=0,bloque=false,vivant=true,A=null,minuteurs=[];
 const $=q=>el.querySelector(q),$$=q=>[...el.querySelectorAll(q)],C=n=>$(`.mv-c[data-n="${n}"]`),msg=(t,oui)=>{const m=$('.mv-msg');m.textContent=t.replace(/ ([!?:])/g,'\u00A0$1');m.classList.toggle('oui',!!oui)};
 const dans=(f,ms)=>{minuteurs.push(setTimeout(()=>{if(vivant)f()},ms))},stop=()=>{minuteurs.forEach(clearTimeout);minuteurs=[]};
 const joue=(u,f)=>{if(A){A.onended=null;A.pause();A=null}if(!u)return;const a=A=new Audio(u);let fait=false;const g=()=>{if(!fait&&vivant&&A===a){fait=true;f&&f()}};a.onended=g;a.play().catch(()=>dans(g,900))};
 const bouge=(e,k)=>{e.classList.remove(k);void e.offsetWidth;e.classList.add(k)};
 const dit=(i,f)=>{$$(`.mv-c.ouverte[data-i="${i}"]`).forEach(c=>{if(c.dataset.t=='v'||c.classList.contains('ok'))bouge(c,'parle')});joue(mots[i].audio,f)};
 const carte=({i,t},n)=>`<button type="button" class="mv-c ${t}" data-n="${n}" data-i="${i}" data-t="${t}" aria-label="${FERME[t]}"><span class="mv-in"><span class="mv-dos">${ico(t=='d'?'image':'son')}</span><span class="mv-face">${t=='d'?`${dessin(mots[i])}<span class="mv-mot ar" lang="ar">${html(mots[i].ar)}</span>`:ico('son')}</span></span><span class="mv-et">${ico('etoile')}</span></button>`;
 function page(t){stop();tour=t;ouverte=null;trouves=[];err=0;bloque=false;const l=hasard(mots.map((_,i)=>i)).slice(0,t?mots.length:3);cartes=[...hasard(l).map(i=>({i,t:'d'})),...hasard(l).map(i=>({i,t:'v'}))];
  el.innerHTML=`<div class="mv"><div class="mv-tete">${consigne?`<button type="button" class="mv-spk" data-mv="consigne" aria-label="Écouter la consigne">${ico('son')}</button>`:''}<h2>Memory des voix</h2></div>
  <div class="mv-carte"><p class="mv-msg" aria-live="polite">Retourne un dessin, puis cherche sa voix.</p><div class="mv-grille ${t?'':'peu'}">${['d','v'].map(c=>`<div class="mv-cote ${c}" role="group" aria-label="${c=='d'?'Les dessins':'Les voix'}">${cartes.map((x,n)=>x.t==c?carte(x,n):'').join('')}</div>`).join('')}</div><div class="mv-bas"></div></div></div>`}
 const ouvre=n=>{const c=C(n);c.classList.add('ouverte');c.setAttribute('aria-label',cartes[n].t=='d'?mots[cartes[n].i].fr:'Carte voix, ouverte')},ferme=n=>{const c=C(n);c.classList.remove('ouverte','non','parle');c.setAttribute('aria-label',FERME[cartes[n].t])};
 function touche(n){if(bloque)return;const {i,t}=cartes[n];$$('.aide').forEach(c=>c.classList.remove('aide'));
  if(trouves.includes(i)||(n===ouverte&&t=='v')){dit(i);return}if(n===ouverte)return;
  if(ouverte===null){ouverte=n;ouvre(n);if(t=='v'){dit(i);msg('Tu connais ce nom ? Cherche son dessin.')}else{joue(null);msg('Quel est son nom ? Cherche sa voix.')}
   if(err>2)cartes.forEach((c,k)=>{if(k!=n&&c.i==i)C(k).classList.add('aide')});return}
  if(cartes[ouverte].t==t){msg(t=='d'?'Il faut une voix : prends une carte bleue.':'Il faut un dessin : prends une carte orange.');cartes.forEach((c,k)=>{if(c.t!=t&&!trouves.includes(c.i))bouge(C(k),'ici')});return}
  const m=ouverte;bloque=true;ouvre(n);const suite=()=>cartes[m].i==i?gagne(m,n,i):perd(m,n);
  if(t=='v')dit(i,()=>dans(suite,250));else{joue(null);dans(suite,800)}}
 function gagne(m,n,i){ouverte=null;err=0;trouves.push(i);[m,n].forEach(k=>{C(k).classList.add('ok');C(k).setAttribute('aria-label',mots[i].fr+', trouvé')});msg(['Bravo !','Oui, bien joué !','Super !'][trouves.length%3],true);
  dit(i,()=>{bloque=false;if(trouves.length*2==cartes.length)fini();else dans(()=>{if(ouverte===null&&!bloque)msg('Cherche une autre paire.')},900)})}
 function perd(m,n){err++;[m,n].forEach(k=>C(k).classList.add('non'));msg('Ce n\'est pas la même chose. Souviens-toi bien !');dans(()=>{ferme(m);ferme(n);ouverte=null;dans(()=>{bloque=false;msg('Essaie encore.')},350)},1500)}
 function fini(){msg(tour?'Bravo ! Tu as trouvé toutes les paires !':'Bravo ! Tu as trouvé les trois paires !',true);$('.mv-bas').innerHTML=tour?`<button type="button" class="btn alt" data-mv="plus">${ico('redo')} Rejouer</button>`:'<button type="button" class="btn" data-mv="plus">Encore, avec plus de cartes !</button>';if(tour&&fin)fin()}
 const clic=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.mv;if(a=='plus'){joue(null);page(1)}else if(a=='consigne'){if(!bloque)joue(consigne)}else if(b.dataset.n)touche(+b.dataset.n)};
 el.addEventListener('click',clic);page(0);if(consigne&&dire)dans(()=>{if(!A)joue(consigne)},350);
 return{arrete(){vivant=false;stop();if(A){A.onended=null;A.pause()}el.removeEventListener('click',clic)},etat:()=>({tour,cartes:cartes.map(c=>({...c})),ouverte,trouves:[...trouves],err,bloque})}}
