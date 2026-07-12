import { sql } from "@vercel/postgres";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function garantirTabela() {
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      nome TEXT NOT NULL,
      telefone TEXT NOT NULL,
      cep TEXT,
      endereco TEXT,
      produto TEXT,
      horario TEXT,
      observacao TEXT,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;
}

function limpar(valor, maximo = 500) {
  return String(valor ?? "").trim().slice(0, maximo);
}

export async function POST(request) {
  try {
    const body = await request.json();

    const nome = limpar(body.nome, 200);
    const telefone = limpar(body.telefone, 40);

    if (!nome || !telefone) {
      return Response.json(
        { ok: false, erro: "Nome e telefone sao obrigatorios." },
        { status: 400 }
      );
    }

    const cep = limpar(body.cep, 20);
    const endereco = limpar(body.endereco, 300);
    const produto = limpar(body.produto, 100);
    const horario = limpar(body.horario, 60);
    const observacao = limpar(body.observacao, 1000);

    await garantirTabela();

    const resultado = await sql`
      INSERT INTO leads (nome, telefone, cep, endereco, produto, horario, observacao)
      VALUES (${nome}, ${telefone}, ${cep}, ${endereco}, ${produto}, ${horario}, ${observacao})
      RETURNING id, criado_em;
    `;

    return Response.json({ ok: true, lead: resultado.rows[0] }, { status: 201 });
  } catch (erro) {
    console.error("Erro ao salvar lead:", erro);
    return Response.json(
      { ok: false, erro: "Nao foi possivel salvar o lead." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  const chave = new URL(request.url).searchParams.get("key");

  if (!process.env.ADMIN_KEY || chave !== process.env.ADMIN_KEY) {
    return Response.json({ ok: false, erro: "Nao autorizado." }, { status: 401 });
  }

  try {
    await garantirTabela();
    const resultado = await sql`
      SELECT id, nome, telefone, cep, endereco, produto, horario, observacao, criado_em
      FROM leads
      ORDER BY criado_em DESC
      LIMIT 500;
    `;
    return Response.json({ ok: true, total: resultado.rowCount, leads: resultado.rows });
  } catch (erro) {
    console.error("Erro ao listar leads:", erro);
    return Response.json(
      { ok: false, erro: "Nao foi possivel listar os leads." },
      { status: 500 }
    );
  }
}
