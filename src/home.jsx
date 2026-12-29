import React from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage, Icon} from './Event.jsx'
import './home.css'

function Home() {
  return <EventPage home>
    <nav className="actions" aria-label="اليوم الدراسي">
      <div className="ornament" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M16 1v30M4 4a12 11 0 0 0 24 0M4 28a12 11 0 0 1 24 0"/>
        </svg>
      </div>
      <a href="/presence/"><Icon name="confirm"/>تأكيد الحضور / المشاركة<Icon name="arrow"/></a>
      <a href="/programme/"><Icon name="book"/>برنامج اليوم الدراسي<Icon name="arrow"/></a>
    </nav>
  </EventPage>
}

createRoot(document.getElementById('root')).render(<Home/>)
