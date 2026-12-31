import React, {useEffect, useRef, useState} from 'react'
import {Icon} from './Event.jsx'
import groups from './organizations.json'
import keywords from './category-keywords.json'

function normalize(text) {
  return text.normalize('NFKD').toLowerCase().replace(/[\p{M}ـ]/gu, '')
    .replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const entries = groups.flatMap(({category, names}) =>
  names.map(name => ({category, name, key:normalize(name), aliases:keywords[name]?.map(normalize)})))
export const organizations = entries.map(entry => entry.name)

function suggest(text) {
  const query = normalize(text)
  if (!query) return text.trim() ? [] : entries
  const words = query.split(' ')
  const matches = key => words.every(word => key.includes(word))
  // Tous les mots doivent correspondre à une même ligne. Seul le titre est sélectionnable.
  const direct = entries.filter(({key}) => matches(key))
  const related = entries.filter(({key, aliases}) => aliases?.some(matches) && !matches(key))
  return [...direct, ...related].sort((a,b) => Number(b.key === query) - Number(a.key === query))
}

export function OrganizationField({value, onChange, error}) {
  const input = useRef(null)
  const list = useRef(null)
  const [mode, setMode] = useState('closed')
  const [active, setActive] = useState(-1)
  const results = mode === 'all' ? entries : mode === 'filter' ? suggest(value) : []
  const open = results.length > 0
  const selected = mode === 'closed' && organizations.includes(value)

  useEffect(() => {
    if (!open) return
    if (active < 0) list.current.scrollTop = 0
    else list.current.querySelector('[aria-selected="true"]')?.scrollIntoView({block:'nearest'})
  }, [open, active, value, mode])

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

  function show() {
    if (mode !== 'closed') return
    const index = organizations.indexOf(value)
    setMode(index >= 0 || !value.trim() ? 'all' : 'filter')
    if (index >= 0) {
      input.current.select()
      setActive(index)
    }
  }
  function close() {
    setMode('closed')
    setActive(-1)
  }
  function choose(name) {
    onChange(name)
    close()
  }
  function keyDown(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape' && mode !== 'closed') {
      event.preventDefault()
      close()
      return
    }
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      show()
      return
    }
    if (!open) return
    if (event.key === 'Enter') {
      event.preventDefault()
      if (active >= 0 || value.trim()) choose(results[Math.max(0, active)].name)
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = event.key === 'ArrowDown' ? (active + 1) % results.length
        : active <= 0 ? results.length - 1 : active - 1
      setActive(next)
    }
  }

  return <div>
    <label htmlFor="office">المؤسسة</label>
    <div className="organization">
      <div className={'input' + (selected ? ' chosen' : '')}>
        <Icon name="office"/>
        <input ref={input} id="office" name="office" type="text" required autoComplete="off"
          role="combobox" aria-autocomplete="list" aria-expanded={open}
          aria-controls={open ? 'organizations' : undefined}
          aria-activedescendant={open && active >= 0 ? 'organization-'+active : undefined}
          aria-invalid={!!error} aria-describedby={error ? 'office-error' : undefined}
          placeholder="اختر أو ابحث بالاسم" value={value}
          onClick={show}
          onChange={event => {
            onChange(event.target.value)
            setMode('filter')
            setActive(-1)
          }}
          onKeyDown={keyDown} onBlur={close}/>
        {selected && <span aria-hidden="true" className="chosen-name">{value}</span>}
        {!value && <span className="dropdown-arrow" aria-hidden="true"/>}
        {value && <button type="button" aria-label="مسح اسم المؤسسة" className="clear-office"
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            onChange('')
            setMode('all')
            setActive(-1)
            input.current.focus()
          }}>×</button>}
      </div>
      {open && <ul ref={list} id="organizations" role="listbox" aria-label="المؤسسات والهيئات المقترحة"
        onMouseDown={event => event.preventDefault()}>
        {results.map(({name, category}, index) =>
          <React.Fragment key={name}>
            {results === entries && category && category !== results[index - 1]?.category &&
              <li className="category" role="presentation">{category}</li>}
            <li role="option" id={'organization-'+index} aria-selected={active === index}
              className={results === entries && !category ? 'standalone' : undefined}
              onClick={() => {choose(name); input.current.blur()}}>{name}</li>
          </React.Fragment>)}
      </ul>}
    </div>
    {error && <small id="office-error" role="alert">{error}</small>}
  </div>
}
