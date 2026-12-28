import './experience.css';
import { ArrowDown, ArrowRight, ArrowUpRight, Activity, BarChart3, BookOpen, CalendarDays, Check, ChevronRight, CircleDot, Command, Crosshair, LockKeyhole, Menu, MoveUpRight, Radio, ShieldCheck, Sparkles, Target, X } from 'lucide-react';
import { useState } from 'react';

type Props = { onEnter: () => void; onCreate: () => void };

const capabilities = [
  { icon: BookOpen, number: '01', title: 'Trade journal', tag: 'CAPTURE', text: 'Record the setup, the execution and the outcome. Build a searchable history of the decisions behind every trade.' },
  { icon: BarChart3, number: '02', title: 'Performance analytics', tag: 'MEASURE', text: 'Turn your own closed trades into useful feedback. Review results without borrowed screenshots or made-up track records.' },
  { icon: Radio, number: '03', title: 'Research & signal desk', tag: 'EXECUTE', text: 'Read published ideas with direction, entry, invalidation, targets and risk context together—not scattered across chats.' },
  { icon: CalendarDays, number: '04', title: 'Market intelligence', tag: 'PREPARE', text: 'Keep relevant financial headlines and scheduled macro events close to your trading workflow.' },
];

const principles = [
  ['01', 'Prepare with context', 'Know what is moving the market before you make a decision.'],
  ['02', 'Define risk first', 'Every idea needs a clear invalidation point and a risk plan.'],
  ['03', 'Execute with intent', 'Document the trade you took—not the trade you wish you took.'],
  ['04', 'Review without bias', 'Use your own history to identify repeatable strengths and costly habits.'],
];

