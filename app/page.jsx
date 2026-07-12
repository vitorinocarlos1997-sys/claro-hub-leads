"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Bolt,
  Bot,
  CheckCircle2,
  ChevronRight,
  Gauge,
  Headphones,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Router,
  Satellite,
  Search,
  ShieldCheck,
  Smartphone,
  Tv,
  Wifi,
  Zap
} from "lucide-react";

// Tenta pegar o número das variáveis de ambiente da Vercel, se não achar, usa o seu número padrão
const CONSULTOR_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || "5511980746523";

const planos = [
  { nome: "Claro Fibra Start", velocidade: "350 Mega", perfil: "Internet ultrarrapida", icon: Wifi, preco: "R$ 99,90", tags: ["Wi-Fi", "Instalacao", "Casa conectada"] },
  { nome: "Claro Combo Plus", velocidade: "500 Mega + TV", perfil: "Internet + TV", icon: Tv, preco: "R$ 169,90", tags: ["Canais ao vivo", "Streaming", "Controle total"], destaque: true },
  { nome: "Tudo Claro Max", velocidade: "750 Mega + TV + Chip", perfil: "Internet + TV + Chip", icon: Smartphone, preco: "R$ 229,90", tags: ["WhatsApp", "Apps inclusos", "Familia conectada"] }
];

const streamings = ["Netflix", "HBO", "Disney+", "globoplay", "prime video", "Apple TV", "Alexa"];

const cobertura = [
  ["Sao Paulo", 92],
  ["Guarulhos", 86],
  ["Santo Andre", 78],
  ["Campinas", 74],
  ["Osasco", 69]
];

function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

