import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import Seo from '../components/Seo'
import PublicHeader from '../components/PublicHeader'
import PublicFooter from '../components/PublicFooter'
import Breadcrumb from '../components/Breadcrumb'

const ADSENSE_SLOT_PUBLIC = (import.meta.env.VITE_ADSENSE_SLOT_PUBLIC as string | undefined) || ''

const TOPICS = [
  'Como funciona a correção por IA?',
  'Integração com Google Classroom',
  'Migração de dados de outra plataforma',
  'Segurança e privacidade dos dados',
  'Suporte técnico e onboarding',
  'Agendar demonstração',
  'Dúvida sobre faturamento',
  'Outro assunto',
]

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    institution: '',
    topic: '',
    message: '',
    preferred_contact: 'email',
    phone: '',
    best_time: '',
  })

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    setLoading(false)
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-prova-bg dark:bg-prova-bg font-sans">
      <Seo
        title="Fale conosco — Prova Online"
        description="Entre em contato com o time do Prova Online para dúvidas sobre a plataforma, suporte técnico ou parcerias com escolas."
        path="/contact"
      />
      <PublicHeader />

      <div className="max-w-5xl mx-auto px-6 pt-8">
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Contato' }]} />
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-14 grid lg:grid-cols-5 gap-12">
        {/* Left — info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-4 bg-prova-primary-soft dark:bg-prova-surface text-prova-teal-600 dark:text-prova-teal-600">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              Falar com Especialista
            </span>
            <h1 className="font-display text-2xl font-bold text-prova-ink-900 dark:text-prova-ink-900 leading-tight mb-3">
              Tire suas dúvidas com quem entende de educação e tecnologia
            </h1>
            <p className="text-sm text-prova-ink-500 dark:text-prova-ink-500 leading-relaxed">
              Nossos especialistas em edtech estão prontos para responder qualquer pergunta sobre a plataforma, integrações ou como a IA pode se encaixar na sua rotina pedagógica.
            </p>
          </div>

          {/* Contact channels */}
          <div className="space-y-3">
            {[
              {
                icon: (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                ),
                title: 'E-mail',
                value: 'contato@provaonline.com.br',
                sub: 'Respondemos em até 4h em dias úteis',
                cls: 'bg-prova-primary-soft dark:bg-prova-surface text-prova-teal-600 dark:text-prova-teal-600',
              },
              {
                icon: (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                ),
                title: 'WhatsApp',
                value: '(11) 9 0000-0000',
                sub: 'Seg–Sex, 8h–18h',
                cls: 'bg-prova-teal-soft dark:bg-prova-surface text-prova-teal-600 dark:text-prova-teal-600',
              },
              {
                icon: (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                ),
                title: 'Videochamada',
                value: 'Agende uma demo',
                sub: 'Demonstração gratuita de 30 min',
                cls: 'bg-prova-primary-soft dark:bg-prova-surface text-prova-teal-600 dark:text-prova-teal-600',
              },
            ].map(c => (
              <div key={c.title} className="flex items-start gap-3 p-3 rounded-xl bg-prova-surface dark:bg-prova-surface border border-prova-line dark:border-prova-line">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${c.cls}`}>
                  {c.icon}
                </div>
                <div>
                  <p className="text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide">{c.title}</p>
                  <p className="text-sm font-medium text-prova-ink-900 dark:text-prova-ink-900">{c.value}</p>
                  <p className="text-xs text-prova-ink-500 dark:text-prova-ink-500">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Topics quick-select */}
          <div className="rounded-xl border border-prova-line p-4 bg-prova-surface dark:bg-prova-surface">
            <p className="text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-3">Perguntas mais comuns</p>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.slice(0, 6).map(t => (
                <button
                  key={t}
                  onClick={() => setForm(f => ({ ...f, topic: t }))}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    form.topic === t
                      ? 'bg-prova-teal-600 dark:bg-prova-teal-600 text-white border-prova-teal-600 dark:border-prova-teal-600'
                      : 'bg-prova-surface-muted dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 border-prova-line dark:border-prova-line'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-prova-line overflow-hidden">
            <div className="px-4 py-3 bg-prova-surface-muted dark:bg-prova-surface border-b border-prova-line">
              <p className="text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide">Horário de atendimento</p>
            </div>
            {[
              { day: 'Segunda – Sexta', hours: '08:00 – 18:00' },
              { day: 'Sábado', hours: '09:00 – 13:00' },
              { day: 'Domingo / Feriados', hours: 'Somente e-mail' },
            ].map(h => (
              <div key={h.day} className="flex justify-between px-4 py-2.5 border-b border-prova-line last:border-b-0 bg-prova-surface dark:bg-prova-surface">
                <span className="text-xs text-prova-ink-500">{h.day}</span>
                <span className="text-xs font-medium text-prova-ink-700">{h.hours}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — form */}
        <div className="lg:col-span-3">
          {sent ? (
            <div className="bg-prova-surface dark:bg-prova-surface rounded-2xl border border-prova-line p-10 text-center shadow-prova-success">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-prova-teal-soft">
                <svg className="w-8 h-8 text-prova-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="font-display text-xl font-bold text-prova-ink-900 dark:text-prova-ink-900 mb-2">Mensagem enviada!</h2>
              <p className="text-sm text-prova-ink-500 dark:text-prova-ink-500 leading-relaxed mb-6">
                Recebemos sua mensagem e um especialista entrará em contato pelo canal escolhido em até 4 horas (dias úteis).
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Link to="/entrar" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}>
                  Voltar ao início
                </Link>
                <Link to="/orcamento" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-prova-teal-600 dark:text-prova-teal-600 border border-prova-line dark:border-prova-line bg-prova-surface muted dark:bg-prova-surface hover:bg-prova-surface-muted dark:hover:bg-prova-surface transition-colors">
                  Solicitar orçamento
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-prova-surface dark:bg-prova-surface rounded-2xl border border-prova-line p-8 space-y-5 shadow-prova-success">
              <h2 className="font-display text-lg font-bold text-prova-ink-900 dark:text-prova-ink-900">Envie sua mensagem</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">Nome *</label>
                  <input
                    required
                    className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 placeholder-prova-ink-400 dark:placeholder-prova-ink-400 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                    placeholder="Seu nome"
                    value={form.name}
                    onChange={set('name')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">E-mail *</label>
                  <input
                    required
                    type="email"
                    className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 placeholder-prova-ink-400 dark:placeholder-prova-ink-400 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                    placeholder="voce@escola.edu.br"
                    value={form.email}
                    onChange={set('email')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">Instituição</label>
                <input
                  className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 placeholder-prova-ink-400 dark:placeholder-prova-ink-400 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                  placeholder="Nome da escola / rede (opcional)"
                  value={form.institution}
                  onChange={set('institution')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">Assunto *</label>
                <select
                  required
                  className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                  value={form.topic}
                  onChange={set('topic')}
                >
                  <option value="">Selecione o assunto...</option>
                  {TOPICS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">Sua mensagem *</label>
                <textarea
                  required
                  rows={5}
                  className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 placeholder-prova-ink-400 dark:placeholder-prova-ink-400 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all resize-none"
                  placeholder="Descreva sua dúvida com o máximo de detalhes. Quanto mais contexto você fornecer, melhor poderemos ajudar."
                  value={form.message}
                  onChange={set('message')}
                />
              </div>

              {/* Preferred contact */}
              <div>
                <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-2">Prefiro ser contactado por</label>
                <div className="flex gap-3 flex-wrap">
                  {[
                    { value: 'email', label: 'E-mail' },
                    { value: 'whatsapp', label: 'WhatsApp' },
                    { value: 'videocall', label: 'Videochamada' },
                  ].map(opt => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-all text-sm ${
                        form.preferred_contact === opt.value
                          ? 'border-prova-teal-600 dark:border-prova-teal-600 bg-prova-teal-soft dark:bg-prova-surface text-prova-teal-600 dark:text-prova-teal-600'
                          : 'border-prova-line dark:border-prova-line bg-prova-surface-muted dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900'
                      }`}
                    >
                      <input
                        type="radio"
                        name="preferred_contact"
                        value={opt.value}
                        checked={form.preferred_contact === opt.value}
                        onChange={set('preferred_contact')}
                        className="accent-prova-focus"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {(form.preferred_contact === 'whatsapp' || form.preferred_contact === 'videocall') && (
                <div className="grid sm:grid-cols-2 gap-4">
                  {form.preferred_contact === 'whatsapp' && (
                    <div>
                      <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">Número WhatsApp *</label>
                      <input
                        required
                        type="tel"
                        className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 placeholder-prova-ink-400 dark:placeholder-prova-ink-400 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                        placeholder="(11) 9 0000-0000"
                        value={form.phone}
                        onChange={set('phone')}
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-prova-ink-900 dark:text-prova-ink-900 uppercase tracking-wide mb-1.5">Melhor horário</label>
                    <select
                      className="w-full border border-prova-line dark:border-prova-line rounded-lg px-3 py-2.5 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                      value={form.best_time}
                      onChange={set('best_time')}
                    >
                      <option value="">Qualquer horário</option>
                      <option>Manhã (8h–12h)</option>
                      <option>Tarde (12h–17h)</option>
                      <option>Final da tarde (17h–19h)</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}
              >
                {loading ? 'Enviando...' : 'Enviar mensagem →'}
              </button>
              <p className="text-center text-xs text-prova-ink-400 dark:text-prova-ink-400">
                Respondemos em até 4 horas em dias úteis.
              </p>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-14">
        <AdSlot slot={ADSENSE_SLOT_PUBLIC} className="h-24" />
      </div>
      <PublicFooter />
    </div>
  )
}
