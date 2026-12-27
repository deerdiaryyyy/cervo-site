(()=>{
const E=HTMLElement.prototype, cl=c=>[].concat(c||[]).join(' ').split(/\s+/).filter(Boolean);
function mk(p,tag,o,cb,ns){o=typeof o==='string'?{cls:o}:o||{};const e=ns?document.createElementNS(ns,tag):document.createElement(tag);
 if(o.cls)e.classList.add(...cl(o.cls));if(o.text!=null)e.textContent=o.text;
 for(const k in o.attr||{})if(o.attr[k]!=null)e.setAttribute(k,o.attr[k]);
 for(const k of['type','value','placeholder','href','title'])if(o[k]!=null)e[k]=o[k];
 p&&(o.prepend?p.prepend(e):p.appendChild(e));cb&&cb(e);return e}
for(const P of[E,SVGElement.prototype,DocumentFragment.prototype])Object.assign(P,{
 createEl(t,o,c){return mk(this,t,o,c)},createDiv(o,c){return mk(this,'div',o,c)},createSpan(o,c){return mk(this,'span',o,c)},
 createSvg(t,o,c){return mk(this,t,o,c,'http://www.w3.org/2000/svg')},empty(){this.textContent=''},
 addClass(...c){this.classList.add(...cl(c))},removeClass(...c){this.classList.remove(...cl(c))},
 toggleClass(c,v){cl(c).forEach(x=>this.classList.toggle(x,v))},hasClass(c){return this.classList.contains(c)},
 setText(t){this.textContent=t},appendText(t){this.append(t)},setAttr(k,v){this.setAttribute(k,v)},detach(){this.remove()},
 find(s){return this.querySelector(s)},findAll(s){return[...this.querySelectorAll(s)]},
 setCssStyles(s){Object.assign(this.style,s)},setCssProps(s){for(const k in s)this.style.setProperty(k,s[k])}});
window.createDiv=(o,c)=>mk(null,'div',o,c);window.createEl=(t,o,c)=>mk(null,t,o,c);

/* banco local */
const db=new Promise(r=>{const q=indexedDB.open('cervo',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('files')};q.onsuccess=()=>r(q.result)});
const tx=async(s,m,f)=>{const d=await db;return new Promise((res,rej)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
const files=new Map(),ev=()=>{const h={};return{on(n,f){(h[n]=h[n]||new Set).add(f);return{off:()=>h[n].delete(f)}},trigger(n,...a){[...h[n]||[]].forEach(f=>f(...a))}}};
const vev=ev();
function node(path,blob){const name=path.split('/').pop(),i=name.lastIndexOf('.');
 const f={path,name,basename:i>0?name.slice(0,i):name,parent:{path:path.split('/').slice(0,-1).join('/')}};
 if(blob){f.extension=name.slice(i+1).toLowerCase();f.blob=blob;f.url=URL.createObjectURL(blob);f.stat={mtime:Date.now(),ctime:Date.now(),size:blob.size}}else f.children=[];return f}
async function put(path,data){const blob=data==null?null:data instanceof Blob?data:new Blob([data]);
 const f=node(path,blob);files.set(path,f);await tx('files','readwrite',s=>s.put(blob||0,path));vev.trigger('create',f);return f}
async function del(path){files.delete(path);await tx('files','readwrite',s=>s.delete(path))}
const vault={configDir:'.obsidian',on:vev.on,getAbstractFileByPath:p=>files.get(p)||null,getFiles:()=>[...files.values()].filter(f=>f.blob),
 getResourcePath:f=>f&&f.url||'',create:put,createBinary:put,createFolder:p=>put(p,null),read:f=>f.blob.text(),modify:(f,d)=>put(f.path,d),
 adapter:{exists:async p=>files.has(p),read:p=>files.get(p).blob.text(),getResourcePath:p=>files.get(p)?.url||'',
  list:async p=>({files:[...files.keys()].filter(k=>files.get(k).parent.path===p),folders:[]}),
  write:async(p,t)=>{await put(p,t);download(p.split('/').pop(),t)}}};
function download(n,t){const a=createEl('a',{href:URL.createObjectURL(new Blob([t]))});a.download=n;a.click()}

const ws=ev(), leaves=[];
const app={vault,workspace:ws,fileManager:{
 renameFile:async(f,p)=>{const old=f.path;await put(p,f.blob);await del(old);vev.trigger('rename',files.get(p),old)},
 trashFile:async f=>{await del(f.path);vev.trigger('delete',f)}}};
const procs={},views={},commands=[];let plugin,current;
class Component{constructor(){this._r=[]}registerEvent(r){this._r.push(()=>r.off())}register(f){this._r.push(f)}registerInterval(i){this._r.push(()=>clearInterval(i));return i}unload(){this.onunload&&this.onunload();this._r.splice(0).forEach(f=>f())}}
function leaf(){const l={async openFile(f){const all=[...(await f.blob.text()).matchAll(/```(cervo[\w-]*)[^\n]*\n([\s\S]*?)```/g)].filter(m=>procs[m[1]]);
 show(el=>{const kids=[];for(const m of all){let child;procs[m[1]](m[2],el.createDiv(),{sourcePath:f.path,addChild:c=>child=c});if(child){child.onload();kids.push(child)}}return{unload(){kids.forEach(k=>k.unload())}}})},
 async setViewState(s){if(s.type==='markdown')return l.openFile(files.get(s.state.file));show(el=>{const v=views[s.type](l);l.view=v;el.append(v.containerEl);v.onOpen();return v})},detach(){}};return l}
function show(draw){const main=document.getElementById('main');current&&current.unload();main.textContent='';current=draw(main.createDiv('markdown-preview-view'));main.scrollTop=0;document.body.classList.remove('menu')}
const one=leaf();Object.assign(ws,{getLeaf:()=>one,getRightLeaf:()=>one,revealLeaf(){},getLeavesOfType:()=>[],onLayoutReady:f=>f(),getActiveViewOfType:()=>null,getActiveFile:()=>null,iterateAllLeaves(){},activeLeaf:one});

class Plugin extends Component{constructor(){super();this.app=app;plugin=this}
 async loadData(){return tx('kv','readonly',s=>s.get('data'))}async saveData(d){await tx('kv','readwrite',s=>s.put(JSON.parse(JSON.stringify(d)),'data'))}
 registerView(t,f){views[t]=f}addCommand(c){commands.push(c)}addRibbonIcon(){return createDiv()}addStatusBarItem(){return document.getElementById('status')}
 addSettingTab(t){this.tab=t}registerMarkdownCodeBlockProcessor(n,f){procs[n]=f}}
class ItemView extends Component{constructor(l){super();this.leaf=l;this.app=app;this.containerEl=createDiv();this.containerEl.createDiv();this.contentEl=this.containerEl.createDiv()}}
class MarkdownRenderChild extends Component{constructor(el){super();this.containerEl=el}}
class Modal{constructor(){this.app=app;this.containerEl=createDiv('modal-container');this.modalEl=this.containerEl.createDiv('modal');
 this.modalEl.createEl('button',{cls:'modal-close-button',text:'×'}).onclick=()=>this.close();
 this.titleEl=this.modalEl.createDiv('modal-title');this.contentEl=this.modalEl.createDiv('modal-content');this.scope={register(){}};
 this.containerEl.onmousedown=e=>e.target===this.containerEl&&this.close()}
 setTitle(t){this.titleEl.textContent=t;return this}open(){document.body.append(this.containerEl);this.onOpen&&this.onOpen()}close(){this.containerEl.remove();this.onClose&&this.onClose()}}
class FuzzySuggestModal extends Modal{setPlaceholder(t){this.ph=t}setInstructions(){}onOpen(){const i=this.contentEl.createEl('input',{placeholder:this.ph||'Buscar'}),box=this.contentEl.createDiv();
 const draw=()=>{box.empty();this.getItems().filter(x=>this.getItemText(x).toLowerCase().includes(i.value.toLowerCase())).forEach(x=>box.createEl('button',{cls:'suggestion-item',text:this.getItemText(x)}).onclick=()=>{this.close();this.onChooseItem(x)})};i.oninput=draw;draw();i.focus()}}

/* controles de formulário */
class Ctl{constructor(p,tag,type){this.el=p.createEl(tag,type?{type}:{});this.inputEl=this.selectEl=this.buttonEl=this.toggleEl=this.sliderEl=this.extraSettingsEl=this.el}
 get k(){return this.el.type==='checkbox'?'checked':'value'}setValue(v){this.el[this.k]=v;return this}getValue(){return this.el[this.k]}
 onChange(f){this.el.addEventListener(this.el.type==='text'||this.el.tagName==='TEXTAREA'?'input':'change',()=>f(this.el.type==='range'?+this.el.value:this.getValue()));return this}
 onClick(f){this.el.addEventListener('click',f);return this}setButtonText(t){this.el.textContent=t;return this}setIcon(i){setIcon(this.el,i);return this}
 setTooltip(t){this.el.title=t;return this}setPlaceholder(t){this.el.placeholder=t;return this}setDisabled(d){this.el.disabled=d;return this}
 setCta(){this.el.classList.add('mod-cta');return this}setWarning(){this.el.classList.add('mod-warning');return this}
 addOption(v,t){this.el.add(new Option(t,v));return this}addOptions(o){for(const k in o)this.addOption(k,o[k]);return this}
 setLimits(a,b,s){Object.assign(this.el,{min:a,max:b,step:s});return this}setDynamicTooltip(){return this}}
class Setting{constructor(p){this.settingEl=p.createDiv('setting-item');this.infoEl=this.settingEl.createDiv('setting-item-info');this.nameEl=this.infoEl.createDiv('setting-item-name');this.descEl=this.infoEl.createDiv('setting-item-description');this.controlEl=this.settingEl.createDiv('setting-item-control')}
 setName(t){this.nameEl.textContent=t;return this}setDesc(t){this.descEl.textContent='';this.descEl.append(t);return this}setHeading(){this.settingEl.classList.add('setting-item-heading');return this}setClass(c){this.settingEl.classList.add(c);return this}
 add(tag,type,f){f(new Ctl(this.controlEl,tag,type));return this}addText(f){return this.add('input','text',f)}addTextArea(f){return this.add('textarea',null,f)}addSearch(f){return this.add('input','search',f)}
 addToggle(f){return this.add('input','checkbox',f)}addDropdown(f){return this.add('select',null,f)}addButton(f){return this.add('button','button',f)}addExtraButton(f){return this.add('button','button',f)}
 addSlider(f){return this.add('input','range',f)}addColorPicker(f){return this.add('input','color',f)}then(f){f(this);return this}}
// "then" não pode tornar o objeto uma Promise
delete Setting.prototype.then;
class PluginSettingTab{constructor(a,p){this.app=a;this.plugin=p;this.containerEl=createDiv()}}
function Notice(m){const n=document.body.createDiv({cls:'notice',text:m});setTimeout(()=>n.remove(),5000);this.setMessage=t=>n.textContent=t;this.hide=()=>n.remove()}
class Menu{constructor(){this.el=createDiv('menu-pop')}addItem(f){const b=this.el.createEl('button'),i=b.createSpan(),t=b.createSpan(),m={setTitle(x){t.append(x);return m},setIcon(x){setIcon(i,x);return m},setChecked(v){v&&b.append(' ✓');return m},setDisabled(v){b.disabled=v;return m},setWarning(){return m},setSection(){return m},onClick(g){b.onclick=e=>{this.el.remove();g(e)};return m}};m.onClick=m.onClick.bind(this);f(m);return this}
 addSeparator(){this.el.createEl('hr');return this}showAtMouseEvent(e){this.showAtPosition({x:e.clientX,y:e.clientY})}
 showAtPosition({x,y}){document.body.append(this.el);this.el.style.left=Math.min(x,innerWidth-220)+'px';this.el.style.top=Math.min(y,innerHeight-this.el.offsetHeight-8)+'px';setTimeout(()=>addEventListener('click',()=>this.el.remove(),{once:true}))}}
function setIcon(el,name){el.textContent='';el.createEl('i',{attr:{'data-lucide':name}});window.lucide&&lucide.createIcons()}
async function requestUrl(o){o=typeof o==='string'?{url:o}:o;const r=await fetch(o.url,{method:o.method,headers:o.headers,body:o.body}),b=await r.arrayBuffer(),text=new TextDecoder().decode(b);let json=null;try{json=JSON.parse(text)}catch{}return{status:r.status,arrayBuffer:b,text,json,headers:Object.fromEntries(r.headers)}}

window.module={exports:{}};window.require=()=>({Plugin,ItemView,Modal,Setting,PluginSettingTab,Notice,Menu,MarkdownRenderChild,FuzzySuggestModal,setIcon,requestUrl});
window.Cervo={async boot(){for(const k of await tx('files','readonly',s=>s.getAllKeys())){const b=await tx('files','readonly',s=>s.get(k));files.set(k,node(k,b||null))}
  const P=new module.exports(app,await(await fetch('plugin.json')).json());P.manifest={id:'cervo-planner',dir:'.'};await P.onload();return P},
 put,download,commands,tx,show,Modal,get plugin(){return plugin}};
})();
