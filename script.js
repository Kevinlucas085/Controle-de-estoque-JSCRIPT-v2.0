// Chaves usadas no navegador (modo demo)
const CHAVE_DADOS = "estoque_demo_itens";
const CHAVE_SESSAO = "estoque_demo_usuario";

let itens = [];
let idParaExcluir = null;
let idParaBaixa = null;
let campoOrdenacao = "dataEntrada";
let ordemCrescente = false;

function dataOffsetISO(dias = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function hojeISO() {
  return dataOffsetISO(0);
}

function gerarSKU() {
  return `EST-${Math.floor(1000 + Math.random() * 9000)}`;
}

function dadosIniciais() {
  return [
    {
      id: "it-1",
      sku: "EST-1042",
      nome: "Filé de Frango Congelado",
      categoria: "Alimentos",
      quantidade: 85,
      unidade: "kg",
      valorUnitario: 22.90,
      fornecedor: "Frios Nordeste",
      lote: "FN-2601",
      dataEntrada: dataOffsetISO(-2),
      dataFabricacao: dataOffsetISO(-15),
      dataValidade: dataOffsetISO(60),
      nfNumero: "000148201",
      nfSerie: "1",
      nfEmissao: dataOffsetISO(-3),
      nfChave: "",
      observacoes: "Guardado na câmara fria 01."
    },
    {
      id: "it-2",
      sku: "EST-2088",
      nome: "Colorau e Páprica Defumada",
      categoria: "Condimentos",
      quantidade: 12,
      unidade: "kg",
      valorUnitario: 46.00,
      fornecedor: "Casa dos Temperos",
      lote: "CT-114",
      dataEntrada: dataOffsetISO(-10),
      dataFabricacao: dataOffsetISO(-40),
      dataValidade: dataOffsetISO(18),
      nfNumero: "000149012",
      nfSerie: "1",
      nfEmissao: dataOffsetISO(-11),
      nfChave: "",
      observacoes: "Usar primeiro por causa da validade próxima."
    },
    {
      id: "it-3",
      sku: "EST-3310",
      nome: "Saco a Vácuo 20x30",
      categoria: "Embalagens",
      quantidade: 450,
      unidade: "un",
      valorUnitario: 0.45,
      fornecedor: "Fortal Embalagens",
      lote: "EMB-09",
      dataEntrada: dataOffsetISO(0),
      dataFabricacao: dataOffsetISO(-30),
      dataValidade: "",
      nfNumero: "000450112",
      nfSerie: "2",
      nfEmissao: dataOffsetISO(-1),
      nfChave: "",
      observacoes: "Prateleira B2."
    },
    {
      id: "it-4",
      sku: "EST-4105",
      nome: "Detergente Alcalino 5L",
      categoria: "Limpeza",
      quantidade: 8,
      unidade: "un",
      valorUnitario: 39.50,
      fornecedor: "Atacadão Limpeza",
      lote: "AL-2604",
      dataEntrada: dataOffsetISO(-25),
      dataFabricacao: dataOffsetISO(-90),
      dataValidade: dataOffsetISO(180),
      nfNumero: "000998210",
      nfSerie: "1",
      nfEmissao: dataOffsetISO(-26),
      nfChave: "",
      observacoes: "Depósito de higienização."
    },
    {
      id: "it-5",
      sku: "EST-5019",
      nome: "Farinha de Rosca (Lote Teste)",
      categoria: "Insumos",
      quantidade: 5,
      unidade: "pct",
      valorUnitario: 14.00,
      fornecedor: "Moinho Ceará",
      lote: "MC-259",
      dataEntrada: dataOffsetISO(-45),
      dataFabricacao: dataOffsetISO(-120),
      dataValidade: dataOffsetISO(-5),
      nfNumero: "000089412",
      nfSerie: "1",
      nfEmissao: dataOffsetISO(-46),
      nfChave: "",
      observacoes: "Exemplo para mostrar o alerta de vencido."
    }
  ];
}

function salvarLocal() {
  localStorage.setItem(CHAVE_DADOS, JSON.stringify(itens));
}

function carregarLocal() {
  const salvo = localStorage.getItem(CHAVE_DADOS);
  if (!salvo) {
    itens = dadosIniciais();
    salvarLocal();
  } else {
    try {
      const parsed = JSON.parse(salvo);
      itens = Array.isArray(parsed) ? parsed : dadosIniciais();
    } catch {
      itens = dadosIniciais();
    }
  }
  atualizarTela();
}

function mostrarLogin() {
  document.getElementById("telaLogin").style.display = "flex";
  document.getElementById("sistema").style.display = "none";
}

function mostrarSistema(email) {
  document.getElementById("telaLogin").style.display = "none";
  document.getElementById("sistema").style.display = "block";
  document.getElementById("usuarioLogado").textContent = email || "visitante@demo.com";
  carregarLocal();
}

function avisar(msg, erro = false) {
  const caixa = document.getElementById("toasts");
  const el = document.createElement("div");
  el.className = "toast" + (erro ? " error" : "");
  el.textContent = msg;
  caixa.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function formatarDataBR(iso) {
  if (!iso || !iso.includes("-")) return "—";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function escaparHtml(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statusValidade(dataStr) {
  if (!dataStr) return { code: "none", label: "Sem validade", cls: "badge-neutral" };
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const [ano, mes, dia] = dataStr.split("-").map(Number);
  const validade = new Date(ano, mes - 1, dia);
  const diff = Math.ceil((validade - hoje) / (1000 * 60 * 60 * 24));

  if (diff < 0) return { code: "danger", label: `Vencido (${Math.abs(diff)}d)`, cls: "badge-danger" };
  if (diff <= 30) return { code: "warn", label: `Vence em ${diff}d`, cls: "badge-warn" };
  return { code: "ok", label: "Regular", cls: "badge-ok" };
}

function validarDatas() {
  const fab = document.getElementById("dataFabricacao").value;
  const val = document.getElementById("dataValidade").value;
  const ent = document.getElementById("dataEntrada").value;
  const aviso = document.getElementById("avisoDatas");
  const msgs = [];

  if (fab && val && fab > val) msgs.push("Fabricação depois da validade.");
  if (fab && ent && fab > ent) msgs.push("Fabricação depois da data de entrada.");

  if (msgs.length) {
    aviso.style.display = "block";
    aviso.textContent = "Atenção: " + msgs.join(" ");
  } else {
    aviso.style.display = "none";
  }
}

function preencherFiltrosData() {
  const selDia = document.getElementById("filtroDia");
  if (selDia.options.length <= 1) {
    for (let d = 1; d <= 31; d++) {
      const val = String(d).padStart(2, "0");
      selDia.add(new Option(val, val));
    }
  }

  const selAno = document.getElementById("filtroAno");
  const atual = selAno.value;
  const anos = new Set([new Date().getFullYear()]);
  itens.forEach(item => {
    if (item.dataEntrada && item.dataEntrada.length >= 4) {
      anos.add(Number(item.dataEntrada.slice(0, 4)));
    }
  });

  selAno.innerHTML = '<option value="">Todos</option>';
  Array.from(anos).sort((a, b) => b - a).forEach(a => selAno.add(new Option(String(a), String(a))));
  if (atual) selAno.value = atual;
}

function atualizarAbasPeriodo() {
  const dia = document.getElementById("filtroDia").value;
  const mes = document.getElementById("filtroMes").value;
  const ano = document.getElementById("filtroAno").value;
  const meses = {
    "01": "Janeiro", "02": "Fevereiro", "03": "Março", "04": "Abril",
    "05": "Maio", "06": "Junho", "07": "Julho", "08": "Agosto",
    "09": "Setembro", "10": "Outubro", "11": "Novembro", "12": "Dezembro"
  };

  let modo = "all";
  let texto = "Período: Geral";
  if (dia && mes && ano) {
    modo = "day";
    texto = `Período: ${dia}/${mes}/${ano}`;
  } else if (dia) {
    modo = "day";
    texto = `Período: Dia ${dia}`;
  } else if (mes && ano) {
    modo = "month";
    texto = `Período: ${meses[mes]}/${ano}`;
  } else if (mes) {
    modo = "month";
    texto = `Período: ${meses[mes]}`;
  } else if (ano) {
    modo = "year";
    texto = `Período: ${ano}`;
  }

  document.getElementById("labelPeriodo").textContent = texto;
  document.querySelectorAll(".period-btn").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-periodo") === modo);
  });
}

function atualizarResumo(lista) {
  const totalProdutos = lista.length;
  const totalUnidades = lista.reduce((acc, i) => acc + Number(i.quantidade || 0), 0);
  const totalValor = lista.reduce((acc, i) => acc + (Number(i.quantidade || 0) * Number(i.valorUnitario || 0)), 0);
  let aVencer = 0;
  let vencidos = 0;

  lista.forEach(i => {
    const st = statusValidade(i.dataValidade).code;
    if (st === "warn") aVencer++;
    if (st === "danger") vencidos++;
  });

  document.getElementById("statProdutos").textContent = totalProdutos;
  document.getElementById("statUnidades").textContent = totalUnidades.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  document.getElementById("statValor").textContent = formatarMoeda(totalValor);
  document.getElementById("statAVencer").textContent = aVencer;
  document.getElementById("statVencidos").textContent = vencidos;
}

function filtrarItens() {
  const busca = document.getElementById("filtroBusca").value.trim().toLowerCase();
  const cat = document.getElementById("filtroCategoria").value;
  const status = document.getElementById("filtroStatus").value;
  const dia = document.getElementById("filtroDia").value;
  const mes = document.getElementById("filtroMes").value;
  const ano = document.getElementById("filtroAno").value;

  return itens.filter(i => {
    if (busca) {
      const texto = [i.nome, i.sku, i.fornecedor, i.lote, i.nfNumero, i.nfChave, i.observacoes]
        .filter(Boolean).join(" ").toLowerCase();
      if (!texto.includes(busca)) return false;
    }
    if (cat && i.categoria !== cat) return false;
    if (status && statusValidade(i.dataValidade).code !== status) return false;

    if (dia || mes || ano) {
      if (!i.dataEntrada) return false;
      const [iy, im, id] = i.dataEntrada.split("-");
      if (ano && iy !== ano) return false;
      if (mes && im !== mes) return false;
      if (dia && id !== dia) return false;
    }
    return true;
  }).sort((a, b) => {
    const va = campoOrdenacao === "total"
      ? Number(a.quantidade || 0) * Number(a.valorUnitario || 0)
      : (a[campoOrdenacao] ?? "");
    const vb = campoOrdenacao === "total"
      ? Number(b.quantidade || 0) * Number(b.valorUnitario || 0)
      : (b[campoOrdenacao] ?? "");

    if (typeof va === "number" || campoOrdenacao === "quantidade") {
      return ordemCrescente ? Number(va || 0) - Number(vb || 0) : Number(vb || 0) - Number(va || 0);
    }
    return ordemCrescente
      ? String(va).localeCompare(String(vb), "pt-BR")
      : String(vb).localeCompare(String(va), "pt-BR");
  });
}

function renderizarTabela() {
  const tbody = document.getElementById("corpoTabela");
  const lista = filtrarItens();

  atualizarAbasPeriodo();
  atualizarResumo(lista);

  document.getElementById("contadorItens").textContent = `${lista.length} ${lista.length === 1 ? "item" : "itens"}`;

  if (!lista.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Nenhum item encontrado com esses filtros.</td></tr>';
    return;
  }

  tbody.innerHTML = lista.map(item => {
    const exp = statusValidade(item.dataValidade);
    const qtd = Number(item.quantidade || 0);
    const total = qtd * Number(item.valorUnitario || 0);
    const nf = item.nfNumero
      ? `${escaparHtml(item.nfNumero)}${item.nfSerie ? " / S." + escaparHtml(item.nfSerie) : ""}`
      : "—";
    const esgotado = qtd <= 0 ? ' <span class="badge badge-danger">Esgotado</span>' : "";

    return `
      <tr style="${qtd <= 0 ? "opacity:0.65;" : ""}">
        <td><strong>${escaparHtml(item.sku)}</strong></td>
        <td>
          <div>${escaparHtml(item.nome)}${esgotado}</div>
          <small style="color:var(--text-muted);">${escaparHtml(item.fornecedor || "Sem fornecedor")}${item.lote ? " • Lote: " + escaparHtml(item.lote) : ""}</small>
        </td>
        <td><span class="badge badge-neutral">${escaparHtml(item.categoria)}</span></td>
        <td>${nf}</td>
        <td>${formatarDataBR(item.dataEntrada)}</td>
        <td>${formatarDataBR(item.dataFabricacao)}</td>
        <td>
          <div>${formatarDataBR(item.dataValidade)}</div>
          <span class="badge ${exp.cls}">${exp.label}</span>
        </td>
        <td><strong>${qtd.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} ${escaparHtml(item.unidade || "un")}</strong></td>
        <td><strong>${formatarMoeda(total)}</strong></td>
        <td class="actions-cell">
          <button type="button" class="btn-sm btn-warn" onclick="abrirBaixa('${item.id}')" ${qtd <= 0 ? "disabled" : ""}>Baixar</button>
          <button type="button" class="btn-sm" onclick="abrirDetalhes('${item.id}')">Ver</button>
          <button type="button" class="btn-sm" onclick="editarItem('${item.id}')">Editar</button>
          <button type="button" class="btn-sm btn-danger" onclick="pedirExclusao('${item.id}')">Excluir</button>
        </td>
      </tr>
    `;
  }).join("");
}

function atualizarTela() {
  preencherFiltrosData();
  renderizarTabela();
}

function limparFormulario() {
  document.getElementById("formEstoque").reset();
  document.getElementById("editId").value = "";
  document.getElementById("sku").value = gerarSKU();
  document.getElementById("dataEntrada").value = hojeISO();
  document.getElementById("tituloForm").textContent = "Nova Entrada";
  document.getElementById("btnSalvar").textContent = "Salvar";
  document.getElementById("seloEdicao").style.display = "none";
  document.getElementById("btnCancelarEdicao").style.display = "none";
  document.getElementById("avisoDatas").style.display = "none";
}

window.abrirBaixa = function(id) {
  const item = itens.find(x => x.id === id);
  if (!item) return;
  idParaBaixa = id;
  const un = item.unidade || "un";
  document.getElementById("baixaTitulo").textContent = `${item.nome} (${item.sku})${item.lote ? " — Lote: " + item.lote : ""}`;
  document.getElementById("baixaSaldoAtual").textContent = `${Number(item.quantidade).toLocaleString("pt-BR")} ${un}`;
  document.getElementById("baixaSaldoNovo").textContent = `${Number(item.quantidade).toLocaleString("pt-BR")} ${un}`;
  document.getElementById("baixaQtd").value = "";
  document.getElementById("baixaQtd").max = item.quantidade;
  document.getElementById("baixaData").value = hojeISO();
  document.getElementById("baixaMotivo").value = "";
  document.getElementById("modalBaixa").classList.add("open");
  document.getElementById("baixaQtd").focus();
};

document.getElementById("baixaQtd").addEventListener("input", () => {
  const item = itens.find(x => x.id === idParaBaixa);
  if (!item) return;
  const un = item.unidade || "un";
  const usado = Number(document.getElementById("baixaQtd").value || 0);
  const novo = Math.max(0, Number((Number(item.quantidade) - usado).toFixed(2)));
  const el = document.getElementById("baixaSaldoNovo");
  el.textContent = `${novo.toLocaleString("pt-BR")} ${un}`;
  el.style.color = novo <= 0 ? "var(--danger)" : "var(--accent)";
});

document.getElementById("btnCancelarBaixa").addEventListener("click", () => {
  idParaBaixa = null;
  document.getElementById("modalBaixa").classList.remove("open");
});

document.getElementById("formBaixa").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!idParaBaixa) return;
  const idx = itens.findIndex(x => x.id === idParaBaixa);
  if (idx === -1) return;
  const item = itens[idx];

  const usado = Number(document.getElementById("baixaQtd").value || 0);
  if (usado <= 0) return avisar("Informe uma quantidade maior que zero.", true);
  if (usado > Number(item.quantidade)) return avisar("A retirada não pode ser maior que o saldo.", true);

  const anterior = Number(item.quantidade);
  const novo = Number((anterior - usado).toFixed(2));
  const un = item.unidade || "un";
  const data = formatarDataBR(document.getElementById("baixaData").value);
  const motivo = document.getElementById("baixaMotivo").value.trim() || "Uso em produção";

  const linha = `[${data}] Baixa: -${usado.toLocaleString("pt-BR")} ${un} (${anterior.toLocaleString("pt-BR")} → ${novo.toLocaleString("pt-BR")}) | ${motivo}`;
  itens[idx] = {
    ...item,
    quantidade: novo,
    observacoes: item.observacoes ? `${item.observacoes}\n${linha}` : linha
  };

  salvarLocal();
  idParaBaixa = null;
  document.getElementById("modalBaixa").classList.remove("open");
  avisar(`Baixa registrada. Novo saldo: ${novo.toLocaleString("pt-BR")} ${un}.`);
  atualizarTela();
});

