import { ArrowRight, Bookmark, BriefcaseBusiness, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import JobCard from "../components/JobCard";

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/jobs/saved/")
      .then(({ data }) => setJobs(data.results || []))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const unsave = async (jobId) => {
    try {
      await api.delete(`/jobs/${jobId}/save/`);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">YOUR BOOKMARKS</p>
          <h1>Saved jobs.</h1>
          <p className="muted">Roles you've bookmarked for later. Revisit, compare, or discuss them with the assistant.</p>
        </div>
        <Link className="button outline" to="/search"><Sparkles size={16} /> Find more roles</Link>
      </div>
      {error && <div className="alert error">{error}</div>}
      {loading ? (
        <div className="loading-state">Loading your saved jobs…</div>
      ) : jobs.length ? (
        <div className="job-list">
          {jobs.map((job) => (
            <div key={job.id} className="saved-job-row">
              <JobCard item={{ job }} showSave={false} />
              <button
                className="button outline unsave-btn"
                title="Remove from saved"
                onClick={() => unsave(job.id)}
              >
                <Bookmark size={15} /> Unsave
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Bookmark size={23} />
          <h3>No saved jobs yet</h3>
          <p>Bookmark roles while searching so you can come back to them later.</p>
          <Link className="button primary" to="/search">Start exploring <ArrowRight size={16} /></Link>
        </div>
      )}
    </div>
  );
}
