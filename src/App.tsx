import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, ArrowUpRight, Bell, BookOpen, Check, ChevronDown, CircleDollarSign, ExternalLink, FileCheck, Filter, Globe2, LayoutDashboard, LogOut, Menu, Newspaper, Plus, Search, Send, ShieldCheck, Signal, Target, TrendingUp, Users, Wallet, X, Zap } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { backendReady, supabase, FINANCIAL_NEWS_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase';
import Landing from './Landing';

type Tab = 'Overview' | 'Journal' | 'Signals' | 'Market News' | 'Membership' | 'Admin Panel';
type Trade = { id: string; symbol: string; side: string; entry: number; exit: number | null; result: number | null; traded_at: string; notes: string | null; stop_loss?: number | null; take_profit?: number | null; lot_size?: number | null; risk_percent?: number | null };
type SignalItem = { id: string; signal_code: string; symbol: string; side: string; entry: string; stop_loss: string; take_profit: string; risk_text: string; explanation: string | null; status: string; created_at: string };
type NewsItem = { title: string; source: string; url: string; publishedAt?: string; category?: string };
type CalendarEvent = { id: string; ts: number; time: string; currency: string; impact: string; title: string; forecast: string; previous: string; actual: string; status?: string; confidence?: string; url?: string };
type RequestRow = { id: string; user_id: string; proof_path?: string | null; trading_account?: string; registered_email?: string; deposit_usd?: number; utr_reference?: string; amount_inr?: number; method?: string; status: string; created_at: string; profiles?: { email: string | null; display_name: string | null } | null };
const chart = [{ day: 'Mon', p: 320 }, { day: 'Tue', p: 480 }, { day: 'Wed', p: 410 }, { day: 'Thu', p: 690 }, { day: 'Fri', p: 610 }, { day: 'Sat', p: 790 }, { day: 'Sun', p: 940 }];
const UPI = 'mdrasheikh23@oksbi';
const KASPER_URL = 'https://client.kasperfx.com/client/register/6a4da0a71f71a';

function App() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [mobile, setMobile] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authBusy, setAuthBusy] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [signals, setSignals] = useState<SignalItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState('');
  const [deskUpdated, setDeskUpdated] = useState('');
  const [verificationRows, setVerificationRows] = useState<RequestRow[]>([]);
  const [paymentRows, setPaymentRows] = useState<RequestRow[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [memberships, setMemberships] = useState<any[]>([]);
  const [modal, setModal] = useState<'trade' | 'signal' | ''>('');
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');
  const [membershipStatus, setMembershipStatus] = useState('No active membership');
  const [verificationStatus, setVerificationStatus] = useState('Not submitted');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState('');

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3200); };
  const isAdmin = profile?.role === 'admin';

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }: any) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event: string, next: any) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const loadWorkspace = useCallback(async () => {
    if (!supabase || !session?.user) return;
    setLoading(true);
    const uid = session.user.id;
    const [p, t, s, m, v, pay] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('journal_trades').select('*').eq('user_id', uid).order('traded_at', { ascending: false }).limit(200),
      supabase.from('trading_signals').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('memberships').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(5),
      supabase.from('verification_requests').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(1),
      supabase.from('payment_submissions').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(1),
    ]);
    if (p.error) notify(`Profile: ${p.error.message}`); else setProfile(p.data);
    if (t.error) notify(`Journal: ${t.error.message}`); else setTrades(t.data || []);
    if (s.error) notify(`Signals: ${s.error.message}`); else setSignals(s.data || []);
    setMemberships(m.data || []);
    setMembershipStatus(m.data?.find((x: any) => x.status === 'active') ? 'Active' : (m.data?.[0]?.status || 'No active membership').replace(/_/g, ' '));
    setVerificationStatus(v.data?.[0]?.status?.replace(/_/g, ' ') || pay.data?.[0]?.status?.replace(/_/g, ' ') || 'Not submitted');
    setLoading(false);
  }, [session]);

  const loadAdmin = useCallback(async () => {
    if (!supabase || !isAdmin) return;
    const [v, p, u, m] = await Promise.all([
      supabase.from('verification_requests').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('payment_submissions').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('profiles').select('id,email,display_name,role,created_at').order('created_at', { ascending: false }).limit(200),
      supabase.from('memberships').select('*').order('created_at', { ascending: false }).limit(200),
    ]);
    if (v.error || p.error || u.error || m.error) notify('Some admin records could not be loaded. Check database policies.');
    const profileMap = new Map((u.data || []).map((x: any) => [x.id, x]));
    setVerificationRows((v.data || []).map((x: any) => ({ ...x, profiles: profileMap.get(x.user_id) || null })));
    setPaymentRows((p.data || []).map((x: any) => ({ ...x, profiles: profileMap.get(x.user_id) || null })));
    setMembers(u.data || []); setMemberships(m.data || []);
  }, [isAdmin]);

  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);
  useEffect(() => { loadAdmin(); }, [loadAdmin]);
  const loadMarketDesk = useCallback(async () => {
    if (!FINANCIAL_NEWS_URL) return;
    setNewsLoading(true); setNewsError('');
    try {
      const response = await fetch(FINANCIAL_NEWS_URL, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY || '' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`Market data request failed (${response.status})`);
      const data = await response.json();
      setNews(Array.isArray(data.articles) ? data.articles.filter((a: any) => a.title && a.url) : []);
      setCalendar(Array.isArray(data.calendar) ? data.calendar.filter((e: any) => e.title && e.ts) : []);
      setDeskUpdated(data.fetchedAt || new Date().toISOString());
      const issues = [...(Array.isArray(data.errors) ? data.errors : []), ...(data.calendarError ? [data.calendarError] : [])];
      setNewsError(issues.length ? 'Some sources are temporarily unavailable. Available data is still shown.' : '');
    } catch (error) { setNewsError(error instanceof Error ? error.message : 'Unable to load market data.'); }
    finally { setNewsLoading(false); }
  }, []);
  useEffect(() => { loadMarketDesk(); }, [loadMarketDesk]);

  const authenticate = async (e: FormEvent) => {
    e.preventDefault(); if (!supabase) return notify('Supabase configuration is missing.');
    setAuthBusy(true);
    const result = authMode === 'signup'
      ? await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword, options: { data: { display_name: displayName.trim() } } })
      : await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
    setAuthBusy(false);
    if (result.error) return notify(result.error.message);
    if (authMode === 'signup' && !result.data.session) notify('Account created. Check your email to confirm, then sign in.');
    else notify(authMode === 'signup' ? 'Account created.' : 'Signed in successfully.');
  };
  const signOut = async () => { await supabase?.auth.signOut(); setProfile(null); setSession(null); setTab('Overview'); };

  const addTrade = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!supabase || !session?.user) return;
    const f = new FormData(e.currentTarget);
    const payload = { user_id: session.user.id, symbol: String(f.get('symbol')).toUpperCase(), side: String(f.get('side')), entry: Number(f.get('entry')), exit: f.get('exit') ? Number(f.get('exit')) : null, result: f.get('result') ? Number(f.get('result')) : null, stop_loss: f.get('sl') ? Number(f.get('sl')) : null, take_profit: f.get('tp') ? Number(f.get('tp')) : null, lot_size: f.get('lots') ? Number(f.get('lots')) : null, risk_percent: f.get('risk') ? Number(f.get('risk')) : null, notes: String(f.get('note') || '') };
    const { error } = await supabase.from('journal_trades').insert(payload);
    if (error) return notify(error.message);
    setModal(''); await loadWorkspace(); notify('Trade saved to your journal.');
  };

  const addSignal = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!supabase || !session?.user || !isAdmin) return notify('Administrator access required.');
    const f = new FormData(e.currentTarget);
    const code = `101-${Date.now().toString().slice(-8)}`;
    const payload = { created_by: session.user.id, signal_code: code, symbol: String(f.get('symbol')).toUpperCase(), side: String(f.get('side')), entry: String(f.get('entry')), stop_loss: String(f.get('sl')), take_profit: String(f.get('tp')), risk_text: String(f.get('risk')), explanation: String(f.get('explanation') || ''), status: 'draft' };
    const { data, error } = await supabase.from('trading_signals').insert(payload).select().single();
    if (error) return notify(error.message);
    await supabase.from('signal_audit').insert({ signal_id: data.id, actor_id: session.user.id, action: 'created', after_state: data });
    setModal(''); await loadWorkspace(); notify('Signal draft saved.');
  };

  const publishSignal = async (signal: SignalItem) => {
    if (!supabase || !isAdmin) return;
    const { data, error } = await supabase.from('trading_signals').update({ status: 'published', published_at: new Date().toISOString() }).eq('id', signal.id).select().single();
    if (error) return notify(error.message);
    await supabase.from('signal_audit').insert({ signal_id: signal.id, actor_id: session.user.id, action: 'published', before_state: signal, after_state: data });
    await supabase.from('admin_audit').insert({ actor_id: session.user.id, action: 'published_signal', entity_type: 'trading_signal', entity_id: signal.id, after_state: data });
    await loadWorkspace(); notify('Signal published to members.');
  };

  const uploadProof = async (file: File | null, bucket: string) => {
    if (!file || !supabase || !session?.user) return null;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${session.user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
    if (error) throw error;
    return path;
  };
  const submitPayment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!supabase || !session?.user) return;
    const f = new FormData(e.currentTarget);
    try {
      const proof = await uploadProof(f.get('proof') as File, 'verification-proofs');
      const { error } = await supabase.from('payment_submissions').insert({ user_id: session.user.id, utr_reference: String(f.get('utr')).trim(), proof_path: proof });
      if (error) throw error;
      await loadWorkspace(); notify('Payment submitted for manual review.'); (e.target as HTMLFormElement).reset();
    } catch (err: any) { notify(err.message || 'Payment submission failed.'); }
  };
  const submitKasper = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!supabase || !session?.user) return;
    const f = new FormData(e.currentTarget);
    try {
      const proof = await uploadProof(f.get('proof') as File, 'verification-proofs');
      const { error } = await supabase.from('verification_requests').insert({ user_id: session.user.id, trading_account: String(f.get('account')).trim(), registered_email: String(f.get('email')).trim(), deposit_usd: Number(f.get('deposit')), proof_path: proof });
      if (error) throw error;
      await loadWorkspace(); notify('Kasper FX account submitted for manual review.'); (e.target as HTMLFormElement).reset();
    } catch (err: any) { notify(err.message || 'Verification submission failed.'); }
  };

  const reviewRequest = async (row: RequestRow, kind: 'kasper' | 'payment', approve: boolean) => {
    if (!supabase || !isAdmin) return;
    setBusyId(row.id);
    const { error } = await supabase.rpc('admin_review_membership_request', { p_kind: kind, p_request_id: row.id, p_approve: approve });
    setBusyId('');
    if (error) return notify(error.message);
    await loadAdmin();
    await loadWorkspace();
    notify(`${kind === 'kasper' ? 'Kasper verification' : 'Payment'} ${approve ? 'approved and membership activated' : 'rejected'}.`);
  };

  const filteredTrades = useMemo(() => trades.filter(t => `${t.symbol} ${t.side} ${t.notes || ''}`.toLowerCase().includes(query.toLowerCase())), [trades, query]);
  const nav: { name: Tab; icon: any }[] = [{ name: 'Overview', icon: LayoutDashboard }, { name: 'Journal', icon: BookOpen }, { name: 'Signals', icon: Signal }, { name: 'Market News', icon: Newspaper }, { name: 'Membership', icon: ShieldCheck }];
  const totalPnl = trades.reduce((sum, t) => sum + Number(t.result || 0), 0);
  const performanceCurve = useMemo(() => { let running = 0; return [...trades].filter(t => t.result !== null && t.result !== undefined).sort((a,b) => new Date(a.traded_at).getTime() - new Date(b.traded_at).getTime()).map(t => { running += Number(t.result || 0); return { day: new Date(t.traded_at).toLocaleDateString(undefined,{month:'short',day:'numeric'}), p: Number(running.toFixed(2)) }; }); }, [trades]);
  const winRate = trades.length ? Math.round(trades.filter(t => Number(t.result || 0) > 0).length / trades.length * 100) : 0;

  if (!backendReady || !supabase) return <div className="authscreen"><div className="authcard"><Brand/><h1>Backend not configured</h1><p>Set the Supabase URL and publishable key in your deployment environment.</p></div></div>;
  if (!session) return showAuth ? <div className="authscreen"><button className="landing-back" onClick={() => setShowAuth(false)}>← Back to 101ELITE</button><form className="authcard" onSubmit={authenticate}><Brand/><div className="eyebrow">THE COMPLETE TRADING ECOSYSTEM</div><h1>{authMode === 'signin' ? 'Welcome back.' : 'Create your account.'}</h1><p>Sign in to access your 101ELITE trading workspace.</p>{authMode === 'signup' && <label>Display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} required placeholder="Your name"/></label>}<label>Email address<input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required placeholder="you@example.com"/></label><label>Password<input type="password" minLength={8} value={authPassword} onChange={e => setAuthPassword(e.target.value)} required placeholder="At least 8 characters"/></label><button className="btn primary full" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'signin' ? 'Sign in' : 'Create account'} <ArrowUpRight size={16}/></button><button type="button" className="textbtn authswitch" onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}>{authMode === 'signin' ? 'New to 101ELITE? Create an account' : 'Already registered? Sign in'}</button></form>{toast && <div className="toast">{toast}</div>}</div> : <Landing onEnter={() => setShowAuth(true)} onCreate={() => { setAuthMode('signup'); setShowAuth(true); }}/>

  return <div className="shell"><aside className={mobile ? 'sidebar open' : 'sidebar'}><div className="brand"><div className="brandmark"><span>101</span><b>✦</b></div><div><strong>101<span>ELITE</span></strong><small>THE COMPLETE TRADING ECOSYSTEM</small></div><button className="iconbtn closemenu" onClick={() => setMobile(false)}><X/></button></div><div className="workspace"><span className="avatar">{(profile?.display_name || session.user.email || 'T').slice(0,1).toUpperCase()}</span><div><b>{profile?.display_name || 'Trader workspace'}</b><small>{isAdmin ? 'Administrator' : 'Personal account'}</small></div><ChevronDown size={15}/></div><div className="navlabel">WORKSPACE</div><nav>{nav.map(n => <button key={n.name} className={tab === n.name ? 'navitem active' : 'navitem'} onClick={() => { setTab(n.name); setMobile(false); }}><n.icon size={18}/>{n.name}{n.name === 'Signals' && <i>{signals.filter(s => s.status === 'published' || s.status === 'active').length}</i>}</button>)}</nav>{isAdmin && <><div className="navlabel adminlabel">MANAGEMENT</div><button className={tab === 'Admin Panel' ? 'navitem active' : 'navitem'} onClick={() => { setTab('Admin Panel'); setMobile(false); }}><ShieldCheck size={18}/>Admin Panel</button></>}<div className="sidebarbottom"><div className="upgrade"><div className="upgradeicon"><Zap size={17}/></div><b>101ELITE Access</b><p>{membershipStatus === 'Active' ? 'Your membership is active.' : 'Submit your membership for manual approval.'}</p><button onClick={() => setTab('Membership')}>Manage membership <ArrowUpRight size={14}/></button></div><button className="navitem muted" onClick={signOut}><LogOut size={18}/>Sign out</button></div></aside>
    <main className="main"><header className="topbar"><button className="iconbtn mobilemenu" onClick={() => setMobile(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{tab}</b></div><div className="topright"><div className="backend"><span className="green-dot"/>Live Supabase</div><button className="iconbtn" onClick={() => notify('No new notifications')}><Bell size={18}/></button><div className="avatar topavatar">{(profile?.display_name || session.user.email || 'T').slice(0,1).toUpperCase()}</div></div></header>
    <div className="content"><div className="pagehead"><div><div className="eyebrow">101ELITE <span>•</span> TRADING WORKSPACE</div><h1>{tab === 'Overview' ? `Welcome, ${profile?.display_name || 'Trader'}.` : tab}</h1><p>{tab === 'Overview' ? 'Your edge is built one disciplined decision at a time.' : tab === 'Admin Panel' ? 'Review members, payments, broker verification and signals.' : tab === 'Journal' ? 'Your trades, stored securely in your account.' : 'Your 101ELITE workspace.'}</p></div><div className="headactions"><div className="backend">{loading ? 'Syncing…' : 'Synced to cloud'}</div>{tab === 'Journal' && <button className="btn primary" onClick={() => setModal('trade')}><Plus size={17}/> Add trade</button>}{tab === 'Signals' && isAdmin && <button className="btn primary" onClick={() => setModal('signal')}><Plus size={17}/> Create signal</button>}</div></div>
    {tab === 'Overview' && <><div className="stats"><Stat label="Journal P&L" value={`${totalPnl >= 0 ? '+' : ''}$${totalPnl.toFixed(2)}`} change="From your saved trades" icon={<CircleDollarSign/>} positive={totalPnl >= 0}/><Stat label="Win rate" value={`${winRate}%`} change={`${trades.length} recorded trades`} icon={<Target/>} positive/><Stat label="Total trades" value={String(trades.length)} change="Your journal" icon={<Activity/>}/><Stat label="Membership" value={membershipStatus.toUpperCase()} change={verificationStatus} icon={<ShieldCheck/>} positive={membershipStatus === 'Active'}/></div><div className="gridmain"><section className="panel performance"><div className="panelhead"><div><h3>Performance overview</h3><p>Calculated from your closed journal trades</p></div></div><div className="chartvalue">{totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)} <span>Journal P&L</span></div>{performanceCurve.length ? <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={performanceCurve}><defs><linearGradient id="purpleFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#902FFF" stopOpacity={.32}/><stop offset="100%" stopColor="#902FFF" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#252337" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#77758e', fontSize: 11 }}/><YAxis hide/><Tooltip contentStyle={{ background: '#171522', border: '1px solid #37304d', borderRadius: 10, color: '#fff' }}/><Area type="monotone" dataKey="p" stroke="#A56BFF" strokeWidth={2.5} fill="url(#purpleFill)"/></AreaChart></ResponsiveContainer></div> : <div className="chart-empty"><Activity size={22}/><b>Your performance curve starts here</b><span>Record closed trades with a P&L result to build your real equity curve.</span></div>}<div className="chartfoot"><span>Based on recorded journal results</span><span>Past performance does not predict future results</span></div></section><section className="panel membershipcard"><div className="panelhead"><div><h3>Membership</h3><p>Your access status</p></div><ShieldCheck size={20} color="#A77BFF"/></div><div className="memberstatus"><span className="statusdot"/> {membershipStatus.toUpperCase()}</div><h2>101ELITE Access</h2><p className="mutedtext">₹5,000/month or Kasper FX IB account with $200 minimum deposit. Manual review applies.</p><button className="btn primary full" onClick={() => setTab('Membership')}>Manage membership <ArrowUpRight size={15}/></button><div className="divider"/><div className="minirow"><span>Verification</span><b>{verificationStatus}</b></div></section></div><section className="panel"><div className="panelhead"><div><h3>Recent journal activity</h3><p>Your latest recorded trades</p></div><button className="textbtn" onClick={() => setTab('Journal')}>View journal <ArrowUpRight size={14}/></button></div><TradeTable trades={trades.slice(0, 5)}/></section><div className="bottomgrid"><section className="panel"><div className="panelhead"><div><h3>Latest signals</h3><p>Published signal desk updates</p></div><button className="textbtn" onClick={() => setTab('Signals')}>All signals <ArrowUpRight size={14}/></button></div>{signals.filter(s => ['published','active','tp_hit','sl_hit','breakeven','cancelled','expired'].includes(s.status)).slice(0, 3).map(s => <SignalRow key={s.id} s={s}/>)}</section><NewsPanel news={news.slice(0, 3)}/></div></>}

    {tab === 'Journal' && <section className="panel"><div className="panelhead"><div><h3>Trade journal</h3><p>Entries are private to your account.</p></div><button className="btn primary" onClick={() => setModal('trade')}><Plus size={16}/> Record trade</button></div><div className="toolbar"><div className="search"><Search size={16}/><input placeholder="Search instrument or notes..." value={query} onChange={e => setQuery(e.target.value)}/></div><button className="btn ghost" onClick={() => setQuery('')}><Filter size={15}/> Clear</button></div><TradeTable trades={filteredTrades}/></section>}

    {tab === 'Signals' && <section className="panel"><div className="panelhead"><div><h3>Signal desk</h3><p>Only published signals are visible to members.</p></div>{isAdmin && <button className="btn primary" onClick={() => setModal('signal')}><Plus size={16}/> Create signal</button>}</div><div className="notice"><ShieldCheck size={17}/> Trading involves risk. Signals are informational, not a guarantee of results. Apply your own risk controls.</div>{signals.filter(s => isAdmin || ['published','active','tp_hit','sl_hit','breakeven','cancelled','expired'].includes(s.status)).map(s => <SignalRow key={s.id} s={s} admin={isAdmin} publish={() => publishSignal(s)}/>) }{!signals.length && <div className="empty">No signals available.</div>}</section>}

    {tab === 'Market News' && <MarketDesk news={news} calendar={calendar} loading={newsLoading} error={newsError} updated={deskUpdated} refresh={loadMarketDesk}/>}

    {tab === 'Membership' && <div className="membershiplayout"><section className="panel"><div className="panelhead"><div><h3>Choose your membership</h3><p>Manual approval by the 101ELITE administrator.</p></div><ShieldCheck color="#A77BFF"/></div><div className="plans"><div className="plan"><span className="planlabel">DIRECT MEMBERSHIP</span><h2>₹5,000 <small>/ month</small></h2><p>Pay using UPI, then submit the transaction reference for manual review.</p><div className="notice"><b>UPI ID: {UPI}</b></div><form className="formgrid" onSubmit={submitPayment}><label className="span2">UPI transaction reference / UTR<input name="utr" required minLength={6} placeholder="Enter exact UTR reference"/></label><label className="span2">Payment proof (optional)<input name="proof" type="file" accept="image/png,image/jpeg,image/webp,application/pdf"/></label><button className="btn primary span2" type="submit">Submit payment for review <Send size={15}/></button></form></div><div className="plan featured"><span className="planlabel">KASPER FX IB MEMBERSHIP</span><h2>$200 <small>minimum deposit</small></h2><p>Register through the official referral link and submit your account details. Verification is manual.</p><a className="btn primary full" href={KASPER_URL} target="_blank" rel="noreferrer">Register with Kasper FX <ExternalLink size={15}/></a><form className="formgrid" onSubmit={submitKasper}><label className="span2">Kasper trading account number<input name="account" required placeholder="Trading account number"/></label><label className="span2">Registered email<input name="email" type="email" required placeholder="Broker account email"/></label><label className="span2">Deposit amount (USD)<input name="deposit" type="number" min="200" step="any" required placeholder="200"/></label><label className="span2">Deposit proof (optional)<input name="proof" type="file" accept="image/png,image/jpeg,image/webp,application/pdf"/></label><button className="btn primary span2" type="submit">Submit for manual verification <Send size={15}/></button></form></div></div></section><section className="panel"><div className="panelhead"><div><h3>Your membership requests</h3><p>Current status from the database.</p></div><FileCheck color="#A77BFF"/></div><div className="minirow"><span>Membership status</span><b>{membershipStatus}</b></div><div className="minirow"><span>Latest request status</span><b>{verificationStatus}</b></div>{memberships.map((m: any) => <div className="adminsignal" key={m.id}><div><b>{m.method === 'kasper_ib' ? 'Kasper FX IB' : 'Direct monthly'}</b><small>{m.created_at ? new Date(m.created_at).toLocaleString() : ''}</small></div><span className="pill amber">{m.status}</span></div>)}</section></div>}

    {tab === 'Admin Panel' && isAdmin && <><div className="notice"><ShieldCheck size={17}/> Admin actions are protected by Supabase Row Level Security. Membership activation happens only after manual review.</div><div className="stats"><Stat label="Registered profiles" value={String(members.length)} change="Database records" icon={<Users/>}/><Stat label="Pending Kasper reviews" value={String(verificationRows.filter(x => ['under_review','pending'].includes(x.status)).length)} change="Manual queue" icon={<FileCheck/>}/><Stat label="Pending payments" value={String(paymentRows.filter(x => ['under_review','pending'].includes(x.status)).length)} change="Manual queue" icon={<Wallet/>}/><Stat label="Published signals" value={String(signals.filter(s => s.status === 'published' || s.status === 'active').length)} change="Signal desk" icon={<Signal/>}/></div><div className="admincols"><section className="panel"><div className="panelhead"><div><h3>Kasper FX verification queue</h3><p>Review broker account and deposit information.</p></div><span className="pill amber">Manual review</span></div>{verificationRows.map(row => <RequestCard key={row.id} row={row} kind="kasper" busy={busyId === row.id} review={reviewRequest}/>)}{!verificationRows.length && <div className="empty">No Kasper verification requests.</div>}</section><section className="panel"><div className="panelhead"><div><h3>UPI payment queue</h3><p>Review ₹5,000 monthly membership submissions.</p></div><span className="pill amber">Manual review</span></div>{paymentRows.map(row => <RequestCard key={row.id} row={row} kind="payment" busy={busyId === row.id} review={reviewRequest}/>)}{!paymentRows.length && <div className="empty">No payment submissions.</div>}</section></div><section className="panel"><div className="panelhead"><div><h3>Members</h3><p>Registered profiles and assigned roles.</p></div></div><div className="tablewrap"><table><thead><tr><th>EMAIL</th><th>NAME</th><th>ROLE</th><th>CREATED</th></tr></thead><tbody>{members.map(u => <tr key={u.id}><td>{u.email}</td><td>{u.display_name || '—'}</td><td>{u.role}</td><td>{new Date(u.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div></section><section className="panel"><div className="panelhead"><div><h3>Signal management</h3><p>Create drafts and publish to all members.</p></div><button className="btn primary" onClick={() => setModal('signal')}><Plus size={15}/> New signal</button></div>{signals.map(s => <SignalRow key={s.id} s={s} admin publish={() => publishSignal(s)}/>)}</section></>}
    {tab === 'Admin Panel' && !isAdmin && <section className="panel"><div className="empty large"><ShieldCheck size={30}/><h3>Administrator access required</h3><p>Your account does not have the admin role.</p></div></section>}

    <footer><div className="footerbrand">101<span>ELITE</span></div><span>© 2026 101ELITE. Trading involves risk. No profit guarantees.</span><span>OBSIDIAN / VIOLET EDITION</span></footer></div></main>
    {modal && <div className="modalback" onClick={() => setModal('')}><div className="modal" onClick={e => e.stopPropagation()}><div className="panelhead"><div><h3>{modal === 'trade' ? 'Record a trade' : 'Create trading signal'}</h3><p>{modal === 'trade' ? 'Save a trade to your private journal.' : 'Create a draft for admin review and publishing.'}</p></div><button className="iconbtn" onClick={() => setModal('')}><X/></button></div><form className="formgrid" onSubmit={modal === 'trade' ? addTrade : addSignal}><label>Instrument<input name="symbol" required placeholder="XAUUSD"/></label><label>Direction<select name="side"><option>BUY</option><option>SELL</option></select></label><label>Entry price<input name="entry" type="number" step="any" required/></label>{modal === 'trade' ? <><label>Exit price<input name="exit" type="number" step="any"/></label><label>Result (account currency)<input name="result" type="number" step="any"/></label><label>Stop loss<input name="sl" type="number" step="any"/></label><label>Take profit<input name="tp" type="number" step="any"/></label><label>Lot size<input name="lots" type="number" step="any"/></label><label>Risk %<input name="risk" type="number" step="any"/></label><label className="span2">Notes<input name="note" placeholder="Setup, execution notes"/></label></> : <><label>Stop loss<input name="sl" required/></label><label>Take profit levels<input name="tp" required/></label><label>Risk per trade<input name="risk" required placeholder="0.5%"/></label><label className="span2">Explanation / setup<input name="explanation" placeholder="Optional context"/></label></>}<button className="btn primary span2" type="submit">{modal === 'trade' ? 'Save journal entry' : 'Save signal draft'} <Check size={16}/></button></form></div></div>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
function MarketDesk({ news, calendar, loading, error, updated, refresh }: { news: NewsItem[]; calendar: CalendarEvent[]; loading: boolean; error: string; updated: string; refresh: () => void }) {
  const [section, setSection] = useState<'news' | 'calendar'>('news');
  const [currency, setCurrency] = useState('ALL');
  const [impact, setImpact] = useState('ALL');
  const [search, setSearch] = useState('');
  const currencies = ['ALL', ...Array.from(new Set(calendar.map(e => e.currency))).sort()];
  const filteredEvents = calendar.filter(e => (currency === 'ALL' || e.currency === currency) && (impact === 'ALL' || e.impact === impact.toLowerCase()) && `${e.title} ${e.currency}`.toLowerCase().includes(search.toLowerCase()));
  const formatTime = (ts: number) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(ts * 1000));
  return <>
    <section className="panel marketdesk">
      <div className="panelhead"><div><h3>Institutional market desk</h3><p>Market-relevant headlines and upcoming macroeconomic releases · all times IST</p></div><button className="btn ghost" onClick={refresh} disabled={loading}><Activity size={15}/>{loading ? 'Updating…' : 'Refresh data'}</button></div>
      <div className="desk-tabs"><button className={section === 'news' ? 'active' : ''} onClick={() => setSection('news')}>Financial news <span>{news.length}</span></button><button className={section === 'calendar' ? 'active' : ''} onClick={() => setSection('calendar')}>Economic calendar <span>{calendar.length}</span></button></div>
      {error && <div className="notice market-notice">{error}</div>}
      {section === 'news' && <>
        <div className="desk-summary"><span><i className="live-dot"/> Curated financial headlines</span><span>{updated ? `Updated ${new Date(updated).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })} IST` : 'Waiting for feed'}</span></div>
        {news.length ? news.map((n, i) => <a className="newsitem" key={`${n.url}-${i}`} href={n.url} target="_blank" rel="noreferrer"><div><span>{n.category || 'Markets'} · {n.source} {n.publishedAt ? `· ${new Date(n.publishedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}` : ''}</span><h3>{n.title}</h3></div><ExternalLink size={16}/></a>) : <div className="empty large"><Newspaper size={32}/><h3>{loading ? 'Loading financial headlines…' : 'No relevant headlines returned'}</h3><p>The feed only displays FX, gold, macroeconomic, central-bank, crypto and energy-market coverage. Refresh to try again.</p></div>}
      </>}
      {section === 'calendar' && <>
        <div className="calendar-attribution">Economic calendar by <a href="https://showmytrades.com/" target="_blank" rel="noreferrer">ShowMyTrades</a> · High and medium impact events · Next 7 days</div>
        <div className="calendar-filters"><select value={currency} onChange={e => setCurrency(e.target.value)}>{currencies.map(c => <option key={c} value={c}>{c === 'ALL' ? 'All currencies' : c}</option>)}</select><select value={impact} onChange={e => setImpact(e.target.value)}><option value="ALL">All impact levels</option><option value="HIGH">High impact</option><option value="MEDIUM">Medium impact</option></select><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events or currency"/></div>
        {filteredEvents.length ? <div className="calendar-list">{filteredEvents.map(e => <div className="calendar-event" key={e.id}><div className="event-time">{formatTime(e.ts)}</div><div className="event-currency">{e.currency}</div><div className="event-main"><b>{e.title}</b><small>{e.status || 'Scheduled'}{e.confidence ? ` · ${e.confidence}` : ''}</small></div><span className={`impact ${e.impact}`}>{e.impact}</span><div className="event-values"><span>ACTUAL <b>{e.actual || '—'}</b></span><span>FORECAST <b>{e.forecast || '—'}</b></span><span>PREVIOUS <b>{e.previous || '—'}</b></span></div>{e.url && <a href={e.url} target="_blank" rel="noreferrer" aria-label="Event source"><ExternalLink size={14}/></a>}</div>)}</div> : <div className="empty large"><CalendarIcon/><h3>{loading ? 'Loading economic calendar…' : 'No matching events'}</h3><p>{calendar.length ? 'Try changing the currency or impact filters.' : 'Calendar provider did not return events. Refresh to retry.'}</p></div>}
      </>}
      <div className="desk-footnote">Market information may be delayed, revised or incomplete. Verify critical release times with the issuing institution. Not investment advice.</div>
    </section>
  </>;
}
function CalendarIcon() { return <Activity size={30}/>; }

function Brand() { return <div className="brand authbrand"><div className="brandmark"><span>101</span><b>✦</b></div><div><strong>101<span>ELITE</span></strong><small>THE COMPLETE TRADING ECOSYSTEM</small></div></div>; }
function Stat({ label, value, change, icon, positive }: any) { return <div className="stat"><div className="stathead"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><div className={positive ? 'positive' : 'statmuted'}>{change}</div></div>; }
function TradeTable({ trades }: { trades: Trade[] }) { return <div className="tablewrap"><table><thead><tr><th>INSTRUMENT</th><th>DIRECTION</th><th>ENTRY</th><th>EXIT</th><th>RESULT</th><th>DATE</th></tr></thead><tbody>{trades.map(t => <tr key={t.id}><td><b>{t.symbol}</b><small>{t.notes || ''}</small></td><td><span className={t.side === 'BUY' ? 'pill green' : 'pill red'}>{t.side}</span></td><td>{t.entry}</td><td>{t.exit ?? 'Open'}</td><td className={Number(t.result || 0) >= 0 ? 'positive' : 'negative'}>{t.result == null ? '—' : `${Number(t.result) >= 0 ? '+' : ''}${t.result}`}</td><td>{new Date(t.traded_at).toLocaleString()}</td></tr>)}</tbody></table>{!trades.length && <div className="empty">No journal trades yet. Add your first trade.</div>}</div>; }
function SignalRow({ s, admin, publish }: any) { return <div className="signalrow"><div className="signalicon"><Signal size={18}/></div><div className="signalmain"><div><b>{s.symbol}</b><span className={s.side === 'BUY' ? 'pill green' : 'pill red'}>{s.side}</span><small>{s.signal_code} · {new Date(s.created_at).toLocaleString()}</small></div><div className="signaldata"><span>ENTRY <b>{s.entry}</b></span><span>STOP LOSS <b>{s.stop_loss}</b></span><span>TAKE PROFIT <b>{s.take_profit}</b></span><span>RISK <b>{s.risk_text}</b></span></div></div><div className="signalend"><span className={['published','active'].includes(s.status) ? 'pill green' : s.status === 'draft' ? 'pill amber' : 'pill'}>{s.status.toUpperCase()}</span>{admin && s.status === 'draft' && <button className="textbtn" onClick={publish}>Publish</button>}</div></div>; }
function NewsPanel({ news }: { news: NewsItem[] }) { return <section className="panel newsmini"><div className="panelhead"><div><h3>Market pulse</h3><p>Latest financial headlines</p></div><Globe2 size={18}/></div>{news.length ? news.map((n, i) => <a className="headline" key={i} href={n.url} target="_blank" rel="noreferrer"><span>{n.source}</span><b>{n.title}</b></a>) : <div className="empty"><Newspaper size={23}/><b>News feed unavailable</b><p>Free news provider may be temporarily delayed.</p></div>}</section>; }
function RequestCard({ row, kind, busy, review }: { row: RequestRow; kind: 'kasper' | 'payment'; busy: boolean; review: (row: RequestRow, kind: 'kasper' | 'payment', approve: boolean) => void }) { const [proofUrl, setProofUrl] = useState(''); useEffect(() => { let live = true; if (row.proof_path && supabase) supabase.storage.from('verification-proofs').createSignedUrl(row.proof_path, 300).then(({ data }: any) => { if (live && data?.signedUrl) setProofUrl(data.signedUrl); }); return () => { live = false; }; }, [row.proof_path]); return <div className="adminsignal requestcard"><div><b>{row.profiles?.email || row.user_id}</b><small>{kind === 'kasper' ? `Account ${row.trading_account} · ${row.registered_email} · Deposit $${row.deposit_usd}` : `₹${row.amount_inr} · UTR ${row.utr_reference}`}</small><small>{new Date(row.created_at).toLocaleString()}</small>{proofUrl && <a className="textbtn" href={proofUrl} target="_blank" rel="noreferrer">View uploaded proof <ExternalLink size={13}/></a>}<span className="pill amber">{row.status.replace(/_/g, ' ')}</span></div>{['pending','under_review'].includes(row.status) && <div className="reviewactions"><button className="btn small primary" disabled={busy} onClick={() => review(row, kind, true)}>Approve</button><button className="btn small ghost" disabled={busy} onClick={() => review(row, kind, false)}>Reject</button></div>}</div>; }
export default App;
