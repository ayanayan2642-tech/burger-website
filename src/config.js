// Edit these values to configure the site.
export const BRAND = 'BURGER KINGDOM'
// WhatsApp number: country code + number, digits only (no +, spaces or leading 0)
export const WHATSAPP_NUMBER = '923120025195'
// Opens WhatsApp with a prefilled message; falls back to same-tab navigation if popups are blocked.
export const openWhatsApp = (text) => {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
  const w = window.open(url, '_blank')
  if (!w) window.location.href = url
}
export const CONTACT = {
  phone: '+92 312 0025195',
  tel: '+923120025195',
  address: 'Main Boulevard, Karachi, Pakistan',
  hours: 'Daily, 12 PM – 2 AM',
}
