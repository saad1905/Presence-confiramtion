import {send} from './send.js'
import React, {useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage, Icon} from './Event.jsx'

const officeLimit = 180

function Attendance() {
  const [error, setError] = useState('')
  const [state, setState] = useState('ready')
  const request = useRef(null)
  const pending = useRef(false)
  const done = useRef(null)
  function change() {
    setError('')
    if (state === 'failed') setState('ready')
  }
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const input = event.currentTarget.elements.office
    const office = input.value.trim()
    if (!office || office.length > officeLimit || !/[\p{L}\p{N}]/u.test(office)) {
      setError(office ? 'يرجى التحقق من اسم المؤسسة' : 'يرجى إدخال اسم المؤسسة')
      input.focus()
      return
    }
    pending.current = true
    setState('sending')
    try {
      if (request.current?.office !== office) {
        request.current = {office, id:crypto.randomUUID()}
      }
      await send(request.current)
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
      <p>يرجى إدخال اسم المؤسسة لتأكيد التسجيل.</p>
    </div>
    <form onSubmit={submit} onChange={change} noValidate aria-busy={state === 'sending'}>
      <fieldset disabled={state === 'sending'}>
        <div>
          <label htmlFor="office">المؤسسة</label>
          <div className="input">
            <Icon name="office"/>
            <input type="text" id="office" name="office" autoComplete="organization" maxLength={officeLimit}
              placeholder="اسم المؤسسة" required dir="auto" aria-invalid={!!error}
              aria-describedby={error ? 'office-error' : undefined}/>
          </div>
          {error && <small id="office-error" role="alert">{error}</small>}
        </div>
        <button type="submit">{state === 'sending' ? 'جارٍ التسجيل…' : <>تسجيل الحضور / المشاركة <Icon name="arrow"/></>}</button>
      </fieldset>
      {state === 'failed' && <p role="alert">تعذّر التحقق من تسجيل حضوركم / مشاركتكم. يرجى التحقق من الاتصال وإعادة المحاولة.</p>}
    </form>
  </>
}

createRoot(document.getElementById('root')).render(<EventPage><Attendance/></EventPage>)
