const photos = document.querySelectorAll('.scenery img')
const menu = document.querySelector('#menu')
const questions = document.querySelector('.questions')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let pending = false
function fade(value) {
  const t = Math.min(1, Math.max(0, value))
  return t*t*(3-2*t)
}
function renderScene(){
  pending = false
  if (reduced.matches) return
  const height = innerHeight || 1
  const menuTop = menu.getBoundingClientRect().top / height
  const faqTop = questions.getBoundingClientRect().top / height
  const stages = [1, fade((.94-menuTop)/.84), fade((.85-faqTop)/.8)]
  photos.forEach((photo,index)=>{
    if(!photo.naturalWidth)return
    photo.style.opacity = stages[index]
    const progress = [1-menuTop, .5-menuTop, .5-faqTop][index]
    photo.style.transform = 'translateY('+Math.min(4,Math.max(-4,progress*5))+'%)'
  })
}
function scheduleScene(){
  if(!pending){pending=true;requestAnimationFrame(renderScene)}
}
photos.forEach(photo=>photo.addEventListener('load',scheduleScene))
addEventListener('scroll',scheduleScene,{passive:true})
addEventListener('resize',scheduleScene)
addEventListener('pageshow',scheduleScene)
reduced.addEventListener('change',scheduleScene)
renderScene()
