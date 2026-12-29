import React from 'react'
import {createRoot} from 'react-dom/client'
import {EventPage, Icon} from './Event.jsx'
import './home.css'

function Home() {
  return <EventPage home>
    <nav className="actions" aria-label="اليوم الدراسي">
      <a href="/presence/"><Icon name="confirm"/>تأكيد الحضور / المشاركة<Icon name="arrow"/></a>
      <a href="/programme/"><Icon name="book"/>برنامج اليوم الدراسي<Icon name="arrow"/></a>
    </nav>
  </EventPage>
}

createRoot(document.getElementById('root')).render(<Home/>)
