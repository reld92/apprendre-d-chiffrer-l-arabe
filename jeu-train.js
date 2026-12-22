/* Jeu « Le petit train » : un parcours de gare en gare. À chaque gare, l'enfant entend une suite de sons
   et met les lettres dans les wagons, de droite à gauche. Il touche le bouton vert : si le train est bien chargé, il repart.
   Rien n'est jugé avant le bouton vert ; une lettre posée se touche pour être enlevée.
   JeuTrain(el, {lettres:[{ar,nom,audio}], sons:{essaie,consigne}, gares:[2,2,3,3,3,3], fin}) ; retourne {arrete()}
   Une lettre se glisse sur un wagon, ou se touche (elle va dans le prochain wagon vide). Aucune voix de synthèse. */
function JeuTrain(el,{lettres,sons={},gares=[2,2,3,3,3,3],fin}={}){
 const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,BR='#6B3E26';
 const COUL=['#3DB489','#F4823A','#9B6BD3','#3D8FD1'],RAIL=262,PAS=76; // RAIL : hauteur des roues ; PAS : longueur d'un wagon
 const GO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10.500 -6.500z" fill="#fff" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>'; // « j'ai fini », sans mot à lire ; pas de coche, elle veut dire « c'est juste »
 const ENCORE='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M39.500 17A17.500 17.500 0 1 0 41.500 24" fill="none" stroke="#6B3E26" stroke-width="4" stroke-linecap="round"/><path d="M42.500 7.500V18.500H31.500z" fill="#6B3E26" stroke="#6B3E26" stroke-width="2" stroke-linejoin="round"/><path d="M14 20.500h5l6.500-5v17l-6.500-5h-5z" fill="#6B3E26"/><path d="M29.500 20a5.500 5.500 0 0 1 0 8" fill="none" stroke="#6B3E26" stroke-width="2.800" stroke-linecap="round"/></svg>'; // haut-parleur dans une flèche qui tourne : réécouter
 const HP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#6B3E26"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#6B3E26" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
 const roue=(x,r)=>`<g transform="translate(${x} ${-r})"><g class="jt-roue"><circle r="${r}" fill="#FFF6E9" stroke="${BR}" stroke-width="4"/><path d="M${-r} 0H${r}M0 ${-r}V${r}" stroke="${BR}" stroke-width="2.5"/></g></g>`;
 /* la locomotive est à droite : le premier wagon à lire est juste derrière elle */
 const loco=`<g class="jt-loco" stroke="${BR}" stroke-width="3" stroke-linejoin="round"><path d="M62 -60h14v-24h-14z" fill="#FFD166"/><path d="M57 -84h24l-4 -9h-16z" fill="#FFD166"/><rect x="30" y="-60" width="58" height="42" rx="12" fill="#E63973"/><path d="M50 -60v42" fill="none"/><rect x="4" y="-86" width="34" height="68" rx="5" fill="#E63973"/><rect x="11" y="-76" width="20" height="22" rx="4" fill="#BFE6F5"/><path d="M-1 -86h44l-5 -9h-34z" fill="#FFD166"/><path d="M84 -24l18 16h-22z" fill="#FFD166"/></g>${roue(20,12)}${roue(48,12)}${roue(74,9)}`;
 const wagon=i=>{const c=-38-PAS*i;return `<g class="jt-w" data-w="${i}"><path d="M${c+30} -20H${c+44}" stroke="${BR}" stroke-width="5" stroke-linecap="round"/><g class="jt-saute"><rect x="${c-33}" y="-94" width="66" height="78" rx="9" fill="${COUL[i%4]}" stroke="${BR}" stroke-width="3"/><rect class="jt-case" x="${c-27}" y="-88" width="54" height="66" rx="6"/><text class="jt-t" x="${c}" y="-42" direction="rtl" lang="ar"></text></g>${roue(c-18,9)}${roue(c+18,9)}</g>`};
 const arbre=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-16" stroke="${BR}" stroke-width="5" stroke-linecap="round"/><path d="M0 -54L17 -14H-17Z" fill="#4FA66B" stroke="${BR}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
 const nuage=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-30 10a12 12 0 0 1 2 -24a17 17 0 0 1 32 -4a13 13 0 0 1 22 14a8 8 0 0 1 0 14z" fill="#fff" opacity=".85"/>`;
 /* la carte : la voie serpente du bas vers le haut */
 const VOIE='M352 262H100C28 262 28 172 100 172H300C372 172 372 82 300 82H64';
 const maison=(k)=>`<g stroke="${BR}" stroke-width="2.5" stroke-linejoin="round"><rect x="-13" y="-20" width="26" height="20" fill="#FFF6E9"/><path d="M-18 -19L0 -36L18 -19Z" fill="${COUL[k%4]}"/><path d="M-4 0V-11H4V0" fill="${BR}"/></g>`;
 el.innerHTML=`<div class="jt"><div class="jt-tete">${sons.consigne?`<button class="jt-spk" aria-label="Écouter la consigne">${HP}</button>`:''}</div>
 <div class="jt-scene"><svg viewBox="0 0 400 300" aria-hidden="true">
  <g class="jt-gare" style="display:none"><rect x="-900" y="-300" width="2200" height="900" fill="#BFE6F5"/>${nuage(70,48,1)}${nuage(300,34,.8)}${nuage(-160,60,1.1)}${nuage(560,54,1)}
   <path d="M-900 220Q-500 150 -160 206T160 196T480 204T900 190T1300 206V600H-900Z" fill="#A9DBA0"/><path d="M-900 252H1300V600H-900Z" fill="#8CCB86"/>${arbre(-90,226,1.1)}${arbre(-200,232,.9)}${arbre(470,228,1)}${arbre(560,234,1.2)}
   <path d="M-900 ${RAIL+7}H1300" stroke="#A9744F" stroke-width="10" stroke-dasharray="8 12"/><path d="M-900 ${RAIL+2}H1300" stroke="${BR}" stroke-width="4"/>
   <g class="jt-fumee"></g><g class="jt-train"></g></g>
  <g class="jt-carte"><rect x="-900" y="-300" width="2200" height="900" fill="#A9DBA0"/><ellipse cx="196" cy="126" rx="62" ry="17" fill="#8ECAE6" stroke="#fff" stroke-width="3"/><path d="M168 126q8 -5 16 0t16 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
   ${arbre(120,232,.62)}${arbre(262,234,.7)}${arbre(284,232,.55)}${arbre(20,60,.7)}${arbre(384,60,.8)}${arbre(-70,200,1)}${arbre(-120,120,.9)}${arbre(470,230,1)}${arbre(520,120,.9)}${arbre(-30,290,.8)}
   <path d="${VOIE}" fill="none" stroke="#A9744F" stroke-width="18" stroke-dasharray="4 7"/><path class="jt-voie" d="${VOIE}" fill="none" stroke="${BR}" stroke-width="9"/><path d="${VOIE}" fill="none" stroke="#A9DBA0" stroke-width="4"/>
   <g class="jt-gares"></g><g class="jt-fete"></g><g class="jt-petit">
    <g class="jt-sens"><g transform="translate(-6 5) scale(.4)">${loco}<g transform="translate(-2 0)">${wagon(0).replace('data-w="0"','').replace('jt-w','')}</g></g></g></g></g>
 </svg><div class="jt-voile"><button class="jt-btn">Jouer</button></div></div>
 <div class="jt-bac">${lettres.map((l,i)=>`<button class="jt-l ar" lang="ar" data-l="${i}" aria-label="La lettre ${l.nom}">${l.ar}</button>`).join('')}</div>
 <div class="jt-bas"><button class="jt-rep" disabled aria-label="Répète">${ENCORE}</button><button class="jt-ok" disabled aria-label="J'ai fini">${GO}</button></div><p class="jt-msg" aria-live="polite"></p><p class="jt-cons"><b>Consigne\u00a0:</b> Écoute, puis mets les lettres dans les wagons, en commençant par la droite. Pour enlever une lettre, touche son wagon. <span><i class="jt-re">${ENCORE}</i> réécouter</span> <span><i class="jt-go">${GO}</i> j'ai fini</span></p></div>`;
 const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)],jt=$('.jt'),train=$('.jt-train'),petit=$('.jt-petit'),voie=$('.jt-voie'),msg=$('.jt-msg'),voile=$('.jt-voile'),btn=$('.jt-btn'),rep=$('.jt-rep'),ok=$('.jt-ok'),LV=voie.getTotalLength();
 let etat='arret',g=0,suite=[],mis=[],rate=0,mort=false,lecture=0,tire=null,expliquee=false,X=0,E=1; // etat : arret, carte, arrive, attend, verifie

 /* ---- sons ---- */
 let voix=null,ctx=null;
 const mins=new Set();const dans=(ms,f)=>{const t=setTimeout(()=>{mins.delete(t);if(!mort)f()},ms);mins.add(t);return t};
 function tais(){lecture++;if(voix){voix.onended=null;voix.pause();voix=null}$$('.jt-w.dit').forEach(w=>w.classList.remove('dit'));jt.classList.remove('parle')}
 function dis(src,apres){if(voix){voix.onended=null;voix.pause()}if(!src){apres&&apres();return}
  const a=voix=new Audio(src);let fait=0;const f=()=>{if(!fait&&voix===a&&!mort){fait=1;apres&&apres()}};a.onended=f;a.play().catch(()=>dans(500,f))}
 function bruit(f1,f2,d,vol=.12,retard=0){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state=='suspended')ctx.resume();
  const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+retard;o.type='sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(vol,t+.03);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+d)}catch(e){}}
 const siffle=()=>{for(const r of[0,.28]){bruit(880,920,r?.5:.2,.08,r);bruit(1108,1150,r?.5:.2,.06,r)}},teuf=n=>{for(let i=0;i<n;i++)bruit(120,60,.12,.12,i*.2)};
 /* dit toute la suite ; le wagon concerné saute en même temps, de droite à gauche */
 function ditSuite(apres){tais();const id=lecture;jt.classList.add('parle');const pas=i=>{if(id!==lecture)return;$$('.jt-w').forEach((w,k)=>w.classList.toggle('dit',k==i));
   if(i>=suite.length){jt.classList.remove('parle');apres&&apres();return}
   dis(lettres[suite[i]].audio,()=>id===lecture&&dans(180,()=>pas(i+1)))};pas(0)}

 /* ---- mouvements ---- */
 function anime(ms,pas,apres){const t0=performance.now();ms=calme?Math.min(ms,200):ms;const f=t=>{if(mort)return;const u=Math.min(1,Math.max(0,(t-t0)/ms));pas(u);u<1?requestAnimationFrame(f):apres&&apres()};requestAnimationFrame(f)}
 const doux=u=>u*u*(3-2*u);
 const place=x=>train.setAttribute('transform',`translate(${x.toFixed(1)} ${RAIL}) scale(${E})`);
 function roule(de,a,ms,apres,f=doux){jt.classList.add('roule');let n=0;teuf(Math.round(ms/200));
  anime(ms,u=>{const x=de+(a-de)*f(u);place(x);if(!calme&&u*8>n){n++;const p=document.createElementNS('http://www.w3.org/2000/svg','circle');p.setAttribute('cx',x+69*E);p.setAttribute('cy',RAIL-100*E);p.setAttribute('r',9);p.setAttribute('fill','#fff');p.setAttribute('class','jt-bouffee');$('.jt-fumee').append(p);dans(1100,()=>p.remove())}},()=>{jt.classList.remove('roule');apres&&apres()})}

 /* ---- la carte ---- */
 const gare=k=>voie.getPointAtLength(LV*(.03+k*.94/gares.length));
 function poseGares(){$('.jt-gares').innerHTML=gares.map((_,k)=>{const p=gare(k),f=k<g;return `<g transform="translate(${p.x} ${p.y-13})">${maison(k)}</g><g transform="translate(${p.x} ${p.y+1})"><circle r="10" fill="${f?'#2E9E5B':k==g?'#FFD166':'#fff'}" stroke="${BR}" stroke-width="2.5"/>${f?'<path d="M-4.500 .5l3 3.500l6 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':`<text y="4.500" text-anchor="middle" font-size="12" font-weight="700" fill="${BR}" font-family="Andika,Arial">${k+1}</text>`}</g>`}).join('')
   +(p=>`<g transform="translate(${p.x} ${p.y-10})" stroke="${BR}" stroke-width="2.5" stroke-linejoin="round"><path d="M-22 0V-34h8v6h7v-6h14v6h7v-6h8V0Z" fill="#FFD166"/><path d="M-6 0V-12a6 6 0 0 1 12 0V0Z" fill="${BR}"/><path d="M0 -34V-58" fill="none"/><path d="M0 -58l16 6l-16 6z" fill="#E63973"/></g>`)(gare(gares.length))}
 function posePetit(d){const p=voie.getPointAtLength(d),q=voie.getPointAtLength(Math.min(LV,d+2)),r=voie.getPointAtLength(Math.max(0,d-2)),dx=q.x-r.x;
  petit.setAttribute('transform',`translate(${p.x} ${p.y})`);if(Math.abs(dx)>.4)$('.jt-sens').setAttribute('transform',dx<0?'scale(-1 1)':'')}
 const vue=carte=>{$('.jt-carte').style.display=carte?'':'none';$('.jt-gare').style.display=carte?'none':'';jt.classList.toggle('carte',carte)};
 const D=k=>LV*(.03+k*.94/gares.length);
 function voyage(de,a,apres){etat='carte';ok.disabled=true;vue(true);poseGares();rep.disabled=true;posePetit(D(de));teuf(7);jt.classList.add('roule');
  dans(300,()=>anime(1200,u=>posePetit(D(de)+(D(a)-D(de))*doux(u)),()=>{jt.classList.remove('roule');dans(200,apres)}))}

 /* ---- une gare ---- */
 function tirer(n){let s;do{const p=lettres.map((_,i)=>i);for(let i=p.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]]}s=p.slice(0,n)}while(s.join()==suite.join()||s.every((x,i)=>!i||x==s[i-1]+1));return s} // jamais dans l'ordre du bac
 function arrive(){vue(false);etat='arrive';rate=0;suite=tirer(gares[g]);mis=suite.map(()=>null);msg.textContent='';msg.classList.remove('oui');
  const n=suite.length;E=Math.min(1.45,384/(106+PAS*n));X=200-E*(102-PAS*n-4)/2;
  train.innerHTML=loco+suite.map((_,i)=>wagon(i)).join('');dessine();
  roule(X-700,X,1100,()=>{rep.disabled=false;etat='attend';dessine();if(sons.consigne&&!expliquee){expliquee=true;tais();dis(sons.consigne,()=>dans(300,()=>etat=='attend'&&ditSuite()))}else{expliquee=true;ditSuite()}},u=>1-(1-u)**3)}
 function dessine(){ok.disabled=etat!='attend'||mis.includes(null);const v=etat=='attend'?mis.indexOf(null):-1;$$('.jt-train .jt-w').forEach((w,i)=>{const t=w.querySelector('.jt-t'),aide=rate>=2&&mis[i]==null;
   t.textContent=mis[i]!=null?lettres[mis[i]].ar:aide?lettres[suite[i]].ar:'';t.classList.toggle('aide',aide);w.classList.toggle('vide',i==v);w.classList.toggle('plein',mis[i]!=null)})}
 function met(l,i){if(etat!='attend')return;if(i==null||mis[i]!=null)i=mis.indexOf(null);if(i<0)return;
  mis[i]=l;bruit(420,240,.12,.16);msg.textContent='';if(!jt.classList.contains('parle')){tais();dis(lettres[l].audio)}
  dessine()}
 function fini(){if(etat!='attend'||mis.includes(null)||tire)return;etat='verifie';dessine();tais();verifie()}
 function enleve(i){if(etat!='attend'||mis[i]==null)return;mis[i]=null;msg.textContent='';bruit(240,420,.12,.12);dessine()}
 function verifie(){const faux=mis.map((x,i)=>x!==suite[i]?i:-1).filter(i=>i>=0);
  if(!faux.length){msg.classList.add('oui');msg.textContent=['Bravo !','Super !','Oui, bien joué !'][g%3];train.classList.add('juste');
   ditSuite(()=>{siffle();dans(700,()=>roule(X,X+800,1000,()=>{train.classList.remove('juste');g++;msg.textContent='';voyage(g-1,g,()=>g<gares.length?arrive():final())},u=>u*u))});return}
  rate++;bruit(240,90,.25,.2);msg.classList.remove('oui');msg.textContent='Essaie encore\u00a0!';
  faux.forEach(i=>{const w=$$('.jt-train .jt-w')[i];w.classList.add('non');dans(600,()=>w.classList.remove('non'))});
  dans(600,()=>{faux.forEach(i=>mis[i]=null);etat='attend';dessine();tais();dis(sons.essaie,()=>dans(250,()=>etat=='attend'&&ditSuite()))})}
 function depart(){g=0;$('.jt-fete').innerHTML='';voile.hidden=true;etat='carte';siffle();poseGares();posePetit(D(0));dans(calme?200:1100,arrive)}
 function final(){etat='arret';poseGares();msg.classList.add('oui');msg.textContent='Bravo ! Le train est arrivé.';siffle();[0,150,300].forEach((t,i)=>bruit(440+i*130,560+i*130,.25,.12,.8+t/1000));
  $('.jt-fete').innerHTML=calme?'':Array.from({length:26},(_,i)=>`<rect class="jt-conf" x="${8+i*15}" y="-20" width="9" height="13" rx="2" fill="${[...COUL,'#E63973','#FFD166'][i%6]}" style="animation-delay:${(i*137)%900}ms"/>`).join('');
  btn.textContent='Rejouer';voile.classList.add('fin');dans(1500,()=>{voile.hidden=false});fin&&dans(1500,fin)}

 /* ---- gestes ---- */
 const sousDoigt=(x,y)=>{let b=null,m=1e9;$$('.jt-train .jt-w').forEach((w,i)=>{const r=w.getBoundingClientRect();if(x>r.left-14&&x<r.right+14&&y>r.top-40&&y<r.bottom+30&&mis[i]==null){const d=Math.abs(x-(r.left+r.right)/2);if(d<m){m=d;b=i}}});return b};
 const vise=i=>$$('.jt-train .jt-w').forEach((w,k)=>w.classList.toggle('vise',k===i));
 function lache(){if(tire){tire.f&&tire.f.remove();tire.b.classList.remove('part');tire=null;vise(null)}}
 $('.jt-bac').addEventListener('pointerdown',e=>{const b=e.target.closest('.jt-l');if(!b||tire||e.button>0||etat!='attend')return;e.preventDefault();tire={id:e.pointerId,b,x:e.clientX,y:e.clientY,f:null};try{b.setPointerCapture(e.pointerId)}catch(_){}});
 $('.jt-bac').addEventListener('pointermove',e=>{const t=tire;if(!t||e.pointerId!==t.id)return;const dx=e.clientX-t.x,dy=e.clientY-t.y;
  if(!t.f){if(Math.hypot(dx,dy)<8)return;const r=t.b.getBoundingClientRect();t.f=t.b.cloneNode(true);t.f.classList.add('jt-vol');t.f.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;jt.append(t.f);t.b.classList.add('part')}
  t.f.style.transform=`translate(${dx}px,${dy}px) scale(1.06)`;vise(sousDoigt(e.clientX,e.clientY))});
 $('.jt-bac').addEventListener('pointerup',e=>{const t=tire;if(!t||e.pointerId!==t.id)return;const l=+t.b.dataset.l,i=t.f?sousDoigt(e.clientX,e.clientY):null,pose=!t.f||i!=null;lache();if(pose)met(l,i)});
 $('.jt-bac').addEventListener('pointercancel',lache);
 $('.jt-bac').addEventListener('click',e=>{const b=e.target.closest('.jt-l');if(b&&e.detail===0)met(+b.dataset.l)}); // clavier
 train.addEventListener('click',e=>{const w=e.target.closest('.jt-w');if(w)enleve(+w.dataset.w)});
 ok.addEventListener('click',fini);
 rep.addEventListener('click',()=>{if(etat=='attend')ditSuite()});
 if(sons.consigne)$('.jt-spk').addEventListener('click',()=>{if(etat=='attend'||etat=='arret'){tais();dis(sons.consigne)}});
 btn.addEventListener('click',depart);
 vue(true);poseGares();posePetit(D(0));
 return{arrete(){mort=true;mins.forEach(clearTimeout);tais();lache();el.innerHTML=''},etat:()=>({etat,g,suite:suite.slice(),mis:mis.slice(),rate})}}
