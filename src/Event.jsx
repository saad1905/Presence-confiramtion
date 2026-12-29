import React from 'react'
import header from './assets/entete.webp'

const icons = {
  book: <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></>,
  user: <><circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1.5a7.5 5 0 0 1 15 0V21"/></>,
  office: <path d="m2 8 10-5.5L22 8H2Zm1 13h18M4 18h16M6 11v7m6-7v7m6-7v7"/>,
  work: <><rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12q10 5 20 0m-10 1v3"/></>,
  confirm: <><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12 2.8 2.8 5.7-5.7"/></>,
  arrow: <path d="M20 12H4m7-7-7 7 7 7"/>
}
export function Icon({name}) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function LibraryFooter() {
  return <footer>
    <time dateTime="2027-01-13"><Icon name="calendar"/>يوم الأربعاء 13 يناير 2027</time>
    <strong><Icon name="pin"/>المكتبة الوطنية للمملكة المغربية</strong>
  </footer>
}

export function EventPage({children, home = false}) {
  const Title = home ? 'h1' : 'p'
  return <main>
    <header>
      <img src={header} width="2496" height="556" alt="المملكة المغربية، وزارة الذكاء الاصطناعي والتحول الرقمي وإصلاح الإدارة، قطاع إصلاح الإدارة، الوزيرة المنتدبة"/>
      <Title className="event">
        تنظيم يوم دراسي بمناسبة <span>رأس السنة</span> الأمازيغية 2977 حول موضوع:{' '}
        <strong>"الأمازيغية: من التكريس الدستوري إلى التفعيل المؤسساتي".</strong>
      </Title>
    </header>
    {children}
    {!home && <a className="back-home" href="/">العودة إلى الصفحة الرئيسية<Icon name="arrow"/></a>}
    <LibraryFooter/>
  </main>
}
