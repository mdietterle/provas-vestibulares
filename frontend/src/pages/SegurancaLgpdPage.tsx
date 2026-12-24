import { Link } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import Seo from '../components/Seo'
import PublicHeader from '../components/PublicHeader'
import PublicFooter from '../components/PublicFooter'
import Breadcrumb from '../components/Breadcrumb'

const ADSENSE_SLOT_PUBLIC = (import.meta.env.VITE_ADSENSE_SLOT_PUBLIC as string | undefined) || ''

export default function SegurancaLgpdPage() {
  return (
    <div className="min-h-screen bg-prova-bg dark:bg-prova-bg text-prova-ink-900 dark:text-prova-ink-900">
      <Seo
        title="Segurança e LGPD — Prova Online"
        description="Medidas de segurança e proteção de dados pessoais da plataforma Prova Online, conforme a Lei Geral de Proteção de Dados (LGPD)."
        path="/seguranca-e-lgpd"
      />
      <PublicHeader />
      <div className="max-w-3xl mx-auto px-6 py-16">
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Segurança e LGPD' }]} />

        <h1 className="text-3xl font-bold mt-2 mb-2">Segurança e LGPD</h1>
        <p className="text-sm text-prova-ink-500 mb-10">Última atualização: dezembro de 2026</p>

        <div className="space-y-8 text-sm leading-relaxed text-prova-ink-700 dark:text-prova-ink-700">
          <section>
            <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">1. Segurança da informação</h2>
            <p>
              A plataforma adota medidas técnicas e organizacionais para proteger os dados contra acesso não
              autorizado, destruição, perda, alteração, comunicação ou difusão não autorizadas. O acesso às
              contas é protegido por senha armazenada de forma criptografada e por cookie de sessão httpOnly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">2. Controle de acesso</h2>
            <p>
              O acesso a dados de alunos, professores e instituições é restrito a perfis autorizados. Cada
              usuário tem um perfil de papel definido (aluno, professor, administrador institucional ou owner)
              que determina quais recursos pode visualizar e modificar.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">3. LGPD — seus direitos</h2>
            <p>
              Nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode solicitar a qualquer
              momento: acesso aos seus dados, correção de informações incorretas, exclusão de conta e dados,
              portabilidade dos dados e informações sobre com quem compartilhamos seus dados.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">4. Compartilhamento com terceiros</h2>
            <p>
              Não vendemos seus dados pessoais a terceiros. Utilizamos fornecedores para envio de e-mails
              transacionais (Resend), correção assistida por Inteligência Artificial e exibição de anúncios no
              aplicativo mobile (Google AdMob), cada um sob obrigações de confidencialidade e segurança.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">5. Retenção</h2>
            <p>
              Mantemos seus dados enquanto sua conta estiver ativa ou conforme necessário para cumprir
              obrigações legais. Ao solicitar exclusão, seus dados pessoais são anonimados ou excluídos dentro
              dos prazos aplicáveis.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-2 text-prova-ink-900 dark:text-prova-ink-900">6. Contato</h2>
            <p>
              Dúvidas sobre segurança ou LGPD podem ser enviadas pela{' '}
              <Link to="/contato" className="text-prova-ink-500 dark:text-prova-ink-400 hover:underline">
                página de contato
              </Link>
              .
            </p>
          </section>
        </div>

        <div className="mt-12">
          <AdSlot slot={ADSENSE_SLOT_PUBLIC} className="h-24" />
        </div>
      </div>
      <PublicFooter />
    </div>
  )
}
