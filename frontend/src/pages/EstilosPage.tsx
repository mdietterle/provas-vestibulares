import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import PublicHeader from '../components/PublicHeader'
import PublicFooter from '../components/PublicFooter'
import Breadcrumb from '../components/Breadcrumb'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Accordion, { AccordionItem } from '../components/Accordion'

export default function EstilosPage() {
  return (
    <div className="min-h-screen bg-surface text-ink-700 dark:text-ink-500">
      <Seo title="Guia de Estilo — Prova Online" description="Tokens de cores, tipografia, componentes base e diretrizes de UI do Prova Online." path="/dev/estilos" />
      <PublicHeader />
      <div className="max-w-5xl mx-auto px-6 py-16">
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Guia de estilo' }]} />

        <h1 className="text-4xl font-display font-bold mb-6">Guia de Estilo</h1>
        <p className="text-lg text-ink-500 mb-12">Tokens de cores, tipografia, componentes base e diretrizes de UI da Prova Online.</p>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Tokens de cor</h2>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="card-sm p-4 rounded-xl">
              <div className="w-8 h-8 rounded-lg mb-2" style={{ backgroundColor: '#0B5FA5' }} />
              <p className="text-xs font-mono text-ink-500">Primary</p>
              <p className="text-xs text-ink-500">#0B5FA5</p>
            </div>
            <div className="card-sm p-4 rounded-xl">
              <div className="w-8 h-8 rounded-lg mb-2" style={{ backgroundColor: '#094E88' }} />
              <p className="text-xs font-mono text-ink-500">Primary Hover</p>
              <p className="text-xs text-ink-500">#094E88</p>
            </div>
            <div className="card-sm p-4 rounded-xl">
              <div className="w-8 h-8 rounded-lg mb-2" style={{ backgroundColor: '#0E7C7B' }} />
              <p className="text-xs font-mono text-ink-500">Teal</p>
              <p className="text-xs text-ink-500">#0E7C7B</p>
            </div>
            <div className="card-sm p-4 rounded-xl">
              <div className="w-8 h-8 rounded-lg mb-2" style={{ backgroundColor: '#B45309' }} />
              <p className="text-xs font-mono text-ink-500">Amber</p>
              <p className="text-xs text-ink-500">#B45309</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Botões</h2>
          <div className="flex gap-4 flex-wrap">
            <Button variant="primary">Primário</Button>
            <Button variant="secondary">Secundário</Button>
            <Button variant="ghost">Fantasma</Button>
            <Button variant="danger">Perigo</Button>
            <Button variant="primary" size="sm">Pequeno</Button>
            <Button variant="primary" loading>Carregando</Button>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Inputs</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="E-mail" placeholder="nome@escola.edu.br" />
            <Input label="Senha" type="password" error="Campo obrigatório" />
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Cards</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card hover bordered>
              <h3 className="font-bold mb-2">Card com hover</h3>
              <p className="text-sm text-ink-500">Card interativo com sombra ao passar o mouse.</p>
            </Card>
            <Card hover bordered>
              <h3 className="font-bold mb-2">Card simples</h3>
              <p className="text-sm text-ink-500">Card padrão com borda sutil.</p>
            </Card>
            <Card hover bordered>
              <h3 className="font-bold mb-2">Card destaque</h3>
              <p className="text-sm text-ink-500">Use para informações importantes.</p>
            </Card>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Badges</h2>
          <div className="flex gap-3 flex-wrap">
            <Badge variant="primary">Primário</Badge>
            <Badge variant="teal">Teal</Badge>
            <Badge variant="amber">Amber</Badge>
            <Badge variant="neutral">Neutro</Badge>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Acordeão</h2>
          <Accordion>
            <AccordionItem header="O que é a Prova Online?">
              Plataforma de avaliação educacional com correção por IA para escolas e redes de ensino.
            </AccordionItem>
            <AccordionItem header="Quem pode usar?">
              Instituições de ensino, professores e alunos/vestibulandos.
            </AccordionItem>
            <AccordionItem header="Como funciona o tema escuro?">
              Alterna entre claro, escuro e sistema, lembrando a escolha no navegador.
            </AccordionItem>
          </Accordion>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-display font-bold mb-8">Tipografia</h2>
          <div className="space-y-4">
            <h1 className="text-4xl font-display font-bold">H1 — Título de página (Fraunces)</h1>
            <h2 className="text-2xl font-display font-bold">H2 — Título de seção (Fraunces)</h2>
            <h3 className="text-xl font-bold">H3 — Subtítulo (Inter)</h3>
            <p className="text-lg">Corpo grande — Inter, 18px</p>
            <p className="text-base">Corpo normal — Inter, 16px</p>
            <p className="text-sm text-ink-500">Texto pequeno / legenda — Inter, 14px</p>
          </div>
        </section>
      </div>
      <PublicFooter />
    </div>
  )
}