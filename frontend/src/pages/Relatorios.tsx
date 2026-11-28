
import { useMemo, useState } from "react";
import {
  Building2,
  Users,
  FileText,
  CalendarDays,
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock3,
  BarChart3,
  RefreshCw,
} from "lucide-react";
import "../styles/Relatorios.css";

type Registro = Record<string, any>;

type Periodo = "todos" | "mes" | "30dias" | "90dias";

const CHAVES = {
  imoveis: "ribeiro_imoveis",
  clientes: "ribeiro_clientes",
  contratos: "ribeiro_contratos",
  agendamentos: "ribeiro_agendamentos",
  financeiro: "ribeiro_financeiro",
};

function lerDados(chave: string): Registro[] {
  try {
    const dados = localStorage.getItem(chave);
    if (!dados) return [];

    const convertido = JSON.parse(dados);

    if (Array.isArray(convertido)) return convertido;

    if (Array.isArray(convertido?.dados)) return convertido.dados;
    if (Array.isArray(convertido?.items)) return convertido.items;

    return [];
  } catch {
    return [];
  }
}

function normalizar(texto: unknown): string {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterData(registro: Registro): Date | null {
  const campos = [
    "data",
    "dataCadastro",
    "data_cadastro",
    "createdAt",
    "created_at",
    "dataInicio",
    "dataInicioContrato",
    "dataAgendamento",
    "vencimento",
    "dataVencimento",
    "data_vencimento",
  ];

  for (const campo of campos) {
    const valor = registro[campo];

    if (!valor) continue;

    const data = new Date(valor);

    if (!Number.isNaN(data.getTime())) {
      return data;
    }
  }

  return null;
}

function dentroDoPeriodo(
  registro: Registro,
  periodo: Periodo
): boolean {
  if (periodo === "todos") return true;

  const data = obterData(registro);
  if (!data) return true;

  const hoje = new Date();
  const inicio = new Date();

  hoje.setHours(23, 59, 59, 999);
  inicio.setHours(0, 0, 0, 0);

  if (periodo === "mes") {
    inicio.setDate(1);
    return data >= inicio && data <= hoje;
  }

  if (periodo === "30dias") {
    inicio.setDate(inicio.getDate() - 29);
    return data >= inicio && data <= hoje;
  }

  inicio.setDate(inicio.getDate() - 89);
  return data >= inicio && data <= hoje;
}

function pertenceAoGrupo(
  registro: Registro,
  palavras: string[]
): boolean {
  const valores = [
    registro.status,
    registro.situacao,
    registro.tipo,
    registro.categoria,
  ]
    .map(normalizar)
    .join(" ");

  return palavras.some((palavra) =>
    valores.includes(normalizar(palavra))
  );
}

function valorNumerico(valor: unknown): number {
  if (typeof valor === "number") return valor;

  if (typeof valor === "string") {
    const limpo = valor
      .replace(/[R$\s]/g, "")
      .replace(/\./g, "")
      .replace(",", ".");

    const numero = Number(limpo);
    return Number.isFinite(numero) ? numero : 0;
  }

  return 0;
}

function dinheiro(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function percentual(parte: number, total: number): number {
  if (!total) return 0;
  return Math.round((parte / total) * 100);
}

function CartaoIndicador({
  titulo,
  valor,
  descricao,
  icone: Icone,
  classe = "",
}: {
  titulo: string;
  valor: string | number;
  descricao: string;
  icone: React.ElementType;
  classe?: string;
}) {
  return (
    <article className={`relatorio-card ${classe}`}>
      <div className="relatorio-card-topo">
        <span>{titulo}</span>
        <div className="relatorio-icone">
          <Icone size={19} />
        </div>
      </div>

      <strong>{valor}</strong>
      <small>{descricao}</small>
    </article>
  );
}

function BarraIndicador({
  titulo,
  valor,
  total,
  cor = "azul",
}: {
  titulo: string;
  valor: number;
  total: number;
  cor?: string;
}) {
  const largura = total > 0 ? Math.min((valor / total) * 100, 100) : 0;

  return (
    <div className="barra-indicador">
      <div className="barra-indicador-info">
        <span>{titulo}</span>
        <strong>{valor}</strong>
      </div>

      <div className="barra-trilho">
        <div
          className={`barra-preenchimento ${cor}`}
          style={{ width: `${largura}%` }}
        />
      </div>
    </div>
  );
}

export default function Relatorios() {
  const [periodo, setPeriodo] = useState<Periodo>("todos");
  const [atualizacao, setAtualizacao] = useState(0);

  const dados = useMemo(() => {
    void atualizacao;

    const filtrar = (chave: string) =>
      lerDados(chave).filter((item) =>
        dentroDoPeriodo(item, periodo)
      );

    return {
      imoveis: filtrar(CHAVES.imoveis),
      clientes: filtrar(CHAVES.clientes),
      contratos: filtrar(CHAVES.contratos),
      agendamentos: filtrar(CHAVES.agendamentos),
      financeiro: filtrar(CHAVES.financeiro),
    };
  }, [periodo, atualizacao]);

  const totalImoveis = dados.imoveis.length;
  const disponiveis = dados.imoveis.filter((item) =>
    pertenceAoGrupo(item, ["disponivel", "disponíveis", "livre"])
  ).length;

  const alugados = dados.imoveis.filter((item) =>
    pertenceAoGrupo(item, ["alugado", "locado", "ocupado"])
  ).length;

  const manutencao = dados.imoveis.filter((item) =>
    pertenceAoGrupo(item, ["manutencao", "manutenção"])
  ).length;

  const proprietarios = dados.clientes.filter((item) =>
    pertenceAoGrupo(item, ["proprietario", "proprietário"])
  ).length;

  const inquilinos = dados.clientes.filter((item) =>
    pertenceAoGrupo(item, ["inquilino", "locatario", "locatário"])
  ).length;

  const interessados = dados.clientes.filter((item) =>
    pertenceAoGrupo(item, ["interessado", "prospect"])
  ).length;

  const contratosAtivos = dados.contratos.filter((item) =>
    pertenceAoGrupo(item, ["ativo", "vigente"])
  ).length;

  const contratosEncerrados = dados.contratos.filter((item) =>
    pertenceAoGrupo(item, ["encerrado", "finalizado", "rescindido"])
  ).length;

  const agendamentosConcluidos = dados.agendamentos.filter((item) =>
    pertenceAoGrupo(item, ["concluido", "concluído", "realizado"])
  ).length;

  const agendamentosPendentes = dados.agendamentos.filter((item) =>
    pertenceAoGrupo(item, ["agendado", "confirmado", "pendente"])
  ).length;

  const agendamentosCancelados = dados.agendamentos.filter((item) =>
    pertenceAoGrupo(item, ["cancelado"])
  ).length;

  const receitas = dados.financeiro
    .filter((item) =>
      normalizar(item.tipo).includes("receita") &&
      normalizar(item.status).includes("receb")
    )
    .reduce(
      (soma, item) =>
        soma + valorNumerico(item.valor ?? item.valorTotal),
      0
    );

  const despesas = dados.financeiro
    .filter((item) =>
      normalizar(item.tipo).includes("despesa") &&
      ["pago", "paga"].includes(normalizar(item.status))
    )
    .reduce(
      (soma, item) =>
        soma + valorNumerico(item.valor ?? item.valorTotal),
      0
    );

  const pendencias = dados.financeiro
    .filter((item) =>
      normalizar(item.status).includes("pendente")
    )
    .reduce(
      (soma, item) =>
        soma + valorNumerico(item.valor ?? item.valorTotal),
      0
    );

  const saldo = receitas - despesas;

  const totalClientes = dados.clientes.length;
  const totalContratos = dados.contratos.length;
  const totalAgendamentos = dados.agendamentos.length;

  const totalLancamentos = dados.financeiro.length;

  const distribuicaoImoveis = [
    { titulo: "Disponíveis", valor: disponiveis, cor: "verde" },
    { titulo: "Alugados / ocupados", valor: alugados, cor: "azul" },
    { titulo: "Em manutenção", valor: manutencao, cor: "laranja" },
    {
      titulo: "Outras situações",
      valor: Math.max(
        totalImoveis - disponiveis - alugados - manutencao,
        0
      ),
      cor: "cinza",
    },
  ];

  const distribuicaoClientes = [
    { titulo: "Proprietários", valor: proprietarios, cor: "azul" },
    { titulo: "Inquilinos", valor: inquilinos, cor: "verde" },
    { titulo: "Interessados", valor: interessados, cor: "roxo" },
  ];

  const distribuicaoAgendamentos = [
    {
      titulo: "Concluídos",
      valor: agendamentosConcluidos,
      cor: "verde",
    },
    {
      titulo: "Pendentes",
      valor: agendamentosPendentes,
      cor: "azul",
    },
    {
      titulo: "Cancelados",
      valor: agendamentosCancelados,
      cor: "vermelho",
    },
  ];

  return (
    <main className="relatorios-pagina">
      <header className="relatorios-cabecalho">
        <div>
          <span className="relatorios-identificador">
            VISÃO GERAL DA OPERAÇÃO
          </span>
          <h1>Relatórios</h1>
          <p>
            Acompanhe os indicadores e resultados da Ribeiro Imóveis.
          </p>
        </div>

        <div className="relatorios-acoes">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as Periodo)}
            aria-label="Filtrar período"
          >
            <option value="todos">Todo o período</option>
            <option value="mes">Mês atual</option>
            <option value="30dias">Últimos 30 dias</option>
            <option value="90dias">Últimos 90 dias</option>
          </select>

          <button
            type="button"
            onClick={() => setAtualizacao((valor) => valor + 1)}
            title="Atualizar relatórios"
          >
            <RefreshCw size={16} />
            Atualizar
          </button>
        </div>
      </header>

      <section className="relatorios-resumo">
        <CartaoIndicador
          titulo="Imóveis cadastrados"
          valor={totalImoveis}
          descricao={`${disponiveis} disponíveis`}
          icone={Building2}
        />

        <CartaoIndicador
          titulo="Clientes"
          valor={totalClientes}
          descricao={`${proprietarios} proprietários`}
          icone={Users}
        />

        <CartaoIndicador
          titulo="Contratos"
          valor={totalContratos}
          descricao={`${contratosAtivos} ativos`}
          icone={FileText}
        />

        <CartaoIndicador
          titulo="Agendamentos"
          valor={totalAgendamentos}
          descricao={`${agendamentosPendentes} pendentes`}
          icone={CalendarDays}
        />
      </section>

      <section className="relatorios-financeiro">
        <div className="relatorios-secao-titulo">
          <div>
            <span>DESEMPENHO FINANCEIRO</span>
            <h2>Resumo financeiro</h2>
          </div>
          <Wallet size={21} />
        </div>

        <div className="financeiro-resumo-grid">
          <div className="financeiro-resumo-item">
            <span>
              <TrendingUp size={16} />
              Receitas recebidas
            </span>
            <strong className="texto-verde">{dinheiro(receitas)}</strong>
          </div>

          <div className="financeiro-resumo-item">
            <span>
              <TrendingDown size={16} />
              Despesas pagas
            </span>
            <strong className="texto-vermelho">{dinheiro(despesas)}</strong>
          </div>

          <div className="financeiro-resumo-item">
            <span>
              <Wallet size={16} />
              Saldo realizado
            </span>
            <strong className={saldo >= 0 ? "texto-verde" : "texto-vermelho"}>
              {dinheiro(saldo)}
            </strong>
          </div>

          <div className="financeiro-resumo-item">
            <span>
              <Clock3 size={16} />
              Valores pendentes
            </span>
            <strong>{dinheiro(pendencias)}</strong>
          </div>
        </div>

        <div className="relatorios-financeiro-rodape">
          <span>{totalLancamentos} lançamentos encontrados no período</span>
          <span>Saldo = receitas recebidas − despesas pagas</span>
        </div>
      </section>

      <section className="relatorios-graficos">
        <article className="relatorios-painel">
          <div className="relatorios-painel-titulo">
            <div>
              <span>CARTEIRA DE IMÓVEIS</span>
              <h2>Distribuição dos imóveis</h2>
            </div>
            <Building2 size={20} />
          </div>

          <div className="relatorios-total-destaque">
            <strong>{totalImoveis}</strong>
            <span>imóveis no período</span>
          </div>

          <div className="relatorios-barras">
            {distribuicaoImoveis.map((item) => (
              <BarraIndicador
                key={item.titulo}
                titulo={item.titulo}
                valor={item.valor}
                total={totalImoveis}
                cor={item.cor}
              />
            ))}
          </div>
        </article>

        <article className="relatorios-painel">
          <div className="relatorios-painel-titulo">
            <div>
              <span>BASE DE CLIENTES</span>
              <h2>Perfil dos clientes</h2>
            </div>
            <Users size={20} />
          </div>

          <div className="relatorios-total-destaque">
            <strong>{totalClientes}</strong>
            <span>clientes cadastrados</span>
          </div>

          <div className="relatorios-barras">
            {distribuicaoClientes.map((item) => (
              <BarraIndicador
                key={item.titulo}
                titulo={item.titulo}
                valor={item.valor}
                total={totalClientes}
                cor={item.cor}
              />
            ))}
          </div>
        </article>

        <article className="relatorios-painel">
          <div className="relatorios-painel-titulo">
            <div>
              <span>ATENDIMENTO</span>
              <h2>Situação dos agendamentos</h2>
            </div>
            <CalendarDays size={20} />
          </div>

          <div className="relatorios-total-destaque">
            <strong>{totalAgendamentos}</strong>
            <span>agendamentos encontrados</span>
          </div>

          <div className="relatorios-barras">
            {distribuicaoAgendamentos.map((item) => (
              <BarraIndicador
                key={item.titulo}
                titulo={item.titulo}
                valor={item.valor}
                total={totalAgendamentos}
                cor={item.cor}
              />
            ))}
          </div>
        </article>

        <article className="relatorios-painel">
          <div className="relatorios-painel-titulo">
            <div>
              <span>GESTÃO CONTRATUAL</span>
              <h2>Situação dos contratos</h2>
            </div>
            <FileText size={20} />
          </div>

          <div className="relatorios-total-destaque">
            <strong>{totalContratos}</strong>
            <span>contratos cadastrados</span>
          </div>

          <div className="relatorios-barras">
            <BarraIndicador
              titulo="Ativos"
              valor={contratosAtivos}
              total={totalContratos}
              cor="verde"
            />
            <BarraIndicador
              titulo="Encerrados"
              valor={contratosEncerrados}
              total={totalContratos}
              cor="cinza"
            />
            <BarraIndicador
              titulo="Outras situações"
              valor={Math.max(
                totalContratos - contratosAtivos - contratosEncerrados,
                0
              )}
              total={totalContratos}
              cor="laranja"
            />
          </div>
        </article>
      </section>

      <section className="relatorios-indicadores">
        <div className="relatorios-secao-titulo">
          <div>
            <span>INDICADORES COMPLEMENTARES</span>
            <h2>Visão operacional</h2>
          </div>
          <BarChart3 size={21} />
        </div>

        <div className="indicadores-lista">
          <div>
            <span>Taxa de ocupação dos imóveis</span>
            <strong>
              {percentual(alugados, totalImoveis)}%
            </strong>
          </div>

          <div>
            <span>Contratos ativos</span>
            <strong>
              {percentual(contratosAtivos, totalContratos)}%
            </strong>
          </div>

          <div>
            <span>Agendamentos concluídos</span>
            <strong>
              {percentual(agendamentosConcluidos, totalAgendamentos)}%
            </strong>
          </div>

          <div>
            <span>Clientes proprietários</span>
            <strong>
              {percentual(proprietarios, totalClientes)}%
            </strong>
          </div>
        </div>
      </section>

      <footer className="relatorios-aviso">
        <span>ⓘ</span>
        <p>
          Os relatórios são calculados com base nos registros disponíveis
          no navegador. Dados ainda não cadastrados ou armazenados em
          outro formato podem não aparecer nos indicadores.
        </p>
      </footer>
    </main>
  );
}
