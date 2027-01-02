(async()=>{
const Notice_=function(t){document.body.createDiv({cls:'notice',text:t})};
const $=s=>document.querySelector(s),C=Cervo,P=await C.boot(),nav=$('#nav');
[['home','Início'],['habits','Hábitos'],['tasks','Tarefas'],['agenda','Agenda'],['study','Estudos'],['subjects','Matérias'],['reading','Leitura'],['watch','Filmes e séries'],['music','Álbuns'],['rewards','Recompensas']]
.forEach(([k,t])=>nav.createEl('button',{text:t}).onclick=e=>{nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target));P.openPage(k)});
$('.tools').prepend(Object.assign(createEl('button'),{textContent:'Conectar sincronização',onclick(){
 const repo=prompt('Repositório:','deerdiaryyyy/cervo-dados');if(!repo)return;
 const token=prompt('Cole a chave de acesso:');if(!token)return;
 localStorage.removeItem('cervo-sync-base');localStorage.setItem('cervo-sync',JSON.stringify({repo:repo.trim(),token:token.trim()}));
 const s=C.commands.find(c=>c.id==='sync-now');s?s.callback():alert('Envie também o main.js novo para o site.')}}));
/* botão ☰: em telas largas esconde/mostra o menu marrom (e lembra a escolha) */
document.head.createEl('style',{text:'@media(min-width:761px){#burger{display:block;position:fixed;top:20px;left:28px;z-index:40}aside{padding-top:58px}body.sem-menu aside{display:none}body.sem-menu #burger{left:14px}body.sem-menu #bar{padding-left:52px}body.sem-menu #main .markdown-preview-view{max-width:none}}'});
const largo=matchMedia('(min-width:761px)');
try{document.body.classList.toggle('sem-menu',localStorage.getItem('cervo-sem-menu')==='1')}catch{}
$('#burger').onclick=()=>{if(!largo.matches)return document.body.classList.toggle('menu');
 const x=document.body.classList.toggle('sem-menu');try{localStorage.setItem('cervo-sem-menu',x?'1':'0')}catch{}};
$('#all').onclick=()=>{const m=new C.Modal;m.setTitle('Todas as ações');C.commands.forEach(c=>m.contentEl.createEl('button',{cls:'suggestion-item',text:c.name}).onclick=()=>{m.close();c.callback?c.callback():c.checkCallback(false)});m.open()};
$('#config').onclick=()=>C.show(el=>{P.tab.containerEl=el;P.tab.display();return{unload(){}}});
const pick=(o,f)=>{const i=createEl('input',{type:'file'});Object.assign(i,o);i.onchange=()=>f([...i.files]);i.click()};
$('#import').onclick=()=>pick({accept:'.json'},async([f])=>{const d=JSON.parse(await f.text());await P.saveData(d.data||d);for(const[p,u]of Object.entries(d.files||{}))await C.put(p,await(await fetch(u)).blob());location.reload()});
const wanted=()=>{const m={};(function walk(v){if(typeof v==='string'){if(/^Cervo[^:]*\/[^/]+\.(png|jpe?g|webp|gif)$/i.test(v))m[v.split('/').pop()]=v}else if(v&&typeof v==='object')Object.values(v).forEach(walk)})(P.settings);return m};
const save=async(path,blob)=>{const a=path.split('/');for(let n=1;n<a.length;n++)await C.put(a.slice(0,n).join('/'),null);await C.put(path,blob)};
$('#photos').textContent='Importar fotos (.zip)';
$('#photos').onclick=()=>pick({accept:'.zip'},async([z])=>{try{
 if(!window.JSZip)await new Promise((ok,no)=>document.head.append(Object.assign(createEl('script'),{src:'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',onload:ok,onerror:no})));
 const zip=await JSZip.loadAsync(z),list=[],base=z.name.normalize('NFC').replace(/\.zip$/i,'').replace(/ ?\(\d+\)$/,''),albums=['Álbum','Photocards','Cartinhas Pokémon'];
 zip.forEach((name,f)=>{if(f.dir||name.includes('__MACOSX')||!/\.(png|jpe?g|webp|gif|avif|svg|md)$/i.test(name))return;
  let p=name.normalize('NFC').split('/');const i=p.findIndex(x=>x==='Cervos'||x==='Cervo');
  if(i>=0)p=p.slice(i);else{const j=p.findIndex(x=>albums.includes(x));if(j>=0)p=['Cervos',...p.slice(j)];else if(albums.includes(base))p=['Cervos',base,...p];else return}
  list.push([p.join('/'),f])});
 if(!list.length)return alert('Não achei imagens que eu reconheça nesse zip.');
 const count=t=>list.filter(x=>x[0].includes('/'+t+'/')).length;
 if(!confirm(list.length+' arquivos. Álbum: '+count('Álbum')+', Photocards: '+count('Photocards')+', Cartinhas: '+count('Cartinhas Pokémon')+'. Importar?'))return;
 navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
 new Notice_('Importando, não feche a página…');
 for(const[path,f]of list){const a=path.split('/');for(let n=1;n<a.length;n++)await C.put(a.slice(0,n).join('/'),null);
  const ext=path.split('.').pop().toLowerCase();await C.put(path,new Blob([await f.async('arraybuffer')],{type:ext==='md'?'text/markdown':ext==='svg'?'image/svg+xml':'image/'+ext.replace('jpg','jpeg')}))}
 alert('Pronto! '+list.length+' arquivos importados.');location.reload()}catch(e){alert('Não consegui importar: '+e.message)}});
