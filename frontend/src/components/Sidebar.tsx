import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  CalendarDays,
  Wallet,
  BarChart3,
  Settings,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Clock3,
} from "lucide-react";

import { useState } from "react";
import { NavLink } from "react-router-dom";

const menuItems = [
  { label: "Visão geral", icon: LayoutDashboard, path: "/" },
  { label: "Imóveis", icon: Building2, path: "/imoveis" },
  { label: "Clientes", icon: Users, path: "/clientes" },
  { label: "Contratos", icon: FileText, path: "/contratos" },
  { label: "Agendamentos", icon: CalendarDays, path: "/agendamentos" },
  { label: "Financeiro", icon: Wallet, path: "/financeiro" },
  { label: "Relatórios", icon: BarChart3, path: "/relatorios" },
  { label: "Processos", icon: FileText, path: "/processos" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
      <div className="sidebar-top">
        <div className="brand">
          <div className="brand-icon">
            <Building2 size={23} />
          </div>

          {!collapsed && (
            <div className="brand-text">
              <strong>RIBEIRO</strong>
              <span>IMÓVEIS</span>
            </div>
          )}
        </div>

        <button
          className="collapse-button"
          onClick={() => setCollapsed(!collapsed)}
          title="Recolher menu"
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>

      {!collapsed && (
        <div className="sidebar-section-label">MENU PRINCIPAL</div>
      )}

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
              title={collapsed ? item.label : ""}
            >
              <Icon size={19} strokeWidth={1.8} />
              {!collapsed && <span>{item.label}</span>}

              {!collapsed && item.label === "Agendamentos" && (
                <span className="nav-counter">4</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="sidebar-support">
            <div className="support-icon">
              <Headphones size={20} />
            </div>

            <strong>Precisa de ajuda?</strong>
            <span>Entre em contato com o suporte.</span>

            <button>Central de ajuda</button>
          </div>
        )}

        <div className="sidebar-footer">
          <button className="nav-item">
            <Settings size={19} />
            {!collapsed && <span>Configurações</span>}
          </button>

          <div className="sidebar-version">
            <Clock3 size={14} />
            {!collapsed && <span>Ribeiro System • v1.0</span>}
          </div>
        </div>
      </div>
    </aside>
  );
}