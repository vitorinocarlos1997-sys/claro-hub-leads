"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Download,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Users
} from "lucide-react";

function formatarData(valor) {
  if (!valor) return "-";
  try {
    return new Date(valor).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return String(valor);
  }
}

function paraCSV(leads) {
  const colunas = [
    "id",
    "nome",
    "telefone",
    "cep",
    "endereco",
    "produto",
    "horario",
    "observacao",
    "criado_em"
  ];
  const escapar = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const linhas = leads.map((l) => colunas.map((c) => escapar(l[c])).join(","));
  return [colunas.join(","), ...linhas].join("\n");
}

export default function AdminLeads() {
  const [chave, setChave] = useState("");
  const [autenticado, setAutenticado] = useState(false);
  const [leads, setLeads] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");

  useEffect(() => {
    const salva = typeof window !== "undefined" ? sessionStorage.getItem("admin_key") : "";
    if (salva) {
      setChave(salva);
      carregar(salva);
    }
  }, []);

  async function carregar(chaveUsada) {
    const k = chaveUsada ?? chave;
    if (!k) {
      setErro("Informe a chave de acesso.");
      return;
    }
    setCarregando(true);
    setErro("");
    try {
      const resposta = await fetch(`/api/leads?key=${encodeURIComponent(k)}`);
      const dados = await resposta.json();
      if (!resposta.ok || !dados.ok) {
        throw new Error(dados.erro || "Falha ao carregar.");
      }
      setLeads(dados.leads || []);
      setAutenticado(true);
      sessionStorage.setItem("admin_key", k);
    } catch (e) {
      setErro(e.message || "Nao foi possivel carregar os leads.");
      setAutenticado(false);
    } finally {
      setCarregando(false);
    }
  }

  function sair() {
    sessionStorage.removeItem("admin_key");
    setAutenticado(false);
    setLeads([]);
    setChave("");
  }

  function baixarCSV() {
    const csv = paraCSV(leadsFiltrados);
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const leadsFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return leads;
    return leads.filter((l) =>
      [l.nome, l.telefone, l.cep, l.endereco, l.produto]
        .map((v) => String(v ?? "").toLowerCase())
        .some((v) => v.includes(termo))
    );
  }, [leads, busca]);

  if (!autenticado) {
    return (
      <main style={estilos.telaLogin}>
        <form
          style={estilos.cardLogin}
          onSubmit={(e) => {
            e.preventDefault();
            carregar();
          }}
        >
          <div style={estilos.loginIcone}><ShieldCheck size={30} /></div>
          <h1 style={estilos.loginTitulo}>Painel de Leads</h1>
          <p style={estilos.loginTexto}>Informe a chave de acesso para visualizar os cadastros.</p>
          <input
            type="password"
            value={chave}
            onChange={(e) => setChave(e.target.value)}
            placeholder="Chave de acesso"
            style={estilos.input}
            autoFocus
          />
          {erro ? <p style={estilos.erro}>{erro}</p> : null}
          <button type="submit" style={estilos.botaoPrimario} disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main style={estilos.pagina}>
      <header style={estilos.topo}>
        <div style={estilos.topoTitulo}>
          <Users size={22} />
          <h1 style={estilos.h1}>Leads capturados</h1>
        </div>
        <div style={estilos.topoAcoes}>
          <button style={estilos.botaoSecundario} onClick={() => carregar()} disabled={carregando}>
            <RefreshCw size={16} />{carregando ? "Atualizando..." : "Atualizar"}
          </button>
          <button style={estilos.botaoSecundario} onClick={baixarCSV} disabled={!leadsFiltrados.length}>
            <Download size={16} />Exportar CSV
          </button>
          <button style={estilos.botaoSair} onClick={sair}>
            <LogOut size={16} />Sair
          </button>
        </div>
      </header>

      <section style={estilos.barra}>
        <div style={estilos.cardResumo}>
          <span style={estilos.resumoValor}>{leads.length}</span>
          <span style={estilos.resumoLabel}>total de leads</span>
        </div>
        <div style={estilos.buscaWrapper}>
          <Search size={18} style={{ opacity: 0.6 }} />
          <input
            style={estilos.buscaInput}
            placeholder="Buscar por nome, telefone, CEP, endereco ou produto"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </section>

      {erro ? <p style={estilos.erro}>{erro}</p> : null}

      <div style={estilos.tabelaWrapper}>
        <table style={estilos.tabela}>
          <thead>
            <tr>
              <th style={estilos.th}>Data</th>
              <th style={estilos.th}>Nome</th>
              <th style={estilos.th}>WhatsApp</th>
              <th style={estilos.th}>CEP</th>
              <th style={estilos.th}>Endereco</th>
              <th style={estilos.th}>Produto</th>
              <th style={estilos.th}>Horario</th>
              <th style={estilos.th}>Observacao</th>
            </tr>
          </thead>
          <tbody>
            {leadsFiltrados.map((l) => (
              <tr key={l.id} style={estilos.tr}>
                <td style={estilos.td}>{formatarData(l.criado_em)}</td>
                <td style={{ ...estilos.td, fontWeight: 600 }}>{l.nome}</td>
                <td style={estilos.td}>{l.telefone}</td>
                <td style={estilos.td}>{l.cep || "-"}</td>
                <td style={estilos.td}>{l.endereco || "-"}</td>
                <td style={estilos.td}>{l.produto || "-"}</td>
                <td style={estilos.td}>{l.horario || "-"}</td>
                <td style={estilos.td}>{l.observacao || "-"}</td>
              </tr>
            ))}
            {!leadsFiltrados.length ? (
              <tr>
                <td style={estilos.vazio} colSpan={8}>
                  {carregando ? "Carregando..." : "Nenhum lead encontrado."}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}

const estilos = {
  telaLogin: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "radial-gradient(circle at 30% 20%, #2a0000, #060000 60%)",
    padding: "20px",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
  },
  cardLogin: {
    width: "100%",
    maxWidth: "380px",
    background: "rgba(20,6,6,0.9)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "18px",
    padding: "34px 28px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
    color: "#fff"
  },
  loginIcone: {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    display: "grid",
    placeItems: "center",
    background: "linear-gradient(135deg, #e60000, #b30000)",
    color: "#fff"
  },
  loginTitulo: { margin: 0, fontSize: "22px" },
  loginTexto: { margin: 0, fontSize: "14px", color: "rgba(255,255,255,0.6)" },
  pagina: {
    minHeight: "100vh",
    background: "#0a0405",
    color: "#fff",
    padding: "clamp(18px, 4vw, 40px)",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
  },
  topo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "22px"
  },
  topoTitulo: { display: "flex", alignItems: "center", gap: "10px", color: "#ff4d4d" },
  h1: { margin: 0, fontSize: "clamp(20px, 3vw, 26px)", color: "#fff" },
  topoAcoes: { display: "flex", gap: "10px", flexWrap: "wrap" },
  barra: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "18px"
  },
  cardResumo: {
    display: "flex",
    flexDirection: "column",
    padding: "14px 20px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, rgba(230,0,0,0.18), rgba(230,0,0,0.05))",
    border: "1px solid rgba(230,0,0,0.3)",
    minWidth: "120px"
  },
  resumoValor: { fontSize: "28px", fontWeight: 700 },
  resumoLabel: { fontSize: "12px", color: "rgba(255,255,255,0.6)" },
  buscaWrapper: {
    flex: 1,
    minWidth: "240px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 16px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)"
  },
  buscaInput: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#fff",
    fontSize: "14px"
  },
  tabelaWrapper: {
    overflowX: "auto",
    borderRadius: "14px",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.02)"
  },
  tabela: { width: "100%", borderCollapse: "collapse", fontSize: "13px", minWidth: "900px" },
  th: {
    textAlign: "left",
    padding: "14px 16px",
    color: "rgba(255,255,255,0.55)",
    fontWeight: 600,
    textTransform: "uppercase",
    fontSize: "11px",
    letterSpacing: "0.04em",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(0,0,0,0.3)",
    position: "sticky",
    top: 0
  },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.05)" },
  td: { padding: "13px 16px", color: "rgba(255,255,255,0.85)", verticalAlign: "top" },
  vazio: { padding: "40px", textAlign: "center", color: "rgba(255,255,255,0.5)" },
  input: {
    padding: "13px 15px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(0,0,0,0.35)",
    color: "#fff",
    fontSize: "15px",
    outline: "none"
  },
  botaoPrimario: {
    padding: "13px 15px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #e60000, #b30000)",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer"
  },
  botaoSecundario: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.05)",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer"
  },
  botaoSair: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    borderRadius: "10px",
    border: "1px solid rgba(230,0,0,0.4)",
    background: "rgba(230,0,0,0.12)",
    color: "#ff8080",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer"
  },
  erro: { color: "#ff8080", fontSize: "13px", margin: "4px 0" }
};
