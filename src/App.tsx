import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays, CheckCircle2, Circle, ClipboardList, Pencil, PlayCircle, Plus, Search,
  Trash2, X, Flag, ListTodo, Loader2, Check,
} from "lucide-react";

type Status = "todo" | "doing" | "done";
type Priority = "low" | "medium" | "high";
type Task = { id: string; title: string; description: string; status: Status; priority: Priority; due: string; createdAt: string };

const KEY = "task-manager-v1";
const STATUSES: { id: Status; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "doing", label: "In Progress" },
  { id: "done", label: "Done" },
];
const SAMPLE: Task[] = [
  { id: "sample-1", title: "Build portfolio Live Demo links", description: "Publish HOPE Leather shop and Task Manager demos and add the links to the CV.", status: "doing", priority: "high", due: "", createdAt: new Date().toISOString() },
  { id: "sample-2", title: "Update CV with Selected Projects", description: "Add GitHub and Live Demo links for Cart/Order, Admin Dashboard and Task Manager.", status: "todo", priority: "medium", due: "", createdAt: new Date().toISOString() },
  { id: "sample-3", title: "Confirm WhatsApp number for HOPE site", description: "Ask the shop owner for the WhatsApp number to replace the placeholder link.", status: "todo", priority: "low", due: "", createdAt: new Date().toISOString() },
];

function load(): Task[] {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch {}
  return SAMPLE;
}

