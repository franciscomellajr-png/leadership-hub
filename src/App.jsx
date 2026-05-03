import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ClipboardList,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Send,
  Store,
  Trash2,
  Users
} from "lucide-react";
import { supabase } from "./lib/supabaseClient";

const leaders = ["Francisco", "Samantha", "Lisa", "Riley", "Hannah", "BOD"];
const dors = ["Leadership", "Guest Engagement", "Operations", "Visuals", "People Development"];
const priorities = ["High", "Medium", "Low"];

const checklistTemplates = {
  Opening: [
    "Review daily sales goal, comp, conversion focus, and hourly pacing",
    "Assign zones, breaks, SFS, shipment, go-backs, and recovery ownership",
    "Complete store walk: standards, cleanliness, marketing, visual opportunities",
    "Confirm promos, events, product focuses, and team talking points",
    "Set leader follow-up times for figure 8s and coaching moments",
    "Communicate top 3 non-negotiables before peak traffic"
  ],
  Closing: [
    "Confirm all go-backs are cleared from Sanctuary and Last Impression",
    "Complete recovery walk by zone and assign final touches",
    "Verify SFS station is clean and orders are staged correctly",
    "Complete RFID expectations and note misses before leaving",
    "Send closing recap: wins, misses, follow-ups, and tomorrow priorities",
    "Confirm cash wrap, fitting room, stockroom, and salesfloor are guest-ready"
  ],
  Operations: [
    "Check SFS queue and assign fulfillment owner",
    "Verify shipment processing plan and backstock capacity",
    "Confirm damages, holds, jobout, and supplies are current",
    "Review LP audit focus and complete self-check",
    "Confirm RFID completion and workflow misses before close"
  ],
  Guest: [
    "Assign First Impression expectations",
    "Assign Sanctuary owner and fitting room behaviors",
    "Assign Last Impression owner and line management support",
    "Set conversion coaching focus for each leader",
    "Complete figure 8 follow-ups during peak hours"
  ]
};

function Button({ children, onClick, type = "button", variant = "dark" }) {
  return (
    <button type={type} onClick={onClick} className={`btn ${variant}`}>
      {children}
    </button>
  );
}

function Input({ value, onChange, placeholder, type = "text" }) {
  return <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input" />;
}

function Select({ value, onChange, children }) {
  return <select value={value} onChange={(e) => onChange(e.target.value)} className="input">{children}</select>;
}

