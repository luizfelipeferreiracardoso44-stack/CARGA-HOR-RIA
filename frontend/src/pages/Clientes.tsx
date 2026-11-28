
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  UserRound,
  Building2,
  Phone,
  Mail,
  FileText,
  UserCheck,
  Clock3,
} from "lucide-react";

import "../styles/Clientes.css";

type Categoria = "Proprietário" | "Inquilino" | "Interessado";
type Situacao = "Ativo" | "Inativo";

interface Cliente {
  id: number;
  nome: string;
  documento: string;
  telefone: string;
  email: string;
  categoria: Categoria;
  situacao: Situacao;
  observacoes: string;
}

type FormularioCliente = Omit<Cliente, "id">;

const CHAVE_CLIENTES = "ribeiro_clientes";

const clientesIniciais: Cliente[] = [
  {
    id: 1,
    nome: "Carlos Mendes",
    documento: "000.000.000-00",
    telefone: "(41) 99999-0001",
    email: "carlos@exemplo.com",
    categoria: "Proprietário",
    situacao: "Ativo",
    observacoes: "",
  },
  {
    id: 2,
    nome: "Mariana Costa",
    documento: "000.000.000-00",
    telefone: "(41) 99999-0002",
    email: "mariana@exemplo.com",
    categoria: "Inquilino",
    situacao: "Ativo",
    observacoes: "",
  },
  {
    id: 3,
    nome: "Roberto Silva",
    documento: "000.000.000-00",
    telefone: "(41) 99999-0003",
    email: "roberto@exemplo.com",
    categoria: "Interessado",
    situacao: "Ativo",
    observacoes: "",
  },
];

const formularioInicial: FormularioCliente = {
  nome: "",
  documento: "",
  telefone: "",
  email: "",
  categoria: "Interessado",
  situacao: "Ativo",
  observacoes: "",
};

