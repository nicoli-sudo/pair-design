const categories=document.querySelectorAll('.categories button')
const selections=document.querySelectorAll('.selection')
categories.forEach((button,index)=>{
  button.onclick=()=>{
    categories.forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)))
    selections.forEach((panel,i)=>panel.hidden=index!==i)
    window.dispatchEvent(new Event('resize'))
  }
})
