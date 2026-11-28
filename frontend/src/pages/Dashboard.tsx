import {
  Building2,
  Users,
  FileCheck,
  Wallet,
  ArrowUpRight,
  ArrowRight,
  MoreHorizontal,
  Plus,
  MapPin,
  CalendarDays,
  Clock3,
  CheckCircle2,
  FileText,
  UserPlus,
} from "lucide-react";

import StatCard from "../components/StatCard";

const properties = [
  {
    name: "Apartamento Residencial",
    code: "IMO-00124",
    location: "Afonso Pena, São José dos Pinhais",
    type: "Apartamento",
    status: "Alugado",
    value: "R$ 2.100,00",
    initials: "AP",
  },
  {
    name: "Casa Jardim das Flores",
    code: "IMO-00125",
    location: "Centro, São José dos Pinhais",
    type: "Casa",
    status: "Disponível",
    value: "R$ 2.800,00",
    initials: "CF",
  },
  {
    name: "Apartamento Premium",
    code: "IMO-00126",
    location: "Iná, São José dos Pinhais",
    type: "Apartamento",
    status: "Em negociação",
    value: "R$ 1.750,00",
    initials: "AP",
  },
  {
    name: "Residencial Parque",
    code: "IMO-00127",
    location: "Parque da Fonte, São José dos Pinhais",
    type: "Casa",
    status: "Alugado",
    value: "R$ 2.300,00",
    initials: "RP",
  },
];

const activities = [
  {
    title: "Novo contrato registrado",
    description: "Contrato #CTR-00241 foi cadastrado.",
    time: "Há 15 minutos",
    icon: FileCheck,
    color: "blue",
  },
  {
    title: "Novo cliente cadastrado",
    description: "Um novo cliente foi adicionado ao sistema.",
    time: "Há 42 minutos",
    icon: UserPlus,
    color: "purple",
  },
  {
    title: "Visita agendada",
    description: "Visita registrada para um imóvel disponível.",
    time: "Há 1 hora",
    icon: CalendarDays,
    color: "orange",
  },
  {
    title: "Pagamento identificado",
    description: "Um lançamento financeiro foi atualizado.",
    time: "Há 2 horas",
    icon: Wallet,
    color: "green",
  },
];

const chartData = [
  { month: "Jan", value: 45 },
  { month: "Fev", value: 62 },
  { month: "Mar", value: 52 },
  { month: "Abr", value: 75 },
  { month: "Mai", value: 58 },
  { month: "Jun", value: 88 },
  { month: "Jul", value: 68 },
  { month: "Ago", value: 82 },
  { month: "Set", value: 72 },
  { month: "Out", value: 95 },
  { month: "Nov", value: 78 },
  { month: "Dez", value: 100 },
];

