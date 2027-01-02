// SPDX-License-Identifier: AGPL-3.0-only
import {parseConversations} from './conversation-xml.js';

const $=id=>document.getElementById(id);
const attr=(node,key)=>node.getAttribute(key)||'';
const children=(node,tag)=>Array.from(node.children).filter(child=>child.tagName===tag);
const add=(parent,tag,text='')=>{
  const el=document.createElement(tag);
  parent.append(el);
  el.textContent=text;
  return el;
};
function button(parent,text,action){
  const el=add(parent,'button',text);
  el.onclick=action;
  return el;
}
function option(select,value,text=value){select.add(new Option(text,value));}
function status(text){$('status').textContent=text;}
let doc,entry,selected,selectedReply,venue,revision,dirty=false,saving=false;
const rewards=['magic-boot','janet-card','jay-card'];
let purchases={};
const blocks=()=>children(entry,'block');
const id=node=>attr(node,'id');
const entries=()=>Array.from(doc.documentElement.children);
function changed(){
  dirty=true;
  $('save').disabled=false;
  status('Unsaved changes');
  map();
}
function append(parent,tag,attrs={},content=''){
  const el=doc.createElement(tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  el.textContent=content;
  parent.append(el);
  return el;
}
function set(node,key,value){
  if(value)node.setAttribute(key,value);
  else node.removeAttribute(key);
  changed();
}
function field(parent,node,key,label,values){
  const wrap=add(parent,'label',label);
  const input=add(wrap,values?'select':'input');
  if(values)for(const v of values)option(input,v,v||'None');
  input.value=attr(node,key);
  input.oninput=()=>set(node,key,input.value);
  return input;
}
function details(parent,title){
  const el=add(parent,'details');
  add(el,'summary',title);
  return el;
}
function remove(parent,node,label){
  button(parent,'Remove '+label,()=>{
    if(!confirm('Remove this '+label+'?'))return;
    node.remove();changed();render();
  });
}
function ordering(parent,node){
  const siblings=children(node.parentElement,node.tagName);
  const index=siblings.indexOf(node);
  if(index>0)button(parent,'Move up',()=>{
    node.parentElement.insertBefore(node,siblings[index-1]);changed();render();
  });
  if(index<siblings.length-1)button(parent,'Move down',()=>{
    node.parentElement.insertBefore(siblings[index+1],node);changed();render();
  });
}
function lines(parent,node){
  for(const line of children(node,'line')){
    const box=add(parent,'article'),label=add(box,'label','NPC line');
    const input=add(label,'textarea');
    input.value=line.textContent;
    input.oninput=()=>{line.textContent=input.value;changed();};
    const effects=details(box,'When this line plays');
    effects.open=line.hasAttribute('sets')||line.hasAttribute('gives');
    field(effects,line,'sets','Record global event');
    if(entry.tagName==='interactive')field(effects,line,'gives','Give player item',['',...rewards]);
    ordering(box,line);remove(box,line,'line');
  }
  button(parent,'+ NPC line',()=>{append(node,'line');changed();render();});
}
function conditions(parent,node){
  field(parent,node,'needs','Event must have happened');
  field(parent,node,'unless','Event must still be absent');
}
function newBlock(){
  const name=prompt('New step ID')?.trim();
  if(!name)return;
  if(blocks().some(b=>id(b)===name)){status('That step ID is already in use.');return;}
  const block=append(entry,'block',{id:name});
  append(block,'choice',{ask:'Bye!',ends:'true'});
  return block;
}
function editChoice(parent,node){
  const heading=add(parent,'h2',attr(node,'ask')||'Untitled reply');
  const box=add(parent,'article');
  const reply=field(box,node,'ask','Player reply');
  reply.addEventListener('input',()=>{heading.textContent=reply.value||'Untitled reply';});
  const gates=details(box,'Visibility and choice settings');
  conditions(gates,node);
  for(const [key,label] of Object.entries({needsItem:'Requires item',unlessItem:'Hide with item',marks:'Set local mark',needsMarks:'Required local marks',unlessAllMarks:'Hide when all marks exist',starts:'Follow-up handler',id:'Choice ID'}))field(gates,node,key,label);
  lines(box,node);
  const label=add(box,'label','After the last line'),dest=add(label,'select');
  option(dest,'stay','Stay on this step');option(dest,'end','End conversation');
  for(const block of blocks())option(dest,'block/'+id(block),id(block));
  option(dest,'new','+ Create linked step');
  dest.value=attr(node,'ends')==='true'?'end':attr(node,'next')?'block/'+attr(node,'next'):'stay';
  dest.onchange=()=>{
    let target=dest.value;
    if(target==='new'){
      const block=newBlock();
      if(!block){render();return;}
      selected=block;target='block/'+id(block);
    }
    set(node,'next',target.startsWith('block/')?target.slice(6):'');
    set(node,'ends',target==='end'?'true':'');render();
  };
  if(node.hasAttribute('buy')){
    const sale=details(box,'Purchase · '+attr(node,'buy'));
    field(sale,node,'count','Quantity');field(sale,node,'pricePence','Total price in pence');
  }
  ordering(box,node);remove(box,node,'reply');
}
function map(){
  const root=$('map');root.replaceChildren();
  if(entry.tagName==='passive'){add(root,'p','Passive dialogue');return;}
  for(const [index,block] of blocks().entries()){
    const card=add(root,'article');
    const heading=add(card,'div');
    heading.className='step-heading';
    const btn=button(heading,(index===0?'Start · ':'')+id(block),()=>{selected=block;render();});
    btn.classList.toggle('active',selected===block);
    const rename=button(heading,'✎',()=>{
      const old=id(block),name=prompt('Rename step',old)?.trim();
      if(!name||name===old)return;
      if(blocks().some(b=>id(b)===name)){status('That step ID is already in use.');return;}
      for(const choice of entry.querySelectorAll('choice[next]')){
        if(attr(choice,'next')===old)choice.setAttribute('next',name);
      }
      set(block,'id',name);render();
    });
    rename.title='Rename step “'+id(block)+'”';
    rename.setAttribute('aria-label',rename.title);
    const replies=add(card,'ul');
    let draggedChoice=null;
    function dropSide(event,item){
      const bounds=item.getBoundingClientRect();
      return event.clientY<bounds.top+bounds.height/2?'before':'after';
    }
    for(const choice of children(block,'choice')){
      const item=add(replies,'li');
      const row=add(item,'div');
      row.className='reply-row';
      const caption=attr(choice,'ask')||'Untitled reply';
      const reply=button(row,caption,()=>{
        selected=block;selectedReply=choice;render();
        $('map').querySelector('[aria-current="true"]')?.focus();
      });
      const discard=button(row,'×',()=>{
        if(!confirm('Delete the player reply “'+caption+'” and its NPC lines?'))return;
        choice.remove();changed();render();
      });
      discard.title='Delete reply “'+caption+'”';
      discard.setAttribute('aria-label',discard.title);
      reply.draggable=true;
      reply.title='Drag to reorder within this step';
      reply.ondragstart=event=>{
        draggedChoice=choice;
        event.dataTransfer.effectAllowed='move';
        event.dataTransfer.setData('text/plain',attr(choice,'ask'));
      };
      reply.ondragend=()=>{
        draggedChoice=null;
        for(const row of replies.children)delete row.dataset.drop;
      };
      item.ondragover=event=>{
        if(!draggedChoice||draggedChoice===choice)return;
        event.preventDefault();
        event.dataTransfer.dropEffect='move';
        item.dataset.drop=dropSide(event,item);
      };
      item.ondragleave=event=>{
        if(!item.contains(event.relatedTarget))delete item.dataset.drop;
      };
      item.ondrop=event=>{
        if(!draggedChoice||draggedChoice===choice)return;
        event.preventDefault();
        delete item.dataset.drop;
        const before=dropSide(event,item)==='before'?choice:choice.nextElementSibling;
        if(before===draggedChoice||before===draggedChoice.nextElementSibling)return;
        block.insertBefore(draggedChoice,before);
        selected=block;selectedReply=draggedChoice;
        changed();render();
      };
      if(selected===block&&selectedReply===choice){
        reply.classList.add('active');
        reply.setAttribute('aria-current','true');
      }
    }
    const addReply=button(card,'+ Player reply',()=>{
      selected=block;
      selectedReply=append(block,'choice',{ask:'New reply'});
      changed();render();
      $('inspector').querySelector('input')?.select();
    });
    addReply.className='add-reply';
  }
  button(root,'+ Step',()=>{const b=newBlock();if(b){selected=b;changed();render();}});
  button(root,'Gift responses',()=>{selected=entry;render();});
  for(const tag of ['insufficientFunds','complimentary']){
    const node=children(entry,tag)[0];
    if(node)button(root,tag,()=>{selected=node;render();});
  }
}
function render(){
  if(selected.tagName==='block'&&selectedReply?.parentElement!==selected){
    selectedReply=children(selected,'choice')[0];
  }
  map();
  const root=$('inspector');root.replaceChildren();
  if(selected.tagName==='block'){
    if(selectedReply)editChoice(root,selectedReply);
    else add(root,'h2','No player replies');
  }else if(selected.tagName==='interactive'){
    add(root,'h2','Gift responses');
    field(root,entry,'allowGifts','Offer gifts',['','true','false']);
    const gifts=children(entry,'gifts')[0];
    for(const gift of gifts?children(gifts,'gift'):[]){
      const box=add(root,'article');
      field(box,gift,'item','Item ID (any for fallback)');
      field(box,gift,'accept','Take offered item',['','true']);
      conditions(box,gift);field(box,gift,'marks','Set local mark');
      lines(box,gift);ordering(box,gift);remove(box,gift,'gift rule');
    }
    button(root,'+ Gift rule',()=>{append(gifts||append(entry,'gifts'),'gift',{item:'any'});changed();render();});
  }else{add(root,'h2',selected.tagName);lines(root,selected);}
  preview();
}
function choose(node){
  entry=node;selected=blocks()[0]||entry;
  resetPreview();
  $('entry').replaceChildren();
  for(const [i,e] of entries().entries())option($('entry'),String(i),id(e)+' · '+e.tagName);
  $('entry').value=String(entries().indexOf(entry));
  const query=new URLSearchParams({venue,id:id(entry),kind:entry.tagName});
  history.replaceState(null,'','?'+query);
  render();
}
async function load(name,query){
  const res=await fetch('/conversation-editor/venues/'+encodeURIComponent(name),{cache:'no-store'});
  if(!res.ok)throw Error('Could not open venue.');
  const data=await res.json();
  doc=new DOMParser().parseFromString(data.xml,'application/xml');
  purchases=Object.fromEntries(Array.from(doc.querySelectorAll('[buy]'),n=>[attr(n,'buy'),true]));
  venue=name;revision=data.revision;dirty=false;$('save').disabled=true;
  choose(entries().find(e=>id(e)===query?.get('id')&&e.tagName===(query.get('kind')||'interactive'))||entries().find(e=>e.tagName==='interactive')||entries()[0]);
  status('');
}
$('venue').onchange=async()=>{
  if(dirty&&!confirm('Discard unsaved changes in this venue?')){$('venue').value=venue;return;}
  document.body.inert=true;
  try{await load($('venue').value);}catch(e){$('venue').value=venue;status(e.message);}finally{document.body.inert=false;}
};
$('entry').onchange=()=>choose(entries()[Number($('entry').value)]);
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(id(entry));status('ID copied');}catch{prompt('Conversation ID',id(entry));}};
$('create').onclick=()=>{
  const name=prompt('New interactive conversation ID')?.trim();
  if(!name)return;
  if(entries().some(e=>e.tagName==='interactive'&&id(e)===name)){status('That conversation ID already exists.');return;}
  const item=append(doc.documentElement,'interactive',{id:name,label:name});
  const block=append(item,'block',{id:'greeting'});
  append(append(block,'choice',{ask:'Hello!',ends:'true'}),'line',{},'Hello there!');
  choose(item);changed();
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
$('save').onclick=async()=>{
  if(saving)return;
  saving=true;document.body.inert=true;
  try{
    const xml=new XMLSerializer().serializeToString(doc);
    parseConversations(xml,venue,rewards.map(id=>({id})),purchases);
    const response=await fetch('/conversation-editor/venues/'+venue,{
      method:'PUT',
      headers:{'Content-Type':'application/xml','If-Match':revision,'X-Conversation-Editor':'1'},
      body:xml
    });
    if(!response.ok)throw Error(response.status===409?'Another editor changed this file. Your edits are still open.':'Save failed ('+response.status+').');
    revision=(await response.json()).revision;dirty=false;$('save').disabled=true;status('Saved · '+venue+'-conversations.xml');
  }catch(e){status(e.message);}finally{saving=false;document.body.inert=false;}
};

let events,items,marks,playing,pending,current,after,balance;
function resetPreview(){
  events=new Set();items=new Map();marks=new Set();balance=0;
  playing=null;current=null;pending=[];after=null;
}
function hidden(node){
  const reasons=[];
  for(const [key,state,required] of [['needs',events,true],['unless',events,false],['needsItem',items,true],['unlessItem',items,false]]){
    const value=attr(node,key);
    if(value&&state.has(value)!==required)reasons.push((required?'Missing ':'Already present: ')+value);
  }
  const required=attr(node,'needsMarks').trim().split(/\s+/).filter(Boolean);
  for(const mark of required)if(!marks.has(mark))reasons.push('Missing mark '+mark);
  const excluded=attr(node,'unlessAllMarks').trim().split(/\s+/).filter(Boolean);
  if(excluded.length&&excluded.every(m=>marks.has(m)))reasons.push('All exclusion marks present');
  return reasons;
}
function grant(item,count=1){items.set(item,(items.get(item)||0)+count);}
function advance(){
  current=pending.shift()||null;
  if(current){
    if(attr(current,'sets'))events.add(attr(current,'sets'));
    if(attr(current,'gives'))grant(attr(current,'gives'));
  }else if(after){after();after=null;}
  preview();
}
function say(node,done){
  pending=node?children(node,'line'):[];
  after=done;advance();
}
function start(block){
  marks.clear();playing=block;current=null;pending=[];after=null;
  if(entry.tagName==='passive')say(entry,()=>{playing=null;});
  else preview();
}
function pick(choice){
  if(attr(choice,'marks'))marks.add(attr(choice,'marks'));
  let answer=choice;
  if(attr(choice,'buy')){
    const cost=Number(attr(choice,'pricePence'));
    if(balance<cost)answer=children(entry,'insufficientFunds')[0];
    else{balance-=cost;grant(attr(choice,'buy'),Number(attr(choice,'count')));}
  }
  say(answer,()=>{
    if(attr(choice,'ends')==='true')playing=null;
    else if(attr(choice,'next'))playing=blocks().find(b=>id(b)===attr(choice,'next'));
  });
}
function offer(item){
  const gifts=Array.from(entry.querySelectorAll(':scope > gifts > gift')).filter(g=>!hidden(g).length);
  const rule=gifts.find(g=>attr(g,'item')===item)||gifts.find(g=>attr(g,'item')==='any');
  if(!rule){status('Preview · gift declined');return;}
  if(attr(rule,'accept')==='true')items.delete(item);
  if(attr(rule,'marks'))marks.add(attr(rule,'marks'));
  say(rule,()=>{});
}
function preview(){
  const root=$('preview');root.replaceChildren();
  add(root,'h2','Playable preview');
  const controls=add(root,'div');controls.className='row';
  button(controls,'Play from start',()=>start(blocks()[0]||entry));
  if(selected.tagName==='block')button(controls,'Play from here',()=>start(selected));
  if(playing){
    const scene=add(root,'article');
    add(scene,'h3',id(playing));
    if(current){
      const speech=add(scene,'p',current.textContent);speech.style.whiteSpace='pre-line';
      button(scene,'Continue',advance);
    }else{
      for(const choice of children(playing,'choice')){
        const reasons=hidden(choice);
        if(reasons.length){const why=details(scene,'Hidden · '+attr(choice,'ask'));add(why,'p',reasons.join(', '));}
        else button(scene,attr(choice,'ask'),()=>pick(choice));
      }
      if(attr(entry,'allowGifts')!=='false')for(const item of items.keys())button(scene,'Offer '+item,()=>offer(item));
    }
  }
  const state=add(root,'article');add(state,'h3','Preview state');
  add(state,'p','Inventory · '+(Array.from(items,([k,n])=>n>1?k+' × '+n:k).join(', ')||'Empty'));
  add(state,'p','Global events · '+([...events].join(', ')||'None'));
  if(marks.size)add(state,'p','Local marks · '+[...marks].join(', '));
  const controls2=add(state,'div');controls2.className='row';
  for(const label of ['Add item','Set event']){
    button(controls2,label,()=>{
      const value=prompt(label==='Add item'?'Inventory item ID':'Global event key')?.trim();
      if(value){if(label==='Add item')grant(value);else events.add(value);preview();}
    });
  }
  if(entry.querySelector('[buy]'))button(controls2,'Balance · '+balance+'p',()=>{
    const value=prompt('Preview balance in pence',String(balance));
    if(value!==null&&Number.isSafeInteger(Number(value))&&Number(value)>=0){balance=Number(value);preview();}
  });
  button(state,'Reset preview',()=>{resetPreview();preview();});
  for(const [i,card] of Array.from($('map').querySelectorAll('article')).entries()){
    card.style.borderColor=playing===blocks()[i]?'#bce8c5':'';
  }
}
async function init(){
  const response=await fetch('/conversation-editor/venues');
  if(!response.ok)throw Error('Could not load venue list.');
  const names=await response.json(),query=new URLSearchParams(location.search);
  for(const name of names){
    const label=name.replace(/[-_]+/g,' ').replace(/\b[a-z]/g,letter=>letter.toUpperCase());
    option($('venue'),name,label);
  }
  $('venue').value=names.includes(query.get('venue'))?query.get('venue'):names.includes('pub')?'pub':names[0];
  await load($('venue').value,query);
}
init().catch(e=>status(e.message));
