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
$('#burger').onclick=()=>document.body.classList.toggle('menu');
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

 tab('wallet','Finanças',(p,r)=>{const S=P.settings,all=S.finances=S.finances||[],month=extra.month||(extra.month=iso(new Date()).slice(0,7));
  const list=all.filter(x=>x.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));
  const sum=t=>list.filter(x=>x.type===t).reduce((s,x)=>s+x.value,0),inc=sum('entrada'),out=sum('saida');
  const m=input(p,'month');m.value=month;m.onchange=()=>{extra.month=m.value||month;r()};
  const st=p.createDiv('stats');[['Entradas',inc],['Saídas',out],['Saldo',inc-out]].forEach(([t,v])=>{const c=st.createDiv('stat');c.createSpan({text:t});c.createEl('b',{text:money(v)})});
  const f=p.createDiv('box row'),type=f.createEl('select');type.add(new Option('saída','saida'));type.add(new Option('entrada','entrada'));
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
  const f=p.createDiv('box');f.createEl('h3',{text:it.id?'Editar item':'Novo desejo'});
  const row=f.createDiv('row');
  const inp=(ph,val,type)=>{const i=row.createEl('input',{type:type||'text',placeholder:ph});i.value=val||'';return i};
  const name=inp('produto',it.name),cat=inp('categoria',it.cat),link=inp('link (opcional)',it.link,'url'),when=inp('quando quero comprar',it.when);
  const quick=f.createDiv('row wq');WHEN.forEach(w=>quick.createEl('button',{text:w}).onclick=()=>when.value=w);
  let photo=it.photo||'';
  const ph=f.createDiv('row'),prev=ph.createEl('img',{cls:'wprev'});const show=()=>{prev.hidden=!photo;if(photo)prev.src=photo};show();
  const file=createEl('input',{type:'file'});file.accept='image/*';file.onchange=async()=>{try{photo=await shrink(file.files[0]);show()}catch(e){alert('Não consegui abrir essa foto.')}};
  ph.createEl('button',{text:'Escolher foto'}).onclick=()=>file.click();
  ph.createEl('button',{text:'Sem foto'}).onclick=()=>{photo='';show()};
  const act=f.createDiv('row');
  act.createEl('button',{cls:'main-btn',text:it.id?'Salvar':'Adicionar'}).onclick=()=>{if(!name.value.trim()){name.focus();return}
   let url=link.value.trim();if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
   const data={name:name.value.trim(),cat:cat.value.trim(),link:url,when:when.value.trim(),photo};
   if(it.id)Object.assign(it,data);else all.push({id:Date.now().toString(36),status:'quero',...data});ui.edit=null;save()};
  if(it.id)act.createEl('button',{text:'Cancelar'}).onclick=()=>{ui.edit=null;redraw()};
  const tabs=p.createDiv('row');[['quero','Quero'],['depois','Mais tarde'],['comprado','Comprei']].forEach(([k,t])=>tabs.createEl('button',{text:`${t} · ${all.filter(x=>x.status===k).length}`,cls:ui.status===k?'main-btn':''}).onclick=()=>{ui.status=k;redraw()});
  const cats=[...new Set(all.map(x=>x.cat).filter(Boolean))];if(!cats.includes(ui.cat))ui.cat='';
  if(cats.length){const c=p.createDiv('row wq');['',...cats].forEach(k=>c.createEl('button',{text:k||'todas',cls:ui.cat===k?'main-btn':''}).onclick=()=>{ui.cat=k;redraw()})}
  const list=all.filter(x=>x.status===ui.status&&(!ui.cat||x.cat===ui.cat));
  if(!list.length)p.createDiv({text:'Nada por aqui.'});
  const grid=p.createDiv('wgrid');
  list.forEach((x,i)=>{const c=grid.createDiv('box wcard');
   if(x.photo)c.createEl('img',{attr:{src:x.photo,alt:x.name}});
   c.createEl('small',{text:`prioridade ${i+1}${x.cat?' · '+x.cat:''}`});c.createEl('b',{text:x.name});
   if(x.when)c.createDiv({text:'comprar: '+x.when});
   if(/^https?:\/\//i.test(x.link||''))c.createEl('a',{text:'abrir link',attr:{href:x.link,target:'_blank',rel:'noopener'}});
   const b=c.createDiv('row wq'),btn=(t,go)=>{const e=b.createEl('button',{text:t});e.onclick=()=>go(e)};
   const swap=j=>{const a=all.indexOf(x),z=all.indexOf(list[j]);[all[a],all[z]]=[all[z],all[a]];save()};
   const move=s=>()=>{x.status=s;save()};
   if(i>0)btn('↑ subir',()=>swap(i-1));if(i<list.length-1)btn('↓ descer',()=>swap(i+1));
   if(x.status!=='comprado')btn('já comprei',move('comprado'));
   if(x.status==='quero')btn('deixa pra mais tarde',move('depois'));
   if(x.status!=='quero')btn('voltar pra quero',move('quero'));
   btn('editar',()=>{ui.edit=x.id;redraw();document.querySelector('#main').scrollTop=0});
   btn('excluir',e=>{if(!e.dataset.sure){e.dataset.sure=1;e.textContent='toque de novo';return}S.wishlist=all.filter(y=>y.id!==x.id);save()})});
 };
 const b=nav.createEl('button');b.createEl('i',{attr:{'data-lucide':'heart'}});b.createSpan({text:'Wishlist'});
 b.onclick=()=>{[...nav.children].forEach(x=>x.classList.toggle('on',x===b));h.textContent='Wishlist';Cervo.show(el=>{const page=el.createDiv('pg');const redraw=()=>{page.empty();draw(page,redraw)};redraw();return{unload(){}}})};
 lucide.createIcons();
})();
