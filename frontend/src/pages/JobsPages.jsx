import { ArrowLeft, ArrowRight, MapPin, Search, Sparkles } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import JobCard from "../components/JobCard";

export function JobSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  const pageSize = 12;
  const search = async (event) => {
    event?.preventDefault();
    const term = query.trim();
    setSearchParams({
      ...(term && { q: term }),
      ...(location.trim() && { location: location.trim() }),
      ...(experienceLevel && { experience_level: experienceLevel }),
      ...(employmentType && { employment_type: employmentType }),
      page: "1",
    });
  };
  useEffect(() => {
    let active = true;
    const term = searchParams.get("q");
    const place = searchParams.get("location") || "";
    const level = searchParams.get("experience_level") || "";
    const type = searchParams.get("employment_type") || "";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const filters = {
      ...(place && { location: place }),
      ...(level && { experience_level: level }),
      ...(type && { employment_type: type }),
    };
    setLocation(place);
    setExperienceLevel(level);
    setEmploymentType(type);
    setLoading(true);
    setError("");
    if (!term) {
      setSearched(false);
      setQuery("");
      api.get("/jobs/", { params: filters })
        .then(({ data }) => {
          if (!active) return;
          const rows = data.results || data;
          setResults(rows);
          setCount(data.count ?? rows.length);
        })
        .catch((e) => active && setError(getErrorMessage(e)))
        .finally(() => active && setLoading(false));
    } else {
      setQuery(term);
      setSearched(true);
      api.get("/matching/search/", { params: { q: term, page, page_size: pageSize, ...filters } })
        .then(({ data }) => {
          if (!active) return;
          setResults(data.results || []);
          setCount(data.count || 0);
        })
        .catch((e) => active && setError(getErrorMessage(e)))
        .finally(() => active && setLoading(false));
    }
    return () => { active = false; };
  }, [searchParams]);
  return (
    <div className="page-stack jobs-page explore-jobs-page">
      <div className="page-header jobs-page-header"><div><p className="eyebrow">EXPLORE OPPORTUNITIES</p><h1>Find Your Next Opportunity</h1><p className="muted">Search by role, skills, location, experience and work type.</p></div></div>
      <form className="search-panel" onSubmit={search}><div className="search-input-wrap"><Search size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Python developer jobs for freshers with Django experience" /></div><input className="location-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" /><select className="filter-select" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}><option value="">All experience</option><option value="internship">Internship</option><option value="entry">Entry level</option><option value="mid">Mid level</option><option value="senior">Senior</option><option value="lead">Lead</option></select><select className="filter-select" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}><option value="">All types</option><option value="full_time">Full-time</option><option value="part_time">Part-time</option><option value="contract">Contract</option><option value="internship">Internship</option></select><button className="button primary" disabled={loading}>{loading ? "Searching..." : "Search"} <ArrowRight size={16} /></button><p className="search-helper"><Sparkles size={14} /> Try describing skills, seniority, industry, or work style.</p></form>
      {error && <div className="alert error">{error}</div>}
      <section className="section-block job-results-section"><div className="section-title-row"><div><p className="eyebrow">{searched ? "SEARCH RESULTS" : "OPPORTUNITIES TO EXPLORE"}</p><h2>{searched ? `Results for “${query}”` : "Open roles"}</h2></div>{results.length > 0 && <span className="muted">{count} roles</span>}</div>
        {loading ? <div className="loading-state">Searching for relevant roles…</div> : results.length ? <div className="job-list jobs-results-list">{results.map((item) => <JobCard item={item} key={item.job?.id ?? item.id} />)}</div> : <div className="empty-state"><Search size={23} /><h3>{searched ? "No roles found just yet" : "No active job listings"}</h3><p>Try a broader search, another location, or check back later.</p></div>}
        {searched && count > pageSize && <div className="pagination-controls"><button className="button outline" disabled={Number(searchParams.get("page") || 1) <= 1} onClick={() => setSearchParams({ q: query, ...(location && { location }), ...(experienceLevel && { experience_level: experienceLevel }), ...(employmentType && { employment_type: employmentType }), page: String(Math.max(1, Number(searchParams.get("page") || 1) - 1)) })}>Previous</button><span>Page {searchParams.get("page") || 1} of {Math.ceil(count / pageSize)}</span><button className="button outline" disabled={Number(searchParams.get("page") || 1) >= Math.ceil(count / pageSize)} onClick={() => setSearchParams({ q: query, ...(location && { location }), ...(experienceLevel && { experience_level: experienceLevel }), ...(employmentType && { employment_type: employmentType }), page: String(Number(searchParams.get("page") || 1) + 1) })}>Next</button></div>}
      </section>
    </div>
  );
}

