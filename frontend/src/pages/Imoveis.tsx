
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  MapPin,
  BedDouble,
  Bath,
  CarFront,
  Ruler,
  House,
  Building2,
  CheckCircle2,
  Clock3,
  Wrench,
  CircleDollarSign,
} from "lucide-react";

import "../styles/Imoveis.css";

type StatusImovel =
  | "Disponível"
  | "Alugado"
  | "Reservado"
  | "Em manutenção";

type TipoImovel =
  | "Casa"
  | "Apartamento"
  | "Terreno"
  | "Comercial"
  | "Sobrado";

interface Imovel {
  id: number;
  codigo: string;
  titulo: string;
  tipo: TipoImovel;
  endereco: string;
  bairro: string;
  cidade: string;
  valor: number;
  quartos: number;
  banheiros: number;
  vagas: number;
  area: number;
  proprietario: string;
  status: StatusImovel;
}

type FormularioImovel = Omit<Imovel, "id">;

const CHAVE_STORAGE = "ribeiro_imoveis";

const dadosIniciais: Imovel[] = [
  {
    id: 1,
    codigo: "RIB-001",
    titulo: "Apartamento residencial",
    tipo: "Apartamento",
    endereco: "Rua Joinville, 250",
    bairro: "Centro",
    cidade: "São José dos Pinhais",
    valor: 1800,
    quartos: 2,
    banheiros: 1,
    vagas: 1,
    area: 68,
    proprietario: "Carlos Mendes",
    status: "Disponível",
  },
  {
    id: 2,
    codigo: "RIB-002",
    titulo: "Casa familiar",
    tipo: "Casa",
    endereco: "Rua das Flores, 120",
    bairro: "Afonso Pena",
    cidade: "São José dos Pinhais",
    valor: 2500,
    quartos: 3,
    banheiros: 2,
    vagas: 2,
    area: 120,
    proprietario: "Mariana Costa",
    status: "Alugado",
  },
  {
    id: 3,
    codigo: "RIB-003",
    titulo: "Sobrado moderno",
    tipo: "Sobrado",
    endereco: "Rua XV de Novembro, 800",
    bairro: "Iná",
    cidade: "São José dos Pinhais",
    valor: 3200,
    quartos: 3,
    banheiros: 3,
    vagas: 2,
    area: 145,
    proprietario: "Roberto Silva",
    status: "Reservado",
  },
  {
    id: 4,
    codigo: "RIB-004",
    titulo: "Sala comercial",
    tipo: "Comercial",
    endereco: "Avenida Rui Barbosa, 450",
    bairro: "Centro",
    cidade: "São José dos Pinhais",
    valor: 1500,
    quartos: 0,
    banheiros: 1,
    vagas: 0,
    area: 45,
    proprietario: "Ana Oliveira",
    status: "Em manutenção",
  },
];

const formularioVazio: FormularioImovel = {
  codigo: "",
  titulo: "",
  tipo: "Casa",
  endereco: "",
  bairro: "",
  cidade: "São José dos Pinhais",
  valor: 0,
  quartos: 0,
  banheiros: 0,
  vagas: 0,
  area: 0,
  proprietario: "",
  status: "Disponível",
};

