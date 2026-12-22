import { Link } from 'react-router-dom'
import AdSlot from '../../components/AdSlot'
import Seo from '../../components/Seo'
import PublicHeader from '../../components/PublicHeader'
import PublicFooter from '../../components/PublicFooter'
import Breadcrumb from '../../components/Breadcrumb'
import type { GuideSection, StudyGuide, StudyTopic } from '../../data/studyGuideTypes'

const ADSENSE_SLOT_PUBLIC = (import.meta.env.VITE_ADSENSE_SLOT_PUBLIC as string | undefined) || ''

const CARD = 'bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line rounded-2xl shadow-sm'

function TopicItem({ topic }: { topic: StudyTopic }) {
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <h4 className="font-semibold text-prova-ink-900 dark:text-prova-ink-900">{topic.title}</h4>
      <p className="mt-1 text-prova-ink-700 dark:text-prova-ink-400">{topic.summary}</p>
      {topic.links.length > 0 && (
        <p className="mt-2 text-xs text-prova-ink-500 dark:text-prova-ink-400">
          <span className="font-semibold">Onde estudar: </span>
          {topic.links.map((l, i) => (
            <span key={l.url}>
              {i > 0 && ' · '}
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-prova-ink-500 dark:text-prova-ink-400 font-medium hover:underline"
              >
                {l.label}
              </a>
            </span>
          ))}
        </p>
      )}
    </li>
  )
}

function groupTopics(topics: StudyTopic[]): { group?: string; items: StudyTopic[] }[] {
  const out: { group?: string; items: StudyTopic[] }[] = []
  for (const t of topics) {
    const last = out[out.length - 1]
    if (last && last.group === t.group) last.items.push(t)
    else out.push({ group: t.group, items: [t] })
  }
  return out
}