export default function Landing({ onEnter, onCreate }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return <main className="elite-site">
    <div className="elite-noise" aria-hidden="true"/>
    <header className="elite-header">
      <a className="elite-brand" href="#home" aria-label="101 CLUB home"><span className="elite-brand-symbol">101<span>✳</span></span><span className="elite-brand-word">101<span>CLUB</span><small>BY PIPSVILLIAN</small></span></a>
      <button className="elite-menu-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={`elite-nav ${menuOpen ? 'is-open' : ''}`}><a href="#platform" onClick={closeMenu}>Platform</a><a href="#method" onClick={closeMenu}>Method</a><a href="#membership" onClick={closeMenu}>Membership</a><button className="elite-nav-login" onClick={() => {closeMenu();onEnter();}}>Log in</button><button className="elite-nav-cta" onClick={() => {closeMenu();onCreate();}}>Get access <ArrowUpRight size={15}/></button></nav>
    </header>

    <section className="elite-hero" id="home">
      <div className="elite-hero-grid" aria-hidden="true"/>
      <div className="elite-hero-copy">
        <div className="elite-eyebrow"><span className="elite-pulse"/> A TRADING WORKSPACE BUILT AROUND PROCESS</div>
        <h1>Make every<br/>decision <em>count.</em></h1>
        <p className="elite-hero-lede">The market is noisy. Your process shouldn't be. Bring your journal, performance review, structured trade ideas and market intelligence into one focused workspace.</p>
        <div className="elite-hero-actions"><button className="elite-button-primary" onClick={onCreate}>Explore 101 CLUB <ArrowRight size={17}/></button><a className="elite-text-link" href="#platform">Explore the platform <ArrowDown size={15}/></a></div>
        <div className="elite-proofline"><span><ShieldCheck size={15}/> Private journal</span><span><Crosshair size={15}/> Risk-aware workflow</span><span><Activity size={15}/> Your real trade data</span></div>
      </div>
      <div className="elite-stage" aria-label="Abstract three-dimensional 101 CLUB interface artwork">
        <div className="elite-stage-aura"/>
        <div className="elite-orb-wrap"><div className="elite-orb"><div className="elite-orb-core"/><div className="elite-orb-latitude lat-one"/><div className="elite-orb-latitude lat-two"/><div className="elite-orb-longitude lon-one"/><div className="elite-orb-longitude lon-two"/><div className="elite-orb-highlight"/></div><div className="elite-orbit orbit-a"/><div className="elite-orbit orbit-b"/><div className="elite-orbit orbit-c"/></div>
        <div className="elite-float-card float-top"><span className="float-label"><CircleDot size={11}/> YOUR WORKSPACE</span><b>Clarity in every session.</b><small>One system. Your own data.</small></div>
        <div className="elite-float-card float-bottom"><div className="float-card-icon"><Target size={17}/></div><div><small>THE 101 CLUB STANDARD</small><b>Process over prediction.</b></div><span className="float-check"><Check size={14}/></span></div>
        <div className="elite-stage-caption">101 / OPERATING SYSTEM <span>EST. FOR DISCIPLINE</span></div>
      </div>
      <a className="elite-scroll-cue" href="#platform"><span>SCROLL TO EXPLORE</span><ArrowDown size={13}/></a>
    </section>

    <div className="elite-ticker" aria-label="Platform principles"><div><span>PREPARE WITH CONTEXT</span><i/> <span>DEFINE YOUR RISK</span><i/> <span>EXECUTE WITH INTENT</span><i/> <span>REVIEW THE DATA</span><i/> <span>PREPARE WITH CONTEXT</span><i/> <span>DEFINE YOUR RISK</span><i/> <span>EXECUTE WITH INTENT</span><i/> <span>REVIEW THE DATA</span></div></div>

    <section className="elite-platform section-shell" id="platform">
      <div className="elite-section-heading"><div><div className="elite-section-kicker">01 / THE PLATFORM</div><h2>One workspace.<br/><em>Four decisive tools.</em></h2></div><p>Less tab switching. More structure around the work that actually matters—from preparation to post-trade review.</p></div>
      <div className="elite-capability-grid">{capabilities.map(item => <article className="elite-capability" key={item.number}><div className="elite-cap-top"><span>{item.number} / {item.tag}</span><item.icon size={21}/></div><h3>{item.title}</h3><p>{item.text}</p><div className="elite-cap-bottom"><span>BUILT INTO YOUR WORKSPACE</span><MoveUpRight size={15}/></div></article>)}</div>
    </section>

    <section className="elite-method" id="method"><div className="elite-method-inner section-shell"><div className="elite-method-intro"><div className="elite-section-kicker">02 / THE OPERATING STANDARD</div><h2>Discipline isn't<br/>a feature. It's the <em>foundation.</em></h2><p>101 CLUB is designed to support a repeatable trading process—not sell certainty in an uncertain market. No guaranteed returns. No fabricated performance. Just a clearer place to do the work.</p><button className="elite-button-outline" onClick={onCreate}>Build your workspace <ArrowUpRight size={16}/></button></div><div className="elite-principles">{principles.map(([n,t,d])=><div className="elite-principle" key={n}><span>{n}</span><div><b>{t}</b><p>{d}</p></div><ChevronRight size={17}/></div>)}</div></div></section>

    <section className="elite-membership section-shell" id="membership"><div className="elite-membership-copy"><div className="elite-section-kicker">03 / MEMBERSHIP</div><h2>Access built on<br/><em>accountability.</em></h2><p>Membership options are being prepared around transparent terms, clear access levels and responsible community standards.</p><div className="elite-member-note"><LockKeyhole size={16}/><span>No payments or broker-account details are collected on this preview.</span></div></div><div className="elite-price-card"><div className="elite-price-top"><span>MEMBERSHIP PROGRAMME</span><span className="elite-price-mark"><ShieldCheck size={15}/> IN DEVELOPMENT</span></div><div className="elite-price" style={{fontSize:'30px'}}>A considered place to grow.</div><p className="elite-price-sub">Structured education, market context and a disciplined trading community.</p><div className="elite-price-divider"/><ul><li><Check size={15}/> Practical trading education</li><li><Check size={15}/> Market intelligence and macro context</li><li><Check size={15}/> Transparent, timestamped research</li><li><Check size={15}/> Risk-first learning resources</li><li><Check size={15}/> Community and member support</li></ul><button className="elite-button-primary elite-price-cta" onClick={onCreate}>Create your account <ArrowRight size={16}/></button><div className="elite-alt-route"><b>Responsible by design</b><span>Membership pricing and any paid features will be published only after terms, payment arrangements and applicable compliance reviews are complete.</span></div></div></section>

    <section className="elite-final-cta"><div className="elite-final-glow"/><div className="elite-section-kicker">THE NEXT MOVE IS YOURS</div><h2>Trade the plan.<br/><em>Own the process.</em></h2><p>Build a cleaner routine around the decisions you make every day.</p><button className="elite-button-primary" onClick={onCreate}>Explore 101 CLUB <ArrowUpRight size={17}/></button><span className="elite-final-index">101 CLUB / BY PIPSVILLIAN</span></section>
    <footer className="elite-footer"><a className="elite-brand" href="#home"><span className="elite-brand-symbol">101<span>✳</span></span><span className="elite-brand-word">101<span>CLUB</span><small>BY PIPSVILLIAN</small></span></a><span>© 2026 101 CLUB. Trading involves risk. No profit guarantees.</span><span>BUILT FOR DISCIPLINE.</span></footer>
  </main>;
}