function carregarImoveis(): Imovel[] {
  try {
    const dados = localStorage.getItem(CHAVE_STORAGE);

    if (dados) {
      return JSON.parse(dados) as Imovel[];
    }
  } catch {
    console.error("Não foi possível carregar os imóveis salvos.");
  }

  return dadosIniciais;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function Imoveis() {
  const [imoveis, setImoveis] = useState<Imovel[]>(carregarImoveis);

  const [pesquisa, setPesquisa] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroTipo, setFiltroTipo] = useState("Todos");

  const [modalAberto, setModalAberto] = useState(false);
  const [imovelEditando, setImovelEditando] =
    useState<number | null>(null);

  const [formulario, setFormulario] =
    useState<FormularioImovel>(formularioVazio);

  useEffect(() => {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(imoveis));
  }, [imoveis]);

  const imoveisFiltrados = useMemo(() => {
    return imoveis.filter((imovel) => {
      const termo = pesquisa.toLowerCase();

      const correspondePesquisa =
        imovel.codigo.toLowerCase().includes(termo) ||
        imovel.titulo.toLowerCase().includes(termo) ||
        imovel.endereco.toLowerCase().includes(termo) ||
        imovel.bairro.toLowerCase().includes(termo) ||
        imovel.proprietario.toLowerCase().includes(termo);

      const correspondeStatus =
        filtroStatus === "Todos" ||
        imovel.status === filtroStatus;

      const correspondeTipo =
        filtroTipo === "Todos" ||
        imovel.tipo === filtroTipo;

      return (
        correspondePesquisa &&
        correspondeStatus &&
        correspondeTipo
      );
    });
  }, [imoveis, pesquisa, filtroStatus, filtroTipo]);

  const totalDisponiveis = imoveis.filter(
    (item) => item.status === "Disponível"
  ).length;

  const totalAlugados = imoveis.filter(
    (item) => item.status === "Alugado"
  ).length;

  const totalManutencao = imoveis.filter(
    (item) => item.status === "Em manutenção"
  ).length;

  function abrirCadastro() {
    setFormulario({
      ...formularioVazio,
      codigo: `RIB-${String(Date.now()).slice(-6)}`,
    });

    setImovelEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(imovel: Imovel) {
    const { id, ...dados } = imovel;

    setFormulario(dados);
    setImovelEditando(id);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setImovelEditando(null);
    setFormulario(formularioVazio);
  }

  function atualizarCampo(
    campo: keyof FormularioImovel,
    valor: string | number
  ) {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  function salvarImovel(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (
      !formulario.codigo.trim() ||
      !formulario.titulo.trim() ||
      !formulario.endereco.trim() ||
      !formulario.bairro.trim() ||
      !formulario.proprietario.trim() ||
      formulario.valor <= 0
    ) {
      alert("Preencha os campos obrigatórios corretamente.");
      return;
    }

    if (imovelEditando !== null) {
      setImoveis((anteriores) =>
        anteriores.map((imovel) =>
          imovel.id === imovelEditando
            ? { ...formulario, id: imovel.id }
            : imovel
        )
      );
    } else {
      const novoImovel: Imovel = {
        ...formulario,
        id: Date.now(),
      };

      setImoveis((anteriores) => [
        novoImovel,
        ...anteriores,
      ]);
    }

    fecharModal();
  }

  function excluirImovel(id: number) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja excluir este imóvel?"
    );

    if (!confirmar) return;

    setImoveis((anteriores) =>
      anteriores.filter((imovel) => imovel.id !== id)
    );
  }

  function obterIconeStatus(status: StatusImovel) {
    switch (status) {
      case "Disponível":
        return <CheckCircle2 size={14} />;

      case "Alugado":
        return <House size={14} />;

      case "Reservado":
        return <Clock3 size={14} />;

      case "Em manutenção":
        return <Wrench size={14} />;
    }
  }

  return (
    <div className="imoveis-page">

      <div className="imoveis-topo">
        <div>
          <span className="imoveis-subtitulo">
            ADMINISTRAÇÃO / IMÓVEIS
          </span>

          <h1>Gestão de imóveis</h1>

          <p>
            Gerencie os imóveis, informações e disponibilidade
            da imobiliária.
          </p>
        </div>

        <button
          className="imoveis-botao-principal"
          onClick={abrirCadastro}
        >
          <Plus size={19} />
          Novo imóvel
        </button>
      </div>

      <div className="imoveis-indicadores">

        <div className="imovel-indicador">
          <div className="indicador-icone azul">
            <Building2 size={21} />
          </div>

          <div>
            <span>Total de imóveis</span>
            <strong>{imoveis.length}</strong>
            <small>Imóveis cadastrados</small>
          </div>
        </div>

        <div className="imovel-indicador">
          <div className="indicador-icone verde">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Disponíveis</span>
            <strong>{totalDisponiveis}</strong>
            <small>Disponíveis para locação</small>
          </div>
        </div>

        <div className="imovel-indicador">
          <div className="indicador-icone roxo">
            <House size={21} />
          </div>

          <div>
            <span>Alugados</span>
            <strong>{totalAlugados}</strong>
            <small>Contratos ativos</small>
          </div>
        </div>

        <div className="imovel-indicador">
          <div className="indicador-icone laranja">
            <Wrench size={21} />
          </div>

          <div>
            <span>Manutenção</span>
            <strong>{totalManutencao}</strong>
            <small>Precisam de atenção</small>
          </div>
        </div>

      </div>

      <section className="imoveis-listagem">

        <div className="listagem-cabecalho">
          <div>
            <h2>Imóveis cadastrados</h2>
            <p>
              {imoveisFiltrados.length} resultado(s) encontrado(s)
            </p>
          </div>
        </div>

        <div className="imoveis-filtros">

          <div className="imoveis-pesquisa">
            <Search size={18} />

            <input
              type="text"
              placeholder="Buscar por código, endereço, bairro..."
              value={pesquisa}
              onChange={(evento) =>
                setPesquisa(evento.target.value)
              }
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

          <div className="filtro-select">
            <select
              value={filtroStatus}
              onChange={(evento) =>
                setFiltroStatus(evento.target.value)
              }
            >
              <option value="Todos">Todas as situações</option>
              <option value="Disponível">Disponível</option>
              <option value="Alugado">Alugado</option>
              <option value="Reservado">Reservado</option>
              <option value="Em manutenção">
                Em manutenção
              </option>
            </select>
          </div>

          <div className="filtro-select">
            <select
              value={filtroTipo}
              onChange={(evento) =>
                setFiltroTipo(evento.target.value)
              }
            >
              <option value="Todos">Todos os tipos</option>
              <option value="Casa">Casa</option>
              <option value="Apartamento">Apartamento</option>
              <option value="Sobrado">Sobrado</option>
              <option value="Terreno">Terreno</option>
              <option value="Comercial">Comercial</option>
            </select>
          </div>

        </div>

        <div className="imoveis-tabela-container">
          <table className="imoveis-tabela">

            <thead>
              <tr>
                <th>IMÓVEL</th>
                <th>LOCALIZAÇÃO</th>
                <th>VALOR</th>
                <th>CARACTERÍSTICAS</th>
                <th>SITUAÇÃO</th>
                <th>AÇÕES</th>
              </tr>
            </thead>

            <tbody>
              {imoveisFiltrados.map((imovel) => (

                <tr key={imovel.id}>

                  <td>
                    <div className="imovel-identificacao">
                      <div className="imovel-miniatura">
                        <House size={22} />
                      </div>

                      <div>
                        <strong>{imovel.titulo}</strong>
                        <span>{imovel.codigo}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="imovel-localizacao">
                      <strong>{imovel.bairro}</strong>
                      <span>{imovel.endereco}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="imovel-valor">
                      {formatarMoeda(imovel.valor)}
                    </strong>
                    <span className="imovel-periodo">
                      / mês
                    </span>
                  </td>

                  <td>
                    <div className="imovel-caracteristicas">
                      <span title="Quartos">
                        <BedDouble size={15} />
                        {imovel.quartos}
                      </span>

                      <span title="Banheiros">
                        <Bath size={15} />
                        {imovel.banheiros}
                      </span>

                      <span title="Vagas">
                        <CarFront size={15} />
                        {imovel.vagas}
                      </span>

                      <span title="Área">
                        <Ruler size={15} />
                        {imovel.area}m²
                      </span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`imovel-status status-${imovel.status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {obterIconeStatus(imovel.status)}
                      {imovel.status}
                    </span>
                  </td>

                  <td>
                    <div className="imovel-acoes">
                      <button
                        className="acao-editar"
                        onClick={() => abrirEdicao(imovel)}
                        title="Editar imóvel"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="acao-excluir"
                        onClick={() => excluirImovel(imovel.id)}
                        title="Excluir imóvel"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}

              {imoveisFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="imoveis-vazio">
                      <Search size={32} />
                      <strong>Nenhum imóvel encontrado</strong>
                      <span>
                        Tente alterar sua pesquisa ou os filtros.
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
          className="imoveis-modal-overlay"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) {
              fecharModal();
            }
          }}
        >

          <div className="imoveis-modal">

            <div className="modal-cabecalho">
              <div>
                <span>CADASTRO IMOBILIÁRIO</span>

                <h2>
                  {imovelEditando !== null
                    ? "Editar imóvel"
                    : "Cadastrar imóvel"}
                </h2>

                <p>
                  Preencha as informações do imóvel abaixo.
                </p>
              </div>

              <button
                onClick={fecharModal}
                className="modal-fechar"
                aria-label="Fechar formulário"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={salvarImovel}>

              <div className="formulario-secao">
                <h3>
                  <House size={17} />
                  Informações gerais
                </h3>

                <div className="formulario-grade">

                  <label>
                    Código *
                    <input
                      value={formulario.codigo}
                      onChange={(e) =>
                        atualizarCampo("codigo", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Título do imóvel *
                    <input
                      value={formulario.titulo}
                      onChange={(e) =>
                        atualizarCampo("titulo", e.target.value)
                      }
                      placeholder="Ex.: Apartamento residencial"
                      required
                    />
                  </label>

                  <label>
                    Tipo de imóvel
                    <select
                      value={formulario.tipo}
                      onChange={(e) =>
                        atualizarCampo(
                          "tipo",
                          e.target.value as TipoImovel
                        )
                      }
                    >
                      <option>Casa</option>
                      <option>Apartamento</option>
                      <option>Sobrado</option>
                      <option>Terreno</option>
                      <option>Comercial</option>
                    </select>
                  </label>

                  <label>
                    Situação
                    <select
                      value={formulario.status}
                      onChange={(e) =>
                        atualizarCampo(
                          "status",
                          e.target.value as StatusImovel
                        )
                      }
                    >
                      <option>Disponível</option>
                      <option>Alugado</option>
                      <option>Reservado</option>
                      <option>Em manutenção</option>
                    </select>
                  </label>

                </div>
              </div>

              <div className="formulario-secao">
                <h3>
                  <MapPin size={17} />
                  Localização
                </h3>

                <div className="formulario-grade">

                  <label className="campo-completo">
                    Endereço *
                    <input
                      value={formulario.endereco}
                      onChange={(e) =>
                        atualizarCampo("endereco", e.target.value)
                      }
                      placeholder="Rua, número..."
                      required
                    />
                  </label>

                  <label>
                    Bairro *
                    <input
                      value={formulario.bairro}
                      onChange={(e) =>
                        atualizarCampo("bairro", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Cidade
                    <input
                      value={formulario.cidade}
                      onChange={(e) =>
                        atualizarCampo("cidade", e.target.value)
                      }
                    />
                  </label>

                </div>
              </div>

              <div className="formulario-secao">
                <h3>
                  <CircleDollarSign size={17} />
                  Valores e características
                </h3>

                <div className="formulario-grade formulario-grade-quatro">

                  <label>
                    Valor mensal (R$) *
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formulario.valor || ""}
                      onChange={(e) =>
                        atualizarCampo(
                          "valor",
                          Number(e.target.value)
                        )
                      }
                      required
                    />
                  </label>

                  <label>
                    Quartos
                    <input
                      type="number"
                      min="0"
                      value={formulario.quartos}
                      onChange={(e) =>
                        atualizarCampo(
                          "quartos",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label>
                    Banheiros
                    <input
                      type="number"
                      min="0"
                      value={formulario.banheiros}
                      onChange={(e) =>
                        atualizarCampo(
                          "banheiros",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label>
                    Vagas
                    <input
                      type="number"
                      min="0"
                      value={formulario.vagas}
                      onChange={(e) =>
                        atualizarCampo(
                          "vagas",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label>
                    Área (m²)
                    <input
                      type="number"
                      min="0"
                      value={formulario.area}
                      onChange={(e) =>
                        atualizarCampo(
                          "area",
                          Number(e.target.value)
                        )
                      }
                    />
                  </label>

                  <label className="campo-completo">
                    Proprietário *
                    <input
                      value={formulario.proprietario}
                      onChange={(e) =>
                        atualizarCampo(
                          "proprietario",
                          e.target.value
                        )
                      }
                      required
                    />
                  </label>

                </div>
              </div>

              <div className="modal-rodape">

                <button
                  type="button"
                  className="botao-cancelar"
                  onClick={fecharModal}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="botao-salvar"
                >
                  {imovelEditando !== null
                    ? "Salvar alterações"
                    : "Cadastrar imóvel"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
