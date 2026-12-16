fetch('/api/'+site).then(r=>r.ok?r.json():null).then(data=>{
 if(!data?.signedIn)return
 document.querySelector('.login').textContent='Account'
 const saved=data.profile
 if(!saved||customer.value||date.value||detail.value)return
 customer.value=saved.name
 if(saved.preference){
  if(vehicle)vehicle.value=saved.preference
  else detail.value=saved.preference
 }
}).catch(()=>{})
