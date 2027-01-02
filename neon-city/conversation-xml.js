// SPDX-License-Identifier: AGPL-3.0-only
// Compile dialogue data once. StaffTalk and PassiveConversation own playback.
export async function loadConversations(url,items=[],signal,purchases={}){
  const response=await fetch(url,{signal});
  if(!response.ok)throw new Error(`Cannot load ${url}: HTTP ${response.status}`);
  return parseConversations(await response.text(),url,items,purchases);
}

export function parseConversations(source,url,items=[],purchases={}){
  const doc=new DOMParser().parseFromString(source,'application/xml');
  const error=doc.querySelector('parsererror');
  if(error)throw new Error(`${url}: ${error.textContent}`);
  const inventory=new Map(items.map(item=>[item.id,item]));
  const passive=Object.create(null),interactive=Object.create(null);
  for(const node of doc.documentElement.children){
    const id=node.getAttribute('id');
    function fail(message){throw new Error(`${url} (${id}): ${message}`);}
    function lines(parent){
      return Array.from(parent.children,line=>{
        if(line.tagName!=='line')fail(`Unexpected <${line.tagName}> in <${parent.tagName}>`);
        const say=line.textContent.trim(),sets=line.getAttribute('sets'),item=line.getAttribute('gives');
        if(item&&!inventory.has(item))fail(`Unknown inventory item "${item}"`);
        if(item)return {say,sets,gives:inventory.get(item)};
        return sets?{say,sets}:say;
      });
    }
    if(!id)fail('Missing conversation id');
    if(node.tagName==='passive'){
      if(id in passive)fail('Duplicate passive conversation');
      passive[id]=lines(node);
      continue;
    }
    if(node.tagName!=='interactive'||id in interactive)fail('Unknown or duplicate conversation');
    const blocks=Array.from(node.querySelectorAll(':scope > block'));
    const indices=new Map(),choices=Object.create(null);
    for(const [index,block] of blocks.entries()){
      const name=block.getAttribute('id');
      if(!name||indices.has(name))fail('Missing or duplicate block id');
      indices.set(name,index);
    }
    if(!blocks.length)fail('Missing conversation block');
    const insufficientFunds=node.querySelector(':scope > insufficientFunds');
    const declined=insufficientFunds?lines(insufficientFunds):[];
    const houseOffer=node.querySelector(':scope > complimentary');
    const complimentary=houseOffer?lines(houseOffer):[];
    const script=blocks.map(block=>Array.from(block.children,element=>{
      const ask=element.getAttribute('ask');
      if(element.tagName!=='choice'||!ask)fail('Expected a choice with an ask attribute');
      const answer=lines(element);
      const choice={ask,answer};
      if(element.hasAttribute('buy')){
        const item=element.getAttribute('buy');
        if(!Object.hasOwn(purchases,item))fail(`Unknown purchase item "${item}"`);
        const count=Number(element.getAttribute('count')),price=Number(element.getAttribute('pricePence'));
        if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(price)||price<1)
          fail(`Invalid quantity or price for "${ask}"`);
        if(!declined.length)fail(`Missing insufficientFunds reply for "${ask}"`);
        choice.answer=()=>{
          const outcome=purchases[item](count,price);
          if(outcome==='complimentary')return complimentary;
          return outcome?answer:declined;
        };
      }
      for(const key of ['needs','unless','needsItem','unlessItem','marks','starts']){
        if(element.hasAttribute(key))choice[key]=element.getAttribute(key);
      }
      if(element.hasAttribute('unlessAllMarks'))choice.unlessAllMarks=element.getAttribute('unlessAllMarks').trim().split(/\s+/);
      if(element.hasAttribute('needsMarks'))choice.needsMarks=element.getAttribute('needsMarks').trim().split(/\s+/);
      if(element.getAttribute('ends')==='true')choice.ends=true;
      const next=element.getAttribute('next');
      if(next!==null){
        if(!indices.has(next))fail(`Unknown destination block "${next}"`);
        choice.next=indices.get(next);
      }
      const name=element.getAttribute('id');
      if(name){
        if(name in choices)fail(`Duplicate choice "${name}"`);
        choices[name]=choice;
      }
      return choice;
    }));
    if(node.getAttribute('allowGifts')==='false'){
      for(const block of script)block.allowGifts=false;
    }
    const gifts=Object.create(null),rules=new Map();
    for(const element of node.querySelectorAll(':scope > gifts > gift')){
      const item=element.getAttribute('item');
      if(!item)fail('Missing gift item');
      const reply={answer:lines(element)};
      if(element.getAttribute('accept')==='true')reply.accept=true;
      if(element.hasAttribute('marks'))reply.marks=element.getAttribute('marks');
      if(!rules.has(item))rules.set(item,[]);
      rules.get(item).push({reply,needs:element.getAttribute('needs'),unless:element.getAttribute('unless')});
    }
    for(const [item,variants] of rules){
      gifts[item]=record=>variants.find(({needs,unless})=>
        (!needs||needs in record)&&(!unless||!(unless in record)))?.reply;
    }
    interactive[id]={label:node.getAttribute('label'),script:script.length===1?script[0]:script,gifts,choices};
  }
  return {passive,interactive};
}
