import React, {useEffect, useRef, useState} from 'react'
import {Icon} from './Event.jsx'
import ministries from './ministries.json'

function normalize(text) {
  return text.normalize('NFKD').replace(/[\p{M}ـ]/gu, '')
    .replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const entries = ministries.map(name => ({name, key:normalize(name)}))

function suggest(text) {
  const query = normalize(text)
  if (!query) return []
  const words = query.split(' ')
  return entries.filter(({key}) => words.every(word => key.includes(word)))
    .sort((a,b) => Number(b.key === query) - Number(a.key === query))
    .slice(0, 5)
}

export function MinistryField({value, onChange, error}) {
  const input = useRef(null)
  const list = useRef(null)
  const [editing, setEditing] = useState(false)
  const [active, setActive] = useState(-1)
  const searching = editing && !!value.trim()
  const results = searching ? suggest(value) : []
  const open = results.length > 0
  const selected = !editing && ministries.includes(value)

  // Garder les suggestions au-dessus du clavier virtuel sans masquer la saisie.
  useEffect(() => {
    if (!open) return
    const viewport = window.visualViewport
    function reveal() {
      const height = viewport?.height ?? window.innerHeight
      const top = viewport?.offsetTop ?? 0
      const overflow = list.current.getBoundingClientRect().bottom - top - height + 8
      const space = input.current.getBoundingClientRect().top - top - 8
      if (overflow > 0 && space > 0) window.scrollBy(0, Math.min(overflow, space))
    }
    reveal()
    viewport?.addEventListener('resize', reveal)
    return () => viewport?.removeEventListener('resize', reveal)
  }, [open])

  function close() {
    setEditing(false)
    setActive(-1)
  }
  function choose(name) {
    onChange(name)
    close()
  }
  function keyDown(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape' && searching) {
      event.preventDefault()
      close()
    }
    if (!open) return
    if (event.key === 'Enter') {
      event.preventDefault()
      choose(results[Math.max(0, active)].name)
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = event.key === 'ArrowDown' ? (active + 1) % results.length
        : active <= 0 ? results.length - 1 : active - 1
      setActive(next)
      document.getElementById('ministry-'+next).scrollIntoView({block:'nearest'})
    }
  }

  return <div>
    <label htmlFor="office">المؤسسة</label>
    <div className="ministry">
      <div className={'input' + (selected ? ' chosen' : '')}>
        <Icon name="office"/>
        <input ref={input} id="office" name="office" type="text" required autoComplete="off"
          role="combobox" aria-autocomplete="list" aria-expanded={open}
          aria-controls={open ? 'ministries' : undefined}
          aria-activedescendant={open && active >= 0 ? 'ministry-'+active : undefined}
          aria-invalid={!!error} aria-describedby={error ? 'office-error' : undefined}
          placeholder="ابحث باسم الوزارة أو القطاع" value={value}
          onChange={event => {
            onChange(event.target.value)
            setEditing(true)
            setActive(-1)
          }}
          onKeyDown={keyDown} onBlur={close}/>
        {selected && <span aria-hidden="true" className="chosen-name">{value}</span>}
        {value && <button type="button" aria-label="مسح اسم المؤسسة" className="clear-office"
          onMouseDown={event => event.preventDefault()}
          onClick={() => {choose(''); input.current.focus()}}>×</button>}
      </div>
      {open && <ul ref={list} id="ministries" role="listbox" aria-label="الوزارات والقطاعات المقترحة"
        onMouseDown={event => event.preventDefault()}>
        {results.map(({name}, index) =>
          <li key={name} role="option" id={'ministry-'+index} aria-selected={active === index}
            onClick={() => {choose(name); input.current.blur()}}>{name}</li>)}
      </ul>}
    </div>
    {searching && !open && <small role="status">لا توجد نتائج. جرّب كلمة أخرى.</small>}
    {error && <small id="office-error" role="alert">{error}</small>}
  </div>
}
