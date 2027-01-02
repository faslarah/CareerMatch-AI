import { ArrowRight, ArrowUpRight, Bookmark, BriefcaseBusiness, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import JobCard from "../components/JobCard";

export default function DashboardPage() {
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [jobs, setJobs] = useState(0);
  const [savedJobs, setSavedJobs] = useState(0);
  const [sort, setSort] = useState("best");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([api.get("/accounts/profile/"), api.get("/matching/recommendations/"), api.get("/jobs/"), api.get("/jobs/saved/"), api.get("/matching/recent-searches/")])
      .then(([p, r, j, saved, s]) => {
        if (!active) return;
        setProfile(p.data);
        setMatches(r.data.results || []);
        setJobs(j.data.count ?? j.data.length ?? 0);
        const savedRows = saved.data.results || saved.data;
        setSavedJobs(savedRows.length);
        setRecentSearches(s.data);
      })
      .catch((e) => active && setError(getErrorMessage(e)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);
  const profileFields = [profile?.first_name, profile?.last_name, profile?.headline, profile?.location, profile?.bio, profile?.skills?.length, profile?.education?.length, profile?.experience?.length];
  const completedFields = profileFields.filter((value) => Boolean(Array.isArray(value) ? value.length : value)).length;
  const completion = profile ? Math.round((completedFields / profileFields.length) * 100) : 0;
  const sortedMatches = useMemo(() => {
    const rows = [...matches];
    return sort === "recent"
      ? rows.sort((a, b) => new Date(b.job.created_at || 0) - new Date(a.job.created_at || 0))
      : rows.sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
  }, [matches, sort]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const displayName = profile?.first_name || profile?.username || "there";
  return (
    <div className="page-stack dashboard-page">
      <div className="dashboard-welcome">
        <div><p className="eyebrow">YOUR CAREER WORKSPACE</p><h1>{greeting}, {displayName}.</h1><p className="muted">Review your matches and keep the search moving.</p></div>
        <Link className="button primary" to="/search"><Search size={16} /> Explore jobs</Link>
      </div>
      {error && <div className="alert error">{error}</div>}

      <section className="profile-completion-card">
        <div className="profile-completion-copy"><div className="profile-completion-heading"><span>Profile completion</span><strong>{loading ? "—" : `${completion}%`}</strong></div><div className="completion-track"><div style={{ width: `${completion}%` }} /></div></div>
        <Link className="profile-completion-action" to="/profile">Complete profile <ArrowRight size={15} /></Link>
      </section>

      <div className="stats-grid">
        <div className="stat-card"><span className="stat-icon mint"><BriefcaseBusiness size={18} /></span><div><span>Available jobs</span><strong>{loading ? "—" : jobs}</strong></div></div>
        <div className="stat-card"><Link className="stat-card-link" to="/saved-jobs"><span className="stat-icon lavender"><Bookmark size={18} /></span><div><span>Saved jobs</span><strong>{loading ? "—" : savedJobs}</strong></div><ArrowUpRight size={15} /></Link></div>
        <div className="stat-card"><span className="stat-icon peach"><BriefcaseBusiness size={18} /></span><div><span>Applications</span><strong>—</strong></div><span className="stat-trend">Not tracked yet</span></div>
      </div>
      <section className="recommendations-section">
        <div className="section-title-row recommendations-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Recommended for you</h2><p className="recommendations-subtitle">Roles ranked by the skills and experience in your profile.</p></div><Link className="inline-link" to="/recommendations">View all jobs <ArrowUpRight size={15} /></Link></div>
        <div className="recommendation-toolbar"><span>{loading ? "Loading matches" : `${matches.length} recommendations`}</span><div className="sort-control" aria-label="Sort recommendations"><button type="button" className={sort === "best" ? "active" : ""} onClick={() => setSort("best")}>Best Match</button><button type="button" className={sort === "recent" ? "active" : ""} onClick={() => setSort("recent")}>Most Recent</button></div></div>
        {loading ? <div className="loading-state">Finding roles that fit your profile…</div> : sortedMatches.length ? <div className="dashboard-job-grid">{sortedMatches.slice(0, 4).map((item) => <JobCard key={item.job.id} item={item} />)}</div> : <div className="empty-state"><BriefcaseBusiness size={23} /><h3>Your next match is waiting</h3><p>Add skills to your profile or try a natural language search.</p><Link className="button outline" to="/search">Search jobs <ArrowRight size={16} /></Link></div>}
      </section>
      {profile?.skills?.length > 0 && <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">YOUR EXPERIENCE</p><h2>Skills in your profile</h2></div><Link className="inline-link" to="/profile">Edit profile <ArrowUpRight size={16} /></Link></div><div className="tag-list">{profile.skills.map((skill) => <span className="skill-tag" key={skill}>{skill}</span>)}</div></section>}
      {recentSearches.length > 0 && <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p><h2>Recent searches</h2></div></div><div className="recent-search-list">{recentSearches.map((item) => <Link key={item.id} className="recent-search" to={`/search?q=${encodeURIComponent(item.query)}`}><Search size={15} /><span>{item.query}</span><ArrowUpRight size={14} /></Link>)}</div></section>}
    </div>
  );
}
