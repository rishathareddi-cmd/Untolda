import { useEffect, useState } from "react";

const API = "http://localhost:4000/api";
type Story = {
  id: string; title: string; content: string; category: string;
  authorLabel?: string; createdAt: string; responseCount?: number;
};
const categories = ["Education","Friendship","Family","Career","Personal growth","Memories","Challenges","Achievements","Life lessons","Hope and inspiration"];

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options, credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

export default function App() {
  const [user, setUser] = useState<{displayName:string}|null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [view, setView] = useState<"explore"|"write"|"account">("explore");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [authMode, setAuthMode] = useState<"login"|"register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [adult, setAdult] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [identityMode, setIdentityMode] = useState("ANONYMOUS");

  async function load() {
    try { const data = await request("/stories"); setStories(data.stories); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load stories."); }
  }
  useEffect(() => {
    load();
    request("/auth/me").then(d => setUser(d.user)).catch(() => setUser(null));
  }, []);

  async function authenticate(e: React.FormEvent) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      const path = authMode === "register" ? "/auth/register" : "/auth/login";
      const body = authMode === "register"
        ? { email, password, displayName, confirmsAdult: adult }
        : { email, password };
      const data = await request(path, { method: "POST", body: JSON.stringify(body) });
      setUser(data.user); setPassword(""); setNotice("You're signed in.");
    } catch (e) { setError(e instanceof Error ? e.message : "Authentication failed."); }
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      await request("/stories", { method: "POST", body: JSON.stringify({
        title, content, category, identityMode, visibility: "PUBLIC"
      })});
      setTitle(""); setContent(""); setNotice("Your story has been published."); setView("explore"); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not publish story."); }
  }

  async function respond(id: string, kind: string) {
    try { await request(`/stories/${id}/responses`, { method: "POST", body: JSON.stringify({ kind }) }); setNotice("Your supportive response was saved."); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save response."); }
  }

  async function logout() {
    try { await request("/auth/logout", { method: "POST" }); setUser(null); setNotice("You have signed out."); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not sign out."); }
  }

  return <main className="shell">
    <header className="topbar">
      <button className="brand" onClick={() => setView("explore")}>Human Stories<span>Every story deserves a voice.</span></button>
      <nav>
        <button onClick={() => setView("explore")}>Explore</button>
        {user && <button onClick={() => setView("write")}>Share a story</button>}
        {user && <button onClick={() => setView("account")}>Account</button>}
      </nav>
    </header>

    <section className="hero">
      <p className="eyebrow">A quieter kind of social space</p>
      <h1>Real lives. Honest stories.<br/><em>More understanding.</em></h1>
      <p>Read experiences, share your own, and respond with kindness. Your identity is your choice.</p>
    </section>

    {(error || notice) && <div className={error ? "alert error" : "alert"}>{error || notice}<button onClick={() => {setError("");setNotice("");}}>×</button></div>}

    {!user ? <section className="panel auth">
      <h2>{authMode === "register" ? "Join the community" : "Welcome back"}</h2>
      <p className="muted">This community is for adults aged 18 and above.</p>
      <form onSubmit={authenticate}>
        {authMode === "register" && <label>Display name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} required minLength={2} maxLength={30}/></label>}
        <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={authMode === "register" ? 12 : 1} maxLength={128}/></label>
        {authMode === "register" && <label className="check"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} required/> I confirm that I am 18 years of age or older.</label>}
        <button className="primary" type="submit">{authMode === "register" ? "Create account" : "Sign in"}</button>
      </form>
      <button className="textbutton" onClick={()=>setAuthMode(authMode==="register"?"login":"register")}>
        {authMode === "register" ? "Already have an account? Sign in" : "New here? Create an account"}
      </button>
    </section> : <>
      {view === "explore" && <section>
        <div className="sectionhead"><div><p className="eyebrow">Community library</p><h2>Stories from real life</h2></div><span className="muted">{stories.length} stories</span></div>
        <div className="stories">
          {stories.map(s => <article className="story" key={s.id}>
            <div className="storymeta"><span>{s.category}</span><span>{s.authorLabel}</span></div>
            <h3>{s.title}</h3><p>{s.content}</p>
            <div className="storyfoot">
              <span className="muted">{new Date(s.createdAt).toLocaleDateString()}</span>
              <div className="responses">
                <button onClick={()=>respond(s.id,"UNDERSTAND")}>I understand</button>
                <button onClick={()=>respond(s.id,"LEARNED")}>I learned</button>
                <button onClick={()=>respond(s.id,"SUPPORT")}>Sending support</button>
                <button onClick={()=>respond(s.id,"THANKS")}>Thank you</button>
              </div>
            </div>
          </article>)}
          {stories.length===0 && <div className="empty">No public stories yet. You can be the first to share one.</div>}
        </div>
      </section>}

      {view === "write" && <section className="panel">
        <p className="eyebrow">Your experience matters</p><h2>Share a story</h2>
        <form onSubmit={publish}>
          <label>Story title<input value={title} onChange={e=>setTitle(e.target.value)} required minLength={3} maxLength={120}/></label>
          <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
          <label>Your story<textarea value={content} onChange={e=>setContent(e.target.value)} required minLength={20} maxLength={10000} rows={9}/></label>
          <label>How should your identity appear?
            <select value={identityMode} onChange={e=>setIdentityMode(e.target.value)}>
              <option value="ANONYMOUS">Anonymous</option><option value="DISPLAY_NAME">My display name</option>
            </select>
          </label>
          <div className="privacy-note"><strong>Privacy reminder</strong><br/>Avoid including names, addresses, phone numbers or details that could identify you or another person. Public stories can be read by anyone.</div>
          <button className="primary" type="submit">Publish story</button>
        </form>
      </section>}

      {view === "account" && <section className="panel">
        <p className="eyebrow">Account</p><h2>Hello, {user.displayName}</h2>
        <p className="muted">Your email and internal account identifier are never displayed on public story cards.</p>
        <button className="primary" onClick={logout}>Sign out</button>
      </section>}
    </>}
    <footer><p>Human Stories · A community built around respect and privacy.</p><p>18+ only · No direct messages · No photo or video uploads</p></footer>
  </main>;
}