export default function Dashboard() {
  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <div className="welcome-label">
            <span className="online-indicator"></span>
            PAINEL ADMINISTRATIVO
          </div>

          <h1>Visão geral</h1>

          <p>
            Acompanhe o desempenho e a operação da sua imobiliária.
          </p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Novo registro
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total de imóveis"
          value="248"
          description="em relação ao mês anterior"
          percentage="+12,8%"
          positive={true}
          color="blue"
          icon={<Building2 size={21} />}
        />

        <StatCard
          title="Clientes ativos"
          value="186"
          description="em relação ao mês anterior"
          percentage="+8,4%"
          positive={true}
          color="purple"
          icon={<Users size={21} />}
        />

        <StatCard
          title="Contratos ativos"
          value="142"
          description="em relação ao mês anterior"
          percentage="+5,2%"
          positive={true}
          color="green"
          icon={<FileCheck size={21} />}
        />

        <StatCard
          title="Receita mensal"
          value="R$ 84.650"
          description="em relação ao mês anterior"
          percentage="-2,1%"
          positive={false}
          color="orange"
          icon={<Wallet size={21} />}
        />
      </section>

      <section className="dashboard-main-grid">
        <div className="panel revenue-panel">
          <div className="panel-header">
            <div>
              <span className="panel-eyebrow">DESEMPENHO FINANCEIRO</span>
              <h2>Receita da imobiliária</h2>
              <p>Acompanhamento mensal de receitas</p>
            </div>

            <button className="period-button">
              Últimos 12 meses
              <MoreHorizontal size={18} />
            </button>
          </div>

          <div className="revenue-summary">
            <strong>R$ 842.390,00</strong>
            <span>
              <ArrowUpRight size={15} />
              14,6%
            </span>
            <small>em comparação ao período anterior</small>
          </div>

          <div className="chart">
            <div className="chart-y-axis">
              <span>100 mil</span>
              <span>75 mil</span>
              <span>50 mil</span>
              <span>25 mil</span>
              <span>0</span>
            </div>

            <div className="chart-content">
              <div className="chart-grid-lines">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="chart-bars">
                {chartData.map((item, index) => (
                  <div className="chart-bar-column" key={item.month}>
                    <div className="chart-bar-track">
                      <div
                        className={`chart-bar ${index === 11 ? "highlight" : ""}`}
                        style={{ height: `${item.value}%` }}
                        title={`${item.month}: ${item.value}%`}
                      ></div>
                    </div>

                    <span>{item.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="panel activities-panel">
          <div className="panel-header">
            <div>
              <span className="panel-eyebrow">ACOMPANHAMENTO</span>
              <h2>Atividades recentes</h2>
              <p>Últimas movimentações do sistema</p>
            </div>

            <button className="icon-button">
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="activity-list">
            {activities.map((activity, index) => {
              const Icon = activity.icon;

              return (
                <div className="activity-item" key={index}>
                  <div className={`activity-icon ${activity.color}`}>
                    <Icon size={18} />
                  </div>

                  <div className="activity-content">
                    <strong>{activity.title}</strong>
                    <span>{activity.description}</span>
                    <small>
                      <Clock3 size={12} />
                      {activity.time}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="text-button">
            Ver todas as atividades
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="panel properties-panel">
        <div className="panel-header">
          <div>
            <span className="panel-eyebrow">GESTÃO IMOBILIÁRIA</span>
            <h2>Imóveis recentes</h2>
            <p>Visualize os últimos imóveis cadastrados.</p>
          </div>

          <button className="secondary-button">
            Ver todos
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="table-wrapper">
          <table className="properties-table">
            <thead>
              <tr>
                <th>IMÓVEL</th>
                <th>LOCALIZAÇÃO</th>
                <th>TIPO</th>
                <th>STATUS</th>
                <th>VALOR</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {properties.map((property) => (
                <tr key={property.code}>
                  <td>
                    <div className="property-name-cell">
                      <div className="property-thumbnail">
                        {property.initials}
                      </div>

                      <div>
                        <strong>{property.name}</strong>
                        <span>{property.code}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="property-location">
                      <MapPin size={14} />
                      {property.location}
                    </div>
                  </td>

                  <td>{property.type}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        property.status === "Alugado"
                          ? "status-rented"
                          : property.status === "Disponível"
                            ? "status-available"
                            : "status-negotiation"
                      }`}
                    >
                      {property.status}
                    </span>
                  </td>

                  <td className="property-value">{property.value}</td>

                  <td>
                    <button className="table-action">
                      <MoreHorizontal size={19} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="quick-card">
          <div className="quick-card-icon">
            <CalendarDays size={21} />
          </div>

          <div>
            <strong>Agendamentos</strong>
            <span>Organize visitas e compromissos.</span>
          </div>

          <button aria-label="Abrir agendamentos">
            <ArrowUpRight size={19} />
          </button>
        </div>

        <div className="quick-card">
          <div className="quick-card-icon purple">
            <FileText size={21} />
          </div>

          <div>
            <strong>Processos</strong>
            <span>Acompanhe etapas e pendências.</span>
          </div>

          <button aria-label="Abrir processos">
            <ArrowUpRight size={19} />
          </button>
        </div>

        <div className="quick-card">
          <div className="quick-card-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <strong>Controle operacional</strong>
            <span>Acompanhe tarefas e atividades.</span>
          </div>

          <button aria-label="Abrir controle operacional">
            <ArrowUpRight size={19} />
          </button>
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>© 2026 Ribeiro Imóveis. Todos os direitos reservados.</span>
        <span>Sistema administrativo • Ambiente de demonstração</span>
      </footer>
    </div>
  );
}