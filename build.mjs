import {build} from 'esbuild'
import {mkdir, writeFile} from 'node:fs/promises'

function pdfLink(name, defaultUrl) {
  const value = (process.env[name] ?? defaultUrl).trim()
  if (!value) return null
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password ||
      [...url.searchParams.keys()].some(key => /^(x-amz-.+|signature|expires|awsaccesskeyid)$/i.test(key))) {
    throw new Error(name + ' doit être une adresse HTTPS publique et permanente.')
  }
  return url.href
}
const documents = {
  ar: pdfLink('PROGRAMME_AR_URL', 'https://ddula-programme-2977.s3.eu-west-2.amazonaws.com/DDULA-Programme-Journee-Etude-13-01-2027-AR.pdf'),
  tif: pdfLink('PROGRAMME_TIF_URL', 'https://ddula-programme-2977.s3.eu-west-2.amazonaws.com/DDULA-Programme-Journee-Etude-13-01-2027-TIF.pdf')
}
if (documents.ar && documents.ar === documents.tif) throw new Error('Utilisez deux liens PDF distincts.')

await mkdir('dist/programme',{recursive:true})
await mkdir('dist/presence',{recursive:true})
await build({
  entryPoints:{home:'src/home.jsx',app:'src/form.jsx',style:'src/form.css',programme:'src/programme.jsx'},outdir:'dist',minify:true,
  bundle:true,charset:'utf8',target:'es2020',legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"',PROGRAMME_PDFS:JSON.stringify(documents)},
  loader:{'.webp':'dataurl','.svg':'dataurl','.woff2':'dataurl'}
})
function page(title,entry) {
  return `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${title} | مديرية تنمية استعمال اللغة الأمازيغية</title>
<link rel="stylesheet" href="/style.css">${entry === 'app' ? '' : `<link rel="stylesheet" href="/${entry}.css">`}
<script defer src="/${entry}.js"></script>
</head><body><div id="root"></div><noscript>يرجى تفعيل جافاسكريبت لعرض الصفحة.</noscript></body></html>`
}
await writeFile('dist/index.html',page('تأكيد الحضور / المشاركة والبرنامج','home'))
await writeFile('dist/presence/index.html',page('تأكيد الحضور / المشاركة','app'))
await writeFile('dist/programme/index.html',page('برنامج اليوم الدراسي','programme'))
