import { ArrowRight, Bookmark, Bot, BriefcaseBusiness, Check, Compass, FileText, Menu, Search, SlidersHorizontal, Sparkles, Target, Upload, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function LandingPage({ user }) {
  const [jobs, setJobs] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [resume, setResume] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get("/jobs/", { params: { page_size: 3 } }),
      user ? api.get("/matching/recommendations/") : Promise.resolve(null),
      user ? api.get("/resumes/") : Promise.resolve(null),
    ]).then(([jobsResult, matchResult, resumeResult]) => {
      if (!active) return;
      if (jobsResult.status === "fulfilled") {
        const data = jobsResult.value.data;
        setJobs((data.results || data).slice(0, 3));
      }
      if (matchResult.status === "fulfilled" && matchResult.value) {
        setRecommended((matchResult.value.data.results || []).slice(0, 3));
      }
      if (resumeResult.status === "fulfilled" && resumeResult.value) {
        const data = resumeResult.value.data;
        setResume((data.results || data)[0] || null);
      }
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const showcaseJobs = recommended.length
    ? recommended.map((item) => ({ job: item.job, score: item.score }))
    : jobs.map((job) => ({ job, score: null }));

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing landing-premium">
      <header className={`landing-nav ${scrolled ? "is-scrolled" : ""}`}>
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand" onClick={closeMenu}><span className="landing-brand-mark"><Target size={18} /></span><span>CareerMatch <b>AI</b></span></Link>
          <button className="landing-menu-button" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <nav className={menuOpen ? "is-open" : ""} aria-label="Main navigation">
            <a href="#home" onClick={closeMenu}>Home</a><a href="#features" onClick={closeMenu}>Features</a><a href="#how-it-works" onClick={closeMenu}>How It Works</a><a href="#resume-analysis" onClick={closeMenu}>Resume Analysis</a><a href="#about" onClick={closeMenu}>About</a>
          </nav>
          <div className="landing-actions">{user ? <Link className="landing-login" to="/dashboard">Dashboard</Link> : <Link className="landing-login" to="/login">Login</Link>}<Link className="landing-primary-button" to={user ? "/dashboard" : "/register"}>Get Started <ArrowRight size={15} /></Link></div>
        </div>
      </header>

      <main>
        <section className="landing-hero" id="home">
          <div className="landing-hero-grid">
            <div className="landing-hero-copy">
              <p className="landing-kicker"><span /> AI-powered career matching</p>
              <h1>Your Career.<br />Your Next Move.<br /><em>Your Match.</em></h1>
              <p className="landing-hero-subtitle">Discover opportunities that match your skills, analyze your resume and take the next step towards your dream career.</p>
              <div className="landing-hero-actions"><Link className="landing-primary-button large" to={user ? "/search" : "/register"}>Explore Jobs <ArrowRight size={17} /></Link><Link className="landing-secondary-button large" to={user ? "/resume" : "/register"}>Analyze My Resume <Upload size={16} /></Link></div>
              <div className="landing-proof"><span><Check size={13} /> Semantic job search</span><span><Check size={13} /> Private resume analysis</span></div>
            </div>
            <div className="landing-product-preview" aria-label="CareerMatch dashboard preview">
              <div className="product-window-bar"><div><i /><i /><i /></div><span>CareerMatch Workspace</span><span className="product-status"><i /> Live</span></div>
              <div className="product-window-body">
                <aside className="product-sidebar"><div className="product-brand-dot"><Target size={15} /></div>{[BriefcaseBusiness, Compass, FileText, Bot, UserRound].map((Icon, index) => <span className={index === 1 ? "active" : ""} key={index}><Icon size={13} /></span>)}</aside>
                <div className="product-workspace">
                  <div className="product-toolbar"><div><small>EXPLORE</small><strong>Find your next role</strong></div><div className="product-avatar">CM</div></div>
                  <div className="product-search"><Search size={14} /><span>Search roles, skills or locations</span><button type="button">Search</button></div>
                  <div className="product-content"><div className="product-filters"><strong>Filters</strong><span>Location</span><span>Experience</span><span>Work type</span></div><div className="product-results">
                    {(showcaseJobs.length ? showcaseJobs : [{ job: { title: "Explore open roles", company: "CareerMatch", location: "" }, score: null }, { job: { title: "Search by your skills", company: "CareerMatch", location: "" }, score: null }]).slice(0, 3).map((item, index) => (
                      <div className="product-job" key={item.job.id || index}><div className="product-job-logo">{item.job.company?.slice(0, 1) || "C"}</div><div><strong>{item.job.title}</strong><small>{item.job.company}{item.job.location ? ` · ${item.job.location}` : ""}</small></div>{Number.isFinite(item.score) && <span className="product-match">{item.score}%</span>}</div>
                    ))}
                  </div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section landing-how" id="how-it-works">
          <div className="landing-section-heading reveal"><p>HOW IT WORKS</p><h2>Your journey to the right opportunity</h2><span>Three practical steps, built around your experience.</span></div>
          <div className="landing-step-grid">
            {[{ number: "01", icon: UserRound, title: "Build Your Profile", text: "Turn your experience, skills and goals into a complete career profile." }, { number: "02", icon: Sparkles, title: "AI Resume Analysis", text: "Upload a resume to identify skills and extract useful career signals." }, { number: "03", icon: Compass, title: "Discover Your Match", text: "Explore ranked opportunities based on relevance and skill overlap." }].map((step, index) => { const Icon = step.icon; return <article className="landing-step-card reveal" style={{ "--delay": `${index * 80}ms` }} key={step.number}><div className="landing-step-number">{step.number}</div><div className="landing-step-icon"><Icon size={21} /></div><h3>{step.title}</h3><p>{step.text}</p></article>; })}
          </div>
        </section>

        <section className="landing-section landing-jobs" id="opportunities">
          <div className="landing-section-heading landing-section-heading-row reveal"><div><p>OPPORTUNITIES</p><h2>Opportunities that match your potential</h2><span>Relevant roles, with the context you need to evaluate them.</span></div><Link className="landing-text-link" to={user ? "/search" : "/login"}>Explore All Jobs <ArrowRight size={15} /></Link></div>
          <div className="landing-job-grid">
            {showcaseJobs.length ? showcaseJobs.map((item, index) => (
              <article className="landing-job-card reveal" style={{ "--delay": `${index * 70}ms` }} key={item.job.id || index}><div className="landing-job-card-head"><div className="landing-company-mark">{item.job.company?.slice(0, 1)?.toUpperCase() || "C"}</div>{Number.isFinite(item.score) && <span className="landing-match">{item.score}% match</span>}<button type="button" className="landing-bookmark" aria-label={`Save ${item.job.title}`} onClick={() => user ? api.post(`/jobs/${item.job.id}/save/`).catch(() => {}) : window.location.assign("/login") }><Bookmark size={16} /></button></div><h3>{item.job.title}</h3><p className="landing-job-company">{item.job.company}</p><div className="landing-job-meta"><span>{item.job.location || "Location flexible"}</span><span>{item.job.employment_type?.replaceAll("_", " ") || "Work type not specified"}</span></div>{item.job.required_skills?.length > 0 && <div className="landing-job-skills">{item.job.required_skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>}<Link className="landing-job-action" to={user ? `/jobs/${item.job.id}` : "/login"}>View Details <ArrowRight size={14} /></Link></article>
            )) : <div className="landing-empty reveal">Job listings will appear here as they become available.</div>}
          </div>
        </section>

        <section className="landing-section landing-resume" id="resume-analysis">
          <div className="landing-resume-grid">
            <div className="landing-resume-copy reveal"><p>AI RESUME ANALYSIS</p><h2>Make your resume work smarter</h2><span>Turn extracted skills and profile context into a clearer career plan.</span><Link className="landing-primary-button" to={user ? "/resume" : "/register"}>Analyze Your Resume <ArrowRight size={15} /></Link></div>
            <div className="landing-resume-panel reveal"><div className="resume-panel-head"><div><small>RESUME OVERVIEW</small><strong>{resume?.original_name || "Your career profile"}</strong></div><span>{resume ? "Analyzed" : "Ready"}</span></div><div className="resume-signal-grid"><div><small>EXTRACTED SKILLS</small><strong>{resume?.extracted_skills?.length || "Add a resume"}</strong></div><div><small>PROFILE SIGNALS</small><strong>{resume?.education?.length || 0} education · {resume?.experience?.length || 0} experience</strong></div></div><div className="resume-skills">{resume?.extracted_skills?.length ? resume.extracted_skills.slice(0, 7).map((skill) => <span key={skill}><Check size={12} />{skill}</span>) : ["Skills extraction", "Education signals", "Experience signals"].map((item) => <span key={item}><Check size={12} />{item}</span>)}</div><div className="resume-suggestion"><Sparkles size={16} /><div><strong>Next improvement</strong><small>{resume ? "Review extracted skills and keep your profile accurate." : "Upload a text-based PDF to begin analysis."}</small></div></div></div>
          </div>
        </section>

        <section className="landing-section landing-assistant">
          <div className="landing-assistant-grid"><div className="assistant-preview reveal"><div className="assistant-preview-top"><span><Bot size={16} /></span><div><strong>Career assistant</strong><small><i /> Ready to help</small></div></div><div className="assistant-preview-body"><div className="assistant-question"><UserRound size={14} /><p>Which skills should I develop for a backend role?</p></div><div className="assistant-answer"><span><Bot size={14} /></span><p>Start with Python and SQL, then strengthen API design, testing and deployment. We can compare these with your profile and the roles you are considering.</p></div></div><div className="assistant-preview-input"><span>Ask about roles, skills or your next step...</span><button type="button"><ArrowRight size={15} /></button></div></div><div className="landing-assistant-copy reveal"><p>AI CAREER ASSISTANT</p><h2>Your personal career companion</h2><span>Discuss roles, understand skill gaps and prepare a practical next step.</span><Link className="landing-primary-button" to={user ? "/assistant" : "/login"}>Open Career Assistant <ArrowRight size={15} /></Link></div></div>
        </section>

        <section className="landing-section landing-features" id="features">
          <div className="landing-section-heading reveal"><p>PLATFORM</p><h2>Everything you need for a clearer career search</h2></div>
          <div className="landing-feature-grid">
            {[{ icon: Target, title: "Personalized Recommendations", text: "Rank roles using your profile relevance and listed skills." }, { icon: FileText, title: "Resume Analysis", text: "Extract skills and experience signals from a text-based PDF." }, { icon: Bookmark, title: "Saved Jobs", text: "Keep useful roles together for focused comparison." }, { icon: SlidersHorizontal, title: "Job Search & Filters", text: "Search by meaning, location, experience and employment type." }, { icon: Bot, title: "AI Career Assistant", text: "Explore roles and skill gaps through conversation." }, { icon: UserRound, title: "Profile Management", text: "Maintain the skills and experience that guide recommendations." }].map((feature, index) => { const Icon = feature.icon; return <article className="landing-feature-card reveal" style={{ "--delay": `${index * 65}ms` }} key={feature.title}><span><Icon size={19} /></span><h3>{feature.title}</h3><p>{feature.text}</p></article>; })}
          </div>
        </section>

        <section className="landing-final-cta reveal" id="about"><div><p>YOUR NEXT CHAPTER</p><h2>Your next opportunity starts here.</h2><span>Build your profile, discover opportunities and move forward with confidence.</span></div><Link className="landing-primary-button large" to={user ? "/dashboard" : "/register"}>Get Started <ArrowRight size={17} /></Link></section>
      </main>

      <footer className="landing-footer"><div className="landing-footer-main"><div className="landing-footer-brand"><Link to="/" className="landing-brand"><span className="landing-brand-mark"><Target size={18} /></span><span>CareerMatch <b>AI</b></span></Link><p>Career decisions, supported by relevant information.</p></div><div><strong>Explore</strong><Link to={user ? "/search" : "/login"}>Find jobs</Link><Link to={user ? "/recommendations" : "/login"}>Recommendations</Link><Link to={user ? "/saved-jobs" : "/login"}>Saved jobs</Link></div><div><strong>Platform</strong><a href="#how-it-works">How it works</a><a href="#resume-analysis">Resume analysis</a><Link to={user ? "/assistant" : "/login"}>Career assistant</Link></div><div><strong>Account</strong><Link to="/login">Login</Link><Link to="/register">Create account</Link><Link to={user ? "/profile" : "/login"}>Profile</Link></div></div><div className="landing-footer-bottom"><span>© {new Date().getFullYear()} CareerMatch AI</span><div><span>Privacy policy</span><span>Terms</span><span>Contact</span></div></div></footer>
    </div>
  );
}