function Section({ section }: { section: GuideSection }) {
  const List = section.ordered ? 'ol' : 'ul'
  return (
    <section
      id={section.id}
      className={`${CARD} p-6 mb-8 text-sm leading-relaxed text-prova-ink-700 dark:text-prova-ink-400 scroll-mt-24`}
    >
      <h2 className="text-lg font-bold mb-3 text-prova-ink-900 dark:text-prova-ink-900">{section.title}</h2>
      {section.paragraphs?.map(p => (
        <p key={p} className="mb-3 last:mb-0">
          {p}
        </p>
      ))}
      {section.list && (
        <>
          {section.listTitle && (
            <h3 className="font-semibold text-prova-ink-900 dark:text-prova-ink-900 mt-4 mb-2">{section.listTitle}</h3>
          )}
          <List className={`${section.ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-1.5`}>
            {section.list.map(item => (
              <li key={item}>{item}</li>
            ))}
          </List>
        </>
      )}
      {section.sources && section.sources.length > 0 && (
        <ul className="mt-4 list-disc pl-5 space-y-1.5">
          {section.sources.map(l => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-prova-ink-500 dark:text-prova-ink-400 font-medium hover:underline">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      {section.link && (
        <p className="mt-4">
          <Link to={section.link.to} className="font-semibold text-prova-ink-500 dark:text-prova-ink-400 hover:underline">
            {section.link.label} &rarr;
          </Link>
        </p>
      )}
      {section.topics && (
        <ul className="mt-4 divide-y divide-prova-line dark:divide-prova-line">
          {section.topics.map(t => (
            <TopicItem key={t.id} topic={t} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default function StudyGuidePage({ guide }: { guide: StudyGuide }) {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.headline,
      description: guide.seoDescription,
      inLanguage: 'pt-BR',
      publisher: { '@type': 'Organization', name: 'Prova Online' },
    },
  ]

  return (
    <div className="min-h-screen bg-prova-bg dark:bg-prova-surface font-sans">
      <Seo title={guide.seoTitle} description={guide.seoDescription} path={guide.path} jsonLd={jsonLd} />
      <PublicHeader />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <Breadcrumb items={guide.breadcrumb} />

        <header className={`${CARD} p-6 sm:p-8 mb-8`}>
          <span className="text-xs font-bold uppercase tracking-wider text-prova-ink-500 dark:text-prova-ink-400 bg-prova-primary-soft dark:bg-prova-primary-soft rounded-full px-3 py-1">
            {guide.badge}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-prova-ink-900 dark:text-prova-ink-900 mt-3 mb-3">
            {guide.headline}
          </h1>
          <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400 leading-relaxed">
            {guide.intro}{' '}
            <a href={guide.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
              {guide.sourceLabel}
            </a>
            . Confira sempre o edital e os documentos oficiais em{' '}
            <a href={guide.officialUrl} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
              {guide.officialLabel}
            </a>
            .
          </p>
        </header>

        {guide.sections.map(s => (
          <Section key={s.title} section={s} />
        ))}

        {guide.subjects.length > 0 && (
        <nav aria-label="Matérias" className={`${CARD} p-6 mb-8`}>
          <h2 className="text-sm font-bold uppercase tracking-wider text-prova-ink-500 dark:text-prova-ink-400 mb-3">
            Matérias do guia
          </h2>
          <ul className="flex flex-wrap gap-2">
            {guide.subjects.map(s => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-block px-3 py-1.5 rounded-lg text-xs font-medium bg-prova-surface-muted dark:bg-prova-surface border border-prova-line dark:border-prova-line text-prova-ink-900 dark:text-prova-ink-900 hover:border-prova-ink-400 transition-colors"
                >
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        )}

        <div className="space-y-8 text-sm leading-relaxed text-prova-ink-700 dark:text-prova-ink-400">
          {guide.subjects.map(subject => (
            <section key={subject.id} id={subject.id} className={`${CARD} p-6 scroll-mt-24`}>
              <p className="text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 mb-1">{subject.group}</p>
              <h2 className="text-xl font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">{subject.name}</h2>
              <p className="mb-5 text-prova-ink-700 dark:text-prova-ink-400">{subject.intro}</p>

              <div className="rounded-xl border-l-4 border-prova-line dark:border-prova-line bg-prova-surface-muted dark:bg-prova-surface-muted p-4 mb-6">
                <h3 className="font-bold text-prova-ink-900 dark:text-prova-ink-900 mb-2">Orientações</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-prova-ink-700 dark:text-prova-ink-400">
                  {subject.orientacoes.map(o => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>

              <h3 className="font-bold text-prova-ink-900 dark:text-prova-ink-900 mb-3">O que estudar</h3>
              {groupTopics(subject.topics).map(block => (
                <div key={block.group ?? 'all'} className="mb-4 last:mb-0">
                  {block.group && (
                    <h3 className="text-xs font-bold uppercase tracking-wider text-prova-ink-500 dark:text-prova-ink-400 mb-2">
                      {block.group}
                    </h3>
                  )}
                  <ul className="divide-y divide-prova-line dark:divide-prova-line">
                    {block.items.map(t => (
                      <TopicItem key={t.id} topic={t} />
                    ))}
                  </ul>
                </div>
              ))}

              {subject.extra && (
                <div className="mt-6 pt-5 border-t border-prova-line dark:border-prova-line">
                  <h3 className="font-bold text-prova-ink-900 dark:text-prova-ink-900 mb-1">{subject.extra.title}</h3>
                  <p className="mb-3 text-prova-ink-700 dark:text-prova-ink-400">{subject.extra.intro}</p>
                  <ul className="divide-y divide-prova-line dark:divide-prova-line">
                    {subject.extra.items.map(t => (
                      <TopicItem key={t.id} topic={t} />
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}

          <section className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-prova-navy-700 to-prova-primary text-white p-6 rounded-2xl shadow-md">
            <div>
              <h3 className="font-bold text-lg mb-1">{guide.ctaTitle}</h3>
              <p className="text-xs text-white/80">{guide.ctaText}</p>
            </div>
            <Link
              to="/entrar?perfil=aluno"
              className="px-5 py-2.5 rounded-xl bg-white text-prova-ink-900 font-bold text-xs hover:bg-white/90 transition-colors shrink-0"
            >
              Criar Simulado
            </Link>
          </section>

          <p>
            <Link to={guide.backTo} className="font-semibold text-prova-ink-500 dark:text-prova-ink-400 hover:underline">
              &larr; {guide.backLabel}
            </Link>
          </p>
        </div>

        <div className="mt-8">
          <AdSlot slot={ADSENSE_SLOT_PUBLIC} className="h-24" />
        </div>
      </div>
      <PublicFooter />
    </div>
  )
}