function Badge({ children, tone = "neutral" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function Header({ title, subtitle, icon: Icon, action }) {
  return (
    <div className="section-header">
      <div className="section-title">
        <div className="icon-wrap"><Icon size={20} /></div>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState("sign-in");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState("Dashboard");

  const [tasks, setTasks] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [recaps, setRecaps] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadData();
  }, [session]);

  async function loadData() {
    setLoading(true);
    const [tasksRes, candidatesRes, calendarRes, recapsRes] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("candidates").select("*").order("created_at", { ascending: false }),
      supabase.from("ops_calendar").select("*").order("created_at", { ascending: false }),
      supabase.from("daily_recaps").select("*").order("submitted_at", { ascending: false }).limit(10)
    ]);

    if (!tasksRes.error) setTasks(tasksRes.data || []);
    if (!candidatesRes.error) setCandidates(candidatesRes.data || []);
    if (!calendarRes.error) setCalendar(calendarRes.data || []);
    if (!recapsRes.error) setRecaps(recapsRes.data || []);
    setLoading(false);
  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError("");

    const method = authMode === "sign-up" ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    const { error } = await method.call(supabase.auth, {
      email: authEmail,
      password: authPassword
    });

    if (error) setAuthError(error.message);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
  }

  if (!session) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <div className="brand-row">
            <Store />
            <span>Leadership Hub</span>
          </div>
          <h1>One place for leadership execution.</h1>
          <p>Sign in to manage checklists, tasks, recruiting, ops calendar, and daily recaps.</p>

          <form onSubmit={handleAuth} className="form">
            <Input type="email" value={authEmail} onChange={setAuthEmail} placeholder="Email" />
            <Input type="password" value={authPassword} onChange={setAuthPassword} placeholder="Password" />
            {authError && <p className="error">{authError}</p>}
            <Button type="submit">{authMode === "sign-up" ? "Create Account" : "Sign In"}</Button>
          </form>

          <button className="link-button" onClick={() => setAuthMode(authMode === "sign-up" ? "sign-in" : "sign-up")}>
            {authMode === "sign-up" ? "Already have an account? Sign in." : "Need an account? Create one."}
          </button>
        </div>
      </main>
    );
  }

  const stats = {
    open: tasks.filter((t) => t.status === "Open").length,
    complete: tasks.filter((t) => t.status === "Complete").length,
    high: tasks.filter((t) => t.status === "Open" && t.priority === "High").length,
    candidates: candidates.length
  };

  const tabs = ["Dashboard", "Checklists", "Tasks", "Recruiting", "Ops Calendar", "Daily Recap"];

  return (
    <main className="app-shell">
      <div className="top-card">
        <div>
          <div className="brand-row"><Store size={18} /><span>Store 160 Leadership Hub</span></div>
          <h1>One source of truth for leadership execution.</h1>
          <p>Opening and closing routines, task ownership, recruiting follow-up, operations planning, and daily leadership communication.</p>
        </div>
        <Button onClick={signOut} variant="light"><LogOut size={16} /> Sign Out</Button>
      </div>

      <nav className="tabs">
        {tabs.map((item) => (
          <button key={item} onClick={() => setTab(item)} className={tab === item ? "active" : ""}>{item}</button>
        ))}
      </nav>

      {loading && <p className="loading">Loading...</p>}

      {tab === "Dashboard" && <Dashboard stats={stats} tasks={tasks} calendar={calendar} setTab={setTab} />}
      {tab === "Checklists" && <Checklists session={session} />}
      {tab === "Tasks" && <Tasks tasks={tasks} setTasks={setTasks} session={session} />}
      {tab === "Recruiting" && <Recruiting candidates={candidates} setCandidates={setCandidates} session={session} />}
      {tab === "Ops Calendar" && <OpsCalendar calendar={calendar} setCalendar={setCalendar} session={session} />}
      {tab === "Daily Recap" && <DailyRecap recaps={recaps} setRecaps={setRecaps} tasks={tasks} session={session} />}
    </main>
  );
}