window.editarItem = function(id) {
  const item = itens.find(x => x.id === id);
  if (!item) return;

  document.getElementById("editId").value = item.id;
  document.getElementById("sku").value = item.sku || "";
  document.getElementById("nome").value = item.nome || "";
  document.getElementById("categoria").value = item.categoria || "Outros";
  document.getElementById("quantidade").value = item.quantidade ?? "";
  document.getElementById("unidade").value = item.unidade || "un";
  document.getElementById("valorUnitario").value = item.valorUnitario ?? "";
  document.getElementById("fornecedor").value = item.fornecedor || "";
  document.getElementById("lote").value = item.lote || "";
  document.getElementById("dataEntrada").value = item.dataEntrada || "";
  document.getElementById("dataValidade").value = item.dataValidade || "";
  document.getElementById("nfNumero").value = item.nfNumero || "";
  document.getElementById("nfSerie").value = item.nfSerie || "";
  document.getElementById("nfEmissao").value = item.nfEmissao || "";
  document.getElementById("dataFabricacao").value = item.dataFabricacao || "";
  document.getElementById("nfChave").value = item.nfChave || "";
  document.getElementById("observacoes").value = item.observacoes || "";

  document.getElementById("tituloForm").textContent = "Editar Registro";
  document.getElementById("btnSalvar").textContent = "Atualizar";
  document.getElementById("seloEdicao").style.display = "inline-block";
  document.getElementById("btnCancelarEdicao").style.display = "inline-flex";
  validarDatas();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.abrirDetalhes = function(id) {
  const item = itens.find(x => x.id === id);
  if (!item) return;
  const total = Number(item.quantidade || 0) * Number(item.valorUnitario || 0);
  const campos = [
    ["SKU", item.sku],
    ["Produto", item.nome],
    ["Categoria", item.categoria],
    ["Fornecedor", item.fornecedor || "—"],
    ["Lote", item.lote || "—"],
    ["Saldo atual", `${Number(item.quantidade).toLocaleString("pt-BR")} ${item.unidade || "un"}`],
    ["Valor unitário", formatarMoeda(item.valorUnitario)],
    ["Total", formatarMoeda(total)],
    ["Entrada", formatarDataBR(item.dataEntrada)],
    ["Fabricação", formatarDataBR(item.dataFabricacao)],
    ["Validade", formatarDataBR(item.dataValidade)],
    ["NF-e", item.nfNumero || "—"],
    ["Série", item.nfSerie || "—"],
    ["Emissão NF", formatarDataBR(item.nfEmissao)],
    ["Chave de acesso", item.nfChave || "—"],
    ["Observações / Histórico", item.observacoes || "—"]
  ];

  document.getElementById("conteudoDetalhes").innerHTML = campos.map(([label, val]) => `
    <div class="detail-item" style="${label.includes("Histórico") ? "grid-column: 1 / -1;" : ""}">
      <div class="d-label">${label}</div>
      <div class="d-val">${escaparHtml(val)}</div>
    </div>
  `).join("");
  document.getElementById("modalDetalhes").classList.add("open");
};

window.pedirExclusao = function(id) {
  const item = itens.find(x => x.id === id);
  if (!item) return;
  idParaExcluir = id;
  document.getElementById("textoExcluir").textContent = `Remover "${item.nome}" (SKU: ${item.sku})?`;
  document.getElementById("modalExcluir").classList.add("open");
};

// Eventos de período
document.querySelectorAll(".period-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const periodo = btn.getAttribute("data-periodo");
    const agora = new Date();
    const pad = n => String(n).padStart(2, "0");
    const ano = String(agora.getFullYear());
    const mes = pad(agora.getMonth() + 1);
    const dia = pad(agora.getDate());

    const selAno = document.getElementById("filtroAno");
    const selMes = document.getElementById("filtroMes");
    const selDia = document.getElementById("filtroDia");

    if (periodo === "all") {
      selAno.value = "";
      selMes.value = "";
      selDia.value = "";
    } else if (periodo === "year") {
      if (!selAno.value) selAno.value = ano;
      selMes.value = "";
      selDia.value = "";
    } else if (periodo === "month") {
      if (!selAno.value) selAno.value = ano;
      if (!selMes.value) selMes.value = mes;
      selDia.value = "";
    } else if (periodo === "day") {
      if (!selAno.value) selAno.value = ano;
      if (!selMes.value) selMes.value = mes;
      if (!selDia.value) selDia.value = dia;
    }
    renderizarTabela();
  });
});

