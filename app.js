(async()=>{
const $=s=>document.querySelector(s),C=Cervo,P=await C.boot(),nav=$('#nav');
[['home','Início'],['habits','Hábitos'],['tasks','Tarefas'],['agenda','Agenda'],['study','Estudos'],['subjects','Matérias'],['reading','Leitura'],['watch','Filmes e séries'],['music','Álbuns'],['rewards','Recompensas']]
.forEach(([k,t])=>nav.createEl('button',{text:t}).onclick=e=>{nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target));P.openPage(k)});
$('#burger').onclick=()=>document.body.classList.toggle('menu');
$('#all').onclick=()=>{const m=new C.Modal;m.setTitle('Todas as ações');C.commands.forEach(c=>m.contentEl.createEl('button',{cls:'suggestion-item',text:c.name}).onclick=()=>{m.close();c.callback?c.callback():c.checkCallback(false)});m.open()};
$('#config').onclick=()=>C.show(el=>{P.tab.containerEl=el;P.tab.display();return{unload(){}}});
const pick=(o,f)=>{const i=createEl('input',{type:'file'});Object.assign(i,o);i.onchange=()=>f([...i.files]);i.click()};
$('#import').onclick=()=>pick({accept:'.json'},async([f])=>{const d=JSON.parse(await f.text());await P.saveData(d.data||d);for(const[p,u]of Object.entries(d.files||{}))await C.put(p,await(await fetch(u)).blob());location.reload()});
$('#photos').onclick=()=>{const m=new C.Modal;m.setTitle('Importar imagens');
m.contentEl.createEl('p',{text:'1. Escolha a pasta de destino. 2. Selecione as imagens que estavam nela.'});
const sel=m.contentEl.createEl('select');['Cervos','Cervo/Livros','Cervo/Telas','Cervo/Discos','Cervo/Caderno','Cervo/Metas'].forEach(v=>sel.add(new Option(v,v)));
m.contentEl.createEl('button',{text:'Selecionar imagens'}).onclick=()=>pick({multiple:true,accept:'image/*'},async l=>{const parts=sel.value.split('/');for(let n=1;n<=parts.length;n++)await C.put(parts.slice(0,n).join('/'),null);for(const f of l)await C.put(sel.value+'/'+f.name,f);location.reload()});m.open()};
$('#backup').onclick=async()=>{const files={};for(const f of P.app.vault.getFiles())files[f.path]=await new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result);x.readAsDataURL(f.blob)});C.download('cervo-backup.json',JSON.stringify({data:P.settings,files}))};
nav.querySelector('button').click();
'serviceWorker'in navigator&&navigator.serviceWorker.register('sw.js');
})();