function maskCep(value) {
  const digits = onlyDigits(value).slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

function maskPhone(value) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function ClaroTechLeads() {
  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    cep: "",
    endereco: "",
    produto: "Internet fibra",
    horario: "Manha",
    observacao: ""
  });
  const [salvando, setSalvando] = useState(false);
  const [statusMensagem, setStatusMensagem] = useState("");
  const cepDigits = onlyDigits(form.cep);
  const coberturaPronta = cepDigits.length === 8;

  const score = useMemo(() => {
    let value = 24;
    if (form.nome) value += 14;
    if (onlyDigits(form.telefone).length >= 10) value += 18;
    if (coberturaPronta) value += 30;
    if (form.endereco) value += 8;
    if (form.observacao) value += 6;
    return Math.min(value, 100);
  }, [form, coberturaPronta]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function enviarLead(event) {
    event.preventDefault();
    setSalvando(true);
    setStatusMensagem("");

    try {
      const resposta = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const dados = await resposta.json();

      if (!resposta.ok || !dados.ok) {
        throw new Error(dados.erro || "Erro ao salvar lead.");
      }

      setStatusMensagem("Lead salvo com sucesso. Abrindo WhatsApp...");
    } catch (erro) {
      console.error(erro);
      setStatusMensagem("Nao foi possivel salvar no banco. Abrindo WhatsApp mesmo assim...");
    } finally {
      setSalvando(false);
    }

    const message = [
      "Novo lead Claro Hub",
      "",
      `Nome: ${form.nome}`,
      `WhatsApp: ${form.telefone}`,
      `CEP: ${form.cep}`,
      `Endereco: ${form.endereco || "Nao informado"}`,
      `Produto: ${form.produto}`,
      `Melhor horario: ${form.horario}`,
      `Observacao: ${form.observacao || "Sem observacao"}`,
      "",
      "Validar cobertura, cabeamento e melhor oferta para este cliente."
    ].join("\n");
    window.open(`https://wa.me/${CONSULTOR_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#inicio">
          <img src="/IMG-20260603-WA0058.jpg" className="brand-mark" alt="Consultor" style={{ objectFit: "cover" }} />
          <span><strong>Claro Hub</strong><small>Consulta inteligente</small></span>
        </a>
        <nav>
          <a href="#planos">Planos</a>
          <a href="#cobertura">Cobertura</a>
          <a href="#atendimento">Atendimento</a>
        </nav>
        <a className="top-cta" href="#consulta"><Search size={16} />Consultar CEP</a>
      </header>

      <section id="inicio" className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><Zap size={15} />Claro Tech Experience</p>
          <h1>Tudo junto. Tudo ilimitado. Tudo Claro.</h1>
          <p className="lead">Internet ultrarrapida, TV com canais ao vivo e chip com ligacoes, internet e WhatsApp em uma experiencia digital.</p>
          <div className="actions">
            <a className="button primary" href="#consulta">Iniciar consulta <ArrowRight size={18} /></a>
            <a className="button ghost" href="#planos">Ver catalogo</a>
          </div>
          <div className="trust-strip">
            <span><BadgeCheck size={16} />Lead qualificado</span>
            <span><MessageCircle size={16} />WhatsApp integrado</span>
            <span><ShieldCheck size={16} />Fluxo consultivo</span>
          </div>
        </div>

        <aside className="network-card">
          <div className="network-head">
            <span>Status da consulta</span>
            <b>{coberturaPronta ? "CEP pronto" : "Aguardando CEP"}</b>
          </div>
          <div className="orbital">
            <i className="orbit one" />
            <i className="orbit two" />
            <i className="orbit three" />
            <div className="router-core"><Router size={42} /></div>
          </div>
          <div className="network-metrics">
            <div><strong>750M</strong><span>fibra</span></div>
            <div><strong>5G</strong><span>movel</span></div>
            <div><strong>{score}%</strong><span>lead score</span></div>
          </div>
        </aside>
      </section>

      <section className="combo-strip">
        <div><Wifi size={32} /><strong>Internet</strong><span>ultrarrapida</span></div>
        <b>+</b>
        <div><Tv size={32} /><strong>TV</strong><span>canais ao vivo</span></div>
        <b>+</b>
        <div><Smartphone size={32} /><strong>Chip</strong><span>internet e WhatsApp</span></div>
      </section>

      <section className="kpi-band">
        <Metric icon={Activity} value="2 min" label="tempo medio de cadastro" />
        <Metric icon={Satellite} value="CEP" label="base para cobertura" />
        <Metric icon={Headphones} value="1:1" label="atendimento consultivo" />
        <Metric icon={Bot} value="Auto" label="mensagem padronizada" />
      </section>

      <section id="planos" className="plans">
        <div className="section-title">
          <p className="eyebrow">Catalogo Claro</p>
          <h2>Combos em destaque para vender a oferta completa.</h2>
        </div>
        <div className="streaming-rack">
          {streamings.map((item) => <span key={item}>{item}</span>)}
        </div>
        <div className="plan-grid">
          {planos.map((plano) => <PlanCard key={plano.nome} plano={plano} />)}
        </div>
      </section>

      <section id="consulta" className="consult-section">
        <div className="consult-panel">
          <p className="eyebrow">Consulta guiada</p>
          <h2>Informe os dados para validar cobertura.</h2>
          <p>O formulário prepara o atendimento e gera uma mensagem completa para o consultor continuar a negociação.</p>
          <div className="score-card">
            <span>Qualidade do lead</span>
            <strong>{score}%</strong>
            <div className="score-track"><i style={{ width: `${score}%` }} /></div>
          </div>
        </div>

        <form className="lead-form" onSubmit={enviarLead}>
          <div className="form-top">
            <h3>Dados do interessado</h3>
            <span>{coberturaPronta ? "CEP validado" : "Preencha o CEP"}</span>
          </div>
          <label>Nome completo<input value={form.nome} onChange={(e) => update("nome", e.target.value)} placeholder="Ex.: Ana Souza" required /></label>
          <div className="field-row">
            <label>WhatsApp<input value={form.telefone} onChange={(e) => update("telefone", maskPhone(e.target.value))} placeholder="(11) 99999-9999" required /></label>
            <label>CEP<input value={form.cep} onChange={(e) => update("cep", maskCep(e.target.value))} placeholder="00000-000" required /></label>
          </div>
          <label>Endereco<input value={form.endereco} onChange={(e) => update("endereco", e.target.value)} placeholder="Rua, numero, bairro, cidade" /></label>
          <div className="field-row">
            <label>Produto<select value={form.produto} onChange={(e) => update("produto", e.target.value)}><option>Internet fibra</option><option>Combo internet + TV</option><option>Celular / 5G</option><option>Quero comparar opcoes</option></select></label>
            <label>Melhor horario<select value={form.horario} onChange={(e) => update("horario", e.target.value)}><option>Manha</option><option>Tarde</option><option>Noite</option><option>Qualquer horario</option></select></label>
          </div>
          <label>Observacao<textarea value={form.observacao} onChange={(e) => update("observacao", e.target.value)} rows="3" placeholder="Ex.: ja sou cliente, quero trocar plano..." /></label>
          <div className={`coverage-preview ${coberturaPronta ? "ready" : ""}`}><MapPin size={18} /><span>{coberturaPronta ? "CEP pronto para consulta de disponibilidade." : "Digite o CEP para preparar a consulta."}</span></div>
          <button className="button primary submit" type="submit" disabled={salvando}>
            <MessageCircle size={18} />
            {salvando ? "Salvando..." : "Enviar para WhatsApp"}
          </button>
          {statusMensagem ? <p className="fine-print">{statusMensagem}</p> : null}
        </form>
      </section>

      <section id="cobertura" className="coverage-section">
        <div className="section-title">
          <p className="eyebrow">Inteligencia comercial</p>
          <h2>Visão de cobertura para priorizar atendimento.</h2>
        </div>
        <div className="coverage-grid">
          <div className="coverage-map">
            {cobertura.map(([cidade, pct]) => <div className="coverage-row" key={cidade}><span>{cidade}</span><div><i style={{ width: `${pct}%` }} /></div><b>{pct}%</b></div>)}
          </div>
          <div className="insight-card">
            <Bolt size={30} />
            <h3>Proxima camada</h3>
            <p>Conectar a base real de viabilidade, gravar historico de leads e criar fila de atendimento por consultor.</p>
          </div>
        </div>
      </section>

      <section id="atendimento" className="workflow">
        <WorkflowStep n="01" title="Cliente informa CEP" text="Dados essenciais entram pelo formulario." />
        <WorkflowStep n="02" title="Lead e qualificado" text="Score visual ajuda a priorizar o atendimento." />
        <WorkflowStep n="03" title="Consultor recebe no WhatsApp" text="Mensagem sai padronizada e pronta para acao." />
      </section>

      <footer style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center', textAlign: 'center', padding: '28px clamp(20px,6vw,92px)', color: 'rgba(255,255,255,0.62)', borderTop: '1px solid var(--line)', background: '#060000', fontSize: '13px' }}>
        <p style={{ margin: 0 }}>Claro Hub - Experiência demonstrativa em Next/React</p>
        <small style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', maxWidth: '700px', lineHeight: '1.4' }}>
          *Aviso Legal e LGPD: Os dados coletados neste formulário são estritamente confidenciais e utilizados de forma segura apenas para fins de consulta de viabilidade técnica e posterior contato comercial autorizado sobre os planos Claro.
        </small>
      </footer>

      {/* Botão flutuante do WhatsApp */}
      <a 
        href={`https://wa.me/${CONSULTOR_WHATSAPP}?text=Olá! Gostaria de consultar a cobertura da Claro para a minha região.`} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="whatsapp-float"
      >
        <MessageCircle size={26} />
      </a>
    </main>
  );
}

function Metric({ icon: Icon, value, label }) {
  return <article className="metric"><Icon size={22} /><strong>{value}</strong><span>{label}</span></article>;
}

function PlanCard({ plano }) {
  const Icon = plano.icon;
  return (
    <article className={`plan-card ${plano.destaque ? "featured" : ""}`}>
      <div className="plan-icon"><Icon size={26} /></div>
      <span>{plano.perfil}</span>
      <h3>{plano.nome}</h3>
      <strong>{plano.velocidade}</strong>
      <div className="price-box"><small>A partir de</small><b>{plano.preco}</b><em>/mes</em></div>
      <div className="tags">{plano.tags.map((tag) => <b key={tag}>{tag}</b>)}</div>
      <a href="#consulta">Consultar <ChevronRight size={16} /></a>
    </article>
  );
}

function WorkflowStep({ n, title, text }) {
  return <article><span>{n}</span><h3>{title}</h3><p>{text}</p></article>;
}