// Login / Logout / Reset
document.getElementById("formLogin").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim() || "visitante@demo.com";
  sessionStorage.setItem(CHAVE_SESSAO, email);
  mostrarSistema(email);
});

document.getElementById("btnSair").addEventListener("click", () => {
  sessionStorage.removeItem(CHAVE_SESSAO);
  mostrarLogin();
});

document.getElementById("btnResetar").addEventListener("click", () => {
  itens = dadosIniciais();
  salvarLocal();
  atualizarTela();
  avisar("Dados de demonstração restaurados.");
});

// Exportar CSV
document.getElementById("btnExportarCsv").addEventListener("click", () => {
  if (!itens.length) return avisar("Nenhum item para exportar.", true);
  const cabecalho = [
    "SKU", "Produto", "Categoria", "Saldo", "Unidade", "Valor Unitário", "Valor Total",
    "Fornecedor", "Lote", "Entrada", "Fabricação", "Validade",
    "NF-e", "Série", "Emissão NF", "Chave", "Observações"
  ];
  const celula = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const linhas = itens.map(i => [
    i.sku, i.nome, i.categoria, i.quantidade, i.unidade || "un",
    Number(i.valorUnitario || 0).toFixed(2).replace(".", ","),
    (Number(i.quantidade || 0) * Number(i.valorUnitario || 0)).toFixed(2).replace(".", ","),
    i.fornecedor, i.lote, formatarDataBR(i.dataEntrada), formatarDataBR(i.dataFabricacao),
    formatarDataBR(i.dataValidade), i.nfNumero, i.nfSerie, formatarDataBR(i.nfEmissao),
    i.nfChave, i.observacoes
  ].map(celula).join(";"));

  const csv = "\uFEFF" + [cabecalho.map(celula).join(";"), ...linhas].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `estoque_demo_${hojeISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  avisar("CSV exportado.");
});

// Backup e importação JSON
document.getElementById("btnBackupJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(itens, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `backup_estoque_${hojeISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  avisar("Backup JSON salvo.");
});

document.getElementById("btnImportarJson").addEventListener("click", () => {
  document.getElementById("inputImportarJson").click();
});

document.getElementById("inputImportarJson").addEventListener("change", (e) => {
  const arquivo = e.target.files[0];
  if (!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = () => {
    try {
      const dados = JSON.parse(leitor.result);
      if (!Array.isArray(dados)) throw new Error("Formato inválido");
      itens = dados.map(r => ({ ...r, id: r.id || ("it-" + Date.now() + "-" + Math.random()) }));
      salvarLocal();
      atualizarTela();
      avisar(`${itens.length} registros importados.`);
    } catch (err) {
      avisar("Erro ao importar: " + err.message, true);
    }
  };
  leitor.readAsText(arquivo);
  e.target.value = "";
});

// Salvar / Editar
document.getElementById("formEstoque").addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("editId").value;
  const registro = {
    id: editId || ("it-" + Date.now() + "-" + Math.floor(Math.random() * 1000)),
    sku: document.getElementById("sku").value.trim(),
    nome: document.getElementById("nome").value.trim(),
    categoria: document.getElementById("categoria").value,
    quantidade: Number(document.getElementById("quantidade").value || 0),
    unidade: document.getElementById("unidade").value,
    valorUnitario: Number(document.getElementById("valorUnitario").value || 0),
    fornecedor: document.getElementById("fornecedor").value.trim(),
    lote: document.getElementById("lote").value.trim(),
    dataEntrada: document.getElementById("dataEntrada").value,
    dataValidade: document.getElementById("dataValidade").value,
    nfNumero: document.getElementById("nfNumero").value.trim(),
    nfSerie: document.getElementById("nfSerie").value.trim(),
    nfEmissao: document.getElementById("nfEmissao").value,
    dataFabricacao: document.getElementById("dataFabricacao").value,
    nfChave: document.getElementById("nfChave").value.replace(/\D/g, ""),
    observacoes: document.getElementById("observacoes").value.trim()
  };

  if (editId) {
    const idx = itens.findIndex(x => x.id === editId);
    if (idx !== -1) itens[idx] = registro;
  } else {
    itens.unshift(registro);
  }

  salvarLocal();
  avisar(editId ? "Registro atualizado." : "Produto salvo.");
  limparFormulario();
  atualizarTela();
});

