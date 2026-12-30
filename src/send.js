// URL publique du formulaire Google déployé. Aucune clé dans le navigateur.
const endpoint = 'https://script.google.com/macros/s/AKfycbwLl4imSDTWaddYO4fZsLhCydg2TU77nC8ZD_CFKr5_o-yrITOI6hvla2vfRQ5xRkr6/exec'

export async function send({office, id}) {
  // Le script déployé exige encore trois libellés non vides. Le bouton confirme la participation.
  const omitted = 'غير مطلوب'
  const data = {office, id, confirmed:true, family:omitted, given:omitted, position:omitted}
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 40000)
  try {
    // Un POST text/plain sans en-tête personnalisé évite la requête OPTIONS.
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'text/plain;charset=UTF-8'},
      body: JSON.stringify(data),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal
    })
    if (!response.ok) throw new Error('Service indisponible')
    const result = await response.json()
    if (result?.ok !== true || result.id !== data.id) throw new Error('Enregistrement non confirmé')
  } finally {
    clearTimeout(timeout)
  }
}
