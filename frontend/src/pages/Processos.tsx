
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  ClipboardList,
  Clock,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  CalendarDays,
  KeyRound,
  FileText,
  User,
  Building2,
  ChevronRight,
  CircleAlert,
  History,
  Trash2,
  X,
} from "lucide-react";
import "../styles/Processos.css";

/* =====================================================
   TIPOS
===================================================== */

type StatusProcesso = "Em andamento" | "Pausado" | "Concluído";

interface Registro {
  id: string;
  nome?: string;
  titulo?: string;
  codigo?: string;
  numero?: string;
  endereco?: string;
  rua?: string;
  bairro?: string;
  cidade?: string;
  nomeCompleto?: string;
  tipo?: string;
  valor?: number;
  status?: string;
}

interface Evento {
  id: string;
  descricao: string;
  data: string;
  tipo: string;
}

interface ItemChecklist {
  id: number;
  titulo: string;
  concluido: boolean;
}

interface Processo {
  id: string;
  codigo: string;
  titulo: string;
  imovelId: string;
  clienteId: string;
  contratoId: string;
  responsavel: string;
  status: StatusProcesso;
  fase: number;
  checklist: ItemChecklist[];
  eventos: Evento[];
  dataAbertura: string;
  dataVisita: string;
  dataEntregaAgendada: string;
  dataEntregaChaves: string;
  observacoes: string;
}

interface NovoProcesso {
  titulo: string;
  imovelId: string;
  clienteId: string;
  contratoId: string;
  responsavel: string;
}

/* =====================================================
   CONSTANTES
===================================================== */

const CHAVES = {
  processos: "ribeiro_processos",
  imoveis: "ribeiro_imoveis",
  clientes: "ribeiro_clientes",
  contratos: "ribeiro_contratos",
};

const FASES = [
  "Abertura do processo",
  "Cadastro e conferência dos dados",
  "Análise dos documentos",
  "Análise da garantia locatícia",
  "Aprovação cadastral",
  "Definição das condições da locação",
  "Elaboração do contrato",
  "Conferência contratual",
  "Assinatura do contrato",
  "Vistoria do imóvel",
  "Confirmação dos pagamentos",
  "Agendamento da entrega das chaves",
  "Entrega das chaves e conclusão",
];

const CHECKLIST_PADRAO = [
  "Dados do proprietário cadastrados",
  "Dados do inquilino cadastrados",
  "Documentos do proprietário recebidos",
  "Documentos do inquilino recebidos",
  "Documentação conferida",
  "Dados do imóvel conferidos",
  "Garantia locatícia analisada",
  "Garantia locatícia aprovada",
  "Condições da locação definidas",
  "Valores e encargos conferidos",
  "Contrato elaborado",
  "Contrato conferido",
  "Contrato assinado",
  "Vistoria realizada",
  "Pagamentos iniciais confirmados",
  "Entrega das chaves registrada",
];

const REQUISITOS_POR_FASE: Record<number, number[]> = {
  0: [1, 2],
  1: [3, 4, 5, 6],
  2: [7],
  3: [8, 9],
  4: [7, 9],
  5: [10],
  6: [11],
  7: [12],
  8: [13],
  9: [14],
  10: [15],
  11: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
};

const criarChecklist = (): ItemChecklist[] =>
  CHECKLIST_PADRAO.map((titulo, index) => ({
    id: index + 1,
    titulo,
    concluido: false,
  }));

/* =====================================================
   FUNÇÕES AUXILIARES
===================================================== */

function lerLocalStorage<T>(chave: string, padrao: T): T {
  try {
    const dados = localStorage.getItem(chave);
    return dados ? JSON.parse(dados) : padrao;
  } catch {
    return padrao;
  }
}

function gerarId(): string {
  return crypto.randomUUID();
}

