import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, Check, CheckCheck, Fingerprint, KeyRound, Search, Mic, Plus, Shield, Users, MessageSquare,
  Globe, Settings, Wifi, Info, Nfc, Lock, Phone, Video, MoreVertical, Play, FileText, Send, MicOff,
  SwitchCamera, PhoneOff, Activity, AlignRight, AlertTriangle, ShieldCheck, Atom, ScanLine, BadgeCheck, User,
} from "lucide-react";

type Screen = "onboarding" | "contacts" | "pair" | "chat" | "call" | "security";
type Contact = { id: string; name: string; time: string; unread: number; route: "Direct P2P" | "Blind Relay" | "Last active"; hue: number };

type Bridge = { [k: string]: ((...a: unknown[]) => unknown) | undefined };
function bridge(method: string, ...args: unknown[]) {
  if (typeof window === "undefined") return;
  const b = (window as unknown as { PqcBridge?: Bridge }).PqcBridge;
  try { b?.[method]?.(...args); } catch { /* simulated locally */ }
}

const initialContacts: Contact[] = [
  { id: "bob", name: "Bob [PQC-01]", time: "10:35 AM", unread: 2, route: "Direct P2P", hue: 200 },
  { id: "charlie", name: "Charlie_Mesh", time: "Yesterday", unread: 0, route: "Blind Relay", hue: 150 },
  { id: "diana", name: "Diana_PQC", time: "Monday", unread: 0, route: "Last active", hue: 300 },
];

function Avatar({ name, hue, size = 48, online = true }: { name: string; hue: number; size?: number; online?: boolean }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="flex h-full w-full items-center justify-center rounded-full border border-border font-semibold text-foreground"
        style={{ background: `linear-gradient(135deg, oklch(0.45 0.12 ${hue}), oklch(0.2 0.05 ${hue}))`, fontSize: size * 0.38 }}>
        {name.charAt(0)}
      </div>
      {online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background bg-neon" />}
    </div>
  );
}

