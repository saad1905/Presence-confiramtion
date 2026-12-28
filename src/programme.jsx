import React from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage} from './Event.jsx'
import './programme.css'

const documents = PROGRAMME_PDFS

function Booklet({tifinagh}) {
  return <span className="booklet" aria-hidden="true">
    <span className="booklet-cover">
      <span className={tifinagh ? 'yaz' : 'ayn'}>{tifinagh ? 'ⵣ' : 'ع'}</span>
    </span>
  </span>
}

function Edition({href, label, tifinagh}) {
  const content = <>
    <Booklet tifinagh={tifinagh}/>
    <strong>{label}</strong>
    {href ? <span className="open-pdf">
      <span>فتح <bdi>PDF</bdi></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 18 6 6m0 12V6h12"/>
      </svg>
    </span> : <span className="open-pdf">قريبًا</span>}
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
      <Edition label="النسخة الأمازيغية" href={documents.tif} tifinagh/>
    </div>
  </EventPage>
}

createRoot(document.getElementById('root')).render(<Programme/>)
