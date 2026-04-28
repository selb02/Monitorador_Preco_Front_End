import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/eventos")({
  head: () => ({
    meta: [
      { title: "Eventos — Lembrete-agenda" },
      { name: "description", content: "Gerencie seus eventos e compromissos." },
    ],
  }),
  component: EventosPage,
});

type Evento = {
  ID?: number;
  IDEVENTO?: number;
  NOMEEVENTO: string;
  TIPO?: string;
  DATAEVENTO: string;
  HORARIO: string;
  STATUS?: string;
  EMAIL_DESTINO?: string;
};

const TIPOS = ["trabalho", "pessoal", "estudo", "lazer", "outro"];
const STATUS_OPCOES = ["ativo", "concluido", "cancelado"];

function EventosPage() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [form, setForm] = useState<Evento>({
    NOMEEVENTO: "",
    TIPO: "trabalho",
    DATAEVENTO: "",
    HORARIO: "",
    STATUS: "ativo",
    EMAIL_DESTINO: "",
  });
  const [editId, setEditId] = useState<number | null>(null);

  const showMsg = (type: "success" | "error", text: string) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 3500);
  };

  const carregar = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Evento[]>("/EVENTO");
      setEventos(Array.isArray(data) ? data : []);
    } catch (e: any) {
      showMsg("error", e.message);
      setEventos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Backend espera HORARIO em "HH:MM:SS"
      const horario =
        form.HORARIO.length === 5 ? form.HORARIO + ":00" : form.HORARIO;

      const payload: Record<string, unknown> = {
        NOMEEVENTO: form.NOMEEVENTO,
        TIPO: form.TIPO,
        DATAEVENTO: form.DATAEVENTO,
        HORARIO: horario,
      };
      if (form.STATUS) payload.STATUS = form.STATUS;
      if (form.EMAIL_DESTINO) payload.EMAIL_DESTINO = form.EMAIL_DESTINO;

      if (editId !== null) {
        await apiFetch(`/EVENTO/${editId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showMsg("success", "Evento atualizado via API!");
      } else {
        await apiFetch("/EVENTO", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showMsg("success", "Evento cadastrado via API!");
      }
      resetForm();
      carregar();
    } catch (err: any) {
      showMsg("error", err.message);
    }
  };

  const resetForm = () => {
    setForm({
      NOMEEVENTO: "",
      TIPO: "trabalho",
      DATAEVENTO: "",
      HORARIO: "",
      STATUS: "ativo",
      EMAIL_DESTINO: "",
    });
    setEditId(null);
  };

  const editar = (e: Evento) => {
    const id = e.ID ?? e.IDEVENTO ?? null;
    setEditId(id);
    setForm({
      NOMEEVENTO: e.NOMEEVENTO,
      TIPO: e.TIPO ?? "trabalho",
      DATAEVENTO: e.DATAEVENTO?.slice(0, 10) ?? "",
      HORARIO: e.HORARIO?.slice(0, 5) ?? "",
      STATUS: e.STATUS ?? "ativo",
      EMAIL_DESTINO: e.EMAIL_DESTINO ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletar = async (id?: number) => {
    if (!id || !confirm("Deletar este evento? Os alertas e o evento no Google Calendar também serão removidos.")) return;
    try {
      await apiFetch(`/EVENTO/${id}`, { method: "DELETE" });
      showMsg("success", "Evento deletado via API!");
      carregar();
    } catch (err: any) {
      showMsg("error", err.message);
    }
  };

  const tipoColor = (t?: string) => {
    const map: Record<string, string> = {
      trabalho: "bg-secondary text-secondary-foreground",
      pessoal: "bg-accent text-accent-foreground",
      estudo: "bg-primary text-primary-foreground",
      lazer: "bg-success text-white",
    };
    return map[t ?? ""] || "bg-muted text-muted-foreground";
  };

  const statusColor = (s?: string) => {
    if (s === "ativo") return "bg-success text-white";
    if (s === "concluido") return "bg-primary text-primary-foreground";
    if (s === "cancelado") return "bg-destructive text-destructive-foreground";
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
            {editId !== null ? "✏️ Editar Evento" : "➕ Novo Evento"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nome do Evento</label>
              <input
                required
                type="text"
                value={form.NOMEEVENTO}
                onChange={(e) => setForm({ ...form, NOMEEVENTO: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="Reunião de Projeto"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  value={form.STATUS}
                  onChange={(e) => setForm({ ...form, STATUS: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-card"
                >
                  {STATUS_OPCOES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Data</label>
                <input
                  required
                  type="date"
                  value={form.DATAEVENTO}
                  onChange={(e) => setForm({ ...form, DATAEVENTO: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Horário</label>
                <input
                  required
                  type="time"
                  value={form.HORARIO?.slice(0, 5)}
                  onChange={(e) => setForm({ ...form, HORARIO: e.target.value })}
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-secondary">Meus Eventos</h2>
            <button
              onClick={carregar}
              className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-md text-sm hover:opacity-90"
            >
              ↻ Recarregar
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Carregando...</div>
          ) : eventos.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center text-muted-foreground">
              Nenhum evento encontrado.
            </div>
          ) : (
            <div className="space-y-3">
              {eventos.map((e, idx) => {
                const id = e.ID ?? e.IDEVENTO;
                return (
                  <div
                    key={id ?? idx}
                    className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-shadow flex items-center gap-4 flex-wrap sm:flex-nowrap"
                  >
                    <div className="flex flex-col items-center justify-center bg-primary text-primary-foreground rounded-md p-2 min-w-[64px]">
                      <span className="text-xs font-medium uppercase">
                        {e.DATAEVENTO?.slice(5, 7)}
                      </span>
                      <span className="text-2xl font-bold leading-none">
                        {e.DATAEVENTO?.slice(8, 10)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold text-lg text-secondary">{e.NOMEEVENTO}</h3>
                        {e.TIPO && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tipoColor(e.TIPO)}`}>
                            {e.TIPO}
                          </span>
                        )}
                        {e.STATUS && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(e.STATUS)}`}>
                            {e.STATUS}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        🕐 {e.HORARIO?.slice(0, 5)} {id ? `· ID ${id}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => editar(e)}
                        className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md font-medium hover:opacity-90"
                      >
                        Editar (PUT)
                      </button>
                      <button
                        onClick={() => deletar(id)}
                        className="px-3 py-1.5 text-sm bg-destructive text-destructive-foreground rounded-md font-medium hover:opacity-90"
                      >
                        Deletar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <details className="mt-8 bg-card border border-border rounded-lg p-4">
        <summary className="font-bold cursor-pointer text-secondary">
          📖 Rotas da API /EVENTO (todas usadas pelo front)
        </summary>
        <div className="mt-3 space-y-2 text-sm font-mono">
          <div><span className="text-success font-bold">POST</span> /EVENTO — cadastrar (form)</div>
          <div><span className="text-accent font-bold">GET</span> /EVENTO — listar todos</div>
          <div><span className="text-primary-foreground bg-primary px-1 font-bold">PUT</span> /EVENTO/:id — atualizar (botão Editar)</div>
          <div><span className="text-destructive font-bold">DELETE</span> /EVENTO/:id — deletar</div>
        </div>
        <div className="mt-3 text-xs text-muted-foreground">
          ⚠️ Para o navegador conseguir falar com o Flask, adicione <code className="font-mono">flask-cors</code> no backend:
          <pre className="mt-1 p-2 bg-muted rounded text-xs overflow-x-auto">{`pip install flask-cors

# em app/__init__.py
from flask_cors import CORS
CORS(app, resources={r"/*": {"origins": "*"}})`}</pre>
        </div>
      </details>
    </div>
  );
}
