// Home page hero: the Elias component with Annie's own content. Built into assets/hero.js, see README.md.
import { createRoot } from 'react-dom/client'
import { Elias } from '@/components/ui/elias-author-hero'
import type { EliasProps } from '@/components/ui/elias-author-hero'

const ink = '#22301A'
const props: EliasProps = {
  brand: { name: 'annie.ba', href: '#top' },
  navLinks: {
    left: [{ label: 'About', href: '#about' }, { label: 'Career', href: '#experience' }],
    right: [{ label: 'Projects', href: '#projects' }, { label: 'Insights', href: 'insights.html' }]
  },
  navCta: { label: 'Contact', href: '#contact' },
  navStatus: { label: 'Open to connect', detail: 'Ho Chi Minh City' },
  name: { first: 'Annie', last: 'Nguyen' },
  intro: {
    roles: ['Senior BA', 'CBAP', 'PSM I'],
    headline: ['Turning problems', 'into clear, buildable', 'requirements'],
    description: "I'm Nguyen Thai Lan Anh. 10 years in IT, from writing .NET code to business analysis in supply chain, finance and HRM."
  },
  portrait: { src: 'assets/annie-cutout.webp', alt: 'Annie Nguyen smiling, chin resting on her hand, with sunflower clips in her hair', width: 640, height: 800 },
  bookCard: { href: '#projects', open: 'Open', close: 'Close and show the next project:', folio: '1' },
  books: [
    { label: 'Current project', title: 'Vendor Portal', coverLines: ['Vendor', 'Portal'], topics: ['Otto', 'Supply chain'], art: 'path',
      colors: { cover: '#DCEBC8', type: ink, spine: '#4E8A25' }, chapter: '2025 – now', chapterTitle: 'Otto',
      text: 'Supply chain transparency, production steps, scope certificates, and the review and approval flows between Otto International and its vendors.' },
    { label: 'Previous project', title: 'FastMoney', coverLines: ['Fast', 'Money'], topics: ['MoMo', 'Finance'], art: 'sunrise',
      colors: { cover: '#FFE9A6', type: ink, spine: '#F9BC15' }, chapter: '2024 – 2025', chapterTitle: 'MoMo',
      text: 'Small consumer loans directly in the MoMo app, with fully digital onboarding and approval, connected to multiple financial partners.' },
    { label: 'Previous project', title: 'HomeX', coverLines: ['Home', 'X'], topics: ['Home Credit', 'Finance'], art: 'days',
      colors: { cover: '#CFE3B4', type: ink, spine: '#2F5E17' }, chapter: '2023 – 2024', chapterTitle: 'Home Credit',
      text: 'A mobile app for sales and retail agents to identify and score customers, then conclude contracts in a 3-step process.' },
    { label: 'Previous project', title: 'Salar Fusion', coverLines: ['Salar', 'Fusion'], topics: ['iDealogic', 'HRM'], art: 'lamp',
      colors: { cover: '#F3E3B0', type: ink, spine: '#7DA83F' }, chapter: '2020 – 2023', chapterTitle: 'iDealogic',
      text: 'HRM system of the Netherlands government: employee records, salary, pension and taxes under Dutch rules, payslips and reports.' }
  ],
  letter: {
    eyebrow: 'A note from Annie', greeting: 'Hi there,', stamp: 'Ready to build', postmark: 'Go-live', seal: 'A', sealing: 'Go-live', counter: 'Note',
    messages: [
      'I speak both languages: what the business needs and what engineers can build.',
      'I wrote code for four years, so my requirements are clear and realistic.',
      'I stay with the team from discovery to UAT, go-live and knowledge transfer.'
    ]
  },
  socialLinks: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/nguyenthailananh/' }]
}

// The opening plays once per visit, and never on a link straight to a section (index.html#projects)
const section = location.hash.length > 1 && location.hash !== '#top' ? document.getElementById(location.hash.slice(1)) : null
let seen = false
try { seen = sessionStorage.getItem('opening') === 'seen'; sessionStorage.setItem('opening', 'seen') } catch { /* storage blocked: play it */ }
const skip = { drawAt: 0, drawDuration: 0.01, floodAt: 0, floodDuration: 0.01, openAt: 0, openDuration: 0.01, fontTimeout: 0 }

const el = document.getElementById('hero')
if (el) {
  createRoot(el).render(<Elias {...props} splash={section || seen ? skip : undefined} />)
  // the hero can be taller than the space kept for it, so go to the section again once it is in place
  if (section) setTimeout(() => section.scrollIntoView({ behavior: 'instant' }), 250)
}
