/* Jeu « Le petit photographe » (leçon 3) : remplace « Écoute et répète » (les mots) et « Quel mot entends-tu ? ».
   1. Prends la photo : la voix de Randa demande un mot, l'enfant touche le bon dessin dans le décor (il entend le nom, il trouve le dessin).
   2. L'album : pour chaque photo, trois oiseaux disent un mot chacun, l'enfant choisit celui qui dit le bon nom (il voit le dessin, il trouve le nom).
   Photographe(el, {mots:[{ar,fr,svg,audio}], html:ar=>…, consigne, consigne2, dire, essaie, fin}) ; retourne {arrete(), etat()}. Aucune voix de synthèse.
   Prévu pour 5 mots, dont la maison (fixe). Les morceaux de dessin à enlever sont dans MEMO_SANS (memory-voix.js, à charger avant). */
function Photographe(el,{mots,html=x=>x,consigne,consigne2,dire,essaie,fin}={}){
 const IC={son:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  photo:'<path d="M3 8.500A1.500 1.500 0 0 1 4.500 7H8l1.500-2.500h5L16 7h3.500A1.500 1.500 0 0 1 21 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.500" fill="none" stroke="currentColor" stroke-width="2"/>',
  oui:'<path d="M5 12.500l5 5 9.500-11" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
  redo:'<path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>'};
 const ico=n=>`<svg class="ph-ico" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
 const DECOR=`<svg class="ph-fond" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true"><rect width="800" height="450" fill="#CFEBFA"/><path d="M0 190Q140 90 300 170T620 140T800 180V450H0Z" fill="#BFE3AE"/><path d="M0 250Q200 190 420 235T800 215V450H0Z" fill="#A5D691"/><path d="M0 345Q260 300 520 335T800 320V450H0Z" fill="#8FCB7C"/></svg><svg class="ph-ciel" viewBox="0 0 800 120" aria-hidden="true"><circle cx="716" cy="58" r="34" fill="#FFD166"/><g fill="#fff"><path d="M96 78a20 20 0 0 1 6-39a28 28 0 0 1 52-4a22 22 0 0 1 26 43z"/><path d="M470 58a14 14 0 0 1 4-27a20 20 0 0 1 37-3a16 16 0 0 1 18 30z"/></g></svg>`;
 const OISEAU=(c,f)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M4 106H116" stroke="#8A5A3A" stroke-width="8" stroke-linecap="round"/><path d="M52 92v13M68 92v13" stroke="#E08A2E" stroke-width="4" stroke-linecap="round"/><g class="ph-corps" stroke="#6B3E26" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M34 74L8 88L38 90Z" fill="${f}"/><ellipse cx="60" cy="66" rx="33" ry="30" fill="${c}"/><circle cx="74" cy="38" r="22" fill="${c}"/><path d="M70 17q-2-10-10-12q2 8 4 13" fill="${f}"/><path d="M34 60q20-8 34 6q-8 20-34 12Z" fill="${f}"/><path class="ph-haut-bec" d="M93 32L114 40L93 43Z" fill="#F6A623"/><path class="ph-bas-bec" d="M93 43L108 42L93 49Z" fill="#E08A2E"/></g><circle cx="80" cy="34" r="4" fill="#3A2417"/><circle cx="81.500" cy="32.500" r="1.400" fill="#fff"/></svg>`;
 const COUL=[['#7CC4E8','#3A8FC2'],['#FFD166','#E8A33D'],['#F29C8E','#C8553D']];
 let num=0;const nom=m=>/([a-z]+)\.mp3/.exec(m.audio)[1];
 /* dessin du site sans son fond ; les identifiants internes sont rendus uniques */
 const dessin=m=>{const d=document.createElement('div');d.innerHTML=m.svg;const s=d.querySelector('svg');(MEMO_SANS[nom(m)]||[]).map(p=>p.split('.').reduce((e,i)=>e&&e.children[+i],s)).forEach(e=>e&&e.remove());
  const u='ph'+(++num)+'-';return `<svg class="ph-dessin" viewBox="0 0 ${nom(m)=='thalab'?306:240} 200" aria-hidden="true">${s.innerHTML.replace(/id="([^"]+)"/g,`id="${u}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${u}$1)`)}</svg>`};
 const hasard=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const FIXE=mots.findIndex(m=>nom(m)=='bayt'),POSE=mots.findIndex(m=>nom(m)=='tamr');
 let temps=1,file=[],faits=[],choix=[],pris=null,err=0,bloque=true,places=[],vivant=true,A=null,minuteurs=[],ctx=null;
 const $=q=>el.querySelector(q),$$=q=>[...el.querySelectorAll(q)],msg=(t,oui)=>{const m=$('.ph-msg');m.textContent=t.replace(/ ([!?:])/g,'\u00A0$1');m.classList.toggle('oui',!!oui)};
 const dans=(f,ms)=>{minuteurs.push(setTimeout(()=>{if(vivant)f()},ms))},stop=()=>{minuteurs.forEach(clearTimeout);minuteurs=[]},tais=()=>{if(A){A.onended=null;A.pause();A=null}};
 const joue=(u,f)=>{tais();if(!u){f&&dans(f,300);return}const a=A=new Audio(u);let fait=false;const g=()=>{if(!fait&&vivant&&A===a){fait=true;A=null;f&&f()}};a.onended=g;a.play().catch(()=>dans(g,900))};
 const bouge=(e,k)=>{e.classList.remove(k);void e.getBoundingClientRect();e.classList.add(k)};
 /* le « clic » de l'appareil : deux petits bruits secs */
 const declic=()=>{try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();[0,.09].forEach(t=>{const n=ctx.createBuffer(1,900,ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<900;i++)d[i]=(Math.random()*2-1)*(1-i/900)**3*.35;const s=ctx.createBufferSource();s.buffer=n;s.connect(ctx.destination);s.start(ctx.currentTime+t)})}catch(e){}};
 const photo=(i,mot)=>`<span class="ph-photo"><span class="ph-vue">${dessin(mots[i])}</span><span class="ph-mot ar" lang="ar">${mot?html(mots[i].ar):''}</span></span>`;
 const tete=()=>`<div class="ph-tete">${(temps==1?consigne:consigne2)?`<button type="button" class="ph-spk" data-ph="consigne" aria-label="Écouter la consigne">${ico('son')}</button>`:''}<h2>Le petit photographe</h2></div>`;
 const pellicule=()=>`<div class="ph-film" aria-hidden="true">${mots.map((_,k)=>`<span class="ph-case">${faits[k]!=null?photo(faits[k],temps>1&&k<faits.length-file.length):ico('photo')}</span>`).join('')}</div>`;
 function debut(){stop();tais();temps=1;file=hasard(mots.map((_,i)=>i));faits=[];err=0;bloque=true;places=hasard([1,2,3,4]);
  el.innerHTML=`<div class="ph">${tete()}<div class="ph-carte"><div class="ph-haut"><button type="button" class="ph-spk ph-appel" data-ph="appel" aria-label="Réécouter le mot">${ico('son')}</button><p class="ph-msg" aria-live="polite">Écoute le nom, puis prends la bonne photo.</p></div>
  <div class="ph-scene">${DECOR}${mots.map((m,i)=>`<button type="button" class="ph-sujet${i==FIXE?' maison':i==POSE?'':' marche'}" data-i="${i}" aria-label="${m.fr}">${dessin(m)}<span class="ph-viseur"></span></button>`).join('')}<span class="ph-flash"></span></div>${pellicule()}</div></div>`;promene()}
 /* la maison et les dattes restent en place, les animaux changent de place entre deux photos */
 function promene(){const an=mots.map((_,i)=>i).filter(i=>i!=FIXE&&i!=POSE),l=places.slice(1),n=hasard(l);places=[places[0],...n];
  $$('.ph-sujet').forEach(b=>{const i=+b.dataset.i,p=i==FIXE?0:i==POSE?places[0]:places[1+an.indexOf(i)];b.dataset.p=p})}
 const demande=()=>{bloque=false;const b=$('.ph-appel');if(b)bouge(b,'parle');joue(mots[file[0]].audio)};
 function prend(i,b){if(bloque)return;bloque=true;$$('.aide').forEach(x=>x.classList.remove('aide'));tais();bouge(b,'vise');
  if(i!=file[0]){err++;b.classList.add('non');msg('Ce n\'est pas la bonne photo. Écoute encore.');dans(()=>joue(essaie,()=>{b.classList.remove('vise','non');if(err>1)$(`.ph-sujet[data-i="${file[0]}"]`).classList.add('aide');demande()}),350);return}
  file.shift();faits.push(i);err=0;declic();bouge($('.ph-flash'),'eclair');msg(['Clic ! Bien joué !','Clic ! Bravo !','Clic ! Belle photo !'][faits.length%3],true);
  dans(()=>{const c=$$('.ph-case')[faits.length-1];c.innerHTML=photo(i);bouge(c,'neuf')},350);
  dans(()=>joue(mots[i].audio,()=>dans(()=>{b.classList.remove('vise');if(file.length){promene();msg('Écoute, et prends la photo suivante.');dans(demande,1300)}else album()},500)),500)}
 function album(){stop();temps=2;file=[...faits];pris=null;err=0;question(true)}
 function question(premier){const i=file[0];bloque=false;pris=null;choix=hasard([i,...hasard(mots.map((_,k)=>k).filter(k=>k!=i)).slice(0,2)]);
  el.innerHTML=`<div class="ph t2">${tete()}<div class="ph-carte"><div class="ph-haut"><p class="ph-msg" aria-live="polite">${premier?'Voici tes photos ! ':''}Quel oiseau dit le bon nom${'\u00A0'}?</p></div>
  <div class="ph-album"><div class="ph-grande">${photo(i)}</div><div class="ph-oiseaux">${choix.map((k,n)=>`<button type="button" class="ph-oiseau" data-o="${n}" aria-pressed="false" aria-label="Oiseau ${n+1}">${OISEAU(...COUL[n])}<span class="ph-rond">${ico('son')}</span></button>`).join('')}</div>
  <button type="button" class="btn ph-ok" data-ph="ok" disabled>${ico('oui')} C'est son nom !</button></div>${pellicule()}</div></div>`;
  if(premier&&consigne2&&dire)dans(()=>{if(!A)joue(consigne2)},350)}
 function ecoute(n,b){if(bloque)return;pris=n;$$('.ph-oiseau').forEach(x=>{x.setAttribute('aria-pressed',x==b);x.classList.remove('parle')});bouge(b,'parle');joue(mots[choix[n]].audio,()=>b.classList.remove('parle'));$('.ph-ok').disabled=false}
 function valide(){if(bloque||pris==null)return;const b=$(`.ph-oiseau[data-o="${pris}"]`);bloque=true;$('.ph-ok').disabled=true;
  if(choix[pris]!=file[0]){err++;pris=null;b.classList.remove('parle');b.classList.add('non');b.setAttribute('aria-pressed','false');b.disabled=true;msg('Non, ce n\'est pas son nom. Écoute les autres.');joue(essaie,()=>{bloque=false});return}
  const i=file.shift();b.classList.add('oui');$('.ph-grande').innerHTML=photo(i,true);bouge($('.ph-grande'),'neuf');msg(['Oui, c\'est son nom !','Bravo !','Super !'][file.length%3],true);
  joue(mots[i].audio,()=>dans(()=>file.length?question():bravo(),900))}
 function bravo(){temps=3;bloque=false;el.innerHTML=`<div class="ph t3">${tete()}<div class="ph-carte"><div class="ph-haut"><p class="ph-msg oui" aria-live="polite">Bravo ! Ton album est fini.</p></div><div class="ph-fini">${faits.map(i=>`<button type="button" class="ph-page" data-r="${i}" aria-label="Écoute le mot : ${mots[i].fr}">${photo(i,true)}</button>`).join('')}</div><div class="ph-bas"><button type="button" class="btn alt" data-ph="rejouer">${ico('redo')} Rejouer</button></div></div></div>`;if(fin)fin()}
 const clic=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.ph;
  if(a=='consigne'){if(!bloque)joue(temps==1?consigne:consigne2)}else if(a=='appel'){if(!bloque)demande()}else if(a=='ok')valide();else if(a=='rejouer'){debut();dans(demande,900)}
  else if(b.dataset.i)prend(+b.dataset.i,b);else if(b.dataset.o)ecoute(+b.dataset.o,b);else if(b.dataset.r){bouge(b,'parle');joue(mots[+b.dataset.r].audio)}};
 el.addEventListener('click',clic);debut();dans(()=>{if(consigne&&dire)joue(consigne,()=>dans(demande,400));else demande()},consigne&&dire?350:900);
 return{arrete(){vivant=false;stop();tais();if(ctx)ctx.close().catch(()=>{});el.removeEventListener('click',clic)},etat:()=>({temps,cible:file[0],faits:[...faits],choix:[...choix],err,bloque,reste:file.length})}}