function carregarClientes(): Cliente[] {
  try {
    const dados = localStorage.getItem(CHAVE_CLIENTES);

    if (dados !== null) {
      return JSON.parse(dados) as Cliente[];
    }
  } catch {
    console.error("Erro ao carregar clientes.");
  }

  return clientesIniciais;
}

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>(carregarClientes);

  const [pesquisa, setPesquisa] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("Todos");
  const [filtroSituacao, setFiltroSituacao] = useState("Todos");

  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<number | null>(null);

  const [formulario, setFormulario] =
    useState<FormularioCliente>(formularioInicial);

  useEffect(() => {
    localStorage.setItem(CHAVE_CLIENTES, JSON.stringify(clientes));
  }, [clientes]);

  const clientesFiltrados = useMemo(() => {
    const termo = pesquisa.toLowerCase();

    return clientes.filter((cliente) => {
      const correspondePesquisa =
        cliente.nome.toLowerCase().includes(termo) ||
        cliente.documento.toLowerCase().includes(termo) ||
        cliente.telefone.toLowerCase().includes(termo) ||
        cliente.email.toLowerCase().includes(termo);

      const correspondeCategoria =
        filtroCategoria === "Todos" ||
        cliente.categoria === filtroCategoria;

      const correspondeSituacao =
        filtroSituacao === "Todos" ||
        cliente.situacao === filtroSituacao;

      return (
        correspondePesquisa &&
        correspondeCategoria &&
        correspondeSituacao
      );
    });
  }, [clientes, pesquisa, filtroCategoria, filtroSituacao]);

  const proprietarios = clientes.filter(
    (cliente) => cliente.categoria === "Proprietário"
  ).length;

  const inquilinos = clientes.filter(
    (cliente) => cliente.categoria === "Inquilino"
  ).length;

  const interessados = clientes.filter(
    (cliente) => cliente.categoria === "Interessado"
  ).length;

  function atualizarCampo(
    campo: keyof FormularioCliente,
    valor: string
  ) {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  function abrirCadastro() {
    setFormulario(formularioInicial);
    setClienteEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(cliente: Cliente) {
    const { id, ...dados } = cliente;

    setFormulario(dados);
    setClienteEditando(id);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setClienteEditando(null);
    setFormulario(formularioInicial);
  }

  function salvarCliente(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (
      !formulario.nome.trim() ||
      !formulario.documento.trim() ||
      !formulario.telefone.trim()
    ) {
      alert("Preencha os campos obrigatórios.");
      return;
    }

    if (clienteEditando !== null) {
      setClientes((anteriores) =>
        anteriores.map((cliente) =>
          cliente.id === clienteEditando
            ? { ...formulario, id: cliente.id }
            : cliente
        )
      );
    } else {
      const novoCliente: Cliente = {
        ...formulario,
        id: Date.now(),
      };

      setClientes((anteriores) => [
        novoCliente,
        ...anteriores,
      ]);
    }

    fecharModal();
  }

  function excluirCliente(id: number) {
    const confirmar = window.confirm(
      "Deseja realmente excluir este cliente?"
    );

    if (!confirmar) return;

    setClientes((anteriores) =>
      anteriores.filter((cliente) => cliente.id !== id)
    );
  }

  function alternarSituacao(cliente: Cliente) {
    setClientes((anteriores) =>
      anteriores.map((item) =>
        item.id === cliente.id
          ? {
              ...item,
              situacao:
                item.situacao === "Ativo" ? "Inativo" : "Ativo",
            }
          : item
      )
    );
  }

  return (
    <div className="clientes-page">

      <div className="clientes-topo">
        <div>
          <span className="clientes-subtitulo">
            ADMINISTRAÇÃO / CLIENTES
          </span>

          <h1>Gestão de clientes</h1>

          <p>
            Organize os contatos e relacionamentos da imobiliária.
          </p>
        </div>

        <button
          className="clientes-botao-principal"
          onClick={abrirCadastro}
        >
          <Plus size={19} />
          Novo cliente
        </button>
      </div>

      <div className="clientes-indicadores">

        <div className="cliente-indicador">
          <div className="cliente-indicador-icone azul">
            <Users size={21} />
          </div>
          <div>
            <span>Total de clientes</span>
            <strong>{clientes.length}</strong>
            <small>Cadastros registrados</small>
          </div>
        </div>

        <div className="cliente-indicador">
          <div className="cliente-indicador-icone verde">
            <Building2 size={21} />
          </div>
          <div>
            <span>Proprietários</span>
            <strong>{proprietarios}</strong>
            <small>Proprietários cadastrados</small>
          </div>
        </div>

        <div className="cliente-indicador">
          <div className="cliente-indicador-icone roxo">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Inquilinos</span>
            <strong>{inquilinos}</strong>
            <small>Clientes locatários</small>
          </div>
        </div>

        <div className="cliente-indicador">
          <div className="cliente-indicador-icone laranja">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Interessados</span>
            <strong>{interessados}</strong>
            <small>Possíveis locatários</small>
          </div>
        </div>

      </div>

      <section className="clientes-listagem">

        <div className="clientes-listagem-topo">
          <div>
            <h2>Base de clientes</h2>
            <p>
              {clientesFiltrados.length} registro(s) encontrado(s)
            </p>
          </div>
        </div>

        <div className="clientes-filtros">

          <div className="clientes-pesquisa">
            <Search size={18} />

            <input
              placeholder="Buscar por nome, documento, telefone..."
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
            />

            {pesquisa && (
              <button
                onClick={() => setPesquisa("")}
                aria-label="Limpar pesquisa"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <option value="Todos">Todas as categorias</option>
            <option value="Proprietário">Proprietários</option>
            <option value="Inquilino">Inquilinos</option>
            <option value="Interessado">Interessados</option>
          </select>

          <select
            value={filtroSituacao}
            onChange={(e) => setFiltroSituacao(e.target.value)}
          >
            <option value="Todos">Todas as situações</option>
            <option value="Ativo">Ativos</option>
            <option value="Inativo">Inativos</option>
          </select>

        </div>

        <div className="clientes-tabela-container">
          <table className="clientes-tabela">

            <thead>
              <tr>
                <th>CLIENTE</th>
                <th>DOCUMENTO</th>
                <th>CONTATO</th>
                <th>CATEGORIA</th>
                <th>SITUAÇÃO</th>
                <th>AÇÕES</th>
              </tr>
            </thead>

            <tbody>
              {clientesFiltrados.map((cliente) => (
                <tr key={cliente.id}>

                  <td>
                    <div className="cliente-identificacao">
                      <div className="cliente-avatar">
                        <UserRound size={19} />
                      </div>

                      <div>
                        <strong>{cliente.nome}</strong>
                        <span>ID #{cliente.id}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="cliente-documento">
                      {cliente.documento}
                    </span>
                  </td>

                  <td>
                    <div className="cliente-contato">
                      <span>
                        <Phone size={13} />
                        {cliente.telefone}
                      </span>

                      <span>
                        <Mail size={13} />
                        {cliente.email || "Não informado"}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`cliente-categoria categoria-${cliente.categoria.toLowerCase()}`}
                    >
                      {cliente.categoria}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`cliente-situacao situacao-${cliente.situacao.toLowerCase()}`}
                    >
                      {cliente.situacao}
                    </span>
                  </td>

                  <td>
                    <div className="cliente-acoes">
                      <button
                        className="cliente-acao-editar"
                        title="Editar cliente"
                        onClick={() => abrirEdicao(cliente)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="cliente-acao-status"
                        title="Alterar situação"
                        onClick={() => alternarSituacao(cliente)}
                      >
                        <UserCheck size={16} />
                      </button>

                      <button
                        className="cliente-acao-excluir"
                        title="Excluir cliente"
                        onClick={() => excluirCliente(cliente.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}

              {clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="clientes-vazio">
                      <Users size={32} />
                      <strong>Nenhum cliente encontrado</strong>
                      <span>
                        Altere os filtros ou cadastre um novo cliente.
                      </span>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </section>

      {modalAberto && (
        <div
          className="clientes-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) fecharModal();
          }}
        >
          <div className="clientes-modal">

            <div className="clientes-modal-topo">
              <div>
                <span>CADASTRO DE RELACIONAMENTO</span>

                <h2>
                  {clienteEditando !== null
                    ? "Editar cliente"
                    : "Novo cliente"}
                </h2>

                <p>
                  Informe os dados de identificação e contato.
                </p>
              </div>

              <button
                className="clientes-modal-fechar"
                onClick={fecharModal}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={salvarCliente}>

              <div className="clientes-form-secao">
                <h3>
                  <FileText size={17} />
                  Dados pessoais
                </h3>

                <div className="clientes-form-grade">

                  <label className="campo-cliente-completo">
                    Nome completo *
                    <input
                      value={formulario.nome}
                      onChange={(e) =>
                        atualizarCampo("nome", e.target.value)
                      }
                      placeholder="Nome do cliente"
                      required
                    />
                  </label>

                  <label>
                    CPF ou CNPJ *
                    <input
                      value={formulario.documento}
                      onChange={(e) =>
                        atualizarCampo("documento", e.target.value)
                      }
                      placeholder="Documento"
                      required
                    />
                  </label>

                  <label>
                    Categoria
                    <select
                      value={formulario.categoria}
                      onChange={(e) =>
                        atualizarCampo(
                          "categoria",
                          e.target.value
                        )
                      }
                    >
                      <option>Proprietário</option>
                      <option>Inquilino</option>
                      <option>Interessado</option>
                    </select>
                  </label>

                </div>
              </div>

              <div className="clientes-form-secao">
                <h3>
                  <Phone size={17} />
                  Informações de contato
                </h3>

                <div className="clientes-form-grade">

                  <label>
                    Telefone *
                    <input
                      value={formulario.telefone}
                      onChange={(e) =>
                        atualizarCampo("telefone", e.target.value)
                      }
                      placeholder="(41) 99999-9999"
                      required
                    />
                  </label>

                  <label>
                    E-mail
                    <input
                      type="email"
                      value={formulario.email}
                      onChange={(e) =>
                        atualizarCampo("email", e.target.value)
                      }
                      placeholder="email@exemplo.com"
                    />
                  </label>

                  <label>
                    Situação
                    <select
                      value={formulario.situacao}
                      onChange={(e) =>
                        atualizarCampo("situacao", e.target.value)
                      }
                    >
                      <option>Ativo</option>
                      <option>Inativo</option>
                    </select>
                  </label>

                </div>
              </div>

              <div className="clientes-form-secao">
                <h3>Observações internas</h3>

                <label className="campo-cliente-completo">
                  Observações
                  <textarea
                    rows={4}
                    value={formulario.observacoes}
                    onChange={(e) =>
                      atualizarCampo("observacoes", e.target.value)
                    }
                    placeholder="Informações adicionais sobre o cliente..."
                  />
                </label>
              </div>

              <div className="clientes-modal-rodape">
                <button
                  type="button"
                  className="clientes-botao-cancelar"
                  onClick={fecharModal}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="clientes-botao-salvar"
                >
                  {clienteEditando !== null
                    ? "Salvar alterações"
                    : "Cadastrar cliente"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
