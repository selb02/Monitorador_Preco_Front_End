import { Link } from "@tanstack/react-router";

export function Header() {
  return (
    <header className="bg-header text-header-foreground shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
            LA
          </div>
          <span className="text-xl font-bold">Lembrete-agenda</span>
        </Link>
        <nav className="flex gap-2">
          <Link
            to="/contas"
            className="px-4 py-2 rounded-md font-medium hover:bg-white/10 transition-colors"
            activeProps={{ className: "px-4 py-2 rounded-md font-medium bg-primary text-primary-foreground" }}
          >
            💰 Contas
          </Link>
          <Link
            to="/eventos"
            className="px-4 py-2 rounded-md font-medium hover:bg-white/10 transition-colors"
            activeProps={{ className: "px-4 py-2 rounded-md font-medium bg-primary text-primary-foreground" }}
          >
            📅 Eventos
          </Link>
        </nav>
      </div>
    </header>
  );
}