function Dashboard({ stats, tasks, calendar, setTab }) {
  const openTasks = tasks.filter((t) => t.status === "Open").slice(0, 5);

  return (
    <div className="grid">
      <div className="stat-grid">
        <Card><p>Open Tasks</p><h3>{stats.open}</h3></Card>
        <Card><p>Completed</p><h3>{stats.complete}</h3></Card>
        <Card><p>High Priority Open</p><h3>{stats.high}</h3></Card>
        <Card><p>Candidates</p><h3>{stats.candidates}</h3></Card>
      </div>

      <Card>
        <Header icon={AlertCircle} title="Today’s Priority Tasks" subtitle="What needs attention before the day gets away from you." action={<Button onClick={() => setTab("Tasks")}>Open Tasks</Button>} />
        <div className="list">
          {openTasks.map((task) => (
            <div className="list-item" key={task.id}>
              <Circle size={18} />
              <div>
                <strong>{task.title}</strong>
                <p>{task.owner} • {task.dor} • {task.due_text}</p>
              </div>
            </div>
          ))}
          {openTasks.length === 0 && <p className="empty">No open tasks. That means the system is clean.</p>}
        </div>
      </Card>

      <Card>
        <Header icon={CalendarDays} title="Ops Rhythm" subtitle="This week’s leadership moments." action={<Button onClick={() => setTab("Ops Calendar")}>Open Calendar</Button>} />
        <div className="calendar-grid">
          {calendar.slice(0, 6).map((item) => (
            <div className="calendar-card" key={item.id}>
              <strong>{item.day}</strong>
              <p>{item.title}</p>
              <small>{item.time_text || "Time TBD"} • {item.owner}</small>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Checklists({ session }) {
  return (
    <div className="two-col">
      {Object.entries(checklistTemplates).map(([type, items]) => (
        <ChecklistCard key={type} type={type} items={items} session={session} />
      ))}
    </div>
  );
}

function ChecklistCard({ type, items, session }) {
  const [checked, setChecked] = useState([]);
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submitChecklist() {
    await supabase.from("checklist_submissions").insert({
      checklist_type: type,
      completed_items: checked,
      notes,
      submitted_by: session.user.id
    });
    setSubmitted(true);
  }

  return (
    <Card>
      <Header icon={ClipboardCheck} title={`${type} Checklist`} subtitle={`${checked.length}/${items.length} complete`} />
      <div className="list">
        {items.map((item, index) => (
          <button className="check-row" key={item} onClick={() => setChecked((prev) => prev.includes(index) ? prev.filter((x) => x !== index) : [...prev, index])}>
            {checked.includes(index) ? <CheckCircle2 className="green" /> : <Circle />}
            <span>{item}</span>
          </button>
        ))}
      </div>
      <Input value={notes} onChange={setNotes} placeholder="Notes / misses / follow-ups" />
      <Button onClick={submitChecklist}><Send size={16} /> Submit Checklist</Button>
      {submitted && <p className="success">Submitted.</p>}
    </Card>
  );
}

function Tasks({ tasks, setTasks, session }) {
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({
    title: "",
    owner: "BOD",
    dor: "Leadership",
    priority: "Medium",
    due_text: "Today",
    notes: ""
  });

  const filtered = useMemo(() => {
    return tasks.filter((task) => `${task.title} ${task.owner} ${task.dor} ${task.notes}`.toLowerCase().includes(query.toLowerCase()));
  }, [tasks, query]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function addTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    const { data, error } = await supabase.from("tasks").insert({
      ...form,
      status: "Open",
      created_by: session.user.id
    }).select().single();

    if (!error) {
      setTasks((prev) => [data, ...prev]);
      setForm({ title: "", owner: "BOD", dor: "Leadership", priority: "Medium", due_text: "Today", notes: "" });
    }
  }

  async function toggleTask(task) {
    const nextStatus = task.status === "Complete" ? "Open" : "Complete";
    const { error } = await supabase.from("tasks").update({ status: nextStatus }).eq("id", task.id);
    if (!error) setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: nextStatus } : t));
  }

  async function deleteTask(id) {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (!error) setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="three-col">
      <Card>
        <Header icon={Plus} title="Add Task" subtitle="No floating asks. Owner required." />
        <form className="form" onSubmit={addTask}>
          <Input value={form.title} onChange={(v) => update("title", v)} placeholder="Task title" />
          <Select value={form.owner} onChange={(v) => update("owner", v)}>{leaders.map((x) => <option key={x}>{x}</option>)}</Select>
          <Select value={form.dor} onChange={(v) => update("dor", v)}>{dors.map((x) => <option key={x}>{x}</option>)}</Select>
          <Select value={form.priority} onChange={(v) => update("priority", v)}>{priorities.map((x) => <option key={x}>{x}</option>)}</Select>
          <Input value={form.due_text} onChange={(v) => update("due_text", v)} placeholder="Due date/time" />
          <Input value={form.notes} onChange={(v) => update("notes", v)} placeholder="Notes" />
          <Button type="submit">Add Task</Button>
        </form>
      </Card>

      <Card className="span-2">
        <Header icon={ClipboardList} title="Task Board" subtitle="Search and close the loop." />
        <div className="search-row">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." />
        </div>
        <div className="list">
          {filtered.map((task) => (
            <div className="task-card" key={task.id}>
              <button className="task-main" onClick={() => toggleTask(task)}>
                {task.status === "Complete" ? <CheckCircle2 className="green" /> : <Circle />}
                <div>
                  <strong className={task.status === "Complete" ? "done" : ""}>{task.title}</strong>
                  <p>{task.owner} • {task.dor} • Due: {task.due_text}</p>
                  {task.notes && <small>{task.notes}</small>}
                </div>
              </button>
              <div className="task-actions">
                <Badge tone={task.priority.toLowerCase()}>{task.priority}</Badge>
                <Badge>{task.status}</Badge>
                <button onClick={() => deleteTask(task.id)} className="icon-button"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Recruiting({ candidates, setCandidates, session }) {
  const [form, setForm] = useState({
    name: "",
    role: "Brand Rep",
    stage: "Applied",
    owner: "BOD",
    next_step: "",
    availability: "",
    notes: ""
  });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function addCandidate(e) {
    e.preventDefault();
    if (!form.name.trim()) return;

    const { data, error } = await supabase.from("candidates").insert({
      ...form,
      created_by: session.user.id
    }).select().single();

    if (!error) {
      setCandidates((prev) => [data, ...prev]);
      setForm({ name: "", role: "Brand Rep", stage: "Applied", owner: "BOD", next_step: "", availability: "", notes: "" });
    }
  }

  return (
    <div className="three-col">
      <Card>
        <Header icon={Users} title="Add Candidate" subtitle="Make recruiting follow-up visible." />
        <form className="form" onSubmit={addCandidate}>
          <Input value={form.name} onChange={(v) => update("name", v)} placeholder="Candidate name" />
          <Input value={form.role} onChange={(v) => update("role", v)} placeholder="Role" />
          <Input value={form.stage} onChange={(v) => update("stage", v)} placeholder="Stage" />
          <Select value={form.owner} onChange={(v) => update("owner", v)}>{leaders.map((x) => <option key={x}>{x}</option>)}</Select>
          <Input value={form.next_step} onChange={(v) => update("next_step", v)} placeholder="Next step" />
          <Input value={form.availability} onChange={(v) => update("availability", v)} placeholder="Availability" />
          <Input value={form.notes} onChange={(v) => update("notes", v)} placeholder="Notes" />
          <Button type="submit">Add Candidate</Button>
        </form>
      </Card>

      <Card className="span-2">
        <Header icon={Users} title="Recruitment Tracker" subtitle="Pipeline, ownership, and next steps." />
        <div className="candidate-grid">
          {candidates.map((c) => (
            <div className="candidate-card" key={c.id}>
              <h3>{c.name}</h3>
              <p>{c.role}</p>
              <div className="details">
                <span><b>Stage:</b> {c.stage}</span>
                <span><b>Owner:</b> {c.owner}</span>
                <span><b>Next:</b> {c.next_step}</span>
                <span><b>Avail:</b> {c.availability}</span>
              </div>
              {c.notes && <small>{c.notes}</small>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function OpsCalendar({ calendar, setCalendar, session }) {
  const [form, setForm] = useState({
    day: "Monday",
    title: "",
    owner: "BOD",
    dor: "Leadership",
    time_text: ""
  });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function addItem(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    const { data, error } = await supabase.from("ops_calendar").insert({
      ...form,
      created_by: session.user.id
    }).select().single();

    if (!error) {
      setCalendar((prev) => [data, ...prev]);
      setForm({ day: "Monday", title: "", owner: "BOD", dor: "Leadership", time_text: "" });
    }
  }

  return (
    <div className="three-col">
      <Card>
        <Header icon={CalendarDays} title="Add Calendar Item" subtitle="Build the store rhythm." />
        <form className="form" onSubmit={addItem}>
          <Select value={form.day} onChange={(v) => update("day", v)}>
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => <option key={d}>{d}</option>)}
          </Select>
          <Input value={form.title} onChange={(v) => update("title", v)} placeholder="Calendar item" />
          <Select value={form.owner} onChange={(v) => update("owner", v)}>{leaders.map((x) => <option key={x}>{x}</option>)}</Select>
          <Select value={form.dor} onChange={(v) => update("dor", v)}>{dors.map((x) => <option key={x}>{x}</option>)}</Select>
          <Input value={form.time_text} onChange={(v) => update("time_text", v)} placeholder="Time" />
          <Button type="submit">Add Item</Button>
        </form>
      </Card>

      <Card className="span-2">
        <Header icon={CalendarDays} title="Operations Calendar" subtitle="Audits, hiring, shipment, and leadership moments." />
        <div className="calendar-grid">
          {calendar.map((item) => (
            <div className="calendar-card" key={item.id}>
              <strong>{item.day}</strong>
              <h3>{item.title}</h3>
              <p>{item.time_text || "Time TBD"} • {item.owner}</p>
              <Badge>{item.dor}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function DailyRecap({ recaps, setRecaps, tasks, session }) {
  const [form, setForm] = useState({
    wins: "",
    misses: "",
    follow_ups: "",
    tomorrow_priorities: ""
  });

  const openTasks = tasks.filter((task) => task.status === "Open").slice(0, 5);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submitRecap(e) {
    e.preventDefault();
    const { data, error } = await supabase.from("daily_recaps").insert({
      ...form,
      submitted_by: session.user.id
    }).select().single();

    if (!error) {
      setRecaps((prev) => [data, ...prev]);
      setForm({ wins: "", misses: "", follow_ups: "", tomorrow_priorities: "" });
    }
  }

  const generated = `Wins: ${form.wins || "—"}\nMisses: ${form.misses || "—"}\nFollow-Ups: ${form.follow_ups || "—"}\nTomorrow Priorities: ${form.tomorrow_priorities || "—"}`;

  return (
    <div className="two-col">
      <Card>
        <Header icon={MessageSquare} title="Daily Leadership Recap" subtitle="Use this at close or before handoff." />
        <form className="form" onSubmit={submitRecap}>
          <Input value={form.wins} onChange={(v) => update("wins", v)} placeholder="Wins" />
          <Input value={form.misses} onChange={(v) => update("misses", v)} placeholder="Misses / gaps" />
          <Input value={form.follow_ups} onChange={(v) => update("follow_ups", v)} placeholder="Follow-ups and owners" />
          <Input value={form.tomorrow_priorities} onChange={(v) => update("tomorrow_priorities", v)} placeholder="Tomorrow priorities" />
          <Button type="submit"><Send size={16} /> Save Recap</Button>
        </form>

        <pre className="recap-box">{generated}</pre>
      </Card>

      <Card>
        <Header icon={ClipboardList} title="Open Follow-Ups" subtitle="Still showing from the task board." />
        <div className="list">
          {openTasks.map((task) => (
            <div className="list-item" key={task.id}>
              <AlertCircle size={18} />
              <div>
                <strong>{task.title}</strong>
                <p>{task.owner} • {task.due_text}</p>
              </div>
            </div>
          ))}
        </div>

        <Header icon={MessageSquare} title="Recent Recaps" subtitle="Last 10 submitted." />
        <div className="list">
          {recaps.map((recap) => (
            <div className="recap-card" key={recap.id}>
              <strong>{new Date(recap.submitted_at).toLocaleString()}</strong>
              <p><b>Wins:</b> {recap.wins || "—"}</p>
              <p><b>Misses:</b> {recap.misses || "—"}</p>
              <p><b>Follow-ups:</b> {recap.follow_ups || "—"}</p>
              <p><b>Tomorrow:</b> {recap.tomorrow_priorities || "—"}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
