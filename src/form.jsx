import {send} from './send.js'
import React, {useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage, Icon} from './Event.jsx'
import {OrganizationField} from './OrganizationField.jsx'

function Attendance() {
  const [office, setOffice] = useState('')
  const [error, setError] = useState('')
  const [missingConfirmation, setMissingConfirmation] = useState(false)
  const [state, setState] = useState('ready')
  const request = useRef(null)
  const pending = useRef(false)
  const done = useRef(null)
  function changeOffice(value) {
    setOffice(value)
    setError('')
    if (state === 'failed') setState('ready')
  }
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const input = event.currentTarget.elements.office
    const confirmation = event.currentTarget.elements.confirmed
    const confirmed = confirmation.checked
    setMissingConfirmation(!confirmed)
    const name = office.trim()
    if (!/[\p{L}\p{N}]/u.test(name)) {
      setError('يرجى إدخال اسم المؤسسة')
      input.focus()
      return
    }
    if (!confirmed) return confirmation.focus()
    pending.current = true
    setState('sending')
    try {
      if (request.current?.office !== name) {
        request.current = {office:name, id:crypto.randomUUID()}
      }
      await send({...request.current, confirmed})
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
      <p>اكتب اسم المؤسسة أو اخترها من القائمة.</p>
    </div>
    <form onSubmit={submit} noValidate aria-busy={state === 'sending'}>
      <fieldset disabled={state === 'sending'}>
        <OrganizationField value={office} onChange={changeOffice} error={error}/>
        <div>
          <label className="confirmation">
            <input type="checkbox" name="confirmed" required aria-invalid={missingConfirmation}
              onChange={() => {setMissingConfirmation(false); if (state === 'failed') setState('ready')}}
              aria-describedby={missingConfirmation ? 'confirmation-error' : undefined}/>
            أؤكد حضوري
          </label>
          {missingConfirmation && <small id="confirmation-error" role="alert">يرجى تأكيد الحضور قبل التسجيل.</small>}
        </div>
        <button type="submit">{state === 'sending' ? 'جارٍ التسجيل…' : <>تسجيل الحضور / المشاركة <Icon name="arrow"/></>}</button>
      </fieldset>
      {state === 'failed' && <p role="alert">تعذّر التحقق من تسجيل حضوركم / مشاركتكم. يرجى التحقق من الاتصال وإعادة المحاولة.</p>}
    </form>
  </>
}

createRoot(document.getElementById('root')).render(<EventPage><Attendance/></EventPage>)
