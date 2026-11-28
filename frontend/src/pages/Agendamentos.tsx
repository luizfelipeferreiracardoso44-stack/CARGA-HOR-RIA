
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus, Search, Pencil, Trash2, X, CalendarDays,
  Clock3, CheckCircle2, MapPin, UserRound,
  House, CalendarCheck, Ban
} from "lucide-react";
import "../styles/Agendamentos.css";

type StatusAgendamento =
  | "Agendado"
  | "Confirmado"
  | "Concluído"
  | "Cancelado";

type TipoAgendamento =
  | "Visita"
  | "Entrega de chaves"
  | "Vistoria"
  | "Reunião";

interface Imovel {
  id: number;
  codigo?: string;
  titulo?: string;
  endereco?: string;
  bairro?: string;
}

interface Cliente {
  id: number;
  nome: string;
  categoria?: string;
}

interface Agendamento {
  id: number;
  titulo: string;
  tipo: TipoAgendamento;
  imovelId: number;
  clienteId: number;
  responsavel: string;
  data: string;
  horario: string;
  duracao: 30 | 45;
  status: StatusAgendamento;
  observacoes: string;
}

const CHAVE_AGENDAMENTOS = "ribeiro_agendamentos";
const CHAVE_IMOVEIS = "ribeiro_imoveis";
const CHAVE_CLIENTES = "ribeiro_clientes";

const formularioInicial: Omit<Agendamento, "id"> = {
  titulo: "",
  tipo: "Visita",
  imovelId: 0,
  clienteId: 0,
  responsavel: "",
  data: "",
  horario: "09:30",
  duracao: 30,
  status: "Agendado",
  observacoes: ""
};

function lerDados<T>(chave: string, padrao: T): T {
  try {
    const dados = localStorage.getItem(chave);
    return dados ? JSON.parse(dados) as T : padrao;
  } catch {
    return padrao;
  }
}

function hojeLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarData(data: string) {
  if (!data) return "Não informada";

  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function nomeStatus(status: StatusAgendamento) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function horarioEmMinutos(horario: string) {
  const [hora, minuto] = horario.split(":").map(Number);
  return hora * 60 + minuto;
}

function horarioPermitido(horario: string, duracao: number) {
  const inicio = horarioEmMinutos(horario);
  const fim = inicio + duracao;

  const manha =
    inicio >= 570 && fim <= 690;

  const tarde =
    inicio >= 810 && fim <= 1050;

  return manha || tarde;
}

function diaUtil(data: string) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const dataEscolhida = new Date(ano, mes - 1, dia);
  const diaSemana = dataEscolhida.getDay();

  return diaSemana >= 1 && diaSemana <= 5;
}

