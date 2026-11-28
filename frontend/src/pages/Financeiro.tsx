
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus, Search, Pencil, Trash2, X, Wallet,
  TrendingUp, TrendingDown, Clock3, CheckCircle2,
  ArrowUpRight, ArrowDownRight, FileText, Filter
} from "lucide-react";
import "../styles/Financeiro.css";

type TipoLancamento = "Receita" | "Despesa";
type StatusLancamento = "Pendente" | "Pago" | "Recebido";

interface Contrato {
  id: number;
  numero: string;
  valor: number;
  status: string;
}

interface Lancamento {
  id: number;
  descricao: string;
  tipo: TipoLancamento;
  categoria: string;
  valor: number;
  vencimento: string;
  pagamento: string;
  status: StatusLancamento;
  contratoId: number | null;
  responsavel: string;
  observacoes: string;
}

const CHAVE_FINANCEIRO = "ribeiro_financeiro";
const CHAVE_CONTRATOS = "ribeiro_contratos";

const categoriasReceita = [
  "Aluguel",
  "Comissão",
  "Taxa administrativa",
  "Vistoria",
  "Outras receitas"
];

const categoriasDespesa = [
  "Repasse ao proprietário",
  "Manutenção",
  "Marketing",
  "Despesas administrativas",
  "Impostos e taxas",
  "Outras despesas"
];

const formularioInicial: Omit<Lancamento, "id"> = {
  descricao: "",
  tipo: "Receita",
  categoria: "Aluguel",
  valor: 0,
  vencimento: "",
  pagamento: "",
  status: "Pendente",
  contratoId: null,
  responsavel: "",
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
  return [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0")
  ].join("-");
}

function moeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatarData(data: string) {
  if (!data) return "—";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function estaAtrasado(item: Lancamento) {
  return (
    item.status === "Pendente" &&
    Boolean(item.vencimento) &&
    item.vencimento < hojeLocal()
  );
}

function statusExibido(item: Lancamento) {
  return estaAtrasado(item) ? "Atrasado" : item.status;
}

export default function Financeiro() {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>(() =>
    lerDados(CHAVE_FINANCEIRO, [])
  );

  const [contratos] = useState<Contrato[]>(() =>
    lerDados(CHAVE_CONTRATOS, [])
  );

  const [pesquisa, setPesquisa] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroMes, setFiltroMes] = useState("");

  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState(formularioInicial);

  useEffect(() => {
    localStorage.setItem(
      CHAVE_FINANCEIRO,
      JSON.stringify(lancamentos)
    );
  }, [lancamentos]);

  const receitasRecebidas = lancamentos
    .filter(item => item.tipo === "Receita" && item.status === "Recebido")
    .reduce((total, item) => total + item.valor, 0);

  const despesasPagas = lancamentos
    .filter(item => item.tipo === "Despesa" && item.status === "Pago")
    .reduce((total, item) => total + item.valor, 0);

  const receitasPendentes = lancamentos
    .filter(item => item.tipo === "Receita" && item.status === "Pendente")
    .reduce((total, item) => total + item.valor, 0);

  const despesasPendentes = lancamentos
    .filter(item => item.tipo === "Despesa" && item.status === "Pendente")
    .reduce((total, item) => total + item.valor, 0);

  const saldoRealizado = receitasRecebidas - despesasPagas;

  const atrasados = lancamentos.filter(estaAtrasado);

  const totalAtrasado = atrasados.reduce(
    (total, item) => total + item.valor,
    0
  );

  const filtrados = useMemo(() => {
    const termo = pesquisa.toLowerCase();

    return lancamentos
      .filter(item => {
        const contrato = contratos.find(
          registro => registro.id === item.contratoId
        );

        const correspondePesquisa =
          item.descricao.toLowerCase().includes(termo) ||
          item.categoria.toLowerCase().includes(termo) ||
          item.responsavel.toLowerCase().includes(termo) ||
          (contrato?.numero || "").toLowerCase().includes(termo);

        const correspondeTipo =
          filtroTipo === "Todos" || item.tipo === filtroTipo;

        const status = statusExibido(item);
        const correspondeStatus =
          filtroStatus === "Todos" || status === filtroStatus;

        const correspondeMes =
          !filtroMes || item.vencimento.startsWith(filtroMes);

        return (
          correspondePesquisa &&
          correspondeTipo &&
          correspondeStatus &&
          correspondeMes
        );
      })
      .sort((a, b) =>
        a.vencimento.localeCompare(b.vencimento)
      );
  }, [
    lancamentos,
    contratos,
    pesquisa,
    filtroTipo,
    filtroStatus,
    filtroMes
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
      vencimento: hojeLocal()
    });
    setModal(true);
  }

  function abrirEdicao(item: Lancamento) {
    const { id, ...dados } = item;
    setEditando(id);
    setForm(dados);
    setModal(true);
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (
      !form.descricao.trim() ||
      !form.categoria ||
      form.valor <= 0 ||
      !form.vencimento
    ) {
      alert("Preencha a descrição, categoria, valor e vencimento.");
      return;
    }

    if (
      form.status !== "Pendente" &&
      !form.pagamento
    ) {
      alert("Informe a data em que o lançamento foi pago ou recebido.");
      return;
    }

    if (editando !== null) {
      setLancamentos(lista =>
        lista.map(item =>
          item.id === editando
            ? { ...form, id: editando }
            : item
        )
      );
    } else {
      setLancamentos(lista => [
        { ...form, id: Date.now() },
        ...lista
      ]);
    }

    setModal(false);
  }

  function excluir(id: number) {
    if (!confirm("Deseja realmente excluir este lançamento?")) return;

    setLancamentos(lista =>
      lista.filter(item => item.id !== id)
    );
  }

  function alterarStatus(
    item: Lancamento,
    status: StatusLancamento
  ) {
    const pagamento =
      status === "Pendente"
        ? ""
        : item.pagamento || hojeLocal();

    setLancamentos(lista =>
      lista.map(registro =>
        registro.id === item.id
          ? { ...registro, status, pagamento }
          : registro
      )
    );
  }

  function nomeContrato(id: number | null) {
    if (!id) return "Sem vínculo";

    const contrato = contratos.find(item => item.id === id);
    return contrato?.numero || "Contrato não encontrado";
  }

  const categorias =
    form.tipo === "Receita"
      ? categoriasReceita
      : categoriasDespesa;

  return (
    <div className="financeiro-page">
      <header className="financeiro-topo">
        <div>
          <span className="financeiro-subtitulo">
            ADMINISTRAÇÃO / FINANCEIRO
          </span>
          <h1>Gestão financeira</h1>
          <p>Acompanhe receitas, despesas e movimentações da imobiliária.</p>
        </div>

        <button
          className="financeiro-botao-principal"
          onClick={abrirNovo}
        >
          <Plus size={18} />
          Novo lançamento
        </button>
      </header>

      <section className="financeiro-indicadores">
        <div className="financeiro-card">
          <div className="financeiro-card-topo">
            <span>Saldo realizado</span>
            <div className="financeiro-icone azul">
              <Wallet size={19} />
            </div>
          </div>
          <strong>{moeda(saldoRealizado)}</strong>
          <small>Recebimentos menos pagamentos realizados</small>
        </div>

        <div className="financeiro-card">
          <div className="financeiro-card-topo">
            <span>Receitas recebidas</span>
            <div className="financeiro-icone verde">
              <TrendingUp size={19} />
            </div>
          </div>
          <strong className="financeiro-valor-verde">
            {moeda(receitasRecebidas)}
          </strong>
          <small>{moeda(receitasPendentes)} ainda pendentes</small>
        </div>

        <div className="financeiro-card">
          <div className="financeiro-card-topo">
            <span>Despesas pagas</span>
            <div className="financeiro-icone laranja">
              <TrendingDown size={19} />
            </div>
          </div>
          <strong>{moeda(despesasPagas)}</strong>
          <small>{moeda(despesasPendentes)} ainda pendentes</small>
        </div>

        <div className="financeiro-card">
          <div className="financeiro-card-topo">
            <span>Valores atrasados</span>
            <div className="financeiro-icone vermelho">
              <Clock3 size={19} />
            </div>
          </div>
          <strong className="financeiro-valor-vermelho">
            {moeda(totalAtrasado)}
          </strong>
          <small>{atrasados.length} lançamento(s) vencido(s)</small>
        </div>
      </section>

      <section className="financeiro-resumo">
        <div className="financeiro-resumo-item">
          <div className="financeiro-resumo-icone receita">
            <ArrowUpRight size={19} />
          </div>
          <div>
            <span>Receitas pendentes</span>
            <strong>{moeda(receitasPendentes)}</strong>
          </div>
        </div>

        <div className="financeiro-resumo-item">
          <div className="financeiro-resumo-icone despesa">
            <ArrowDownRight size={19} />
          </div>
          <div>
            <span>Despesas pendentes</span>
            <strong>{moeda(despesasPendentes)}</strong>
          </div>
        </div>
      </section>

      <section className="financeiro-listagem">
        <div className="financeiro-listagem-topo">
          <div>
            <h2>Movimentações financeiras</h2>
            <p>{filtrados.length} lançamento(s) encontrado(s)</p>
          </div>
        </div>

        <div className="financeiro-filtros">
          <div className="financeiro-pesquisa">
            <Search size={18} />
            <input
              placeholder="Buscar descrição, categoria ou contrato..."
              value={pesquisa}
              onChange={e => setPesquisa(e.target.value)}
            />
          </div>

          <select
            value={filtroTipo}
            onChange={e => setFiltroTipo(e.target.value)}
          >
            <option value="Todos">Todos os tipos</option>
            <option value="Receita">Receitas</option>
            <option value="Despesa">Despesas</option>
          </select>

          <select
            value={filtroStatus}
            onChange={e => setFiltroStatus(e.target.value)}
          >
            <option value="Todos">Todas as situações</option>
            <option value="Pendente">Pendentes</option>
            <option value="Atrasado">Atrasados</option>
            <option value="Recebido">Recebidos</option>
            <option value="Pago">Pagos</option>
          </select>

          <input
            type="month"
            aria-label="Filtrar por mês de vencimento"
            value={filtroMes}
            onChange={e => setFiltroMes(e.target.value)}
          />

          {filtroMes && (
            <button
              className="financeiro-limpar"
              onClick={() => setFiltroMes("")}
            >
              Limpar
            </button>
          )}
        </div>

        <div className="financeiro-tabela-container">
          <table className="financeiro-tabela">
            <thead>
              <tr>
                <th>DESCRIÇÃO</th>
                <th>CATEGORIA</th>
                <th>CONTRATO</th>
                <th>VENCIMENTO</th>
                <th>VALOR</th>
                <th>TIPO</th>
                <th>SITUAÇÃO</th>
                <th>AÇÕES</th>
              </tr>
            </thead>

            <tbody>
              {filtrados.map(item => {
                const status = statusExibido(item);

                return (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.descricao}</strong>
                      {item.responsavel && (
                        <small>{item.responsavel}</small>
                      )}
                    </td>

                    <td>{item.categoria}</td>
                    <td>{nomeContrato(item.contratoId)}</td>
                    <td>{formatarData(item.vencimento)}</td>

                    <td className={
                      item.tipo === "Receita"
                        ? "financeiro-valor-receita"
                        : "financeiro-valor-despesa"
                    }>
                      {moeda(item.valor)}
                    </td>

                    <td>
                      <span className={`financeiro-tipo tipo-${item.tipo.toLowerCase()}`}>
                        {item.tipo}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`financeiro-status status-${status.toLowerCase()}`}
                        value={item.status}
                        onChange={e =>
                          alterarStatus(
                            item,
                            e.target.value as StatusLancamento
                          )
                        }
                        aria-label={`Situação de ${item.descricao}`}
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Recebido" disabled={item.tipo === "Despesa"}>
                          Recebido
                        </option>
                        <option value="Pago" disabled={item.tipo === "Receita"}>
                          Pago
                        </option>
                      </select>
                      {status === "Atrasado" && (
                        <small className="financeiro-atrasado">
                          Vencimento ultrapassado
                        </small>
                      )}
                    </td>

                    <td>
                      <div className="financeiro-acoes">
                        <button
                          title="Editar lançamento"
                          onClick={() => abrirEdicao(item)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          title="Excluir lançamento"
                          onClick={() => excluir(item.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="financeiro-vazio">
                      <FileText size={35} />
                      <strong>Nenhuma movimentação encontrada</strong>
                      <span>Cadastre um lançamento ou altere os filtros.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div
          className="financeiro-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <div className="financeiro-modal">
            <header className="financeiro-modal-topo">
              <div>
                <span>CONTROLE FINANCEIRO</span>
                <h2>
                  {editando ? "Editar lançamento" : "Novo lançamento"}
                </h2>
                <p>Registre uma movimentação financeira.</p>
              </div>

              <button
                type="button"
                onClick={() => setModal(false)}
              >
                <X size={20} />
              </button>
            </header>

            <form
              onSubmit={salvar}
              key={editando ?? "novo"}
            >
              <section className="financeiro-form-secao">
                <h3>
                  <Wallet size={17} />
                  Identificação do lançamento
                </h3>

                <div className="financeiro-form-grade">
                  <label className="financeiro-campo-completo">
                    Descrição *
                    <input
                      value={form.descricao}
                      onChange={e => atualizar("descricao", e.target.value)}
                      placeholder="Ex.: Aluguel referente ao mês"
                      required
                    />
                  </label>

                  <label>
                    Tipo *
                    <select
                      value={form.tipo}
                      onChange={e => {
                        const tipo = e.target.value as TipoLancamento;
                        setForm(anterior => ({
                          ...anterior,
                          tipo,
                          categoria: tipo === "Receita"
                            ? categoriasReceita[0]
                            : categoriasDespesa[0],
                          status: "Pendente",
                          pagamento: ""
                        }));
                      }}
                    >
                      <option value="Receita">Receita</option>
                      <option value="Despesa">Despesa</option>
                    </select>
                  </label>

                  <label>
                    Categoria *
                    <select
                      value={form.categoria}
                      onChange={e => atualizar("categoria", e.target.value)}
                    >
                      {categorias.map(item => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Valor (R$) *
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.valor || ""}
                      onChange={e => atualizar("valor", Number(e.target.value))}
                      required
                    />
                  </label>

                  <label>
                    Vencimento *
                    <input
                      type="date"
                      value={form.vencimento}
                      onChange={e => atualizar("vencimento", e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Situação *
                    <select
                      value={form.status}
                      onChange={e => {
                        const status = e.target.value as StatusLancamento;
                        setForm(anterior => ({
                          ...anterior,
                          status,
                          pagamento: status === "Pendente"
                            ? ""
                            : anterior.pagamento || hojeLocal()
                        }));
                      }}
                    >
                      <option value="Pendente">Pendente</option>
                      {form.tipo === "Receita" && (
                        <option value="Recebido">Recebido</option>
                      )}
                      {form.tipo === "Despesa" && (
                        <option value="Pago">Pago</option>
                      )}
                    </select>
                  </label>

                  {form.status !== "Pendente" && (
                    <label>
                      Data do pagamento *
                      <input
                        type="date"
                        value={form.pagamento}
                        onChange={e => atualizar("pagamento", e.target.value)}
                        required
                      />
                    </label>
                  )}
                </div>
              </section>

              <section className="financeiro-form-secao">
                <h3>
                  <FileText size={17} />
                  Vínculo e informações adicionais
                </h3>

                <div className="financeiro-form-grade">
                  <label className="financeiro-campo-completo">
                    Contrato relacionado
                    <select
                      value={form.contratoId ?? ""}
                      onChange={e =>
                        atualizar(
                          "contratoId",
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                    >
                      <option value="">Nenhum contrato vinculado</option>
                      {contratos.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.numero} - {moeda(item.valor)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="financeiro-campo-completo">
                    Responsável ou favorecido
                    <input
                      value={form.responsavel}
                      onChange={e => atualizar("responsavel", e.target.value)}
                      placeholder="Nome do favorecido ou responsável"
                    />
                  </label>

                  <label className="financeiro-campo-completo">
                    Observações
                    <textarea
                      rows={3}
                      value={form.observacoes}
                      onChange={e => atualizar("observacoes", e.target.value)}
                      placeholder="Informações adicionais sobre o lançamento..."
                    />
                  </label>
                </div>
              </section>

              <footer className="financeiro-modal-rodape">
                <button
                  type="button"
                  className="financeiro-cancelar"
                  onClick={() => setModal(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="financeiro-salvar"
                >
                  {editando ? "Salvar alterações" : "Cadastrar lançamento"}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
