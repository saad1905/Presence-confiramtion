import React from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage, Icon} from './Event.jsx'
import './programme.css'

const documents = PROGRAMME_PDFS

function Edition({href, label, tifinagh}) {
  const content = <>
    <span className="letter" aria-hidden="true">{tifinagh ? 'ⵣ' : 'ع'}</span>
    <span className="edition-name">
      <strong>{label}</strong>
      <span className="edition-script" dir="ltr">
        {tifinagh && <span lang="zgh-Tfng">ⵜⴰⵎⴰⵣⵉⵖⵜ</span>}
        <span>PDF</span>
      </span>
    </span>
    {href ? <Icon name="arrow"/> : <span className="soon">قريبًا</span>}
  </>
  return href
    ? <a className="edition" href={href} type="application/pdf" rel="noreferrer" hrefLang={tifinagh ? 'zgh-Tfng' : 'ar'}>{content}</a>
    : <button className="edition" disabled>{content}</button>
}

function Programme() {
  return <EventPage>
    <div className="intro">
      <h1>برنامج اليوم الدراسي</h1>
      <p>{documents.ar || documents.tif
        ? 'اختاروا النسخة التي تودّون الاطّلاع عليها.'
        : 'سيتوفر البرنامج قريبًا باللغتين العربية والأمازيغية.'}</p>
    </div>
    <div className="editions">
      <Edition label="النسخة العربية" href={documents.ar}/>
      <Edition label="النسخة الأمازيغية بتيفيناغ" href={documents.tif} tifinagh/>
    </div>
  </EventPage>
}

createRoot(document.getElementById('root')).render(<Programme/>)
