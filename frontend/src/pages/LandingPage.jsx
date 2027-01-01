import { ArrowRight, Bot, Check, ChevronRight, Search, Sparkles, Target, Upload } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage({ user }) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="brand"><span className="brand-mark">C</span><span>CareerMatch<span className="brand-ai"> AI</span></span></Link>
        <nav><a href="#how-it-works">How it works</a><a href="#features">Features</a></nav>
        <div className="landing-actions">{user ? <Link to="/dashboard" className="button primary small-button">Open dashboard <ArrowRight size={16} /></Link> : <><Link className="login-link" to="/login">Log in</Link><Link className="button primary small-button" to="/register">Get started <ArrowRight size={16} /></Link></>}</div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> A smarter way to find your fit</div>
            <h1>Your next role<br />should <span>feel like you.</span></h1>
            <p>CareerMatch AI connects your experience with opportunities that make sense—so your next move feels more like a match, and less like a guess.</p>
            <div className="hero-actions"><Link to={user ? "/dashboard" : "/register"} className="button primary">Find your match <ArrowRight size={18} /></Link><a href="#how-it-works" className="text-button">See how it works <ChevronRight size={17} /></a></div>
            <div className="hero-proof"><div className="proof-avatars"><span>A</span><span>M</span><span>J</span></div><span>Built around your strengths, not just keywords</span></div>
          </div>
          <div className="hero-visual">
                <Link className="preview-cta" to={user ? "/recommendations" : "/login"}>Explore recommendations <ArrowRight size={14} /></Link>
            <div className="floating-label label-top"><span className="mini-icon lavender"><Sparkles size={16} /></span><span><b>Profile insights</b><small>Your skills, understood</small></span></div>
            <div className="match-preview">
              <div className="preview-heading"><span className="preview-icon"><Target size={19} /></span><span>YOUR CAREER FIT<small>3 roles worth exploring</small></span><span className="preview-dots">•••</span></div>
              <div className="preview-divider" />
              <div className="preview-job"><div className="preview-company">N</div><div><b>Python Developer</b><small>Northstar Labs · Remote</small></div><span className="preview-score">92%</span></div>
              <div className="preview-skill"><span>Strong overlap</span><div><i style={{ width: "84%" }} /></div><small>Python · Django · APIs</small></div>
              <div className="preview-job second"><div className="preview-company violet">A</div><div><b>Backend Engineer</b><small>Aster Analytics · Hybrid</small></div><span className="preview-score">86%</span></div>
              <button className="preview-cta">Explore recommendations <ArrowRight size={14} /></button>
            </div>
            <div className="floating-label label-bottom"><span className="mini-icon mint"><Check size={16} /></span><span><b>A thoughtful match</b><small>Not just another job board</small></span></div>
          </div>
          <div className="hero-bottom-line" />
        </section>
        <section className="value-strip"><div><strong>01</strong><span>Start with your real experience</span></div><div><strong>02</strong><span>Discover roles with context</span></div><div><strong>03</strong><span>Move forward with confidence</span></div></section>
        <section className="how-section" id="how-it-works">
          <div className="section-heading"><p className="eyebrow">A MORE PERSONAL SEARCH</p><h2>Clarity at every step.</h2><p>Less scrolling through roles that don't fit. More direction toward the work that does.</p></div>
          <div className="feature-grid" id="features">
            <article><span className="feature-icon lavender"><Upload size={20} /></span><p className="eyebrow">01 · BUILD YOUR PROFILE</p><h3>Start with what you've done.</h3><p>Upload a resume and let us organize your skills, experience, and strengths into a useful career profile.</p></article>
            <article><span className="feature-icon mint"><Search size={20} /></span><p className="eyebrow">02 · FIND YOUR FIT</p><h3>Search beyond keywords.</h3><p>Explore opportunities by what matters to you, with semantic search that understands your intent.</p></article>
            <article><span className="feature-icon peach"><Bot size={20} /></span><p className="eyebrow">03 · MAKE YOUR MOVE</p><h3>Get a little perspective.</h3><p>Talk through your options, spot skill gaps, and plan a practical path to your next role.</p></article>
          </div>
        </section>
        <section className="closing-cta"><div><p className="eyebrow light">YOUR NEXT CHAPTER</p><h2>Ready to find a role<br />that feels like a fit?</h2><p>Your experience has a place to go. Let's help you find it.</p><Link className="button light-button" to={user ? "/dashboard" : "/register"}>Get started today <ArrowRight size={17} /></Link></div><div className="closing-decoration"><div><Target size={62} /></div><span><Sparkles size={22} /></span></div></section>
      </main>
      <footer className="landing-footer"><Link to="/" className="brand"><span className="brand-mark">C</span><span>CareerMatch<span className="brand-ai"> AI</span></span></Link><span>Career decisions, with a little more clarity.</span><span>© {new Date().getFullYear()} CareerMatch AI</span></footer>
    </div>
  );
}