function formatarData(data: string): string {
  if (!data) return "Não informado";

  const valor = new Date(data);

  if (Number.isNaN(valor.getTime())) return "Não informado";

  return valor.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function nomeRegistro(registro?: Registro): string {
  if (!registro) return "Não vinculado";

  return (
    registro.nomeCompleto ||
    registro.nome ||
    registro.titulo ||
    registro.codigo ||
    registro.numero ||
    "Registro sem identificação"
  );
}

function verificarRequisitos(processo: Processo): string[] {
  const idsNecessarios = REQUISITOS_POR_FASE[processo.fase] || [];

  return idsNecessarios
    .map((id) => processo.checklist.find((item) => item.id === id))
    .filter((item) => !item || !item.concluido)
    .map((item) => item?.titulo || "Item obrigatório não encontrado");
}

function calcularHorasCorridas(dataInicial: string): number {
  if (!dataInicial) return 0;

  const inicio = new Date(dataInicial).getTime();
  const agora = Date.now();

  return Math.max(0, (agora - inicio) / 3600000);
}

function calcularHorasUteis(dataInicial: string): number {
  if (!dataInicial) return 0;

  const inicio = new Date(dataInicial);

  if (Number.isNaN(inicio.getTime())) return 0;

  const agora = new Date();
  const cursor = new Date(inicio);
  let minutos = 0;

  while (cursor < agora) {
    const dia = cursor.getDay();
    const hora = cursor.getHours() + cursor.getMinutes() / 60;

    const diaUtil = dia >= 1 && dia <= 5;

    if (diaUtil) {
      const dentroDaManha = hora >= 9.5 && hora < 11.5;
      const dentroDaTarde = hora >= 13.5 && hora < 17.5;

      if (dentroDaManha || dentroDaTarde) {
        minutos += 1;
      }
    }

    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  return minutos / 60;
}

function criarEvento(descricao: string, tipo = "informação"): Evento {
  return {
    id: gerarId(),
    descricao,
    data: new Date().toISOString(),
    tipo,
  };
}

/* =====================================================
   COMPONENTE PRINCIPAL
===================================================== */

export default function Processos() {
  const [processos, setProcessos] = useState<Processo[]>(() =>
    lerLocalStorage(CHAVES.processos, [])
  );

  const [imoveis] = useState<Registro[]>(() =>
    lerLocalStorage(CHAVES.imoveis, [])
  );

  const [clientes] = useState<Registro[]>(() =>
    lerLocalStorage(CHAVES.clientes, [])
  );

  const [contratos] = useState<Registro[]>(() =>
    lerLocalStorage(CHAVES.contratos, [])
  );

  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [modalAberto, setModalAberto] = useState(false);

  const [novoProcesso, setNovoProcesso] = useState<NovoProcesso>({
    titulo: "",
    imovelId: "",
    clienteId: "",
    contratoId: "",
    responsavel: "",
  });

  useEffect(() => {
    localStorage.setItem(CHAVES.processos, JSON.stringify(processos));
  }, [processos]);

  const selecionado = processos.find(
    (processo) => processo.id === selecionadoId
  );

  const processosFiltrados = useMemo(() => {
    return processos.filter((processo) => {
      const termo = busca.toLowerCase();

      const correspondeBusca =
        processo.codigo.toLowerCase().includes(termo) ||
        processo.titulo.toLowerCase().includes(termo) ||
        processo.responsavel.toLowerCase().includes(termo);

      const correspondeStatus =
        filtroStatus === "Todos" || processo.status === filtroStatus;

      return correspondeBusca && correspondeStatus;
    });
  }, [processos, busca, filtroStatus]);

  const indicadores = {
    total: processos.length,
    andamento: processos.filter((p) => p.status === "Em andamento").length,
    pausados: processos.filter((p) => p.status === "Pausado").length,
    concluidos: processos.filter((p) => p.status === "Concluído").length,
  };

  function atualizarProcesso(atualizado: Processo) {
    setProcessos((anteriores) =>
      anteriores.map((p) => (p.id === atualizado.id ? atualizado : p))
    );
  }

  /* =====================================================
     CRIAR PROCESSO
  ===================================================== */

  function criarProcesso() {
    if (!novoProcesso.titulo.trim()) {
      alert("Informe o título do processo.");
      return;
    }

    if (!novoProcesso.responsavel.trim()) {
      alert("Informe o responsável pelo processo.");
      return;
    }

    const processo: Processo = {
      id: gerarId(),
      codigo: `PROC-${String(Date.now()).slice(-6)}`,
      titulo: novoProcesso.titulo,
      imovelId: novoProcesso.imovelId,
      clienteId: novoProcesso.clienteId,
      contratoId: novoProcesso.contratoId,
      responsavel: novoProcesso.responsavel,
      status: "Em andamento",
      fase: 0,
      checklist: criarChecklist(),
      eventos: [criarEvento("Processo criado.", "criação")],
      dataAbertura: new Date().toISOString(),
      dataVisita: "",
      dataEntregaAgendada: "",
      dataEntregaChaves: "",
      observacoes: "",
    };

    setProcessos((anteriores) => [processo, ...anteriores]);
    setSelecionadoId(processo.id);
    setModalAberto(false);

    setNovoProcesso({
      titulo: "",
      imovelId: "",
      clienteId: "",
      contratoId: "",
      responsavel: "",
    });
  }

  /* =====================================================
     CHECKLIST
  ===================================================== */

  function alternarChecklist(processo: Processo, itemId: number) {
    if (processo.status === "Concluído") return;

    const checklist = processo.checklist.map((item) =>
      item.id === itemId
        ? { ...item, concluido: !item.concluido }
        : item
    );

    const itemAlterado = checklist.find((item) => item.id === itemId);

    const atualizado: Processo = {
      ...processo,
      checklist,
      eventos: [
        criarEvento(
          `${itemAlterado?.titulo}: ${
            itemAlterado?.concluido ? "concluído" : "reaberto"
          }.`,
          "checklist"
        ),
        ...processo.eventos,
      ].slice(0, 20),
    };

    atualizarProcesso(atualizado);
  }

  /* =====================================================
     ALTERAR FASE
  ===================================================== */

  function alterarFase(processo: Processo, novaFase: number) {
    if (processo.status === "Concluído") {
      alert("Este processo já foi concluído.");
      return;
    }

    if (novaFase < 0 || novaFase >= FASES.length) return;

    if (novaFase === processo.fase) return;

    if (novaFase > processo.fase + 1) {
      alert("Não é permitido pular etapas do processo.");
      return;
    }

    if (novaFase === 12) {
      alert(
        "A conclusão deve ser realizada pelo registro de entrega das chaves."
      );
      return;
    }

    if (novaFase > processo.fase) {
      const pendencias = verificarRequisitos(processo);

      if (pendencias.length > 0) {
        alert(
          "Conclua os seguintes itens antes de avançar:\n\n" +
            pendencias.map((item) => `• ${item}`).join("\n")
        );
        return;
      }
    }

    const atualizado: Processo = {
      ...processo,
      fase: novaFase,
      eventos: [
        criarEvento(`Fase alterada para: ${FASES[novaFase]}.`, "fase"),
        ...processo.eventos,
      ].slice(0, 20),
    };

    atualizarProcesso(atualizado);
  }

  /* =====================================================
     STATUS
  ===================================================== */

  function alterarStatus(processo: Processo, status: StatusProcesso) {
    if (processo.status === "Concluído") {
      alert("Um processo concluído não pode ter o status alterado.");
      return;
    }

    if (status === "Concluído") {
      alert("Para concluir, registre primeiro a entrega das chaves.");
      return;
    }

    atualizarProcesso({
      ...processo,
      status,
      eventos: [
        criarEvento(`Status alterado para ${status}.`, "status"),
        ...processo.eventos,
      ].slice(0, 20),
    });
  }

  /* =====================================================
     VISITA
  ===================================================== */

  function registrarVisita(processo: Processo) {
    if (processo.status === "Concluído") return;

    const data = window.prompt(
      "Informe a data e o horário da visita.\nFormato: AAAA-MM-DDTHH:mm"
    );

    if (!data) return;

    const dataVisita = new Date(data);

    if (Number.isNaN(dataVisita.getTime())) {
      alert("Data inválida.");
      return;
    }

    atualizarProcesso({
      ...processo,
      dataVisita: dataVisita.toISOString(),
      eventos: [
        criarEvento(
          `Visita registrada para ${formatarData(dataVisita.toISOString())}.`,
          "visita"
        ),
        ...processo.eventos,
      ].slice(0, 20),
    });
  }

  /* =====================================================
     AGENDAMENTO DA ENTREGA
  ===================================================== */

  function agendarEntrega(processo: Processo) {
    if (processo.status === "Concluído") return;

    if (processo.fase !== 11) {
      alert(
        "O agendamento da entrega só pode ser feito na etapa de agendamento das chaves."
      );
      return;
    }

    const pendencias = verificarRequisitos(processo);

    if (pendencias.length > 0) {
      alert(
        "Existem pendências antes de agendar a entrega:\n\n" +
          pendencias.map((item) => `• ${item}`).join("\n")
      );
      return;
    }

    const data = window.prompt(
      "Informe a data e o horário da entrega das chaves.\nFormato: AAAA-MM-DDTHH:mm"
    );

    if (!data) return;

    const dataEntrega = new Date(data);

    if (Number.isNaN(dataEntrega.getTime())) {
      alert("Data inválida.");
      return;
    }

    if (dataEntrega.getTime() <= Date.now()) {
      alert("A data da entrega precisa ser futura.");
      return;
    }

    atualizarProcesso({
      ...processo,
      dataEntregaAgendada: dataEntrega.toISOString(),
      eventos: [
        criarEvento(
          `Entrega das chaves agendada para ${formatarData(
            dataEntrega.toISOString()
          )}.`,
          "entrega"
        ),
        ...processo.eventos,
      ].slice(0, 20),
    });
  }

  /* =====================================================
     ENTREGA DAS CHAVES
  ===================================================== */

  function registrarEntrega(processo: Processo) {
    if (processo.status === "Concluído") return;

    if (processo.fase !== 11) {
      alert("O processo precisa estar na etapa de agendamento da entrega.");
      return;
    }

    const pendencias = verificarRequisitos(processo);

    if (pendencias.length > 0) {
      alert(
        "Ainda existem pendências:\n\n" +
          pendencias.map((item) => `• ${item}`).join("\n")
      );
      return;
    }

    if (!processo.dataEntregaAgendada) {
      alert("Agende a entrega das chaves antes de registrá-la.");
      return;
    }

    const dataAgendada = new Date(processo.dataEntregaAgendada);

    if (dataAgendada.getTime() > Date.now()) {
      alert("A data agendada ainda não chegou.");
      return;
    }

    const confirmar = window.confirm(
      "Confirma que as chaves foram entregues e que o processo será concluído?"
    );

    if (!confirmar) return;

    const checklist = processo.checklist.map((item) =>
      item.id === 16 ? { ...item, concluido: true } : item
    );

    atualizarProcesso({
      ...processo,
      checklist,
      fase: 12,
      status: "Concluído",
      dataEntregaChaves: new Date().toISOString(),
      eventos: [
        criarEvento("Entrega das chaves registrada. Processo concluído.", "conclusão"),
        ...processo.eventos,
      ].slice(0, 20),
    });
  }

  /* =====================================================
     OBSERVAÇÕES
  ===================================================== */

  function adicionarObservacao(processo: Processo) {
    if (processo.status === "Concluído") return;

    const observacao = window.prompt("Digite a observação:");

    if (!observacao?.trim()) return;

    atualizarProcesso({
      ...processo,
      observacoes: processo.observacoes
        ? `${processo.observacoes}\n\n${observacao}`
        : observacao,
      eventos: [
        criarEvento("Nova observação adicionada.", "observação"),
        ...processo.eventos,
      ].slice(0, 20),
    });
  }

  /* =====================================================
     RESPONSÁVEL
  ===================================================== */

  function alterarResponsavel(processo: Processo) {
    if (processo.status === "Concluído") return;

    const responsavel = window.prompt(
      "Informe o novo responsável:",
      processo.responsavel
    );

    if (!responsavel?.trim()) return;

    atualizarProcesso({
      ...processo,
      responsavel,
      eventos: [
        criarEvento(`Responsável alterado para ${responsavel}.`, "responsável"),
        ...processo.eventos,
      ].slice(0, 20),
    });
  }

  /* =====================================================
     EXCLUIR PROCESSO
  ===================================================== */

  function excluirProcesso(processo: Processo) {
    const confirmar = window.confirm(
      `Deseja realmente excluir o processo ${processo.codigo}?`
    );

    if (!confirmar) return;

    setProcessos((anteriores) =>
      anteriores.filter((p) => p.id !== processo.id)
    );

    if (selecionadoId === processo.id) {
      setSelecionadoId(null);
    }
  }

  /* =====================================================
     RELACIONAMENTOS
  ===================================================== */

  function buscarImovel(id: string) {
    return imoveis.find((item) => item.id === id);
  }

  function buscarCliente(id: string) {
    return clientes.find((item) => item.id === id);
  }

  function buscarContrato(id: string) {
    return contratos.find((item) => item.id === id);
  }

  const percentualChecklist = selecionado
    ? Math.round(
        (selecionado.checklist.filter((item) => item.concluido).length /
          selecionado.checklist.length) *
          100
      )
    : 0;

  /* =====================================================
     INTERFACE
  ===================================================== */

  return (
    <main className="processos-page">
      <header className="processos-header">
        <div>
          <span className="panel-eyebrow">CONTROLE OPERACIONAL</span>
          <h1>Processos</h1>
          <p>
            Acompanhe as etapas, documentos, visitas e entregas de chaves.
          </p>
        </div>

        <button
          className="processos-btn-primary"
          onClick={() => setModalAberto(true)}
        >
          <Plus size={18} />
          Novo processo
        </button>
      </header>

      {/* INDICADORES */}

      <section className="processos-indicadores">
        <article className="processo-indicador">
          <span>Total de processos</span>
          <strong>{indicadores.total}</strong>
          <ClipboardList size={22} />
        </article>

        <article className="processo-indicador">
          <span>Em andamento</span>
          <strong>{indicadores.andamento}</strong>
          <PlayCircle size={22} />
        </article>

        <article className="processo-indicador">
          <span>Pausados</span>
          <strong>{indicadores.pausados}</strong>
          <PauseCircle size={22} />
        </article>

        <article className="processo-indicador">
          <span>Concluídos</span>
          <strong>{indicadores.concluidos}</strong>
          <CheckCircle2 size={22} />
        </article>
      </section>

      {/* BUSCA E FILTROS */}

      <section className="processos-filtros">
        <div className="processos-busca">
          <Search size={18} />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código, título ou responsável..."
          />
        </div>

        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
        >
          <option value="Todos">Todos os status</option>
          <option value="Em andamento">Em andamento</option>
          <option value="Pausado">Pausados</option>
          <option value="Concluído">Concluídos</option>
        </select>
      </section>

      {/* LISTA DE PROCESSOS */}

      <section className="processos-layout">
        <div className="processos-lista">
          <div className="processos-secao-titulo">
            <h2>Lista de processos</h2>
            <span>{processosFiltrados.length} registros</span>
          </div>

          {processosFiltrados.length === 0 && (
            <div className="processos-vazio">
              <ClipboardList size={32} />
              <strong>Nenhum processo encontrado</strong>
              <p>Crie um processo ou altere os filtros de pesquisa.</p>
            </div>
          )}

          {processosFiltrados.map((processo) => (
            <button
              key={processo.id}
              className={`processo-card ${
                selecionadoId === processo.id ? "ativo" : ""
              }`}
              onClick={() => setSelecionadoId(processo.id)}
            >
              <div className="processo-card-topo">
                <strong>{processo.codigo}</strong>
                <span className={`status-${processo.status.toLowerCase().replace(" ", "-")}`}>
                  {processo.status}
                </span>
              </div>

              <h3>{processo.titulo}</h3>

              <p>
                <User size={14} />
                {processo.responsavel}
              </p>

              <div className="processo-card-progresso">
                <div>
                  <span>Etapa {processo.fase + 1} de 13</span>
                  <span>
                    {Math.round(((processo.fase + 1) / 13) * 100)}%
                  </span>
                </div>
                <div className="processo-progresso-trilho">
                  <span
                    style={{
                      width: `${((processo.fase + 1) / 13) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <small>{FASES[processo.fase]}</small>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>

        {/* DETALHES */}

        <div className="processos-detalhes">
          {!selecionado ? (
            <div className="processos-vazio">
              <FileText size={36} />
              <strong>Selecione um processo</strong>
              <p>Os detalhes aparecerão nesta área.</p>
            </div>
          ) : (
            <>
              <div className="processos-detalhes-header">
                <div>
                  <span className="panel-eyebrow">{selecionado.codigo}</span>
                  <h2>{selecionado.titulo}</h2>
                  <p>Aberto em {formatarData(selecionado.dataAbertura)}</p>
                </div>

                <button
                  className="processos-btn-icon"
                  title="Excluir processo"
                  onClick={() => excluirProcesso(selecionado)}
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* RELACIONAMENTOS */}

              <section className="processos-bloco">
                <h3>Vínculos do processo</h3>

                <div className="processos-vinculos">
                  <div>
                    <Building2 size={18} />
                    <span>Imóvel</span>
                    <strong>
                      {nomeRegistro(buscarImovel(selecionado.imovelId))}
                    </strong>
                  </div>

                  <div>
                    <User size={18} />
                    <span>Cliente</span>
                    <strong>
                      {nomeRegistro(buscarCliente(selecionado.clienteId))}
                    </strong>
                  </div>

                  <div>
                    <FileText size={18} />
                    <span>Contrato</span>
                    <strong>
                      {nomeRegistro(buscarContrato(selecionado.contratoId))}
                    </strong>
                  </div>
                </div>

                <div className="processos-responsavel">
                  <span>Responsável atual</span>
                  <strong>{selecionado.responsavel}</strong>
                  <button
                    onClick={() => alterarResponsavel(selecionado)}
                    disabled={selecionado.status === "Concluído"}
                  >
                    Alterar
                  </button>
                </div>
              </section>

              {/* PRAZO */}

              <section className="processos-bloco">
                <h3>
                  <Clock size={18} /> Controle de prazo
                </h3>

                <div className="processos-prazos">
                  <div>
                    <span>Horas corridas</span>
                    <strong>
                      {calcularHorasCorridas(selecionado.dataAbertura).toFixed(1)}h
                    </strong>
                  </div>

                  <div>
                    <span>Horas úteis</span>
                    <strong>
                      {calcularHorasUteis(selecionado.dataAbertura).toFixed(1)}h
                    </strong>
                  </div>

                  <div>
                    <span>Referência</span>
                    <strong>48 horas</strong>
                  </div>
                </div>

                <p className="processos-aviso-prazo">
                  <CircleAlert size={15} />
                  O prazo é uma referência de acompanhamento, não uma
                  confirmação automática de cumprimento.
                </p>
              </section>

              {/* FASES */}

              <section className="processos-bloco">
                <div className="processos-secao-titulo">
                  <h3>Etapas do processo</h3>
                  <span>
                    {selecionado.fase + 1} / {FASES.length}
                  </span>
                </div>

                <div className="processos-fases">
                  {FASES.map((fase, index) => {
                    const concluida = index < selecionado.fase;
                    const atual = index === selecionado.fase;

                    return (
                      <div
                        key={fase}
                        className={`processo-fase ${
                          concluida ? "concluida" : ""
                        } ${atual ? "atual" : ""}`}
                      >
                        <div className="processo-fase-indice">
                          {concluida ? <CheckCircle2 size={17} /> : index + 1}
                        </div>

                        <div>
                          <strong>{fase}</strong>
                          <small>
                            {concluida
                              ? "Etapa anterior"
                              : atual
                                ? "Etapa atual"
                                : "Pendente"}
                          </small>
                        </div>

                        {index < 12 && (
                          <button
                            onClick={() => alterarFase(selecionado, index)}
                            disabled={
                              selecionado.status === "Concluído" ||
                              index > selecionado.fase + 1
                            }
                          >
                            {index < selecionado.fase
                              ? "Retornar"
                              : index === selecionado.fase + 1
                                ? "Avançar"
                                : ""}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* CHECKLIST */}

              <section className="processos-bloco">
                <div className="processos-secao-titulo">
                  <h3>Checklist operacional</h3>
                  <strong>{percentualChecklist}%</strong>
                </div>

                <div className="processos-progresso-trilho">
                  <span style={{ width: `${percentualChecklist}%` }} />
                </div>

                <p>
                  {selecionado.checklist.filter((item) => item.concluido).length} de{" "}
                  {selecionado.checklist.length} itens concluídos
                </p>

                <div className="processos-checklist">
                  {selecionado.checklist.map((item) => (
                    <label
                      key={item.id}
                      className={item.concluido ? "concluido" : ""}
                    >
                      <input
                        type="checkbox"
                        checked={item.concluido}
                        disabled={selecionado.status === "Concluído"}
                        onChange={() =>
                          alternarChecklist(selecionado, item.id)
                        }
                      />
                      <span>{item.titulo}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* VISITA, ENTREGA E REGISTROS */}

              <section className="processos-bloco">
                <h3>Visitas e entrega das chaves</h3>

                <div className="processos-registros">
                  <div>
                    <span>
                      <CalendarDays size={15} /> Visita
                    </span>
                    <strong>{formatarData(selecionado.dataVisita)}</strong>
                    <button
                      onClick={() => registrarVisita(selecionado)}
                      disabled={selecionado.status === "Concluído"}
                    >
                      Registrar visita
                    </button>
                  </div>

                  <div>
                    <span>
                      <CalendarDays size={15} /> Agendamento da entrega
                    </span>
                    <strong>
                      {formatarData(selecionado.dataEntregaAgendada)}
                    </strong>
                    <button
                      onClick={() => agendarEntrega(selecionado)}
                      disabled={
                        selecionado.status === "Concluído" ||
                        Boolean(selecionado.dataEntregaChaves) ||
                        selecionado.fase !== 11
                      }
                    >
                      Agendar entrega
                    </button>
                  </div>

                  <div>
                    <span>
                      <KeyRound size={15} /> Entrega das chaves
                    </span>
                    <strong>
                      {formatarData(selecionado.dataEntregaChaves)}
                    </strong>
                    <button
                      onClick={() => registrarEntrega(selecionado)}
                      disabled={
                        selecionado.status === "Concluído" ||
                        selecionado.fase !== 11 ||
                        !selecionado.dataEntregaAgendada
                      }
                    >
                      Registrar entrega
                    </button>
                  </div>
                </div>
              </section>

              {/* STATUS */}

              <section className="processos-bloco">
                <h3>Status do processo</h3>

                <div className="processos-status-acoes">
                  <button
                    onClick={() => alterarStatus(selecionado, "Em andamento")}
                    disabled={selecionado.status === "Concluído"}
                  >
                    <PlayCircle size={16} /> Em andamento
                  </button>

                  <button
                    onClick={() => alterarStatus(selecionado, "Pausado")}
                    disabled={selecionado.status === "Concluído"}
                  >
                    <PauseCircle size={16} /> Pausar
                  </button>
                </div>
              </section>

              {/* OBSERVAÇÕES */}

              <section className="processos-bloco">
                <div className="processos-secao-titulo">
                  <h3>Observações</h3>
                  <button
                    onClick={() => adicionarObservacao(selecionado)}
                    disabled={selecionado.status === "Concluído"}
                  >
                    <Plus size={16} /> Adicionar
                  </button>
                </div>

                <div className="processos-observacoes">
                  {selecionado.observacoes || "Nenhuma observação registrada."}
                </div>
              </section>

              {/* HISTÓRICO */}

              <section className="processos-bloco">
                <h3>
                  <History size={18} /> Histórico de atividades
                </h3>

                <div className="processos-historico">
                  {selecionado.eventos.length === 0 && (
                    <p>Nenhum evento registrado.</p>
                  )}

                  {selecionado.eventos.map((evento) => (
                    <div key={evento.id}>
                      <span className="processos-historico-ponto" />
                      <div>
                        <strong>{evento.descricao}</strong>
                        <small>{formatarData(evento.data)}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </section>

      {/* MODAL DE CRIAÇÃO */}

      {modalAberto && (
        <div className="processos-modal-overlay">
          <div className="processos-modal">
            <div className="processos-modal-header">
              <div>
                <span className="panel-eyebrow">NOVO REGISTRO</span>
                <h2>Criar processo</h2>
              </div>

              <button
                className="processos-btn-icon"
                onClick={() => setModalAberto(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="processos-form">
              <label>
                Título do processo *
                <input
                  value={novoProcesso.titulo}
                  onChange={(e) =>
                    setNovoProcesso({
                      ...novoProcesso,
                      titulo: e.target.value,
                    })
                  }
                  placeholder="Ex.: Locação do imóvel"
                />
              </label>

              <label>
                Imóvel
                <select
                  value={novoProcesso.imovelId}
                  onChange={(e) =>
                    setNovoProcesso({
                      ...novoProcesso,
                      imovelId: e.target.value,
                    })
                  }
                >
                  <option value="">Selecione um imóvel</option>
                  {imoveis.map((imovel) => (
                    <option key={imovel.id} value={imovel.id}>
                      {nomeRegistro(imovel)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Cliente
                <select
                  value={novoProcesso.clienteId}
                  onChange={(e) =>
                    setNovoProcesso({
                      ...novoProcesso,
                      clienteId: e.target.value,
                    })
                  }
                >
                  <option value="">Selecione um cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {nomeRegistro(cliente)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Contrato
                <select
                  value={novoProcesso.contratoId}
                  onChange={(e) =>
                    setNovoProcesso({
                      ...novoProcesso,
                      contratoId: e.target.value,
                    })
                  }
                >
                  <option value="">Selecione um contrato</option>
                  {contratos.map((contrato) => (
                    <option key={contrato.id} value={contrato.id}>
                      {nomeRegistro(contrato)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Responsável *
                <input
                  value={novoProcesso.responsavel}
                  onChange={(e) =>
                    setNovoProcesso({
                      ...novoProcesso,
                      responsavel: e.target.value,
                    })
                  }
                  placeholder="Nome do responsável"
                />
              </label>

              <div className="processos-modal-acoes">
                <button
                  className="processos-btn-secondary"
                  onClick={() => setModalAberto(false)}
                >
                  Cancelar
                </button>

                <button
                  className="processos-btn-primary"
                  onClick={criarProcesso}
                >
                  <Plus size={17} />
                  Criar processo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
