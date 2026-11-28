
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus, Search, Pencil, Trash2, X, FileText,
  CheckCircle2, Clock3, AlertCircle, CalendarDays,
  House, UserRound, CircleDollarSign
} from "lucide-react";
import "../styles/Contratos.css";

type StatusContrato = "Ativo" | "Encerrado" | "Pendente" | "Em renovação";
type Garantia = "CredPago" | "Loft" | "Porto Seguro" | "Tokio Marine";

interface Contrato {
  id: number;
  numero: string;
  imovelId: number;
  proprietarioId: number;
  inquilinoId: number;
  valor: number;
  inicio: string;
  fim: string;
  garantia: Garantia;
  status: StatusContrato;
  observacoes: string;
}

interface Imovel {
  id: number;
  codigo: string;
  titulo: string;
  endereco: string;
  bairro: string;
}

interface Cliente {
  id: number;
  nome: string;
  categoria: string;
}

const CHAVE_CONTRATOS = "ribeiro_contratos";
const CHAVE_IMOVEIS = "ribeiro_imoveis";
const CHAVE_CLIENTES = "ribeiro_clientes";

const garantias: Garantia[] = [
  "CredPago",
  "Loft",
  "Porto Seguro",
  "Tokio Marine"
];

const contratoVazio: Omit<Contrato, "id"> = {
  numero: "",
  imovelId: 0,
  proprietarioId: 0,
  inquilinoId: 0,
  valor: 0,
  inicio: "",
  fim: "",
  garantia: "CredPago",
  status: "Pendente",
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

function moeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function dataFormatada(data: string) {
  if (!data) return "Não informada";
  return new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR");
}

export default function Contratos() {
  const [contratos, setContratos] = useState<Contrato[]>(() =>
    lerDados(CHAVE_CONTRATOS, [])
  );

  const [imoveis] = useState<Imovel[]>(() =>
    lerDados(CHAVE_IMOVEIS, [])
  );

  const [clientes] = useState<Cliente[]>(() =>
    lerDados(CHAVE_CLIENTES, [])
  );

  const [pesquisa, setPesquisa] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState(contratoVazio);

  useEffect(() => {
    localStorage.setItem(CHAVE_CONTRATOS, JSON.stringify(contratos));
  }, [contratos]);

  const proprietarios = clientes.filter(
    cliente => cliente.categoria === "Proprietário"
  );

  const inquilinos = clientes.filter(
    cliente => cliente.categoria === "Inquilino"
  );

  const filtrados = useMemo(() => {
    const termo = pesquisa.toLowerCase();

    return contratos.filter(contrato => {
      const imovel = imoveis.find(item => item.id === contrato.imovelId);
      const inquilino = clientes.find(item => item.id === contrato.inquilinoId);

      const correspondePesquisa =
        contrato.numero.toLowerCase().includes(termo) ||
        (imovel?.codigo || "").toLowerCase().includes(termo) ||
        (inquilino?.nome || "").toLowerCase().includes(termo);

      const correspondeStatus =
        filtroStatus === "Todos" || contrato.status === filtroStatus;

      return correspondePesquisa && correspondeStatus;
    });
  }, [contratos, imoveis, clientes, pesquisa, filtroStatus]);

  const ativos = contratos.filter(item => item.status === "Ativo").length;
  const pendentes = contratos.filter(item => item.status === "Pendente").length;
  const encerrados = contratos.filter(item => item.status === "Encerrado").length;

  function atualizar<K extends keyof typeof contratoVazio>(
    campo: K,
    valor: (typeof contratoVazio)[K]
  ) {
    setForm(anterior => ({ ...anterior, [campo]: valor }));
  }

  function abrirNovo() {
    setEditando(null);
    setForm({
      ...contratoVazio,
      numero: `CTR-${Date.now().toString().slice(-6)}`
    });
    setModal(true);
  }

  function abrirEdicao(contrato: Contrato) {
    const { id, ...dados } = contrato;
    setEditando(id);
    setForm(dados);
    setModal(true);
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (
      !form.numero.trim() ||
      !form.imovelId ||
      !form.proprietarioId ||
      !form.inquilinoId ||
      !form.inicio ||
      !form.fim ||
      form.valor <= 0
    ) {
      alert("Preencha todos os campos obrigatórios.");
      return;
    }

    if (form.fim <= form.inicio) {
      alert("A data final deve ser posterior à data inicial.");
      return;
    }

    if (form.proprietarioId === form.inquilinoId) {
      alert("Proprietário e inquilino devem ser pessoas diferentes.");
      return;
    }

    if (editando !== null) {
      setContratos(lista =>
        lista.map(item =>
          item.id === editando ? { ...form, id: editando } : item
        )
      );
    } else {
      setContratos(lista => [
        { ...form, id: Date.now() },
        ...lista
      ]);
    }

    setModal(false);
  }

  function excluir(id: number) {
    if (!confirm("Deseja realmente excluir este contrato?")) return;
    setContratos(lista => lista.filter(item => item.id !== id));
  }

  function nomeCliente(id: number) {
    return clientes.find(item => item.id === id)?.nome || "Cliente não encontrado";
  }

  function nomeImovel(id: number) {
    const imovel = imoveis.find(item => item.id === id);
    return imovel ? `${imovel.codigo} - ${imovel.titulo}` : "Imóvel não encontrado";
  }

  return (
    <div className="contratos-page">
      <header className="contratos-topo">
        <div>
          <span className="contratos-subtitulo">ADMINISTRAÇÃO / CONTRATOS</span>
          <h1>Gestão de contratos</h1>
          <p>Controle os contratos e acompanhe as locações.</p>
        </div>

        <button className="contratos-botao-principal" onClick={abrirNovo}>
          <Plus size={18} /> Novo contrato
        </button>
      </header>

      <section className="contratos-indicadores">
        <div className="contrato-card-indicador">
          <FileText />
          <span>Total de contratos</span>
          <strong>{contratos.length}</strong>
        </div>
        <div className="contrato-card-indicador verde">
          <CheckCircle2 />
          <span>Contratos ativos</span>
          <strong>{ativos}</strong>
        </div>
        <div className="contrato-card-indicador laranja">
          <Clock3 />
          <span>Pendentes</span>
          <strong>{pendentes}</strong>
        </div>
        <div className="contrato-card-indicador roxo">
          <AlertCircle />
          <span>Encerrados</span>
          <strong>{encerrados}</strong>
        </div>
      </section>

      <section className="contratos-listagem">
        <div className="contratos-listagem-topo">
          <div>
            <h2>Contratos cadastrados</h2>
            <p>{filtrados.length} resultado(s)</p>
          </div>
        </div>

        <div className="contratos-filtros">
          <div className="contratos-pesquisa">
            <Search size={18} />
            <input
              placeholder="Buscar por contrato, imóvel ou inquilino..."
              value={pesquisa}
              onChange={e => setPesquisa(e.target.value)}
            />
          </div>

          <select value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
            <option value="Todos">Todas as situações</option>
            <option value="Ativo">Ativos</option>
            <option value="Pendente">Pendentes</option>
            <option value="Em renovação">Em renovação</option>
            <option value="Encerrado">Encerrados</option>
          </select>
        </div>

        <div className="contratos-tabela-container">
          <table className="contratos-tabela">
            <thead>
              <tr>
                <th>CONTRATO</th>
                <th>IMÓVEL</th>
                <th>INQUILINO</th>
                <th>VALOR</th>
                <th>VIGÊNCIA</th>
                <th>GARANTIA</th>
                <th>SITUAÇÃO</th>
                <th>AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(contrato => (
                <tr key={contrato.id}>
                  <td><strong>{contrato.numero}</strong></td>
                  <td>{nomeImovel(contrato.imovelId)}</td>
                  <td>{nomeCliente(contrato.inquilinoId)}</td>
                  <td className="contrato-valor">{moeda(contrato.valor)}</td>
                  <td>
                    {dataFormatada(contrato.inicio)}
                    <span className="contrato-data-separador"> até </span>
                    {dataFormatada(contrato.fim)}
                  </td>
                  <td>{contrato.garantia}</td>
                  <td>
                    <span className={`contrato-status status-${contrato.status.toLowerCase().replaceAll(" ", "-")}`}>
                      {contrato.status}
                    </span>
                  </td>
                  <td>
                    <div className="contrato-acoes">
                      <button title="Editar" onClick={() => abrirEdicao(contrato)}>
                        <Pencil size={15} />
                      </button>
                      <button title="Excluir" onClick={() => excluir(contrato.id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="contratos-vazio">
                      <FileText size={32} />
                      <strong>Nenhum contrato encontrado</strong>
                      <span>Cadastre um contrato ou altere os filtros.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="contratos-overlay" onMouseDown={e => {
          if (e.target === e.currentTarget) setModal(false);
        }}>
          <div className="contratos-modal">
            <header className="contratos-modal-topo">
              <div>
                <span>GESTÃO DE LOCAÇÃO</span>
                <h2>{editando ? "Editar contrato" : "Novo contrato"}</h2>
                <p>Preencha os dados da locação.</p>
              </div>
              <button type="button" onClick={() => setModal(false)}>
                <X size={20} />
              </button>
            </header>

            <form onSubmit={salvar}>
              <div className="contratos-form-secao">
                <h3><FileText size={17} /> Identificação</h3>
                <div className="contratos-form-grade">
                  <label>
                    Número do contrato *
                    <input value={form.numero} onChange={e => atualizar("numero", e.target.value)} required />
                  </label>
                  <label>
                    Situação *
                    <select value={form.status} onChange={e => atualizar("status", e.target.value as StatusContrato)}>
                      <option>Ativo</option>
                      <option>Pendente</option>
                      <option>Em renovação</option>
                      <option>Encerrado</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="contratos-form-secao">
                <h3><House size={17} /> Imóvel e envolvidos</h3>
                <div className="contratos-form-grade">
                  <label className="contrato-campo-completo">
                    Imóvel *
                    <select
                      value={form.imovelId || ""}
                      onChange={e => atualizar("imovelId", Number(e.target.value))}
                      required
                    >
                      <option value="">Selecione um imóvel</option>
                      {imoveis.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.codigo} - {item.titulo} ({item.bairro})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Proprietário *
                    <select
                      value={form.proprietarioId || ""}
                      onChange={e => atualizar("proprietarioId", Number(e.target.value))}
                      required
                    >
                      <option value="">Selecione</option>
                      {proprietarios.map(item => (
                        <option key={item.id} value={item.id}>{item.nome}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Inquilino *
                    <select
                      value={form.inquilinoId || ""}
                      onChange={e => atualizar("inquilinoId", Number(e.target.value))}
                      required
                    >
                      <option value="">Selecione</option>
                      {inquilinos.map(item => (
                        <option key={item.id} value={item.id}>{item.nome}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div className="contratos-form-secao">
                <h3><CircleDollarSign size={17} /> Valores e vigência</h3>
                <div className="contratos-form-grade">
                  <label>
                    Aluguel mensal (R$) *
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
                    Garantia locatícia *
                    <select value={form.garantia} onChange={e => atualizar("garantia", e.target.value as Garantia)}>
                      {garantias.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label>
                    Início da vigência *
                    <input type="date" value={form.inicio} onChange={e => atualizar("inicio", e.target.value)} required />
                  </label>
                  <label>
                    Fim da vigência *
                    <input type="date" value={form.fim} onChange={e => atualizar("fim", e.target.value)} required />
                  </label>
                </div>
              </div>

              <div className="contratos-form-secao">
                <h3><CalendarDays size={17} /> Observações</h3>
                <label className="contrato-campo-completo">
                  Informações adicionais
                  <textarea
                    rows={3}
                    value={form.observacoes}
                    onChange={e => atualizar("observacoes", e.target.value)}
                    placeholder="Observações sobre o contrato..."
                  />
                </label>
              </div>

              <footer className="contratos-modal-rodape">
                <button type="button" className="contrato-cancelar" onClick={() => setModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="contrato-salvar">
                  {editando ? "Salvar alterações" : "Cadastrar contrato"}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
