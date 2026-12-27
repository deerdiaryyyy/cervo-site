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
window.inPluginUi=()=>true;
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
 [['plus','Tarefa',()=>P.openTaskModal(null,{})],['calendar-plus','Compromisso',()=>P.openTaskModal(null,{kind:'event',time:'09:00'})],['smile','Humor',()=>P.openMoodModal(new Date().toLocaleDateString('sv'))]]
 .forEach(([ic,label,go])=>{const b=act.createEl('button');b.createEl('i',{attr:{'data-lucide':ic}});b.createSpan({text:label});b.onclick=go});
 const tools=document.querySelector('.tools'),box=createDiv('settings-box');[...tools.querySelectorAll('button')].forEach(b=>box.append(b));
 const gear=tools.createEl('button');gear.createEl('i',{attr:{'data-lucide':'settings'}});gear.createSpan({text:'Ajustes'});
 gear.onclick=()=>{const m=new Cervo.Modal;m.setTitle('Ajustes');m.contentEl.append(box);box.onclick=()=>m.close();m.open()};
 lucide.createIcons();
})();
