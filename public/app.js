const CONSULTOR_WHATSAPP = "5511999999999";

const form = document.querySelector("#leadForm");
const cepInput = document.querySelector("#cep");
const telefoneInput = document.querySelector("#telefone");
const preview = document.querySelector("#coveragePreview");
const signalStatus = document.querySelector("#signalStatus");

function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

function maskCep(value) {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function maskPhone(value) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

cepInput.addEventListener("input", () => {
  cepInput.value = maskCep(cepInput.value);
  const cep = onlyDigits(cepInput.value);

  if (cep.length === 8) {
    preview.classList.add("ready");
    preview.querySelector("p").textContent = "CEP pronto para consulta de cobertura.";
    signalStatus.textContent = "CEP informado";
  } else {
    preview.classList.remove("ready");
    preview.querySelector("p").textContent = "Digite o CEP para preparar a consulta.";
    signalStatus.textContent = "Aguardando CEP";
  }
});

telefoneInput.addEventListener("input", () => {
  telefoneInput.value = maskPhone(telefoneInput.value);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const lead = Object.fromEntries(data.entries());
  const cep = maskCep(lead.cep);

  const message = [
    "Novo interessado em planos Claro",
    "",
    `Nome: ${lead.nome}`,
    `WhatsApp: ${lead.telefone}`,
    `CEP: ${cep}`,
    `Endereco: ${lead.endereco || "Nao informado"}`,
    `Produto: ${lead.produto}`,
    `Melhor horario: ${lead.horario}`,
    `Observacao: ${lead.observacao || "Sem observacao"}`,
    "",
    "Solicitar validacao de cobertura/cabeamento para este endereco."
  ].join("\n");

  const url = `https://wa.me/${CONSULTOR_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});