$('#backup').onclick=async()=>{const files={};for(const f of P.app.vault.getFiles())files[f.path]=await new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result);x.readAsDataURL(f.blob)});C.download('cervo-backup.json',JSON.stringify({data:P.settings,files}))};
window.inPluginUi=n=>!n.parentElement.closest('select');
if(P.settings.iosEmoji)emojify(P,document.body);
nav.querySelector('button').click();
'serviceWorker'in navigator&&navigator.serviceWorker.register('sw.js');
})();

/* ===== cara de site: ícones, barra superior e ajustes ===== */
(function dress(){
 const nav=document.querySelector('#nav');
 if(!nav||!nav.children.length||!Cervo.plugin)return setTimeout(dress,100);
 const P=Cervo.plugin,icons=['home','sprout','check-square','calendar','book-open','graduation-cap','library','film','disc','gift'];
 [...nav.children].forEach((b,i)=>{const label=b.textContent;b.textContent='';b.createEl('i',{attr:{'data-lucide':icons[i]}});b.createSpan({text:label});
  b.onclick=()=>{[...nav.children].forEach(x=>x.classList.toggle('on',x===b));P.openPage(['home','habits','tasks','agenda','study','subjects','reading','watch','music','rewards'][i]);document.querySelector('#bar h2').textContent=label}});
 const main=document.querySelector('#main'),stage=createDiv('stage');main.before(stage);
 const bar=stage.createDiv({attr:{id:'bar'}});stage.append(main);
 const t=bar.createDiv();t.createEl('h2',{text:'Início'});t.createEl('small',{text:new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})});
 const act=bar.createDiv('quick');
 [['plus','Tarefa',()=>P.openTaskModal(null,{})],['calendar-plus','Compromisso',()=>P.openTaskModal(null,{kind:'event',time:'09:00'})],['sprout','Hábito',()=>{const c=Cervo.commands.find(c=>c.name==='Novo hábito');c.callback?c.callback():c.checkCallback(false)}],['smile','Humor',()=>P.openMoodModal(new Date().toLocaleDateString('sv'))]]
 .forEach(([ic,label,go])=>{const b=act.createEl('button');b.createEl('i',{attr:{'data-lucide':ic}});b.createSpan({text:label});b.onclick=go});
 const tools=document.querySelector('.tools'),box=createDiv('settings-box');[...tools.querySelectorAll('button')].forEach(b=>box.append(b));
 const gear=tools.createEl('button');gear.createEl('i',{attr:{'data-lucide':'settings'}});gear.createSpan({text:'Ajustes'});
 gear.onclick=()=>{const m=new Cervo.Modal;m.setTitle('Ajustes');m.contentEl.append(box);box.onclick=()=>m.close();m.open()};
 lucide.createIcons();
})();