document.getElementById("btnLimpar").addEventListener("click", limparFormulario);
document.getElementById("btnCancelarEdicao").addEventListener("click", limparFormulario);

["dataFabricacao", "dataValidade", "dataEntrada"].forEach(id => {
  document.getElementById(id).addEventListener("change", validarDatas);
});

["filtroBusca", "filtroCategoria", "filtroStatus", "filtroDia", "filtroMes", "filtroAno"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderizarTabela);
  document.getElementById(id).addEventListener("change", renderizarTabela);
});

document.getElementById("btnLimparFiltros").addEventListener("click", () => {
  document.getElementById("filtroBusca").value = "";
  document.getElementById("filtroCategoria").value = "";
  document.getElementById("filtroStatus").value = "";
  document.getElementById("filtroDia").value = "";
  document.getElementById("filtroMes").value = "";
  document.getElementById("filtroAno").value = "";
  renderizarTabela();
});

document.querySelectorAll("th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const campo = th.getAttribute("data-sort");
    if (campoOrdenacao === campo) ordemCrescente = !ordemCrescente;
    else {
      campoOrdenacao = campo;
      ordemCrescente = true;
    }
    renderizarTabela();
  });
});

document.getElementById("btnFecharDetalhes").addEventListener("click", () => {
  document.getElementById("modalDetalhes").classList.remove("open");
});

document.getElementById("btnCancelarExcluir").addEventListener("click", () => {
  idParaExcluir = null;
  document.getElementById("modalExcluir").classList.remove("open");
});

document.getElementById("btnConfirmarExcluir").addEventListener("click", () => {
  if (!idParaExcluir) return;
  itens = itens.filter(x => x.id !== idParaExcluir);
  salvarLocal();
  idParaExcluir = null;
  document.getElementById("modalExcluir").classList.remove("open");
  avisar("Registro excluído.");
  atualizarTela();
});

// Inicialização
limparFormulario();
const usuarioSalvo = sessionStorage.getItem(CHAVE_SESSAO);
if (usuarioSalvo) {
  mostrarSistema(usuarioSalvo);
} else {
  mostrarLogin();
}