// Product rows: arrow scrolling, and a demo basket that turns into a message draft.
// Nothing is charged or sent: the customer reviews the message and sends it themselves.
const shopName = document.querySelector('header b').textContent
const box = document.querySelector('#message')
const bar = document.querySelector('.basket')
const basket = new Map()
const money = n => '$' + n.toFixed(2)

document.querySelectorAll('.row').forEach(row => {
  const list = row.querySelector('.cards')
  const prev = row.querySelector('.prev'), next = row.querySelector('.next')
  const step = dir => list.scrollBy({left: dir * list.clientWidth * .85, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
  const sync = () => {
    prev.disabled = list.scrollLeft < 4
    next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4
  }
  prev.onclick = () => step(-1)
  next.onclick = () => step(1)
  list.addEventListener('scroll', sync, {passive: true})
  addEventListener('resize', sync)
  sync()
})

function draft(text) {
  if (box.value.trim() && box.value !== text && !confirm('Replace the message you already typed?')) return
  box.value = text
  box.dispatchEvent(new Event('input', {bubbles: true}))
  document.querySelector('#contact').scrollIntoView()
  box.focus({preventScroll: true})
}

function render() {
  let count = 0, total = 0
  basket.forEach(item => { count += item.qty; total += item.qty * item.price })
  bar.hidden = count === 0
  document.querySelector('#basketCount').textContent = count + (count === 1 ? ' item' : ' items')
  document.querySelector('#basketTotal').textContent = 'BBD ' + money(total)
}

document.querySelectorAll('.card .shades').forEach(group => {
  const swatches = group.querySelectorAll('button')
  const label = group.parentElement.querySelector('.shade-name')
  swatches.forEach(swatch => swatch.onclick = () => {
    swatches.forEach(other => other.setAttribute('aria-pressed', String(other === swatch)))
    label.textContent = 'Colour: ' + swatch.dataset.shade
  })
})

document.querySelectorAll('.card .add').forEach(button => {
  const label = button.textContent
  button.onclick = () => {
    const shade = button.parentElement.querySelector('.shades [aria-pressed="true"]')
    const name = button.dataset.name + (shade ? ', colour ' + shade.dataset.shade : '')
    const item = basket.get(name) || {qty: 0, price: Number(button.dataset.price)}
    item.qty++
    basket.set(name, item)
    render()
    button.textContent = 'Added (' + item.qty + ')'
    clearTimeout(button.timer)
    button.timer = setTimeout(() => { button.textContent = label }, 1400)
  }
})

document.querySelectorAll('.card .ask').forEach(button => {
  button.onclick = () => draft('Hi ' + shopName + ', I’d like to ask about: ' + button.dataset.name + '.')
})

document.querySelector('#basketClear').onclick = () => { basket.clear(); render() }
document.querySelector('#basketSend').onclick = () => {
  let total = 0
  const lines = [...basket].map(([name, item]) => { total += item.qty * item.price; return item.qty + ' × ' + name + ' (' + money(item.qty * item.price) + ')' })
  draft('Hi ' + shopName + ', I’d like to order for pickup:\n' + lines.join('\n') + '\nEstimated total: BBD ' + money(total) + '. Could you confirm and let me know when it’s ready?')
}