/* ===== journal, finanças e challenges ===== */
(function extra(){
 const nav=document.querySelector('#nav'),h=document.querySelector('#bar h2');
 if(!h)return setTimeout(extra,150);
 const P=Cervo.plugin,iso=d=>d.toLocaleDateString('sv'),money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const tab=(icon,label,draw)=>{const b=nav.createEl('button');b.createEl('i',{attr:{'data-lucide':icon}});b.createSpan({text:label});
  b.onclick=()=>{[...nav.children].forEach(x=>x.classList.toggle('on',x===b));h.textContent=label;Cervo.show(el=>{const page=el.createDiv('pg');const redraw=()=>{page.empty();draw(page,redraw);lucide.createIcons()};redraw();return{unload(){}}})}};
 const save=async r=>{await P.saveData(P.settings);r()};

 /* ponte entre o journal e o cervo */
 const jdb=()=>new Promise((ok,no)=>{const q=indexedDB.open('journal2',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
 const jtx=async(mode,fn)=>{const d=await jdb();return new Promise((ok,no)=>{const t=d.transaction('s',mode),q=fn(t.objectStore('s'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=()=>no(t.error)})};
 const focusMap=()=>P.settings.weekFocus=P.settings.weekFocus||{};
 const bridge={
  async load(){const v=await jtx('readonly',s=>s.get('j'));return v?JSON.stringify(v):null},
  save:j=>jtx('readwrite',s=>s.put(JSON.parse(j),'j')),
  day(key){const out=(itemsByDay(P)[key]||[]).map(t=>({type:t.kind==='event'?'event':'task',title:t.title,time:t.time,done:!!t.done,ref:t}));
   const now=iso(new Date());if(key<=now)P.settings.habits.forEach(x=>{const done=P.isDone(x.id,key);if(done||key===now)out.push({type:'task',title:((x.emoji||x.icon||'🌱')+' '+x.name),done,habit:x.id,key})});
   (P.settings.finances||[]).filter(x=>x.date===key&&x.type==='saida').forEach(x=>out.push({type:'bill',title:x.title+' · '+money(x.value),done:!!x.paid,bill:x}));return out},
  add:key=>P.openTaskModal(null,{due:key}),
  edit:it=>{if(it.ref)P.openTaskModal(it.ref)},
  async toggle(it){if(it.habit)await P.toggle(it.habit,it.key);else if(it.bill){it.bill.paid=!it.bill.paid;await P.saveData(P.settings)}else await P.toggleTask(it.ref.id);refresh()},
  getFocus:key=>focusMap()[key],
  async focus(key){const t=prompt('Prioridade do dia:',focusMap()[key]?.t||'');if(t===null)return;if(t.trim())focusMap()[key]={t:t.trim(),d:false};else delete focusMap()[key];await P.saveData(P.settings)},
  async toggleFocus(key){const f=focusMap()[key];if(f){f.d=!f.d;await P.saveData(P.settings)}}
 };
 const refresh=()=>extra.frame?.isConnected&&extra.frame.contentWindow.cervoRefresh?.();
 const saveData=P.saveData.bind(P);P.saveData=async d=>{await saveData(d);refresh()};
 const input=(p,type,ph)=>p.createEl('input',{type,placeholder:ph});

 tab('notebook-pen','Journal',p=>{const f=createEl('iframe',{cls:'journal',attr:{title:'journal',allow:'fullscreen; clipboard-write'}});f.cervo=bridge;extra.frame=f;f.src='journal.html';p.append(f)});

 tab('target','Metas',(p,r)=>P.drawGoals(p,r));
 tab('wallet','Finanças',(p,r)=>{const S=P.settings,all=S.finances=S.finances||[],month=extra.month||(extra.month=iso(new Date()).slice(0,7));
  const list=all.filter(x=>x.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));
  const sum=t=>list.filter(x=>x.type===t).reduce((s,x)=>s+x.value,0),inc=sum('entrada'),out=sum('saida'),fx=S.fixed=S.fixed||[],fix=fx.reduce((a,x)=>a+x.value,0);
  const m=input(p,'month');m.value=month;m.onchange=()=>{extra.month=m.value||month;r()};
  const st=p.createDiv('stats');[['Entradas',inc],['Gastos fixos',fix],['Variáveis',out],['Saldo',inc-fix-out]].forEach(([t,v])=>{const c=st.createDiv('stat');c.createSpan({text:t});c.createEl('b',{text:money(v)})});
  const fb=p.createDiv('box');fb.createEl('h3',{text:'Gastos fixos'});
  [...fx].sort((a,b)=>a.day-b.day).forEach(x=>{const paid=(x.paid||[]).includes(month),l=fb.createDiv('line');l.createSpan({text:`dia ${x.day} · ${x.title}`});l.createEl('b',{text:money(x.value)});
   l.createEl('button',{text:paid?'✓ pago':'marcar pago',cls:paid?'main-btn':''}).onclick=()=>{x.paid=paid?x.paid.filter(m=>m!==month):[...(x.paid||[]),month];save(r)};
   l.createEl('button',{text:'×'}).onclick=e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='apagar?';return}S.fixed=fx.filter(y=>y.id!==x.id);save(r)}});
  const nf=fb.createDiv('row'),ft=input(nf,'text','nome (ex.: internet)'),fv=input(nf,'number','valor'),fd=input(nf,'date');fd.value=iso(new Date());
  nf.createEl('button',{cls:'main-btn',text:'Adicionar fixo'}).onclick=()=>{const v=Math.abs(parseFloat(fv.value));if(!v||!ft.value.trim()||!fd.value)return;fx.push({id:id(),title:ft.value.trim(),value:v,day:+fd.value.slice(8),paid:[]});save(r)};
  p.createEl('h3',{text:'Entradas e gastos variáveis'});
  const f=p.createDiv('box row'),type=f.createEl('select');type.add(new Option('gasto variável','saida'));type.add(new Option('entrada','entrada'));
  const desc=input(f,'text','descrição'),val=input(f,'number','valor'),cat=input(f,'text','categoria'),day=input(f,'date');day.value=iso(new Date());
  f.createEl('button',{cls:'main-btn',text:'Adicionar'}).onclick=()=>{const v=Math.abs(parseFloat(val.value));if(!v||!day.value)return;all.push({id:id(),type:type.value,title:desc.value.trim()||'sem nome',value:v,cat:cat.value.trim()||'outros',date:day.value});extra.month=day.value.slice(0,7);save(r)};
  const cats={};list.filter(x=>x.type==='saida').forEach(x=>cats[x.cat]=(cats[x.cat]||0)+x.value);
  if(out){const box=p.createDiv('box');box.createEl('h3',{text:'Por categoria'});Object.entries(cats).sort((a,b)=>b[1]-a[1]).forEach(([c,v])=>{box.createDiv({cls:'line',text:`${c} · ${money(v)}`});box.createDiv('meter').createDiv().style.width=v/out*100+'%'})}
  const box=p.createDiv('box');box.createEl('h3',{text:'Lançamentos'});if(!list.length)box.createDiv({text:'Nada neste mês.'});
  list.forEach(x=>{const l=box.createDiv('line');l.createSpan({text:`${x.date.slice(8)}/${x.date.slice(5,7)} · ${x.title} (${x.cat})`});l.createEl('b',{text:(x.type==='saida'?'− ':'+ ')+money(x.value)});l.createEl('button',{text:'×'}).onclick=()=>{S.finances=all.filter(y=>y.id!==x.id);save(r)}})});

 tab('trophy','Challenges',(p,r)=>{const S=P.settings,all=S.challenges=S.challenges||[],today=iso(new Date());
  const chips=p.createDiv('row');all.forEach(c=>chips.createEl('button',{text:c.name,cls:c.id===extra.ch?'main-btn':''}).onclick=()=>{extra.ch=c.id;r()});
  const f=p.createDiv('box row'),name=input(f,'text','nome do desafio (ex.: 75 hard)'),days=input(f,'number','dias'),start=input(f,'date');days.value=75;start.value=today;
  f.createEl('button',{cls:'main-btn',text:'Criar desafio'}).onclick=()=>{const n=parseInt(days.value);if(!name.value.trim()||!(n>0&&n<=1000)||!start.value)return;const c={id:id(),name:name.value.trim(),days:n,start:start.value,done:[]};all.push(c);extra.ch=c.id;save(r)};
  const c=all.find(x=>x.id===extra.ch)||all[0];if(!c)return;
  const dates=Array.from({length:c.days},(_,i)=>{const d=new Date(c.start+'T12:00');d.setDate(d.getDate()+i);return d});
  const marks=dates.map(d=>c.done.includes(iso(d)));let best=0,run=0;marks.forEach(m=>{run=m?run+1:0;best=Math.max(best,run)});
  let cur=0,i=dates.filter(d=>iso(d)<=today).length-1;if(i>=0&&!marks[i]&&iso(dates[i])===today)i--;while(i>=0&&marks[i--])cur++;
  const n=marks.filter(Boolean).length,hero=p.createDiv('hero'),panel=hero.createDiv('panel');
  [[Math.round(n/c.days*100)+'%',c.name],[n,'dias feitos'],[cur,'sequência atual'],[best,'maior sequência'],[c.days-n,'dias restantes']].forEach(([v,t])=>{const s=panel.createDiv();s.createEl('b',{text:String(v)});s.createSpan({text:t})});
  const toggle=k=>{c.done=c.done.includes(k)?c.done.filter(x=>x!==k):[...c.done,k];save(r)};
  const now=dates.findIndex(d=>iso(d)===today);if(now>=0)panel.createEl('button',{cls:'main-btn wide',text:marks[now]?`Desfazer dia ${now+1}`:`Completar dia ${now+1}`}).onclick=()=>toggle(today);
  const box=p.createDiv('box');box.createEl('h3',{text:'Calendário do desafio'});const g=box.createDiv('days');
  ['dom','seg','ter','qua','qui','sex','sáb'].forEach(d=>g.createSpan({text:d}));for(let k=0;k<dates[0].getDay();k++)g.createSpan();
  dates.forEach((d,k)=>{const b=g.createEl('button',{cls:(marks[k]?'done ':'')+(iso(d)===today?'today':'')});b.createEl('b',{text:String(k+1)});b.createSpan({text:d.toLocaleDateString('pt-BR',{day:'numeric',month:'short'})});b.createEl('i',{text:marks[k]?'✓':'○'});b.disabled=iso(d)>today;b.onclick=()=>toggle(iso(d))});
  p.createEl('button',{text:'Excluir desafio'}).onclick=e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Toque de novo para excluir';return}S.challenges=all.filter(x=>x.id!==c.id);save(r)}});
 lucide.createIcons();
})();

/* botão + nos blocos de hábitos */
(function plus(){
 const main=document.querySelector('#main');
 const add=()=>main.querySelectorAll('.cz-stat,.cv-hcard-head').forEach(el=>{
  if(el.querySelector('.add-habit')||!/h[áa]bitos (feitos|de hoje)/i.test(el.textContent))return;
  const b=el.createSpan({cls:'add-habit',text:'+',attr:{role:'button','aria-label':'Novo hábito'}});
  b.onclick=e=>{e.stopPropagation();const c=Cervo.commands.find(c=>c.name==='Novo hábito');c.callback?c.callback():c.checkCallback(false)}});
 new MutationObserver(add).observe(main,{childList:true,subtree:true});add();
})();

/* listas com emoji viram botões, para usar os emojis de iPhone */
(function chips(){
 const convert=()=>document.querySelectorAll('select:not([data-chips])').forEach(s=>{
  if(!s.closest('.modal')&&![...s.options].some(o=>/\p{Extended_Pictographic}/u.test(o.textContent)))return;
  s.dataset.chips=1;s.style.display='none';
  const box=createDiv('chips');s.after(box);
  [...s.options].forEach(o=>{const b=box.createEl('button',{text:o.textContent,attr:{type:'button'}});b.classList.toggle('on',o.value===s.value);
   b.onclick=()=>{s.value=o.value;[...box.children].forEach(x=>x.classList.toggle('on',x===b));s.dispatchEvent(new Event('change',{bubbles:true}))}});
 });
 new MutationObserver(()=>queueMicrotask(convert)).observe(document.body,{childList:true,subtree:true});convert();
})();

/* ===== wishlist ===== */
(function wishlist(){
 const nav=document.querySelector('#nav'),h=document.querySelector('#bar h2');
 if(!h||nav.children.length<13)return setTimeout(wishlist,200);
 const P=Cervo.plugin,WHEN=['este mês','próximas semanas','próximos meses','sem prazo'];
 const ui={status:'quero',cat:'',edit:null};
 const shrink=file=>new Promise((ok,no)=>{const img=new Image,url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,360/Math.max(img.width,img.height)),c=createEl('canvas');c.width=img.width*k;c.height=img.height*k;const x=c.getContext('2d');x.fillStyle='#F1EDE6';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.7))};img.onerror=no;img.src=url});
 const draw=(p,redraw)=>{
  const S=P.settings,all=S.wishlist=S.wishlist||[];
  const save=async()=>{try{await P.saveData(S)}catch(e){alert('Não consegui salvar: '+e.message)}redraw()};
  const it=all.find(x=>x.id===ui.edit)||{};
  /* 3 quadradinhos do topo */
  const reais=n=>'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),ano=new Date().getFullYear();
  const quero=all.filter(x=>x.status==='quero'),comPreco=quero.filter(x=>x.price>0),comprei=all.filter(x=>x.status==='comprado'&&x.boughtYear===ano),topo=p.createDiv('stats');
  [['quero comprar',quero.length,'itens na lista'],['total da lista',reais(comPreco.reduce((t,x)=>t+x.price,0)),'dos que têm preço'],['já comprei em '+ano,comprei.length,comprei.length?'itens':'nada ainda']].forEach(([t,v,s])=>{const c=topo.createDiv('stat');c.createSpan({text:t});c.createEl('b',{text:String(v)});c.createEl('small',{text:s})});
  const f=p.createDiv('box');f.createEl('h3',{text:it.id?'Editar item':'Novo desejo'});
  const row=f.createDiv('row');
  const inp=(ph,val,type)=>{const i=row.createEl('input',{type:type||'text',placeholder:ph});i.value=val||'';return i};
  const name=inp('produto',it.name),link=inp('link (opcional)',it.link,'url'),price=inp('preço (opcional)',it.price?String(it.price).replace('.',','):'');
  price.inputMode='decimal';
  const sel={cat:it.cat||'',when:it.when||'',prio:it.prio||2};
  const pick=(title,key,opts)=>{f.createEl('small',{text:title});const box=f.createDiv('row wq');opts.forEach(([v,t])=>{const e=box.createEl('button',{text:t,cls:sel[key]===v?'main-btn':''});e.onclick=()=>{sel[key]=v;[...box.children].forEach(x=>x.className=x===e?'main-btn':'')}});return box};
  S.wishCats=[...new Set([...(S.wishCats||[]),...all.map(x=>x.cat).filter(Boolean)])];
  pick('prioridade','prio',[[1,'nível 1'],[2,'nível 2'],[3,'nível 3']]);
  const cbox=pick('categoria','cat',S.wishCats.map(c=>[c,c]));
  const nc=f.createDiv('row'),ni=nc.createEl('input',{type:'text',placeholder:'nova categoria'});
  nc.createEl('button',{text:'+ criar categoria'}).onclick=()=>{const v=ni.value.trim();if(!v)return;if(!S.wishCats.includes(v)){S.wishCats.push(v);const e=cbox.createEl('button',{text:v});e.onclick=()=>{sel.cat=v;[...cbox.children].forEach(x=>x.className=x===e?'main-btn':'')};P.saveData(S)}[...cbox.children].find(x=>x.textContent===v)?.click();ni.value=''};
  pick('quando quero comprar','when',WHEN.map(w=>[w,w]));
  let photo=it.photo||'';
  const ph=f.createDiv('row'),prev=ph.createEl('img',{cls:'wprev'});const show=()=>{prev.hidden=!photo;if(photo)prev.src=photo};show();
  const file=createEl('input',{type:'file'});file.accept='image/*';file.onchange=async()=>{try{photo=await shrink(file.files[0]);show()}catch(e){alert('Não consegui abrir essa foto.')}};
  ph.createEl('button',{text:'Escolher foto'}).onclick=()=>file.click();
  ph.createEl('button',{text:'Sem foto'}).onclick=()=>{photo='';show()};
  const act=f.createDiv('row');
  act.createEl('button',{cls:'main-btn',text:it.id?'Salvar':'Adicionar'}).onclick=()=>{if(!name.value.trim()){name.focus();return}
   let url=link.value.trim();if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
   let v=price.value.replace(/[^\d.,]/g,'');if(v.includes(',')||/^\d{1,3}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'').replace(',','.');
   const data={name:name.value.trim(),link:url,photo,price:parseFloat(v)||0,...sel};
   if(it.id)Object.assign(it,data);else all.push({id:Date.now().toString(36),status:'quero',...data});ui.edit=null;save()};
  if(it.id)act.createEl('button',{text:'Cancelar'}).onclick=()=>{ui.edit=null;redraw()};
  const tabs=p.createDiv('row');[['quero','Quero'],['depois','Mais tarde'],['comprado','Comprei']].forEach(([k,t])=>tabs.createEl('button',{text:`${t} · ${all.filter(x=>x.status===k).length}`,cls:ui.status===k?'main-btn':''}).onclick=()=>{ui.status=k;redraw()});
  const cats=[...new Set(all.map(x=>x.cat).filter(Boolean))];if(!cats.includes(ui.cat))ui.cat='';
  if(cats.length){const c=p.createDiv('row wq');['',...cats].forEach(k=>c.createEl('button',{text:k||'todas',cls:ui.cat===k?'main-btn':''}).onclick=()=>{ui.cat=k;redraw()})}
  const list=all.filter(x=>x.status===ui.status&&(!ui.cat||x.cat===ui.cat)).sort((a,b)=>(a.prio||2)-(b.prio||2));
  if(!list.length)p.createDiv({text:'Nada por aqui.'});
  const grid=p.createDiv('wgrid');
  list.forEach((x,i)=>{const c=grid.createDiv('box wcard');
   if(x.photo)c.createEl('img',{attr:{src:x.photo,alt:x.name}});
   c.createEl('small',{text:`nível ${x.prio||2}${x.cat?' · '+x.cat:''}`});c.createEl('b',{text:x.name});
   if(x.when)c.createDiv({text:'comprar: '+x.when});
   if(/^https?:\/\//i.test(x.link||''))c.createEl('a',{text:'abrir link',attr:{href:x.link,target:'_blank',rel:'noopener'}});
   const b=c.createDiv('row wq'),btn=(t,go)=>{const e=b.createEl('button',{text:t});e.onclick=()=>go(e)};
   const move=s=>()=>{x.status=s;x.boughtYear=s==='comprado'?ano:0;save()};
   if(x.price>0)c.insertBefore(createEl('b',{text:reais(x.price)}),b);
   if(x.status!=='comprado')btn('já comprei',move('comprado'));
   if(x.status==='quero')btn('deixa pra mais tarde',move('depois'));
   if(x.status!=='quero')btn('voltar pra quero',move('quero'));
   btn('editar',()=>{ui.edit=x.id;redraw();p.scrollIntoView()});
   btn('excluir',e=>{if(!e.dataset.sure){e.dataset.sure=1;e.textContent='toque de novo';return}S.wishlist=all.filter(y=>y.id!==x.id);save()})});
 };
 const b=nav.createEl('button');b.createEl('i',{attr:{'data-lucide':'heart'}});b.createSpan({text:'Wishlist'});
 b.onclick=()=>{[...nav.children].forEach(x=>x.classList.toggle('on',x===b));h.textContent='Wishlist';Cervo.show(el=>{const page=el.createDiv('pg');const redraw=()=>{page.empty();draw(page,redraw)};redraw();return{unload(){}}})};
 lucide.createIcons();
})();

/* ===== sono (hábitos) e tarefas da semana ===== */
(function blocks(){
 const nav=document.querySelector('#nav'),main=document.querySelector('#main');
 if(!document.querySelector('#bar'))return setTimeout(blocks,200);
 const P=Cervo.plugin,iso=d=>d.toLocaleDateString('sv'),save=r=>P.saveData(P.settings).then(r);
 const monday=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
 const sleep=(box,r)=>{const S=P.settings,log=S.sleep=S.sleep||{};box.createEl('h3',{text:'Horas de sono'});
  const f=box.createDiv('row'),day=f.createEl('input',{type:'date'}),n=f.createEl('input',{type:'number',placeholder:'horas à noite'}),d=f.createEl('input',{type:'number',placeholder:'horas de dia'});
  const fill=()=>{n.value=log[day.value]?.n??'';d.value=log[day.value]?.d??''};day.value=iso(new Date());day.onchange=fill;fill();
  f.createEl('button',{cls:'main-btn',text:'Salvar'}).onclick=()=>{const c=v=>Math.min(24,Math.max(0,parseFloat(v)||0));log[day.value]={n:c(n.value),d:c(d.value)};save(r)};
  const days=Array.from({length:14},(_,i)=>{const x=new Date();x.setDate(x.getDate()-13+i);return x}),vals=days.map(x=>log[iso(x)]||{n:0,d:0});
  const max=Math.max(10,...vals.map(v=>v.n+v.d)),ch=box.createDiv('chart');
  vals.forEach((v,i)=>{const c=ch.createDiv('col');c.createSpan({text:v.n+v.d?String(Math.round((v.n+v.d)*10)/10):''});const bar=c.createDiv('bar');bar.createDiv('day').style.height=v.d/max*100+'%';bar.createDiv('night').style.height=v.n/max*100+'%';c.createSpan({text:String(days[i].getDate())})});
  const has=vals.filter(v=>v.n+v.d),avg=k=>has.length?(has.reduce((a,v)=>a+v[k],0)/has.length).toFixed(1):'0';
  box.createEl('small',{text:`últimos 14 dias · média à noite ${avg('n')}h (escuro) · de dia ${avg('d')}h (claro)`})};
 const week=(box,r)=>{const S=P.settings,all=S.weekTasks=S.weekTasks||[],wk=monday();box.closest('.cv-hcard').querySelector('.wk-title').textContent='Essa semana · '+all.filter(t=>!t.done).length;
  all.filter(t=>t.week===wk||!t.done).forEach(t=>{const l=box.createDiv('line');l.createEl('button',{text:t.done?'✓':'○'}).onclick=()=>{t.done=!t.done;t.doneKey=t.done?iso(new Date()):null;t.week=wk;save(r)};
   l.createSpan({text:t.title+(t.week<wk?' · ficou da semana passada':''),cls:t.done?'done':''});l.createEl('button',{text:'×'}).onclick=()=>{S.weekTasks=all.filter(y=>y.id!==t.id);save(r)}});
  const f=box.createDiv('row'),i=f.createEl('input',{type:'text',placeholder:'nova tarefa para essa semana'});
  f.createEl('button',{cls:'main-btn',text:'+'}).onclick=()=>{if(!i.value.trim())return;all.push({id:Date.now().toString(36),title:i.value.trim(),week:wk,done:false});save(r)}};
 const add=()=>{const on=[...nav.children].findIndex(b=>b.classList.contains('on')),kind=on===1?['sleep',sleep]:on===2?['week',week]:null;
  if(!kind||!main.firstElementChild||main.querySelector('.extra-'+kind[0]))return;
  let box;
  if(kind[0]==='week'){const ref=[...main.querySelectorAll('.cv-hcard')].find(c=>/^\s*sem data/i.test(c.textContent));if(!ref)return;
   const card=createDiv('cv-hcard extra-week'),pill=card.createDiv('cv-hcard-head').createDiv('cv-hcard-pill');
   pill.createSpan('cv-hcard-icon').createEl('i',{attr:{'data-lucide':'calendar-days'}});pill.createSpan({cls:'wk-title'});
   box=card.createDiv('cv-hcard-body');ref.after(card);lucide.createIcons()}
  else box=main.createDiv('box extra-sleep');
  const r=()=>{box.empty();kind[1](box,r)};r()};
 new MutationObserver(add).observe(main,{childList:true,subtree:true});add();
})();

/* ===== nota do dia (meia estrela) e influências próprias ===== */
(()=>{
 const star='<svg viewBox="0 0 24 24" width="38" height="38"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
 const open=MoodModal.prototype.onOpen;
 MoodModal.prototype.onOpen=function(){
  open.apply(this,arguments);
  const me=this,P=this.plugin,S=P.settings,el=this.contentEl,stars=S.dayStars=S.dayStars||{};
  const box=createDiv();el.prepend(box);
  const label=box.createDiv({cls:'cv-modal-label'}),row=box.createDiv('stars');
  const cells=[1,2,3,4,5].map(n=>{const c=row.createDiv('star');c.innerHTML=star+'<span>'+star+'</span>';
   [n-.5,n].forEach(v=>{const b=c.createEl('button',{attr:{type:'button','aria-label':v+' estrelas'},cls:v===n?'right':'left'});b.onclick=async()=>{if(stars[me.key]===v)delete stars[me.key];else stars[me.key]=v;paint();await P.saveData(S)}});return c});
  const paint=()=>{const v=stars[me.key]||0;label.textContent='Nota do dia'+(v?': '+String(v).replace('.',','):'');cells.forEach((c,i)=>c.querySelector('span').style.width=Math.max(0,Math.min(1,v-i))*100+'%')};paint();
  const tags=el.querySelector('.cv-tags');if(!tags)return;
  const add=createDiv('row newtag');tags.after(add);
  const input=add.createEl('input',{type:'text',placeholder:'algo que influenciou'});
  add.createEl('button',{text:'+ adicionar',attr:{type:'button'}}).onclick=async()=>{
   const t=input.value.trim();if(!t)return;input.value='';
   const old=[...tags.children].find(c=>c.textContent===t);if(old){if(!me.entry.tags.includes(t))old.click();return}
   S.moodTags.push(t);
   const chip=tags.createEl('button',{cls:'cv-chip',text:t});
   chip.onclick=()=>{const i=me.entry.tags.indexOf(t);if(i>=0)me.entry.tags.splice(i,1);else me.entry.tags.push(t);chip.toggleClass('is-active',i<0)};
   chip.click();await P.saveData(S)};
 };
})();

/* ===== evolução: cada coisa concluída vira XP ===== */
(function evolution(){
 const nav=document.querySelector('#nav'),h=document.querySelector('#bar h2');
 if(!h||nav.children.length<14)return setTimeout(evolution,250);
 const P=Cervo.plugin,START='2027-01-01',iso=d=>d.toLocaleDateString('sv');
 const LV=[['primeiro ensaio',0],['aquecendo',600],['pegando o ritmo',2000],['coreografia decorada',4500],['no estúdio',8000],['gravação',12500],['pré-estreia',18000],['estreia',25000],['no palco',32500],['turnê mundial',41000]];
 const dayXP=k=>(P.settings.tasks.filter(t=>t.done&&t.doneKey===k).length*10)+(P.settings.habits.filter(x=>P.isDone(x.id,k)).length*5)+((P.settings.challenges||[]).filter(c=>c.done.includes(k)).length*15)+((P.settings.weekTasks||[]).filter(t=>t.done&&t.doneKey===k).length*10);
 const sum=from=>{let t=0;const d=new Date(from+'T12:00'),end=iso(new Date());while(iso(d)<=end){t+=dayXP(iso(d));d.setDate(d.getDate()+1)}return t};
 const path=n=>`Evolucao/nivel-${n}.jpg`,url=n=>P.app.vault.getAbstractFileByPath(path(n))?.url;
 const upload=(n,done)=>{const f=createEl('input',{type:'file'});f.accept='image/*';f.onchange=()=>{const img=new Image,u=URL.createObjectURL(f.files[0]);img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=createEl('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(async b=>{await Cervo.put('Evolucao',null);await Cervo.put(path(n),b);done()},'image/jpeg',.85)};img.onerror=()=>alert('Não consegui abrir essa foto.');img.src=u};f.click()};
 let chosen=null;
 const title=i=>P.settings.evoNames?.[i]||LV[i][0];
 const rename=async(i,done)=>{const t=prompt('Título do nível '+(i+1)+':',title(i));if(t===null)return;const names=P.settings.evoNames=P.settings.evoNames||{};if(t.trim())names[i]=t.trim();else delete names[i];await P.saveData(P.settings);done()};
 const draw=(p,redraw)=>{
  const today=iso(new Date()),xp=sum(START),cur=LV.reduce((a,l,i)=>xp>=l[1]?i:a,0),sel=chosen??cur,next=LV[cur+1];
  const head=p.createDiv('box');head.createEl('h3',{text:'Evolução do Martin ♡'});head.createDiv({text:'Complete suas tarefas e hábitos e desbloqueie as próximas fases.'});
  const grid=head.createDiv('evo');
  LV.forEach(([name,need],i)=>{const c=grid.createEl('button',{cls:'ecard'+(i>cur?' locked':'')+(i===cur?' now':'')});
   c.createSpan({cls:'lv',text:'nível '+(i+1)});const tt=c.createEl('b',{text:title(i)});tt.onclick=e=>{e.stopPropagation();rename(i,redraw)};const ph=c.createDiv('ph');const u=url(i+1);if(u)ph.createEl('img',{attr:{src:u,alt:title(i)}});else{ph.createSpan({text:'+ foto'});ph.onclick=e=>{e.stopPropagation();chosen=i;upload(i+1,redraw)}}
   c.createSpan({cls:'tag',text:i===cur?'agora':i<cur?'aberto':'🔒 '+need.toLocaleString('pt-BR')+' XP'});c.onclick=()=>{chosen=i;redraw()}});
  const d=p.createDiv('box edetail'),left=d.createDiv('big');const u=url(sel+1);if(u)left.createEl('img',{cls:sel>cur?'gray':'',attr:{src:u,alt:title(sel)}});
  left.createEl('button',{text:u?'Trocar foto':'Escolher foto'}).onclick=()=>upload(sel+1,redraw);
  const r=d.createDiv('info');r.createSpan({cls:'lv',text:'nível '+(sel+1)});const h3=r.createEl('h3',{text:title(sel)});h3.onclick=()=>rename(sel,redraw);
  r.createDiv({text:`${xp.toLocaleString('pt-BR')} XP`+(next?` · próximo nível em ${next[1].toLocaleString('pt-BR')} XP`:' · nível máximo')});
  r.createDiv('meter').createDiv().style.width=(next?(xp-LV[cur][1])/(next[1]-LV[cur][1])*100:100)+'%';
  if(today<START)r.createEl('small',{text:'O XP começa a contar em 1º de janeiro de 2027.'});
  const week=new Date();week.setDate(week.getDate()-(week.getDay()+6)%7);const from=iso(week)<START?START:iso(week);
  const st=r.createDiv('stats');[['Hoje',today<START?0:dayXP(today)],['Nesta semana',sum(from)],['Níveis abertos',(cur+1)+' de 10']].forEach(([t,v])=>{const c=st.createDiv('stat');c.createSpan({text:t});c.createEl('b',{text:String(v)})});
  r.createEl('small',{text:'tarefa: 10 XP · hábito: 5 XP · dia de challenge: 15 XP'});
 };
 const b=nav.createEl('button');b.createEl('i',{attr:{'data-lucide':'sparkles'}});b.createSpan({text:'Evolução'});
 b.onclick=()=>{[...nav.children].forEach(x=>x.classList.toggle('on',x===b));h.textContent='Evolução';chosen=null;Cervo.show(el=>{const page=el.createDiv('pg');const redraw=()=>{page.empty();draw(page,redraw)};redraw();return{unload(){}}})};
 lucide.createIcons();
})();