const prioStyle: Record<Priority, string> = { high: "#fee2e2", medium: "#fef3c7", low: "#dcfce7" };
const prioColor: Record<Priority, string> = { high: "#991b1b", medium: "#92400e", low: "#166534" };
const statusIcon = (s: Status) => s === "done" ? <CheckCircle2 size={18} color="#15803d" /> : s === "doing" ? <PlayCircle size={18} color="#2563eb" /> : <Circle size={18} color="#64748b" />;

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(load);
  const [editing, setEditing] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | Status>("all");
  const [filterPriority, setFilterPriority] = useState<"all" | Priority>("all");
  const [title, setTitle] = useState(""); const [desc, setDesc] = useState("");
  const [status, setStatus] = useState<Status>("todo"); const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState("");

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {} }, [tasks]);

  const filtered = useMemo(() => tasks.filter(t =>
    (filterStatus === "all" || t.status === filterStatus) &&
    (filterPriority === "all" || t.priority === filterPriority) &&
    (t.title + " " + t.description).toLowerCase().includes(search.toLowerCase())
  ), [tasks, filterStatus, filterPriority, search]);

  const counts = { todo: tasks.filter(t => t.status === "todo").length, doing: tasks.filter(t => t.status === "doing").length, done: tasks.filter(t => t.status === "done").length };

  const openNew = () => { setEditing(null); setTitle(""); setDesc(""); setStatus("todo"); setPriority("medium"); setDue(""); setFormOpen(true); };
  const openEdit = (t: Task) => { setEditing(t); setTitle(t.title); setDesc(t.description); setStatus(t.status); setPriority(t.priority); setDue(t.due); setFormOpen(true); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (editing) {
      setTasks(prev => prev.map(t => t.id === editing.id ? { ...t, title: title.trim(), description: desc.trim(), status, priority, due } : t));
    } else {
      setTasks(prev => [{ id: "t-" + Date.now().toString(36), title: title.trim(), description: desc.trim(), status, priority, due, createdAt: new Date().toISOString() }, ...prev]);
    }
    setFormOpen(false); setEditing(null);
  };

  const remove = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));
  const changeStatus = (id: string, s: Status) => setTasks(prev => prev.map(t => t.id === id ? { ...t, status: s } : t));

  const input: React.CSSProperties = { width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 10, background: "#fff" };
  const label: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#334155" };

  return (
    <div style={{ minHeight: "100vh" }}>
      <header style={{ background: "#0f2a4a", color: "#fff", padding: "18px 0" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ background: "#f59e0b", borderRadius: 12, padding: 10, display: "flex" }}><ClipboardList size={22} color="#0f2a4a" /></span>
            <div><h1 style={{ margin: 0, fontSize: 22 }}>Task Manager</h1><p style={{ margin: "2px 0 0", fontSize: 13, opacity: 0.8 }}>Create · Edit · Delete · Track status — built by Talegeta Asfaw</p></div>
          </div>
          <button onClick={openNew} style={{ background: "#f59e0b", color: "#0f2a4a", border: 0, borderRadius: 999, padding: "11px 18px", fontWeight: 700, cursor: "pointer", display: "inline-flex", gap: 8, alignItems: "center" }}><Plus size={18} /> New Task</button>
        </div>
      </header>

      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "24px 20px 60px" }}>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 14 }}>
          {[
            { icon: <ListTodo size={20} />, label: "Total Tasks", value: tasks.length, bg: "#dbeafe", color: "#1d4ed8" },
            { icon: <Circle size={20} />, label: "To Do", value: counts.todo, bg: "#e2e8f0", color: "#475569" },
            { icon: <Loader2 size={20} />, label: "In Progress", value: counts.doing, bg: "#fef3c7", color: "#92400e" },
            { icon: <Check size={20} />, label: "Done", value: counts.done, bg: "#dcfce7", color: "#166534" },
          ].map(c => (
            <div key={c.label} style={{ background: "#fff", borderRadius: 16, padding: 18, boxShadow: "0 4px 18px rgba(15,42,74,.07)" }}>
              <span style={{ background: c.bg, color: c.color, borderRadius: 10, padding: 8, display: "inline-flex" }}>{c.icon}</span>
              <p style={{ margin: "10px 0 2px", fontSize: 28, fontWeight: 800 }}>{c.value}</p>
              <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>{c.label}</p>
            </div>
          ))}
        </section>

        <section style={{ background: "#fff", borderRadius: 16, padding: 16, marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap", boxShadow: "0 4px 18px rgba(15,42,74,.07)" }}>
          <label style={{ flex: "1 1 240px", display: "flex", alignItems: "center", gap: 8, border: "1px solid #cbd5e1", borderRadius: 10, padding: "0 12px" }}>
            <Search size={17} color="#64748b" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks…" style={{ border: 0, outline: 0, padding: "10px 0", width: "100%" }} />
          </label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as "all" | Status)} style={{ ...input, width: "auto" }} aria-label="Filter by status">
            <option value="all">All statuses</option>{STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value as "all" | Priority)} style={{ ...input, width: "auto" }} aria-label="Filter by priority">
            <option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
        </section>

        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px 20px", color: "#64748b" }}>
            <ClipboardList size={40} style={{ margin: "0 auto" }} />
            <p style={{ fontWeight: 600 }}>No tasks found.</p><p>Create a task or clear the filters.</p>
            <button onClick={openNew} style={{ background: "#0f2a4a", color: "#fff", border: 0, borderRadius: 999, padding: "10px 18px", fontWeight: 700, cursor: "pointer" }}>Create task</button>
          </div>
        ) : (
          <section style={{ display: "grid", gap: 12, marginTop: 18 }}>
            {filtered.map(t => (
              <article key={t.id} style={{ background: "#fff", borderRadius: 16, padding: 18, display: "flex", gap: 14, flexWrap: "wrap", boxShadow: "0 4px 18px rgba(15,42,74,.07)" }}>
                <span style={{ marginTop: 2 }}>{statusIcon(t.status)}</span>
                <div style={{ flex: "1 1 320px" }}>
                  <h3 style={{ margin: 0, fontSize: 17, textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.title}</h3>
                  {t.description && <p style={{ margin: "6px 0 0", color: "#475569", fontSize: 14 }}>{t.description}</p>}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10, alignItems: "center" }}>
                    <span style={{ background: prioStyle[t.priority], color: prioColor[t.priority], borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700, display: "inline-flex", gap: 5, alignItems: "center" }}><Flag size={12} /> {t.priority}</span>
                    {t.due && <span style={{ color: "#64748b", fontSize: 13, display: "inline-flex", gap: 5, alignItems: "center" }}><CalendarDays size={14} /> {t.due}</span>}
                    <span style={{ color: "#94a3b8", fontSize: 12 }}>{STATUSES.find(s => s.id === t.status)?.label}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <select value={t.status} onChange={e => changeStatus(t.id, e.target.value as Status)} style={{ padding: "7px 10px", borderRadius: 999, border: "1px solid #cbd5e1", fontSize: 13 }} aria-label={`Change status of ${t.title}`}>
                    {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                  <button onClick={() => openEdit(t)} aria-label="Edit task" style={{ border: "1px solid #cbd5e1", background: "#fff", borderRadius: 10, padding: 8, cursor: "pointer" }}><Pencil size={16} /></button>
                  <button onClick={() => remove(t.id)} aria-label="Delete task" style={{ border: "1px solid #fecaca", background: "#fff1f2", color: "#be123c", borderRadius: 10, padding: 8, cursor: "pointer" }}><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </section>
        )}

        <p style={{ textAlign: "center", fontSize: 12, color: "#94a3b8", marginTop: 30 }}>Tasks are saved in this browser (localStorage). · Task Manager demo by Talegeta Asfaw</p>
      </main>

      {formOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.55)", display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 16, zIndex: 50 }} role="dialog" aria-modal="true" onClick={() => setFormOpen(false)}>
          <form onSubmit={submit} onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 520, maxHeight: "92vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{editing ? "Edit Task" : "New Task"}</h2>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close" style={{ border: "1px solid #cbd5e1", background: "#fff", borderRadius: 999, padding: 7, cursor: "pointer" }}><X size={17} /></button>
            </div>
            <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
              <div><label style={label} htmlFor="t-title">Title *</label><input id="t-title" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Finish landing page" style={input} /></div>
              <div><label style={label} htmlFor="t-desc">Description</label><textarea id="t-desc" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Details, links, notes…" rows={3} style={input} /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={label} htmlFor="t-status">Status</label>
                  <select id="t-status" value={status} onChange={e => setStatus(e.target.value as Status)} style={input}>{STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></div>
                <div><label style={label} htmlFor="t-prio">Priority</label>
                  <select id="t-prio" value={priority} onChange={e => setPriority(e.target.value as Priority)} style={input}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
              </div>
              <div><label style={label} htmlFor="t-due">Due date</label><input id="t-due" type="date" value={due} onChange={e => setDue(e.target.value)} style={input} /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setFormOpen(false)} style={{ flex: 1, padding: "12px", borderRadius: 999, border: "1px solid #cbd5e1", background: "#fff", fontWeight: 700, cursor: "pointer" }}>Cancel</button>
              <button type="submit" style={{ flex: 1, padding: "12px", borderRadius: 999, border: 0, background: "#0f2a4a", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{editing ? "Save changes" : "Create task"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