function Pill({ children, tone = "neon" }: { children: React.ReactNode; tone?: "neon" | "info" | "cyan" }) {
  const c = tone === "neon" ? "border-neon/50 bg-neon/10 text-neon" : tone === "cyan" ? "border-cyan/50 bg-cyan/10 text-cyan" : "border-info/60 bg-info/15 text-info";
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${c}`}>{children}</span>;
}

function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 pb-3 pt-5">
      {onBack && <button aria-label="Back" onClick={onBack} className="text-foreground"><ArrowLeft size={22} /></button>}
      <h1 className="min-w-0 flex-1 truncate text-xl font-semibold">{title}</h1>
      {right}
    </div>
  );
}

function Tabs({ tabs, value, onChange }: { tabs: string[]; value: string; onChange: (t: string) => void }) {
  return (
    <div className="flex border-b border-border" role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={value === t} onClick={() => onChange(t)}
          className={`flex-1 border-b-2 py-3 text-sm font-medium transition-colors ${value === t ? "border-neon text-neon" : "border-transparent text-muted-foreground"}`}>
          {t}
        </button>
      ))}
    </div>
  );
}

/* ---------- 1. Onboarding ---------- */
function Onboarding({ onDone }: { onDone: (name: string) => void }) {
  const [name, setName] = useState("Alice_PQC");
  const [busy, setBusy] = useState(false);
  const go = () => {
    setBusy(true);
    bridge("generateIdentity", name);
    setTimeout(() => onDone(name), 900);
  };
  return (
    <div className="flex h-full flex-col px-6 pb-8 pt-12">
      <div className="flex flex-col items-center text-center">
        <Atom size={84} className="text-neon drop-shadow-[0_0_18px_var(--neon)]" strokeWidth={1.4} />
        <h1 className="mt-5 text-4xl font-bold tracking-tight">BitChat PQC</h1>
        <p className="mt-2 text-sm text-muted-foreground">Server-Free • Post-Quantum • TDM</p>
      </div>
      <div className="mt-8 rounded-2xl border border-border bg-card p-5">
        <label htmlFor="dn" className="text-xs font-semibold uppercase tracking-wider text-neon">Display name</label>
        <div className="mt-2 flex items-center rounded-lg border border-border bg-background px-3">
          <input id="dn" value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 bg-transparent py-3 text-base outline-hidden" />
          {name.trim().length > 1 && <Check size={18} className="text-neon" />}
        </div>
        <div className="my-5 h-px bg-border" />
        <div className="flex flex-col items-center">
          <div className={`relative flex h-28 w-28 items-center justify-center rounded-full bg-neon/10 glow-neon ${busy ? "animate-pulse" : ""}`}>
            <Fingerprint size={60} className="text-neon" strokeWidth={1.3} />
            <ScanLine size={112} className="absolute text-neon/40" strokeWidth={0.6} />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Biometric Authentication Required</p>
        </div>
      </div>
      <div className="mt-auto">
        <button onClick={go} disabled={busy || name.trim().length < 2}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-primary-foreground glow-neon transition-opacity disabled:opacity-60">
          <KeyRound size={18} /> {busy ? "Generating keys…" : "Generate ML-DSA-65 Identity & Lock"}
        </button>
        <p className="mt-3 text-center text-xs text-muted-foreground">Quantum-resistant key generation happens entirely on-device.</p>
      </div>
    </div>
  );
}

/* ---------- 2. Contacts ---------- */
function Contacts({ contacts, epoch, onOpen, onPair, onSecurity }: { contacts: Contact[]; epoch: number; onOpen: (c: Contact) => void; onPair: () => void; onSecurity: () => void }) {
  const [tab, setTab] = useState("Contacts");
  const [q, setQ] = useState("");
  const list = contacts.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="relative flex h-full flex-col">
      <Header title="Contacts" right={<>
        <button aria-label="Security & TDM Diagnostics" onClick={onSecurity} className="text-neon"><Shield size={22} /></button>
        <button aria-label="More" className="text-muted-foreground"><MoreVertical size={22} /></button>
      </>} />
      <div className="px-4"><Pill><Wifi size={13} /> Wi-Fi Aware + DHT Ready</Pill></div>
      <div className="mx-4 mt-3 flex items-center gap-2 rounded-full border border-border bg-card px-4">
        <Search size={18} className="text-muted-foreground" />
        <input aria-label="Search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 bg-transparent py-2.5 outline-hidden placeholder:text-muted-foreground" />
        <Mic size={18} className="text-muted-foreground" />
      </div>
      <div className="mt-3"><Tabs tabs={["Contacts", "Nearby Mesh"]} value={tab} onChange={setTab} /></div>
      <div className="flex-1 overflow-y-auto">
        {tab === "Contacts" ? list.map((c) => (
          <button key={c.id} onClick={() => onOpen(c)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-card">
            <Avatar name={c.name} hue={c.hue} />
            <div className="min-w-0 flex-1 border-b border-border pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{c.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{c.time}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm text-muted-foreground">Epoch #{20796 + epoch} • Blind Token</span>
                {c.unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-neon px-1.5 text-xs font-bold text-primary-foreground">{c.unread}</span>}
              </div>
              <span className={`text-xs ${c.route === "Direct P2P" ? "text-neon" : c.route === "Blind Relay" ? "text-info" : "text-muted-foreground"}`}>{c.route}</span>
            </div>
          </button>
        )) : (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-cyan/30">
              <div className="absolute h-28 w-28 rounded-full border border-cyan/30" />
              <div className="absolute h-14 w-14 animate-ping rounded-full bg-cyan/20" />
              <Wifi className="text-cyan" />
            </div>
            <p className="mt-6 font-medium">Scanning mesh radar…</p>
            <p className="mt-1 text-sm text-muted-foreground">Peers broadcasting blinded tokens on Wi-Fi Aware will appear here.</p>
          </div>
        )}
      </div>
      <button aria-label="Pair contact" onClick={onPair} className="absolute bottom-20 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground glow-neon"><Plus size={26} /></button>
      <nav className="grid grid-cols-4 border-t border-border bg-surface py-2 text-xs">
        {[[Users, "Contacts"], [MessageSquare, "Messages"], [Globe, "Network"], [Settings, "Settings"]].map(([I, l], i) => {
          const Icon = I as typeof Users;
          return <div key={l as string} className={`flex flex-col items-center gap-1 ${i === 0 ? "text-neon" : "text-muted-foreground"}`}><Icon size={20} />{l as string}</div>;
        })}
      </nav>
    </div>
  );
}

/* ---------- 3. Pair ---------- */
function FakeQR({ seed }: { seed: string }) {
  const n = 25; const cells: boolean[] = [];
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = 0; i < n * n; i++) { h = (h * 1103515245 + 12345) >>> 0; cells.push(((h >> 16) & 1) === 1); }
  const finder = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx = 0, fy = 0]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const finderOn = (x: number, y: number) => {
    for (const [fx = 0, fy = 0] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const dx = x - fx, dy = y - fy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    }
    return false;
  };
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="h-full w-full" shapeRendering="crispEdges">
      <rect width={n} height={n} fill="var(--foreground)" />
      {cells.map((on, i) => { const x = i % n, y = Math.floor(i / n); const c = finder(x, y) ? finderOn(x, y) : on && !(x > 9 && x < 15 && y > 9 && y < 15);
        return c ? <rect key={i} x={x} y={y} width={1} height={1} fill="var(--background)" /> : null; })}
      <rect x={10} y={10} width={5} height={5} rx={1} fill="var(--background)" />
      <circle cx={12.5} cy={12.5} r={1.4} fill="none" stroke="var(--neon)" strokeWidth={0.4} />
    </svg>
  );
}

function Pair({ fingerprint, onBack, onAdd }: { fingerprint: string; onBack: () => void; onAdd: () => void }) {
  const [tab, setTab] = useState("Show My QR");
  const [privacy, setPrivacy] = useState(true);
  return (
    <div className="flex h-full flex-col">
      <Header title="Pair Contact" onBack={onBack} right={<Info size={22} className="text-muted-foreground" />} />
      <Tabs tabs={["Show My QR", "Scan Peer QR"]} value={tab} onChange={setTab} />
      <div className="flex flex-1 flex-col items-center overflow-y-auto px-6 py-6">
        {tab === "Show My QR" ? (
          <div className="w-full rounded-2xl border-2 border-cyan/70 bg-card p-6 glow-cyan">
            <div className="mx-auto aspect-square w-52 rounded-lg bg-foreground p-2"><FakeQR seed={fingerprint} /></div>
            <p className="mt-5 text-center text-sm text-muted-foreground">Peer Identity Verification Key:</p>
            <p className="mt-1 text-center font-mono text-lg font-semibold tracking-wider">{fingerprint.match(/.{4}/g)?.join(" ")}</p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center">
            <div className="relative flex aspect-square w-full items-center justify-center rounded-2xl border-2 border-dashed border-neon/60 bg-card">
              <ScanLine size={120} className="text-neon/70" strokeWidth={1} />
              <div className="absolute inset-x-8 top-1/2 h-0.5 animate-pulse bg-neon glow-neon" />
            </div>
            <p className="mt-4 text-center text-sm text-muted-foreground">Point your camera at a peer's BitChat QR code.</p>
            <button onClick={onAdd} className="mt-4 w-full rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground glow-neon">Test Pair Demo Contact</button>
          </div>
        )}
        <div className="mt-6"><Pill><Nfc size={14} /> NFC Tap Ready</Pill></div>
        <label className="mt-6 flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <Lock size={22} className="text-neon" />
          <div className="min-w-0 flex-1"><p className="font-medium">Privacy Mode</p><p className="text-sm text-muted-foreground">(1200B Pad + Blind Relay)</p></div>
          <button role="switch" aria-checked={privacy} aria-label="Privacy Mode" onClick={() => { setPrivacy(!privacy); bridge("setPrivacyMode", !privacy); }}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${privacy ? "bg-neon" : "bg-muted"}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-foreground transition-all ${privacy ? "left-6" : "left-1"}`} />
          </button>
        </label>
        <p className="mt-4 text-center text-xs text-muted-foreground">Scan peer's QR code or bring devices together to establish local PQC handshake.</p>
      </div>
    </div>
  );
}

