import {send} from './send.js'
import React, {useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage, Icon} from './Event.jsx'

const fields = [
  ['family', 'الإسم العائلي', 'أدخل اسمك العائلي', 'family-name', 80, 'user'],
  ['given', 'الإسم الشخصي', 'أدخل اسمك الشخصي', 'given-name', 80, 'user'],
  ['office', 'المؤسسة', 'اسم المؤسسة', 'organization', 180, 'office'],
  ['position', 'الصفة', 'المنصب أو الصفة', 'organization-title', 140, 'work']
]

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
    if (!data.confirmed) issues.confirmed = 'يرجى تأكيد الحضور / المشاركة قبل الإرسال'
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
    <Icon name="confirm"/><h1>تم تسجيل <span>حضوركم / مشاركتكم بنجاح</span></h1><p>شكرًا لمشاركتكم.</p>
  </section>
  return <>
    <div className="intro attendance-intro">
      <h1>تأكيد الحضور / المشاركة</h1>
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
        <button type="submit">{state === 'sending' ? 'جارٍ التسجيل…' : <>تسجيل الحضور / المشاركة <Icon name="arrow"/></>}</button>
      </fieldset>
      {state === 'failed' && <p role="alert">تعذّر التحقق من تسجيل حضوركم / مشاركتكم. يرجى التحقق من الاتصال وإعادة المحاولة.</p>}
    </form>
  </>
}

createRoot(document.getElementById('root')).render(<EventPage><Attendance/></EventPage>)
