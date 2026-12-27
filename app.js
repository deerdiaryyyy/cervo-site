(async()=>{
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
 const zip=await JSZip.loadAsync(z),list=[];
 zip.forEach((name,f)=>{const p=name.split('/'),i=p.findIndex(x=>x==='Cervos'||x==='Cervo');if(!f.dir&&i>=0&&/\.(png|jpe?g|webp|gif|avif|svg|md)$/i.test(name))list.push([p.slice(i).join('/'),f])});
 if(!list.length)return alert('Não achei as pastas Cervos ou Cervo dentro do zip.');
 const count=t=>list.filter(x=>x[0].normalize('NFC').includes(t)).length;
 if(!confirm(list.length+' arquivos. Álbum: '+count('/Álbum/')+', Photocards: '+count('/Photocards/')+', Cartinhas: '+count('/Cartinhas')+', enfeites: '+count('Cervos/')+', notas: '+count('.md')+'. Substituir o que está no site?'))return;
 for(const f of P.app.vault.getFiles())await P.app.fileManager.trashFile(f);
 for(const[path,f]of list){const a=path.split('/');for(let n=1;n<a.length;n++)await C.put(a.slice(0,n).join('/'),null);
  const ext=path.split('.').pop().toLowerCase();await C.put(path,new Blob([await f.async('arraybuffer')],{type:ext==='md'?'text/markdown':ext==='svg'?'image/svg+xml':'image/'+ext.replace('jpg','jpeg')}))}
 location.reload()}catch(e){alert('Não consegui importar: '+e.message)}});
$('#backup').onclick=async()=>{const files={};for(const f of P.app.vault.getFiles())files[f.path]=await new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result);x.readAsDataURL(f.blob)});C.download('cervo-backup.json',JSON.stringify({data:P.settings,files}))};
window.inPluginUi=()=>true;
if(P.settings.iosEmoji)emojify(P,document.body);
nav.querySelector('button').click();
'serviceWorker'in navigator&&navigator.serviceWorker.register('sw.js');
})();
