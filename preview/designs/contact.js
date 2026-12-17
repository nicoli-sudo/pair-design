const messageBox = document.querySelector('#message')
const emailLink = document.querySelector('#emailDraft')
const smsLink = document.querySelector('#smsDraft')
const recipient = emailLink.getAttribute('href')
const number = smsLink.getAttribute('href')
const subject = encodeURIComponent('Enquiry for ' + document.querySelector('header b').textContent)
const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
function prepareDrafts() {
  const body = encodeURIComponent(messageBox.value.trim())
  document.querySelectorAll(".whatsapp").forEach(link => {
    link.href = "https://wa.me/" + number.replace(/\D/g, "") + (body ? "?text=" + body : "")
  })
  emailLink.href = recipient + '?subject=' + subject + '&body=' + body
  smsLink.href = number + (body ? (appleMobile ? '&body=' : '?body=') + body : '')
}
messageBox.addEventListener('input', prepareDrafts)
window.addEventListener('pageshow', prepareDrafts)
prepareDrafts()

