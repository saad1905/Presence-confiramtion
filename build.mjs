import {build} from 'esbuild'
import {mkdir, writeFile} from 'node:fs/promises'
await mkdir('dist',{recursive:true})
await build({
  entryPoints:{app:'src/form.jsx',style:'src/form.css'},outdir:'dist',minify:true,
  bundle:true,charset:'utf8',target:'es2020',legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"'},
  loader:{'.webp':'dataurl','.svg':'dataurl','.woff2':'dataurl'}
})
await writeFile('dist/index.html',`<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>تأكيد الحضور | مديرية تنمية استعمال اللغة الأمازيغية</title>
<link rel="stylesheet" href="/style.css"><script defer src="/app.js"></script>
</head><body><div id="root"></div><noscript>يرجى تفعيل جافاسكريبت لعرض الاستمارة.</noscript></body></html>`)
