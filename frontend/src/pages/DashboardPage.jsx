import { ArrowRight, ArrowUpRight, BriefcaseBusiness, FileText, Search, Sparkles, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import JobCard from "../components/JobCard";

export default function DashboardPage() {
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [jobs, setJobs] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([api.get("/accounts/profile/"), api.get("/matching/recommendations/"), api.get("/jobs/"), api.get("/matching/recent-searches/")])
      .then(([p, r, j, s]) => {
        if (!active) return;
        setProfile(p.data);
        setMatches(r.data.results || []);
        setJobs(j.data.count ?? j.data.length ?? 0);
        setRecentSearches(s.data);
      })
      .catch((e) => active && setError(getErrorMessage(e)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);
  const completed = Boolean(profile?.skills?.length);
  return (
    <div className="page-stack">
      <div className="page-header dashboard-greeting"><div><p className="eyebrow">YOUR CAREER WORKSPACE</p><h1>Good to see you{profile?.first_name ? `, ${profile.first_name}` : ""}.</h1><p className="muted">A little clarity can go a long way. Here's where to start.</p></div><Link className="button primary" to="/search"><Search size={17} /> Explore jobs</Link></div>
      {error && <div className="alert error">{error}</div>}
      <section className="welcome-card"><div className="welcome-content"><span className="welcome-icon"><Sparkles size={20} /></span><p className="eyebrow light">A GOOD PLACE TO BEGIN</p><h2>{completed ? "Your profile is taking shape." : "Let's start with your experience."}</h2><p>{completed ? "We've found some opportunities that could align with your skills." : "Add a few skills or upload your resume so your recommendations have a little more context."}</p><Link className="text-button white-text" to={completed ? "/recommendations" : "/resume"}>{completed ? "View your recommendations" : "Build your career profile"} <ArrowRight size={17} /></Link></div><div className="welcome-art"><div className="art-ring"><TrendingUp size={40} /></div><span className="art-star">✳</span><span className="art-sparkle"><Sparkles size={18} /></span></div></section>
      <div className="stats-grid">
        <div className="stat-card"><span className="stat-icon mint"><BriefcaseBusiness size={18} /></span><div><span>Active opportunities</span><strong>{loading ? "—" : jobs}</strong></div><span className="stat-trend">Listed roles</span></div>
        <div className="stat-card"><span className="stat-icon lavender"><TrendingUp size={18} /></span><div><span>Profile skills</span><strong>{loading ? "—" : profile?.skills?.length || 0}</strong></div><span className="stat-trend">{completed ? "Looking good" : "Add your skills"}</span></div>
        <div className="stat-card"><span className="stat-icon peach"><FileText size={18} /></span><div><span>Career matches</span><strong>{loading ? "—" : matches.length}</strong></div><span className="stat-trend">Top recommendations</span></div>
      </div>
      <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Your recommended roles</h2></div><Link className="inline-link" to="/recommendations">See all <ArrowUpRight size={16} /></Link></div>
        {loading ? <div className="loading-state">Finding roles that fit your profile…</div> : matches.length ? <div className="job-list">{matches.slice(0, 3).map((item) => <JobCard key={item.job.id} item={item} />)}</div> : <div className="empty-state"><BriefcaseBusiness size={23} /><h3>Your next match is waiting</h3><p>Add skills to your profile or try a natural language search.</p><Link className="button outline" to="/search">Search jobs <ArrowRight size={16} /></Link></div>}
      </section>
      {profile?.skills?.length > 0 && <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">YOUR EXPERIENCE</p><h2>Skills in your profile</h2></div><Link className="inline-link" to="/profile">Edit profile <ArrowUpRight size={16} /></Link></div><div className="tag-list">{profile.skills.map((skill) => <span className="skill-tag" key={skill}>{skill}</span>)}</div></section>}
      {recentSearches.length > 0 && <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p><h2>Recent searches</h2></div></div><div className="recent-search-list">{recentSearches.map((item) => <Link key={item.id} className="recent-search" to={`/search?q=${encodeURIComponent(item.query)}`}><Search size={15} /><span>{item.query}</span><ArrowUpRight size={14} /></Link>)}</div></section>}
    </div>
  );
}