/* ---------- 4. Chat ---------- */
type Msg = { id: number; out: boolean; kind: "text" | "voice" | "file"; text?: string; time: string };
const seedMsgs: Msg[] = [
  { id: 1, out: false, kind: "text", text: "Connection established. Ephemeral post-quantum handshake verified.", time: "14:22" },
  { id: 2, out: true, kind: "voice", time: "14:22" },
  { id: 3, out: true, kind: "file", time: "14:23" },
  { id: 4, out: true, kind: "text", text: "Document uploaded securely. Key rotated successfully.", time: "14:23" },
  { id: 5, out: false, kind: "text", text: "Acknowledged. Slot 3 verification active.", time: "14:24" },
];
const bars = [4, 8, 12, 6, 14, 10, 16, 7, 12, 5, 9, 15, 8, 4, 11, 6, 13, 9, 5, 12, 7, 10, 4];

function Chat({ contact, onBack, onCall }: { contact: Contact; onBack: () => void; onCall: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>(seedMsgs);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  const send = () => {
    if (!draft.trim()) return;
    const d = new Date();
    setMsgs([...msgs, { id: Date.now(), out: true, kind: "text", text: draft.trim(), time: `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` }]);
    bridge("sendMessage", contact.id, draft.trim());
    setDraft("");
  };
  return (
    <div className="flex h-full flex-col doodle-bg">
      <div className="flex items-center gap-3 bg-surface px-3 py-3">
        <button aria-label="Back" onClick={onBack}><ArrowLeft size={22} /></button>
        <Avatar name={contact.name} hue={contact.hue} size={40} online={false} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate font-semibold">{contact.name} <BadgeCheck size={16} className="shrink-0 text-neon" /></p>
          <p className="truncate text-xs text-muted-foreground">ML-KEM-768 • Slot 3 Verified</p>
        </div>
        <button aria-label="Voice call" onClick={onCall}><Phone size={20} /></button>
        <button aria-label="Video call" onClick={onCall}><Video size={22} /></button>
        <MoreVertical size={20} className="text-muted-foreground" />
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.out ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${m.out ? "rounded-tr-sm bg-bubble-out" : "rounded-tl-sm bg-bubble-in"}`}>
              {m.kind === "text" && <p className="text-[15px] leading-snug">{m.text}</p>}
              {m.kind === "voice" && <div className="flex items-center gap-2"><Play size={20} className="fill-neon text-neon" />
                <div className="flex h-5 items-center gap-0.5">{bars.map((b, i) => <span key={i} className="w-0.5 rounded-full bg-foreground/80" style={{ height: b }} />)}</div>
                <span className="ml-1 text-sm">0:24</span></div>}
              {m.kind === "file" && <div className="w-56">
                <div className="flex items-center gap-3"><div className="flex h-10 w-9 items-center justify-center rounded bg-foreground/15"><FileText size={18} /></div>
                  <div className="min-w-0"><p className="truncate text-sm font-medium">PQC_Protocol_Specs.pdf</p><p className="text-xs text-muted-foreground">4.2 MB</p></div></div>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-background/40 px-2 py-0.5 text-xs text-neon"><ShieldCheck size={12} /> SHA-256 Verified</span>
              </div>}
              <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted-foreground">{m.time}{m.out && <CheckCheck size={14} className="text-cyan" />}</div>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="flex items-center gap-2 bg-surface px-3 py-3">
        <Plus size={22} className="text-muted-foreground" />
        <div className="flex min-w-0 flex-1 items-center rounded-full bg-card px-4">
          <input aria-label="Message" placeholder="Message (PQC Encrypted)…" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
            className="min-w-0 flex-1 bg-transparent py-2.5 outline-hidden placeholder:text-muted-foreground" />
          <Mic size={18} className="text-muted-foreground" />
        </div>
        <button aria-label="Send" onClick={send} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Send size={18} /></button>
      </div>
    </div>
  );
}

/* ---------- 5. Call ---------- */
function Call({ contact, epoch, onEnd }: { contact: Contact; epoch: number; onEnd: () => void }) {
  const [secs, setSecs] = useState(0);
  const [muted, setMuted] = useState(false);
  const [front, setFront] = useState(true);
  const [pad, setPad] = useState(true);
  useEffect(() => { const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const ctl = "flex h-14 items-center justify-center rounded-full transition-colors";
  return (
    <div className="flex h-full flex-col bg-background px-4 pb-6 pt-5">
      <div className="flex flex-col items-center gap-2">
        <Pill>ML-KEM-768 + ML-DSA-65 • Epoch {epoch} • Direct P2P</Pill>
        <Pill tone="info"><ShieldCheck size={13} /> Slot 3 Identity Verified</Pill>
      </div>
      <div className="relative mt-4 flex-1 overflow-hidden rounded-3xl border border-border"
        style={{ background: `radial-gradient(circle at 50% 45%, oklch(0.35 0.08 ${contact.hue}), oklch(0.08 0.01 240) 75%)` }}>
        <div className="absolute inset-x-0 top-5 text-center"><p className="text-2xl font-semibold">{contact.name.split(/[ _[]/)[0]}</p>
          <p className="text-sm text-muted-foreground">{String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}</p></div>
        <div className="absolute inset-0 flex items-center justify-center"><Avatar name={contact.name} hue={contact.hue} size={140} online={false} /></div>
        <div className="absolute right-3 top-3 flex h-28 w-20 flex-col items-center justify-center rounded-xl border border-border bg-card">
          <User size={30} className="text-muted-foreground" /><span className="mt-1 text-[10px] text-muted-foreground">{front ? "Front" : "Rear"}</span>
        </div>
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full bg-background/70 p-2 backdrop-blur-md">
          <button aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted(!muted)} className={`${ctl} w-14 ${muted ? "bg-foreground text-background" : "bg-secondary"}`}>{muted ? <MicOff size={22} /> : <Mic size={22} />}</button>
          <button aria-label="Flip camera" onClick={() => setFront(!front)} className={`${ctl} w-14 bg-secondary`}><SwitchCamera size={22} /></button>
          <button aria-pressed={pad} onClick={() => { setPad(!pad); bridge("setPadding", !pad); }} className={`${ctl} px-4 text-sm font-semibold ${pad ? "bg-neon/20 text-neon" : "bg-secondary text-muted-foreground"}`}>1200B Pad</button>
          <button aria-label="End call" onClick={onEnd} className={`${ctl} w-14 bg-destructive text-destructive-foreground`}><PhoneOff size={22} /></button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. Security ---------- */
function Security({ epoch, onRekey, onBack, onWipe }: { epoch: number; onRekey: () => void; onBack: () => void; onWipe: () => void }) {
  const [taps, setTaps] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tap = () => {
    const n = taps + 1;
    if (timer.current) clearTimeout(timer.current);
    if (n >= 3) { setTaps(0); bridge("emergencyWipe"); onWipe(); return; }
    setTaps(n);
    timer.current = setTimeout(() => setTaps(0), 800);
  };
  const card = "rounded-2xl border border-border bg-card p-4";
  return (
    <div className="flex h-full flex-col">
      <Header title="Security & TDM Diagnostics" onBack={onBack} right={<Info size={22} className="text-muted-foreground" />} />
      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        <div className={card}><p className="text-sm font-medium">TDM Cadence</p>
          <div className="flex items-center justify-between"><p className="text-2xl font-bold">33.3 ms (30 fps)</p><Activity className="text-neon" /></div>
          <p className="text-xs text-muted-foreground">Status: Nominal • Jitter: 1.2ms</p></div>
        <div className={card}><p className="text-sm font-medium">FEC Recovery</p>
          <div className="flex items-center justify-between"><p className="text-2xl font-bold">25 chunks (12% loss)</p><AlignRight className="text-muted-foreground" /></div>
          <div className="mt-2 h-1.5 rounded-full bg-muted"><div className="h-full w-[22%] rounded-full bg-neon" /></div>
          <p className="mt-2 text-xs text-muted-foreground">Forward Error Correction: Active</p></div>
        <div className={card}><p className="text-sm font-medium">BlindRendezvous Rotation</p>
          <div className="flex items-center justify-between"><p className="text-2xl font-bold">14h 22m</p><span className="h-3 w-3 rounded-full bg-cyan glow-cyan" /></div>
          <p className="text-xs text-muted-foreground">Next epoch rotation: 01:38:12</p></div>
        <div className={card}><p className="text-sm font-medium">KeyEpoch {epoch}</p>
          <span className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">Active: ML-KEM-768</span>
          <button onClick={onRekey} className="mt-3 w-full rounded-xl border-2 border-cyan py-2.5 font-semibold text-foreground glow-cyan">Force Slot 4 Rekey</button></div>
      </div>
      <div className="border-t border-border px-4 py-4">
        <button onClick={tap} className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-destructive bg-destructive/10 py-3 font-semibold">
          <AlertTriangle size={18} className="text-destructive" /> Emergency Wipe (Triple-Tap){taps > 0 ? ` ${taps}/3` : ""}
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">Zeroize all keys and session data immediately</p>
      </div>
    </div>
  );
}

/* ---------- App ---------- */
export function BitChat() {
  const [screen, setScreen] = useState<Screen>("onboarding");
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [active, setActive] = useState<Contact>(initialContacts[0] as Contact);
  const [epoch, setEpoch] = useState(1);
  const [fingerprint, setFingerprint] = useState("4F1AC93E07B27A2E");

  const onboard = (name: string) => {
    const hex = Array.from(name + "pqc").map((c, i) => ((c.charCodeAt(0) * (i + 7)) % 16).toString(16)).join("").toUpperCase().padEnd(16, "A").slice(0, 16);
    setFingerprint(hex);
    setScreen("contacts");
  };
  const addDemo = () => {
    const n = contacts.length - 2;
    setContacts([{ id: `demo-${Date.now()}`, name: `Eve_Demo${n}`, time: "Now", unread: 1, route: "Direct P2P", hue: 40 + n * 50 }, ...contacts]);
    bridge("pairContact");
    setScreen("contacts");
  };
  const wipe = () => { setContacts(initialContacts); setEpoch(1); setScreen("onboarding"); };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto h-screen max-w-md overflow-hidden border-x border-border bg-background text-foreground">
        {screen === "onboarding" && <Onboarding onDone={onboard} />}
        {screen === "contacts" && <Contacts contacts={contacts} epoch={epoch} onPair={() => setScreen("pair")} onSecurity={() => setScreen("security")}
          onOpen={(c) => { setActive(c); setContacts(contacts.map((x) => x.id === c.id ? { ...x, unread: 0 } : x)); setScreen("chat"); }} />}
        {screen === "pair" && <Pair fingerprint={fingerprint} onBack={() => setScreen("contacts")} onAdd={addDemo} />}
        {screen === "chat" && <Chat contact={active} onBack={() => setScreen("contacts")} onCall={() => setScreen("call")} />}
        {screen === "call" && <Call contact={active} epoch={epoch} onEnd={() => setScreen("chat")} />}
        {screen === "security" && <Security epoch={epoch} onBack={() => setScreen("contacts")} onWipe={wipe}
          onRekey={() => { setEpoch((e) => e + 1); bridge("forceRekey"); }} />}
      </div>
    </div>
  );
}
