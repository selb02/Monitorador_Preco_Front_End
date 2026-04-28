import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/contas")({
  head: () => ({
    meta: [
      { title: "Contas — lembrete-agenda" },
      { name: "description", content: "Gerencie suas contas e despesas." },
    ],
  }),
  component: ContasPage,
});

type Conta = {
  ID?: number;
  IDCONTA?: number;
  NOMECONTA: string;
  PRIORIDADE?: string;
  TIPO?: string;
  PRECO?: number;
  DATAVENCIMENTO?: string;
  DATAPAGAMENTO?: string | null;
  EMAIL_DESTINO?: string;
  STATUS?: string;
};

const PRIORIDADES = ["alta", "media", "baixa"];
const TIPOS = ["mensal", "semanal", "anual", "unica"];
const STATUS_OPCOES = ["ativo", "pago", "finalizado", "inativo"];

function ContasPage() {
  const [contas, setContas] = useState<Conta[]>([]);
  const [loading, setLoading] = useState(false);
  const [filtro, setFiltro] = useState("todas");
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form state
  const [form, setForm] = useState<Conta>({
    NOMECONTA: "",
    PRIORIDADE: "alta",
    TIPO: "mensal",
    PRECO: 0,
    DATAVENCIMENTO: "",
    DATAPAGAMENTO: "",
    EMAIL_DESTINO: "",
  });
  const [editId, setEditId] = useState<number | null>(null);

  const showMsg = (type: "success" | "error", text: string) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 3500);
  };

  const carregar = async (prio: string = filtro) => {
    setLoading(true);
    try {
      const path = prio === "todas" ? "/CONTAS" : `/CONTAS/${prio}`;
      const data = await apiFetch<Conta[]>(path);
      setContas(Array.isArray(data) ? data : []);
    } catch (e: any) {
      showMsg("error", e.message);
      setContas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar(filtro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Monta payload removendo strings vazias para campos opcionais
      const payload: Record<string, unknown> = {
        NOMECONTA: form.NOMECONTA,
        PRIORIDADE: form.PRIORIDADE,
        TIPO: form.TIPO,
        PRECO: form.PRECO,
        DATAVENCIMENTO: form.DATAVENCIMENTO,
      };
      if (form.DATAPAGAMENTO) payload.DATAPAGAMENTO = form.DATAPAGAMENTO;
      if (form.EMAIL_DESTINO) payload.EMAIL_DESTINO = form.EMAIL_DESTINO;

      if (editId !== null) {
        await apiFetch(`/CONTAS/${editId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showMsg("success", "Conta atualizada via API!");
      } else {
        await apiFetch("/CONTAS", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showMsg("success", "Conta cadastrada via API!");
      }
      resetForm();
      carregar();
    } catch (err: any) {
      showMsg("error", err.message);
    }
  };

  const resetForm = () => {
    setForm({
      NOMECONTA: "",
      PRIORIDADE: "alta",
      TIPO: "mensal",
      PRECO: 0,
      DATAVENCIMENTO: "",
      DATAPAGAMENTO: "",
      EMAIL_DESTINO: "",
    });
    setEditId(null);
  };

  const editar = (c: Conta) => {
    const id = c.ID ?? c.IDCONTA ?? null;
    setEditId(id);
    setForm({
      NOMECONTA: c.NOMECONTA ?? "",
      PRIORIDADE: c.PRIORIDADE ?? "alta",
      TIPO: c.TIPO ?? "mensal",
      PRECO: c.PRECO ?? 0,
      DATAVENCIMENTO: c.DATAVENCIMENTO?.slice(0, 10) ?? "",
      DATAPAGAMENTO: c.DATAPAGAMENTO?.slice(0, 10) ?? "",
      EMAIL_DESTINO: c.EMAIL_DESTINO ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletar = async (id?: number) => {
    if (!id || !confirm("Deletar esta conta? A ação removerá também os alertas e o evento no Google Calendar.")) return;
    try {
      await apiFetch(`/CONTAS/${id}`, { method: "DELETE" });
      showMsg("success", "Conta deletada via API!");
      carregar();
    } catch (err: any) {
      showMsg("error", err.message);
    }
  };

  const alterarStatus = async (c: Conta, novoStatus: string) => {
    const id = c.ID ?? c.IDCONTA;
    if (!id) return;
    try {
      await apiFetch(`/CONTAS/STATUS/${id}`, {
        method: "PUT",
        body: JSON.stringify({ STATUS: novoStatus }),
      });
      showMsg("success", `Status alterado para "${novoStatus}" via API!`);
      carregar();
    } catch (err: any) {
      showMsg("error", err.message);
    }
  };

  const prioridadeColor = (p?: string) => {
    if (p === "alta") return "bg-destructive text-destructive-foreground";
    if (p === "media") return "bg-accent text-accent-foreground";
    if (p === "baixa") return "bg-success text-white";
    return "bg-muted text-muted-foreground";
  };

  const statusColor = (s?: string) => {
    if (s === "ativo") return "bg-success text-white";
    if (s === "pago") return "bg-primary text-primary-foreground";
    if (s === "finalizado") return "bg-secondary text-secondary-foreground";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {msg && (
        <div
          className={`mb-4 px-4 py-3 rounded-md font-medium ${
            msg.type === "success"
              ? "bg-success text-white"
              : "bg-destructive text-destructive-foreground"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_2fr] gap-6">
        {/* Form */}
        <div className="bg-card rounded-lg p-5 shadow-[var(--shadow-card)] border border-border h-fit">
          <h2 className="text-lg font-bold mb-4 text-secondary">
            {editId !== null ? "✏️ Editar Conta" : "➕ Nova Conta"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nome</label>
              <input
                required
                type="text"
                value={form.NOMECONTA}
                onChange={(e) => setForm({ ...form, NOMECONTA: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="Conta de Luz"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Prioridade</label>
                <select
                  value={form.PRIORIDADE}
                  onChange={(e) => setForm({ ...form, PRIORIDADE: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-card"
                >
                  {PRIORIDADES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tipo</label>
                <select
                  value={form.TIPO}
                  onChange={(e) => setForm({ ...form, TIPO: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-card"
                >
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Preço (R$)</label>
              <input
                required
                type="number"
                step="0.01"
                value={form.PRECO}
                onChange={(e) => setForm({ ...form, PRECO: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-border rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Vencimento</label>
                <input
                  required
                  type="date"
                  value={form.DATAVENCIMENTO}
                  onChange={(e) => setForm({ ...form, DATAVENCIMENTO: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Pagamento <span className="text-muted-foreground font-normal">(opc.)</span>
                </label>
                <input
                  type="date"
                  value={form.DATAPAGAMENTO ?? ""}
                  onChange={(e) => setForm({ ...form, DATAPAGAMENTO: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                E-mail para alertas <span className="text-muted-foreground font-normal">(opc.)</span>
              </label>
              <input
                type="email"
                value={form.EMAIL_DESTINO ?? ""}
                onChange={(e) => setForm({ ...form, EMAIL_DESTINO: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md"
                placeholder="seu@email.com"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-primary text-primary-foreground font-bold rounded-md hover:opacity-90"
              >
                {editId !== null ? "Atualizar" : "Cadastrar"}
              </button>
              {editId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-border rounded-md hover:bg-muted"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2 className="text-xl font-bold text-secondary">Minhas Contas</h2>
            <div className="flex gap-2 items-center">
              <label className="text-sm font-medium">Filtrar:</label>
              <select
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="px-3 py-1.5 border border-border rounded-md bg-card text-sm"
              >
                <option value="todas">Todas (ativas)</option>
                {PRIORIDADES.map((p) => (
                  <option key={p} value={p}>Prioridade: {p}</option>
                ))}
              </select>
              <button
                onClick={() => carregar()}
                className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-md text-sm hover:opacity-90"
                title="Recarregar"
              >
                ↻
              </button>
            </div>
          </div>

          {filtro === "todas" && (
            <div className="mb-3 text-xs text-muted-foreground bg-muted/50 border border-border rounded-md px-3 py-2">
              ℹ️ A rota <code className="font-mono">GET /CONTAS</code> retorna apenas contas com status <strong>ativo</strong>. Use o filtro por prioridade para ver contas de outros status.
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Carregando...</div>
          ) : contas.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center text-muted-foreground">
              Nenhuma conta encontrada.
            </div>
          ) : (
            <div className="space-y-3">
              {contas.map((c, idx) => {
                const id = c.ID ?? c.IDCONTA;
                return (
                  <div
                    key={id ?? idx}
                    className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-bold text-lg text-secondary">{c.NOMECONTA}</h3>
                          {c.PRIORIDADE && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${prioridadeColor(c.PRIORIDADE)}`}>
                              {c.PRIORIDADE}
                            </span>
                          )}
                          {c.TIPO && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                              {c.TIPO}
                            </span>
                          )}
                          {c.STATUS && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(c.STATUS)}`}>
                              {c.STATUS}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {c.DATAVENCIMENTO ? `Vence: ${c.DATAVENCIMENTO.slice(0, 10)}` : "Vencimento: —"}
                          {c.DATAPAGAMENTO ? ` · Pagto: ${c.DATAPAGAMENTO.slice(0, 10)}` : ""}
                          {id ? ` · ID ${id}` : ""}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-accent">
                          {typeof c.PRECO === "number" ? `R$ ${Number(c.PRECO).toFixed(2)}` : "—"}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3 pt-3 border-t border-border flex-wrap items-center">
                      <button
                        onClick={() => editar(c)}
                        className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md font-medium hover:opacity-90"
                      >
                        Editar (PUT)
                      </button>
                      <div className="flex items-center gap-1">
                        <label className="text-xs text-muted-foreground">Status:</label>
                        <select
                          value={c.STATUS ?? "ativo"}
                          onChange={(e) => alterarStatus(c, e.target.value)}
                          className="px-2 py-1 text-sm border border-border rounded-md bg-card"
                          title="PUT /CONTAS/STATUS/:id"
                        >
                          {STATUS_OPCOES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={() => deletar(id)}
                        className="px-3 py-1.5 text-sm bg-destructive text-destructive-foreground rounded-md font-medium hover:opacity-90 ml-auto"
                      >
                        Deletar (DELETE)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <RotasInfo />
    </div>
  );
}

function RotasInfo() {
  return (
    <details className="mt-8 bg-card border border-border rounded-lg p-4">
      <summary className="font-bold cursor-pointer text-secondary">
        📖 Rotas da API /CONTAS (todas usadas pelo front)
      </summary>
      <div className="mt-3 space-y-2 text-sm font-mono">
        <div><span className="text-success font-bold">POST</span> /CONTAS — cadastrar (form)</div>
        <div><span className="text-accent font-bold">GET</span> /CONTAS — listar ativas (filtro "Todas")</div>
        <div><span className="text-accent font-bold">GET</span> /CONTAS/:prioridade — filtrar (alta/media/baixa)</div>
        <div><span className="text-primary-foreground bg-primary px-1 font-bold">PUT</span> /CONTAS/:id — atualizar (botão Editar)</div>
        <div><span className="text-primary-foreground bg-primary px-1 font-bold">PUT</span> /CONTAS/STATUS/:id — alterar status (dropdown)</div>
        <div><span className="text-destructive font-bold">DELETE</span> /CONTAS/:id — deletar (botão Deletar)</div>
      </div>
    </details>
  );
}
