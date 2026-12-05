// Native modal dialogs block background pointer and keyboard interaction.
// Freeze the document separately to prevent mobile scroll chaining.
const root=document.documentElement;
const active=new Map();
let saved=null;
function lock(){
  if(saved)return;
  const body=document.body;
  const properties=['position','top','left','width'];
  saved={x:window.scrollX,y:window.scrollY,styles:properties.map(p=>[p,body.style.getPropertyValue(p),body.style.getPropertyPriority(p)])};
  root.classList.add('td-modal-open');
  body.style.position='fixed';body.style.top=`-${saved.y}px`;body.style.left=`-${saved.x}px`;body.style.width='100%';
}
function unlock(){
  if(!saved||active.size)return;
  const previous=saved;saved=null;
  for(const [p,v,priority] of previous.styles){if(v)document.body.style.setProperty(p,v,priority);else document.body.style.removeProperty(p);}
  root.classList.remove('td-modal-open');
  window.scrollTo({left:previous.x,top:previous.y,behavior:'instant'});
}
function release(dialog){
  if(!active.has(dialog)||dialog.open)return;
  const trigger=active.get(dialog);active.delete(dialog);unlock();
  if(trigger?.isConnected&&!active.size)trigger.focus({preventScroll:true});
}
const initialized=new WeakSet();
export function openModal(dialog){
  if(dialog.open)return;
  if(!initialized.has(dialog)){
    // Product details are keyboard-dismissible unless a review has unsaved input.
    // Other dialogs retain their existing protection.
    dialog.addEventListener('cancel',e=>{
      e.preventDefault();
      if(dialog.id!=='detail')return;
      const review=dialog.querySelector('.review-form');
      if(review&&(review.querySelector('textarea')?.value.trim()||review.querySelector('input[type=file]')?.files?.length||review.querySelector('.star-choice[aria-pressed="false"]')||review.querySelector('button[type=submit]:disabled,button.primary:disabled')))return;
      closeModal(dialog);
    });
    dialog.addEventListener('close',()=>release(dialog));
    initialized.add(dialog);
  }
  active.set(dialog,document.activeElement);lock();
  try{dialog.showModal();}catch(error){active.delete(dialog);unlock();throw error;}
}
export function closeModal(dialog){
  if(dialog.open)dialog.close();
  release(dialog);
}
