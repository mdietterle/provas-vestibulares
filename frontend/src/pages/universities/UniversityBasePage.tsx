import React from 'react'
import { Link } from 'react-router-dom'
import { getUniversityBySlug, CATEGORY_LABELS, type University } from '../../data/universities'
import AdSlot from '../../components/AdSlot'
import Seo from '../../components/Seo'
import PublicHeader from '../../components/PublicHeader'
import PublicFooter from '../../components/PublicFooter'
import Breadcrumb from '../../components/Breadcrumb'
import { getStudyGuide } from '../../data/studyGuides'

const ADSENSE_SLOT_PUBLIC = (import.meta.env.VITE_ADSENSE_SLOT_PUBLIC as string | undefined) || ''

interface Props {
  slug: string
  customContent?: React.ReactNode
}

export default function UniversityBasePage({ slug, customContent }: Props) {
  const u: University | undefined = getUniversityBySlug(slug)

  if (!u) {
    return (
      <div className="min-h-screen bg-prova-bg dark:bg-prova-bg flex items-center justify-center">
        <div className="text-center p-8 bg-prova-surface dark:bg-prova-surface rounded-2xl border border-prova-line shadow-sm">
          <h1 className="text-2xl font-bold mb-2 text-prova-ink-900">Universidade não encontrada</h1>
          <p className="text-prova-ink-500 mb-4">A instituição solicitada não está cadastrada.</p>
          <Link to="/universidades" className="text-prova-ink-500 font-semibold hover:underline">
            &larr; Voltar para todas as universidades
          </Link>
        </div>
      </div>
    )
  }

  const hasStudyGuide = !!getStudyGuide(u.slug)

  const faqs = [
    {
      q: `Como funciona o vestibular da ${u.shortName}?`,
      a: u.vestibularType,
    },
    {
      q: `Quando ocorre o exame/vestibular da ${u.shortName}?`,
      a: `${u.admissionCalendar} As datas exatas variam por edição. Consulte o edital oficial para confirmação.`,
    },
    ...(u.mainCourses.length > 0 ? [{
      q: `Quais os principais cursos da ${u.shortName}?`,
      a: `Dentre os cursos mais procurados destacam-se: ${u.mainCourses.join(', ')}.`,
    }] : []),
    {
      q: `Como praticar simulados para a ${u.shortName}?`,
      a: u.hasRealImporter
        ? `No Prova Online você encontra questões e simulados baseados nas provas reais publicadas pela ${u.shortName}.`
        : `Você pode realizar simulados no formato da ${u.shortName} gerados com suporte de IA segundo a matriz da instituição.`,
    },
  ]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollegeOrUniversity',
      name: u.fullName,
      alternateName: u.shortName,
      url: u.officialUrl,
      address: { '@type': 'PostalAddress', addressRegion: u.state, addressCountry: 'BR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ]

  return (
    <div className="min-h-screen bg-prova-bg dark:bg-prova-bg font-sans">
      <Seo
        title={`${u.shortName} (${u.fullName}) — Simulados, Provas e Informações | Prova Online`}
        description={`Guia completo da ${u.fullName} (${u.shortName}): vestibulares, cursos mais procurados, formato de provas e simulados.`}
        path={`/universidades/${u.slug}`}
        jsonLd={jsonLd}
      />
      <PublicHeader />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Universidades', to: '/universidades' }, { label: u.shortName }]} />

        {/* Hero Section */}
        <div className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6 sm:p-8 mb-8 shadow-sm">
          <div className="flex items-center gap-3 flex-wrap mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-prova-ink-500 dark:text-prova-ink-400 bg-prova-primary-soft dark:bg-prova-surface rounded-full px-3 py-1">
              {CATEGORY_LABELS[u.category]}
            </span>
            <span className="text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400">{u.state} — {u.region}</span>
            {u.hasRealImporter && (
              <span className="text-xs font-semibold text-prova-teal-600 dark:text-prova-teal-600 bg-prova-teal-soft dark:bg-prova-surface rounded-full px-3 py-1">
                Provas Reais no Banco
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-prova-ink-900 dark:text-prova-ink-900 mb-2">
            {u.fullName} ({u.shortName})
          </h1>
          <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400 leading-relaxed">
            {u.description}
          </p>
        </div>

        {/* Custom page content inserted here if available */}
        {customContent}

        {/* Main Information Sections */}
        <div className="space-y-8 text-sm leading-relaxed text-prova-ink-700 dark:text-prova-ink-700">
          <section className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6 shadow-sm">
<h2 className="text-lg font-bold mb-3 text-prova-ink-900 dark:text-prova-ink-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-prova-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Tipo de Vestibular e Seleção
            </h2>
            <p className="text-prova-ink-500 dark:text-prova-ink-500">{u.vestibularType}</p>
          </section>

          <section className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6 shadow-sm">
<h2 className="text-lg font-bold mb-3 text-prova-ink-900 dark:text-prova-ink-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-prova-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Calendário de Ingresso Típico
            </h2>
            <p className="text-prova-ink-500 dark:text-prova-ink-500">{u.admissionCalendar}</p>
            <p className="text-xs text-prova-ink-400 dark:text-prova-ink-400 mt-3">
              As datas são baseadas em padrões anteriores e podem variar. Consulte o edital no site oficial da instituição.
            </p>
          </section>

          {u.mainCourses.length > 0 && (
            <section className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6 shadow-sm">
  <h2 className="text-lg font-bold mb-3 text-prova-ink-900 dark:text-prova-ink-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-prova-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h5m-5 0V11m0 0h5m-5 0H7" />
                </svg>
                Cursos Mais Procurados
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {u.mainCourses.map(c => (
                  <div key={c} className="bg-prova-surface-muted dark:bg-prova-surface px-3 py-2 rounded-lg text-xs font-medium text-prova-ink-900 dark:text-prova-ink-900 border border-prova-line dark:border-prova-line">
                    {c}
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasStudyGuide && (
            <section className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">Guia de estudos: como estudar para {u.shortName}</h2>
              <p className="text-prova-ink-500 dark:text-prova-ink-500 mb-3">
                O que estudar e como estudar em cada matéria, com orientações e sites gratuitos para cada conteúdo.
              </p>
              <Link to={`/universidades/${u.slug}/como-estudar`} className="text-sm font-semibold text-prova-ink-500 dark:text-prova-ink-400 hover:underline">
                Ver o guia de estudos &rarr;
              </Link>
            </section>
          )}

          {u.notes && (
<section className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6">
              <h2 className="text-sm font-bold mb-1 text-prova-ink-900 dark:text-prova-ink-900">Observação importante</h2>
              <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400">{u.notes}</p>
            </section>
          )}

          <section className="bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold mb-4 text-prova-ink-900 dark:text-prova-ink-900">Perguntas Frequentes</h2>
            <div className="space-y-4 divide-y divide-prova-line dark:divide-prova-line">
              {faqs.map((f, idx) => (
                <div key={f.q} className={idx > 0 ? 'pt-4' : ''}>
                  <h3 className="font-semibold text-prova-ink-900 dark:text-prova-ink-900 mb-1">{f.q}</h3>
                  <p className="text-prova-ink-500 dark:text-prova-ink-500 text-xs">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-prova-navy-700 text-white p-6 rounded-2xl shadow-md">
            <div>
              <h3 className="font-bold text-lg mb-1">Treinar para a {u.shortName}</h3>
              <p className="text-xs text-white/80">Monte simulados com questões no estilo e nível da {u.shortName}.</p>
            </div>
<Link
              to="/entrar?perfil=aluno"
              className="px-5 py-2.5 rounded-xl bg-prova-surface text-prova-ink-900 font-bold text-xs hover:bg-prova-primary hover:text-white transition-colors shrink-0"
            >
              Criar Simulado
            </Link>
          </section>

          <section className="pt-2">
            <a
              href={u.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-prova-ink-500 dark:text-prova-ink-400 hover:underline"
            >
              Acessar site oficial do vestibular ({u.shortName}) &rarr;
            </a>
          </section>
        </div>

        <div className="mt-8">
          <AdSlot slot={ADSENSE_SLOT_PUBLIC} className="h-24" />
        </div>
      </div>
      <PublicFooter />
    </div>
  )
}
