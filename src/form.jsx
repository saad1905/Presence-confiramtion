import {send} from './send.js'
import React, {useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import header from './assets/entete.webp'

const fields = [
  ['family', 'الاسم العائلي', 'أدخل اسمك العائلي', 'family-name', 80, 'user'],
  ['given', 'الاسم الشخصي', 'أدخل اسمك الشخصي', 'given-name', 80, 'user'],
  ['office', 'الإدارة', 'اسم الإدارة أو المؤسسة', 'organization', 180, 'office'],
  ['position', 'الصفة', 'المنصب أو الصفة', 'organization-title', 140, 'work']
]
const icons = {
  user: <><circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1.5a7.5 5 0 0 1 15 0V21"/></>,
  office: <path d="m2 8 10-5.5L22 8H2Zm1 13h18M4 18h16M6 11v7m6-7v7m6-7v7"/>,
  work: <><rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12q10 5 20 0m-10 1v3"/></>,
  confirm: <><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12 2.8 2.8 5.7-5.7"/></>,
  arrow: <path d="M20 12H4m7-7-7 7 7 7"/>
}
function Icon({name}) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function Attendance() {
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('ready')
  const request = useRef(null)
  const pending = useRef(false)
  const done = useRef(null)
  function change(event) {
    const name = event.target.name
    if (errors[name]) setErrors({...errors, [name]: null})
    if (state === 'failed') setState('ready')
  }
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const data = {confirmed:form.elements.confirmed.checked}
    const issues = {}
    for (const [key,label,, ,limit] of fields) {
      data[key] = form.elements[key].value.trim()
      if (!data[key]) issues[key] = 'يرجى إدخال ' + label
      else if (data[key].length > limit || !/[\p{L}\p{N}]/u.test(data[key])) issues[key] = 'يرجى التحقق من هذا الحقل'
    }
    if (!data.confirmed) issues.confirmed = 'يرجى تأكيد الحضور قبل الإرسال'
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) return form.elements[first].focus()
    pending.current = true
    setState('sending')
    try {
      const content = JSON.stringify(data)
      if (request.current?.content !== content) {
        request.current = {content, id:crypto.randomUUID()}
      }
      await send({...data, id:request.current.id})
      setState('done')
      requestAnimationFrame(() => done.current?.focus())
    } catch {
      setState('failed')
    } finally {
      pending.current = false
    }
  }
  if (state === 'done') return <section tabIndex="-1" ref={done} className="success" role="status">
    <Icon name="confirm"/><h1>تم تسجيل حضوركم بنجاح</h1><p>شكرًا لمشاركتكم.</p>
  </section>
  return <>
    <div className="intro">
      <h1>تأكيد الحضور</h1>
      <p>يرجى ملء جميع الحقول أدناه لتأكيد حضوركم.</p>
    </div>
    <form onSubmit={submit} onChange={change} noValidate aria-busy={state === 'sending'}>
      <fieldset disabled={state === 'sending'}>
        {fields.map(([name,label,hint,autocomplete,limit,icon]) =>
          <div key={name} className={'field '+name}>
            <label htmlFor={name}>{label}</label>
            <div className="input">
              <Icon name={icon}/>
              <input type="text" id={name} name={name} autoComplete={autocomplete} maxLength={limit}
                placeholder={hint} required dir="auto" aria-invalid={!!errors[name]}
                aria-describedby={errors[name] ? name+'-error' : undefined}/>
            </div>
            {errors[name] && <small id={name+'-error'}>{errors[name]}</small>}
          </div>)}
        <div className="check">
          <label><input type="checkbox" name="confirmed" required aria-invalid={!!errors.confirmed}
            aria-describedby={errors.confirmed?'check-error':undefined}/>أؤكد حضوري</label>
          {errors.confirmed && <small id="check-error">{errors.confirmed}</small>}
        </div>
        <button type="submit">{state === 'sending' ? 'جارٍ التسجيل…' : <>تسجيل الحضور <Icon name="arrow"/></>}</button>
      </fieldset>
      {state === 'failed' && <p role="alert">تعذّر التحقق من تسجيل حضوركم. يرجى التحقق من الاتصال وإعادة المحاولة.</p>}
    </form>
  </>
}

function LibraryFooter() {
  return <footer>
    <time dateTime="2027-01-13">يوم الأربعاء 13 يناير 2027</time>
    <address>
      <strong>بالمكتبة الوطنية للمملكة المغربية</strong>
      <div>شارع ابن خلدون، ص.ب. 1003، أكدال، الرباط</div>
      <div className="contacts">
        <span>الهاتف <a href="tel:+212537272300" dir="ltr">+212 5 37 27 23 00</a></span>
        <span>الفاكس <bdi dir="ltr">+212 5 37 77 74 30</bdi></span>
      </div>
      <div className="contacts" dir="ltr">
        <a href="mailto:bnrm@bnrm.ma">bnrm@bnrm.ma</a>
        <a href="https://www.bnrm.ma/" target="_blank" rel="noopener noreferrer">www.bnrm.ma</a>
      </div>
    </address>
  </footer>
}

createRoot(document.getElementById('root')).render(<main>
  <header>
    <img src={header} width="1980" height="552" alt="المملكة المغربية، وزارة الذكاء الاصطناعي والتحول الرقمي وإصلاح الإدارة، مديرية تنمية استعمال اللغة الأمازيغية"/>
    <p className="event">
      تنظيم يوم دراسي بمناسبة <span>رأس السنة</span> الأمازيغية 2977 حول موضوع:{' '}
      <strong>"الأمازيغية: من التكريس الدستوري إلى التفعيل المؤسساتي".</strong>
    </p>
  </header>
  <Attendance/>
  <LibraryFooter/>
</main>)