export function RecommendationsPage() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/matching/recommendations/").then(({ data }) => setResults(data.results || []))
      .catch((e) => setError(getErrorMessage(e))).finally(() => setLoading(false));
  }, []);
  return <div className="page-stack jobs-page recommendations-page">
    <div className="page-header jobs-page-header"><div><p className="eyebrow">PERSONALIZED TO YOU</p><h1>Recommended jobs</h1><p className="muted">Ranked using your profile relevance and skill overlap. Scores are not hiring probabilities.</p></div><Link className="button outline" to="/profile">Update profile</Link></div>
    {error && <div className="alert error">{error}</div>}
    {loading ? <div className="loading-state">Matching your profile to open roles…</div> : results.length ? <div className="job-list recommendations-list">{results.map((item) => <JobCard key={item.job.id} item={item} variant="recommended" />)}</div> : <div className="empty-state"><Sparkles size={23} /><h3>Build your profile to get recommendations</h3><p>Add skills or upload a resume so we can compare your experience with open roles.</p><Link className="button primary" to="/resume">Analyze my resume <ArrowRight size={16} /></Link></div>}
  </div>;
}

export function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [match, setMatch] = useState(null);
  const [error, setError] = useState("");
  const [matchError, setMatchError] = useState("");
  useEffect(() => {
    setJob(null); setMatch(null); setError(""); setMatchError("");
    Promise.allSettled([api.get(`/jobs/${id}/`), api.get(`/matching/jobs/${id}/match/`)])
      .then(([detail, recs]) => {
        if (detail.status === "rejected") setError(getErrorMessage(detail.reason));
        else setJob(detail.value.data);
        if (recs.status === "rejected") setMatchError(getErrorMessage(recs.reason));
        else setMatch(recs.value.data);
      });
  }, [id]);
  if (error) return <div className="page-stack"><Link className="back-link" to="/search"><ArrowLeft size={16} /> Back to jobs</Link><div className="alert error">{error}</div></div>;
  if (!job) return <div className="loading-state">Loading job details…</div>;
  return <div className="page-stack">
    <Link className="back-link" to="/search"><ArrowLeft size={16} /> Back to jobs</Link>
    <div className="detail-layout"><article className="detail-main">
      <div className="detail-heading"><div className="job-logo large">{job.company.slice(0, 1).toUpperCase()}</div><div><p className="eyebrow">{job.company}</p><h1>{job.title}</h1><div className="job-meta"><span><MapPin size={14} />{job.location || "Location flexible"}</span><span>{job.experience_level} level</span><span>{job.employment_type?.replace("_", " ")}</span></div></div></div>
      {match && <div className="match-explanation"><span className="match-score-large">{match.score}%</span><div><strong>Your relevance match</strong><p>{match.explanation}</p></div></div>}
      {matchError && <p className="small-note">We couldn't calculate your profile match right now: {matchError}</p>}
      <section className="detail-section"><h2>About the role</h2><p className="description-text">{job.description}</p></section>
      <section className="detail-section"><h2>Skills for this role</h2><div className="tag-list">{job.required_skills.map((skill) => <span key={skill} className={`skill-tag ${match?.matched_skills?.includes(skill) ? "matched" : ""}`}>{skill}</span>)}</div></section>
      {match?.missing_skills?.length > 0 && <section className="detail-section"><h2>Skills to explore</h2><p className="muted">Your profile doesn't currently list these skills. Add them if you have the experience, or use them as learning goals.</p><div className="tag-list">{match.missing_skills.map((skill) => <span key={skill} className="skill-tag missing">{skill}</span>)}</div></section>}
    </article><aside className="detail-sidebar"><div className="side-card"><p className="eyebrow">ROLE SNAPSHOT</p><div className="snapshot-row"><span>Company</span><strong>{job.company}</strong></div><div className="snapshot-row"><span>Location</span><strong>{job.location || "Flexible"}</strong></div><div className="snapshot-row"><span>Experience</span><strong>{job.experience_level}</strong></div><div className="snapshot-row"><span>Employment</span><strong>{job.employment_type?.replace("_", " ")}</strong></div><Link className="button primary full" to={`/assistant?job_id=${job.id}`}>Discuss this role <ArrowRight size={16} /></Link><p className="small-note">This listing is for discovery. Contact the employer through their official channels to apply.</p></div></aside></div>
  </div>;
}
