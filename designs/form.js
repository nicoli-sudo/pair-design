const dialog = document.querySelector('dialog')
const form = dialog.querySelector('form')
const [customer, date, detail] = form.querySelectorAll('input')
const vehicle = form.querySelector('select')
const output = form.querySelector('output')
const next = document.querySelector('#useDraft')
const site = document.querySelector('main').className
const closed = {bar:[1], grill:[2], garage:[0], mechanic:[6,0], restaurant:[1], rentals:[], gym:[0], salon:[0,1], shop:[], pharmacy:[0], supply:[0]}
const askFor = {gym:'Please tell us your main goal.', salon:'Please choose the service you would like.', shop:'Please list what you would like to pick up.', pharmacy:'Please tell us which prescription or item you need.', supply:'Please list what you would like to pick up.'}
const today = new Date().toLocaleDateString('sv-SE',{timeZone:'America/Barbados'})
const dayAfter = (value,count=1)=>new Date(Date.parse(value)+count*86400000).toISOString().slice(0,10)
const unavailable = value=>closed[site].includes(new Date(value).getUTCDay())
date.min=today
if(detail.type==='text')detail.maxLength=150
document.querySelectorAll('header button,footer button').forEach(button=>button.onclick=()=>dialog.showModal())
document.querySelector('#close').onclick=()=>dialog.close()
function update(){
  output.textContent=''
  next.hidden=true
  date.setCustomValidity(unavailable(date.value)?'Closed that day. Please choose another date.':'')
  if(vehicle)detail.min=dayAfter(date.value||today)
  if(detail.type==='text')detail.setCustomValidity(detail.value.trim()?'':askFor[site]||'Please describe your vehicle and request.')
}
form.addEventListener('input',update)
document.querySelector('#sample').onclick=()=>{
  customer.value='Alex Clarke'
  date.value=dayAfter(today)
  while(unavailable(date.value))date.value=dayAfter(date.value)
  detail.value=vehicle?dayAfter(date.value,3):({garage:'Suzuki Swift, oil service',mechanic:'Toyota Aqua, battery test',gym:'Get stronger',salon:'Silk press',shop:'Salt bread, limes and bottled water',pharmacy:'Repeat refill of my usual prescription',supply:'Braiding hair in colour 1B, three packs'}[site]||'4')
  update()
  form.requestSubmit()
}
form.onsubmit=event=>{
  event.preventDefault()
  const business=document.querySelector('header b').textContent
  const pretty=value=>new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
  let request
  if(vehicle){
    const days=(detail.valueAsNumber-date.valueAsNumber)/86400000
    request='I’d like to rent a '+vehicle.selectedOptions[0].textContent+' from '+pretty(date.value)+' to '+pretty(detail.value)+'. Estimated base price for '+days+' day'+(days===1?'':'s')+': BBD $'+days*Number(vehicle.value)+'.'
  }else if(detail.type==='number'){
    request='Could we visit on '+pretty(date.value)+'? Our group size is '+detail.value+'.'
  }else if(site==='gym'){
    request='I’d like to book my free visit on '+pretty(date.value)+'. My main goal: '+detail.value.trim()+'.'
  }else if(site==='salon'){
    request='I’d like to book an appointment on '+pretty(date.value)+' for: '+detail.value.trim()+'.'
  }else if(site==='shop'||site==='supply'){
    request='I’d like to pick up an order on '+pretty(date.value)+': '+detail.value.trim()+'.'
  }else if(site==='pharmacy'){
    request='I’d like to collect on '+pretty(date.value)+': '+detail.value.trim()+'.'
  }else{
    request='I’d like to arrange a visit on '+pretty(date.value)+'. Vehicle and request: '+detail.value.trim()+'.'
  }
  output.textContent='Hello '+business+', I’m '+customer.value.trim()+'. '+request+' Could you confirm availability?'
  next.hidden=false
  next.scrollIntoView({block:'nearest'})
}
next.onclick=()=>{
  const box=document.querySelector('#message')
  if(box.value.trim() && box.value!==output.textContent && !confirm('Replace the message you already typed?'))return
  box.value=output.textContent
  box.dispatchEvent(new Event('input',{bubbles:true}))
  dialog.close()
  document.querySelector('#contact').scrollIntoView()
  box.focus({preventScroll:true})
}
