 "use client";

import { useMemo, useState } from "react";
import { Bell, CalendarDays, ChevronLeft, ChevronRight, Clock3, Filter, Gamepad2, Heart, Plus, Search, ShieldCheck, X } from "lucide-react";

type EventItem = {
  id: string; game: string; title: string; date: string; time: string;
  note: string; confirmed: boolean;
};

const initialEvents: EventItem[] = [
  { id: "fisch", game: "Fisch", title: "Admin Abuse", date: "2026-12-05", time: "20:00", note: "Community-submitted event", confirmed: true },
  { id: "brainrot", game: "Steal a Brainrot", title: "Admin Abuse", date: "2026-12-06", time: "18:30", note: "Time reported by players", confirmed: false },
  { id: "garden", game: "Grow a Garden", title: "Admin Abuse", date: "2026-12-08", time: "19:00", note: "Community-submitted event", confirmed: false },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const monthLabel = (d: Date) => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

export default function Home() {
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [month, setMonth] = useState(new Date(2026, 11, 1));
  const [selected, setSelected] = useState("2026-12-05");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>(["Fisch"]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [reminder, setReminder] = useState("15");
  const [form, setForm] = useState({ game: "", date: "2026-12-05", time: "20:00", note: "" });
  const [notice, setNotice] = useState("");

  const visibleEvents = useMemo(() => events.filter(e =>
    (!onlyFavorites || favorites.includes(e.game)) &&
    e.game.toLowerCase().includes(query.toLowerCase())
  ), [events, favorites, onlyFavorites, query]);

  const selectedEvents = visibleEvents.filter(e => e.date === selected).sort((a,b) => a.time.localeCompare(b.time));
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({length: daysInMonth}, (_,i)=>i+1)];
  while (cells.length % 7) cells.push(null);

  function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!form.game.trim()) return;
    const item: EventItem = { id: crypto.randomUUID(), game: form.game.trim(), title: "Admin Abuse", date: form.date, time: form.time, note: form.note.trim() || "Added by the community", confirmed: false };
    setEvents(prev => [...prev, item]);
    setSelected(form.date);
    setShowForm(false);
    setForm({ game: "", date: selected, time: "20:00", note: "" });
    setNotice("Event added to this browser. Shared community events are coming with the database connection.");
  }

  async function enableNotifications() {
    if (!("Notification" in window)) { setNotice("This browser does not support notifications."); return; }
    const permission = await Notification.requestPermission();
    setNotice(permission === "granted" ? "Notifications enabled in this browser. Reminder scheduling will be connected next." : "Notifications were not enabled. You can change this in your browser settings.");
    if (permission === "granted") new Notification("AdminAbuse Calendar", { body: "Notifications are enabled on this device." });
  }

  function toggleFavorite(game: string) {
    setFavorites(prev => prev.includes(game) ? prev.filter(g => g !== game) : [...prev, game]);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><CalendarDays size={19}/></span><span>adminabuse<span className="brand-light">.calendar</span></span></a>
        <nav><a className="nav-active" href="#calendar">Calendar</a><a href="#events">Events</a><button className="nav-button" onClick={()=>setShowSettings(true)}><Bell size={16}/> Notifications</button></nav>
        <button className="add-top" onClick={()=>setShowForm(true)}><Plus size={17}/> Add event</button>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow"><span className="live-dot"/> COMMUNITY EVENT TRACKER</div>
          <h1>Don&apos;t miss<br/><span>the next admin abuse.</span></h1>
          <p>One calendar for the Roblox events everyone&apos;s talking about. Add events, follow your games, and get reminders.</p>
          <div className="hero-actions"><button className="primary" onClick={()=>setShowForm(true)}><Plus size={17}/> Add an event</button><button className="secondary" onClick={enableNotifications}><Bell size={16}/> Enable notifications</button></div>
        </div>
        <div className="hero-card">
          <div className="hero-card-top"><span>YOUR CALENDAR</span><span className="spark">✳</span></div>
          <div className="hero-date">DEC <strong>05</strong></div>
          <div className="hero-event"><span className="event-dot purple"/> <div><strong>Fisch</strong><small>Admin Abuse · 20:00</small></div><span className="confirmed">Confirmed</span></div>
          <div className="hero-event"><span className="event-dot blue"/> <div><strong>Steal a Brainrot</strong><small>Admin Abuse · Dec 06</small></div><span className="pending">Unconfirmed</span></div>
          <div className="hero-foot"><Clock3 size={14}/> Times shown in your local timezone</div>
        </div>
      </section>

      <div className="stats">
        <div className="stat"><span>UPCOMING EVENTS</span><strong>{visibleEvents.length.toString().padStart(2,"0")}</strong><small>in this calendar</small></div>
        <div className="stat"><span>GAMES TRACKED</span><strong>{new Set(events.map(e=>e.game)).size.toString().padStart(2,"0")}</strong><small>community added</small></div>
        <div className="stat"><span>YOUR FAVORITES</span><strong>{favorites.length.toString().padStart(2,"0")}</strong><small>games followed</small></div>
      </div>

      <section className="workspace" id="calendar">
        <div className="section-heading"><div><div className="eyebrow">PLAN AHEAD</div><h2>Event calendar</h2><p>Browse dates and see what&apos;s coming up.</p></div><button className="secondary compact" onClick={()=>setShowForm(true)}><Plus size={16}/> Submit event</button></div>
        <div className="calendar-layout">
          <div className="calendar-panel">
            <div className="month-bar"><button className="icon-button" aria-label="Previous month" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft/></button><h3>{monthLabel(month)}</h3><button className="icon-button" aria-label="Next month" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight/></button></div>
            <div className="calendar-grid">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><div className="weekday" key={d}>{d}</div>)}{cells.map((day,i)=>{const key=day?iso(new Date(month.getFullYear(),month.getMonth(),day)):"";const count=visibleEvents.filter(e=>e.date===key).length;return <button key={i} disabled={!day} onClick={()=>setSelected(key)} className={`day ${selected===key?"selected":""} ${count?"has-event":""}`}><span>{day||""}</span>{count>0&&<i>{count}</i>}</button>})}</div>
            <div className="calendar-legend"><span><i className="legend-dot"/> Event scheduled</span><span><i className="legend-ring"/> Selected day</span></div>
          </div>
          <aside className="day-panel" id="events">
            <div className="day-panel-head"><div><span className="eyebrow">SELECTED DATE</span><h3>{new Date(`${selected}T12:00:00`).toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"})}</h3></div><button className="icon-button" onClick={()=>setShowForm(true)} aria-label="Add event"><Plus size={18}/></button></div>
            {selectedEvents.length ? selectedEvents.map(event=><article className="event-card" key={event.id}><div className="event-card-line"><span className="event-dot purple"/><span>{event.time}</span><button className={`heart ${favorites.includes(event.game)?"hearted":""}`} aria-label="Toggle favorite" onClick={()=>toggleFavorite(event.game)}><Heart size={16} fill={favorites.includes(event.game)?"currentColor":"none"}/></button></div><h4>{event.game}</h4><p>{event.title}</p><div className="event-meta"><span className={event.confirmed?"confirmed":"pending"}>{event.confirmed?"Community confirmed":"Needs confirmation"}</span></div><small>{event.note}</small></article>) : <div className="empty"><CalendarDays size={25}/><strong>No events on this day</strong><span>Know something&apos;s happening? Add it.</span><button className="text-button" onClick={()=>setShowForm(true)}>Add an event <span>→</span></button></div>}
          </aside>
        </div>
      </section>

      <section className="games-section">
        <div className="section-heading"><div><div className="eyebrow">MAKE IT YOURS</div><h2>Find your games</h2><p>Filter the calendar and favorite the games you follow.</p></div></div>
        <div className="filters"><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search games..."/></label><button className={`filter-button ${onlyFavorites?"filter-on":""}`} onClick={()=>setOnlyFavorites(!onlyFavorites)}><Filter size={16}/> {onlyFavorites?"Showing favorites":"All games"}</button></div>
        <div className="game-chips">{Array.from(new Set(events.map(e=>e.game))).map(game=><button key={game} className={`game-chip ${favorites.includes(game)?"game-fav":""}`} onClick={()=>toggleFavorite(game)}><Gamepad2 size={16}/>{game}<Heart size={14} fill={favorites.includes(game)?"currentColor":"none"}/></button>)}</div>
      </section>

      <footer><a className="brand" href="#"><span className="brand-mark"><CalendarDays size={17}/></span><span>adminabuse<span className="brand-light">.calendar</span></span></a><span>Made for the Roblox community.</span><span className="footer-note"><ShieldCheck size={14}/> Community-submitted schedules</span></footer>

      {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}

      {showForm && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false)}}><form className="modal" onSubmit={addEvent}><div className="modal-head"><div><span className="eyebrow">COMMUNITY SUBMISSION</span><h2>Add an event</h2></div><button type="button" className="icon-button" onClick={()=>setShowForm(false)}><X/></button></div><p className="modal-copy">Share an admin abuse event so other players can plan ahead.</p><label>Game name<input required value={form.game} onChange={e=>setForm({...form,game:e.target.value})} placeholder="e.g. Fisch"/></label><div className="form-row"><label>Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Start time<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label></div><label>Extra details <span className="optional">(optional)</span><textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Where did you hear about it? Any details players should know?"/></label><div className="form-hint">New events start as unconfirmed until other players verify them.</div><button className="primary full" type="submit"><Plus size={17}/> Add to calendar</button></form></div>}

      {showSettings && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowSettings(false)}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">REMINDER SETTINGS</span><h2>Notifications</h2></div><button className="icon-button" onClick={()=>setShowSettings(false)}><X/></button></div><p className="modal-copy">Choose how early you&apos;d like to be reminded before an event.</p><label>Remind me<select value={reminder} onChange={e=>setReminder(e.target.value)}><option value="60">1 hour before</option><option value="30">30 minutes before</option><option value="15">15 minutes before</option><option value="10">10 minutes before</option><option value="5">5 minutes before</option><option value="0">At event time</option></select></label><div className="form-hint">Your preference is ready. Push permission and reliable scheduled reminders will be wired up with the next backend step.</div><button className="primary full" onClick={async()=>{setShowSettings(false);await enableNotifications()}}><Bell size={17}/> Enable browser notifications</button></div></div>}
    </main>
  );
}