export default function Agendamentos() {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>(() =>
    lerDados(CHAVE_AGENDAMENTOS, [])
  );

  const [imoveis] = useState<Imovel[]>(() =>
    lerDados(CHAVE_IMOVEIS, [])
  );

  const [clientes] = useState<Cliente[]>(() =>
    lerDados(CHAVE_CLIENTES, [])
  );

  const [pesquisa, setPesquisa] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroData, setFiltroData] = useState("");
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState(formularioInicial);

  useEffect(() => {
    localStorage.setItem(
      CHAVE_AGENDAMENTOS,
      JSON.stringify(agendamentos)
    );
  }, [agendamentos]);

  const hoje = hojeLocal();

  const agendamentosHoje = agendamentos.filter(
    item => item.data === hoje && item.status !== "Cancelado"
  );

  const proximos = agendamentos.filter(
    item =>
      item.data >= hoje &&
      item.status !== "Cancelado" &&
      item.status !== "Concluído"
  );

  const confirmados = agendamentos.filter(
    item => item.status === "Confirmado"
  );

  const concluidos = agendamentos.filter(
    item => item.status === "Concluído"
  );

  const filtrados = useMemo(() => {
    const termo = pesquisa.toLowerCase();

    return agendamentos
      .filter(item => {
        const cliente = clientes.find(
          pessoa => pessoa.id === item.clienteId
        );

        const imovel = imoveis.find(
          propriedade => propriedade.id === item.imovelId
        );

        const correspondePesquisa =
          item.titulo.toLowerCase().includes(termo) ||
          item.responsavel.toLowerCase().includes(termo) ||
          (cliente?.nome || "").toLowerCase().includes(termo) ||
          (imovel?.codigo || "").toLowerCase().includes(termo) ||
          (imovel?.titulo || "").toLowerCase().includes(termo);

        const correspondeStatus =
          filtroStatus === "Todos" || item.status === filtroStatus;

        const correspondeData =
          !filtroData || item.data === filtroData;

        return (
          correspondePesquisa &&
          correspondeStatus &&
          correspondeData
        );
      })
      .sort((a, b) =>
        `${a.data} ${a.horario}`.localeCompare(
          `${b.data} ${b.horario}`
        )
      );
  }, [
    agendamentos,
    clientes,
    imoveis,
    pesquisa,
    filtroStatus,
    filtroData
  ]);

  function atualizar<K extends keyof typeof formularioInicial>(
    campo: K,
    valor: (typeof formularioInicial)[K]
  ) {
    setForm(anterior => ({
      ...anterior,
      [campo]: valor
    }));
  }

  function abrirNovo() {
    setEditando(null);
    setForm({
      ...formularioInicial,
      data: hoje
    });
    setModal(true);
  }

  function abrirEdicao(item: Agendamento) {
    const { id, ...dados } = item;

    setEditando(id);
    setForm(dados);
    setModal(true);
  }

  function validarAgendamento() {
    if (
      !form.titulo.trim() ||
      !form.imovelId ||
      !form.clienteId ||
      !form.responsavel.trim() ||
      !form.data ||
      !form.horario
    ) {
      alert("Preencha todos os campos obrigatórios.");
      return false;
    }

    if (!diaUtil(form.data)) {
      alert("Os agendamentos devem ocorrer de segunda a sexta-feira.");
      return false;
    }

    if (!horarioPermitido(form.horario, form.duracao)) {
      alert(
        "Horário fora do expediente. Atendimento: 09h30 às 11h30 e 13h30 às 17h30."
      );
      return false;
    }

    const inicioNovo = horarioEmMinutos(form.horario);
    const fimNovo = inicioNovo + form.duracao;

    const conflito = agendamentos.some(item => {
      if (item.id === editando) return false;
      if (item.data !== form.data) return false;
      if (item.responsavel.trim().toLowerCase() !== form.responsavel.trim().toLowerCase()) return false;
      if (item.status === "Cancelado") return false;

      const inicioExistente = horarioEmMinutos(item.horario);
      const fimExistente = inicioExistente + item.duracao;

      return (
        inicioNovo < fimExistente &&
        fimNovo > inicioExistente
      );
    });

    if (conflito) {
      alert("Este responsável já possui outro compromisso nesse horário.");
      return false;
    }

    return true;
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!validarAgendamento()) return;

    if (editando !== null) {
      setAgendamentos(lista =>
        lista.map(item =>
          item.id === editando
            ? { ...form, id: editando }
            : item
        )
      );
    } else {
      setAgendamentos(lista => [
        { ...form, id: Date.now() },
        ...lista
      ]);
    }

    setModal(false);
  }

  function alterarStatus(
    id: number,
    status: StatusAgendamento
  ) {
    setAgendamentos(lista =>
      lista.map(item =>
        item.id === id ? { ...item, status } : item
      )
    );
  }

  function excluir(id: number) {
    if (!confirm("Deseja excluir este agendamento?")) return;

    setAgendamentos(lista =>
      lista.filter(item => item.id !== id)
    );
  }

  function nomeCliente(id: number) {
    return clientes.find(item => item.id === id)?.nome ||
      "Cliente não encontrado";
  }

  function nomeImovel(id: number) {
    const item = imoveis.find(imovel => imovel.id === id);

    if (!item) return "Imóvel não encontrado";

    return `${item.codigo || "Sem código"} - ${item.titulo || item.endereco || "Imóvel"}`;
  }

  return (
    <div className="agendamentos-page">
      <header className="agendamentos-topo">
        <div>
          <span className="agendamentos-subtitulo">
            OPERAÇÃO / AGENDA
          </span>
          <h1>Agendamentos</h1>
          <p>Organize visitas, vistorias e compromissos da imobiliária.</p>
        </div>

        <button
          className="agendamento-botao-principal"
          onClick={abrirNovo}
        >
          <Plus size={18} />
          Novo agendamento
        </button>
      </header>

      <section className="agendamentos-indicadores">
        <div className="agendamento-indicador">
          <div className="agendamento-indicador-icone azul">
            <CalendarDays />
          </div>
          <span>Compromissos de hoje</span>
          <strong>{agendamentosHoje.length}</strong>
          <small>Não cancelados</small>
        </div>

        <div className="agendamento-indicador">
          <div className="agendamento-indicador-icone verde">
            <CalendarCheck />
          </div>
          <span>Próximos compromissos</span>
          <strong>{proximos.length}</strong>
          <small>A partir de hoje</small>
        </div>

        <div className="agendamento-indicador">
          <div className="agendamento-indicador-icone roxo">
            <CheckCircle2 />
          </div>
          <span>Confirmados</span>
          <strong>{confirmados.length}</strong>
          <small>Com presença confirmada</small>
        </div>

        <div className="agendamento-indicador">
          <div className="agendamento-indicador-icone laranja">
            <Clock3 />
          </div>
          <span>Concluídos</span>
          <strong>{concluidos.length}</strong>
          <small>Atendimentos finalizados</small>
        </div>
      </section>

      <section className="agendamentos-expediente">
        <div>
          <Clock3 size={19} />
          <strong>Horário de atendimento</strong>
        </div>
        <span>Segunda a sexta</span>
        <strong>09h30–11h30</strong>
        <span className="agendamento-expediente-separador">•</span>
        <strong>13h30–17h30</strong>
      </section>

      <section className="agendamentos-listagem">
        <div className="agendamentos-listagem-topo">
          <div>
            <h2>Agenda de compromissos</h2>
            <p>{filtrados.length} agendamento(s) encontrado(s)</p>
          </div>
        </div>

        <div className="agendamentos-filtros">
          <div className="agendamentos-pesquisa">
            <Search size={18} />
            <input
              placeholder="Buscar por cliente, imóvel ou responsável..."
              value={pesquisa}
              onChange={e => setPesquisa(e.target.value)}
            />
          </div>

          <input
            aria-label="Filtrar por data"
            type="date"
            value={filtroData}
            onChange={e => setFiltroData(e.target.value)}
          />

          <select
            value={filtroStatus}
            onChange={e => setFiltroStatus(e.target.value)}
          >
            <option value="Todos">Todas as situações</option>
            <option value="Agendado">Agendados</option>
            <option value="Confirmado">Confirmados</option>
            <option value="Concluído">Concluídos</option>
            <option value="Cancelado">Cancelados</option>
          </select>

          {filtroData && (
            <button
              className="agendamento-limpar-filtro"
              onClick={() => setFiltroData("")}
            >
              Limpar data
            </button>
          )}
        </div>

        <div className="agendamentos-lista">
          {filtrados.map(item => (
            <article className="agendamento-item" key={item.id}>
              <div className="agendamento-data">
                <strong>{item.horario}</strong>
                <span>{formatarData(item.data)}</span>
                <small>{item.duracao} minutos</small>
              </div>

              <div className="agendamento-detalhes">
                <div className="agendamento-titulo-linha">
                  <h3>{item.titulo}</h3>
                  <span className={`agendamento-status status-${nomeStatus(item.status)}`}>
                    {item.status}
                  </span>
                </div>

                <div className="agendamento-informacoes">
                  <span>
                    <MapPin size={14} />
                    {nomeImovel(item.imovelId)}
                  </span>
                  <span>
                    <UserRound size={14} />
                    {nomeCliente(item.clienteId)}
                  </span>
                  <span>
                    <CalendarDays size={14} />
                    {item.tipo}
                  </span>
                  <span>
                    <UserRound size={14} />
                    Responsável: {item.responsavel}
                  </span>
                </div>

                {item.observacoes && (
                  <p className="agendamento-observacao">
                    {item.observacoes}
                  </p>
                )}
              </div>

              <div className="agendamento-acoes">
                <select
                  aria-label={`Alterar situação de ${item.titulo}`}
                  value={item.status}
                  onChange={e =>
                    alterarStatus(
                      item.id,
                      e.target.value as StatusAgendamento
                    )
                  }
                >
                  <option>Agendado</option>
                  <option>Confirmado</option>
                  <option>Concluído</option>
                  <option>Cancelado</option>
                </select>

                <button
                  title="Editar agendamento"
                  onClick={() => abrirEdicao(item)}
                >
                  <Pencil size={16} />
                </button>

                <button
                  title="Excluir agendamento"
                  className="agendamento-excluir"
                  onClick={() => excluir(item.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}

          {filtrados.length === 0 && (
            <div className="agendamentos-vazio">
              <CalendarDays size={36} />
              <strong>Nenhum agendamento encontrado</strong>
              <span>Cadastre um compromisso ou altere os filtros.</span>
            </div>
          )}
        </div>
      </section>

      {modal && (
        <div
          className="agendamento-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <div className="agendamento-modal">
            <header className="agendamento-modal-topo">
              <div>
                <span>ORGANIZAÇÃO DE VISITAS</span>
                <h2>
                  {editando ? "Editar agendamento" : "Novo agendamento"}
                </h2>
                <p>Informe os dados do compromisso.</p>
              </div>

              <button
                type="button"
                onClick={() => setModal(false)}
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={salvar}>
              <section className="agendamento-form-secao">
                <h3>
                  <CalendarDays size={17} />
                  Dados do compromisso
                </h3>

                <div className="agendamento-form-grade">
                  <label className="agendamento-campo-completo">
                    Título do agendamento *
                    <input
                      value={form.titulo}
                      onChange={e => atualizar("titulo", e.target.value)}
                      placeholder="Ex.: Visita ao imóvel"
                      required
                    />
                  </label>

                  <label>
                    Tipo *
                    <select
                      value={form.tipo}
                      onChange={e =>
                        atualizar("tipo", e.target.value as TipoAgendamento)
                      }
                    >
                      <option>Visita</option>
                      <option>Entrega de chaves</option>
                      <option>Vistoria</option>
                      <option>Reunião</option>
                    </select>
                  </label>

                  <label>
                    Situação
                    <select
                      value={form.status}
                      onChange={e =>
                        atualizar("status", e.target.value as StatusAgendamento)
                      }
                    >
                      <option>Agendado</option>
                      <option>Confirmado</option>
                      <option>Concluído</option>
                      <option>Cancelado</option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="agendamento-form-secao">
                <h3>
                  <House size={17} />
                  Imóvel e cliente
                </h3>

                <div className="agendamento-form-grade">
                  <label className="agendamento-campo-completo">
                    Imóvel *
                    <select
                      value={form.imovelId || ""}
                      onChange={e =>
                        atualizar("imovelId", Number(e.target.value))
                      }
                      required
                    >
                      <option value="">Selecione um imóvel</option>
                      {imoveis.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.codigo || "Sem código"} - {item.titulo || item.endereco || "Imóvel"}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="agendamento-campo-completo">
                    Cliente *
                    <select
                      value={form.clienteId || ""}
                      onChange={e =>
                        atualizar("clienteId", Number(e.target.value))
                      }
                      required
                    >
                      <option value="">Selecione um cliente</option>
                      {clientes.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.nome}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="agendamento-campo-completo">
                    Responsável pelo atendimento *
                    <input
                      value={form.responsavel}
                      onChange={e => atualizar("responsavel", e.target.value)}
                      placeholder="Nome do corretor ou responsável"
                      required
                    />
                  </label>
                </div>
              </section>

              <section className="agendamento-form-secao">
                <h3>
                  <Clock3 size={17} />
                  Data e horário
                </h3>

                <div className="agendamento-form-grade">
                  <label>
                    Data *
                    <input
                      type="date"
                      min={hoje}
                      value={form.data}
                      onChange={e => atualizar("data", e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Horário *
                    <input
                      type="time"
                      step="900"
                      value={form.horario}
                      onChange={e => atualizar("horario", e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Duração *
                    <select
                      value={form.duracao}
                      onChange={e =>
                        atualizar("duracao", Number(e.target.value) as 30 | 45)
                      }
                    >
                      <option value={30}>30 minutos</option>
                      <option value={45}>45 minutos</option>
                    </select>
                  </label>
                </div>

                <div className="agendamento-aviso-horario">
                  <Clock3 size={15} />
                  Atendimento de segunda a sexta, das 09h30 às 11h30
                  e das 13h30 às 17h30.
                </div>
              </section>

              <section className="agendamento-form-secao">
                <h3>
                  <UserRound size={17} />
                  Observações
                </h3>

                <label className="agendamento-campo-completo">
                  Informações adicionais
                  <textarea
                    rows={3}
                    value={form.observacoes}
                    onChange={e => atualizar("observacoes", e.target.value)}
                    placeholder="Detalhes da visita, orientações ou informações importantes..."
                  />
                </label>
              </section>

              <footer className="agendamento-modal-rodape">
                <button
                  type="button"
                  className="agendamento-cancelar"
                  onClick={() => setModal(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="agendamento-salvar"
                >
                  {editando ? "Salvar alterações" : "Cadastrar agendamento"}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
