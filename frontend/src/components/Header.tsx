import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Command,
} from "lucide-react";

export default function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu">
          <Menu size={21} />
        </button>

        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-separator">/</span>
          <strong>Visão geral</strong>
        </div>
      </div>

      <div className="header-right">
        <div className="header-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Pesquisar..."
          />

          <span className="search-shortcut">
            <Command size={12} /> K
          </span>
        </div>

        <button className="notification-button">
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-divider"></div>

        <button className="profile-button">
          <div className="profile-avatar">RC</div>

          <div className="profile-info">
            <strong>Administrador</strong>
            <span>Gestão imobiliária</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}