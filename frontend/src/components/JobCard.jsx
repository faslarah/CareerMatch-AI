import { ArrowUpRight, Bookmark, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";

export default function JobCard({ item, showSave = true, variant = "default" }) {
  const job = item.job || item;
  const postedDate = job.created_at ? new Date(job.created_at) : null;
  const postedLabel = postedDate && !Number.isNaN(postedDate.getTime())
    ? `Posted ${postedDate.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
    : null;
  const [saved, setSaved] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!showSave) return;
    let active = true;
    api.get(`/jobs/${job.id}/save/`)
      .then(({ data }) => active && setSaved(data.saved))
      .catch(() => active && setSaved(false));
    return () => { active = false; };
  }, [job.id, showSave]);

  const toggleSave = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const { data } = saved
        ? await api.delete(`/jobs/${job.id}/save/`)
        : await api.post(`/jobs/${job.id}/save/`);
      setSaved(data.saved);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className={`job-card ${variant === "recommended" ? "job-card-recommended" : ""}`}>
      <div className="job-card-head">
        <div className="job-logo" aria-hidden="true">{job.company?.slice(0, 1)?.toUpperCase() || "J"}</div>
        <div className="job-card-heading">
          <Link className="job-title" to={`/jobs/${job.id}`}>{job.title}</Link>
          <p className="job-company">{job.company}</p>
        </div>
        <div className="job-card-actions">
          {Number.isFinite(item.score) && <span className="match-pill">{item.score}% match</span>}
          {showSave && <button type="button" className="bookmark-button" title={saveError || (saved ? "Remove saved job" : "Save job")} aria-label={saveError || (saved ? "Remove saved job" : "Save job")} aria-pressed={Boolean(saved)} disabled={saving || saved === null} onClick={toggleSave}><Bookmark size={16} fill={saved ? "currentColor" : "none"} /></button>}
        </div>
      </div>
      <div className="job-meta">
        <span><MapPin size={14} />{job.location || "Location flexible"}</span>
        <span>{job.employment_type?.replaceAll("_", " ") || "Work type not specified"}</span>
        <span>{job.experience_level?.replaceAll("_", " ") || "All levels"} experience</span>
        {postedLabel && <span>{postedLabel}</span>}
      </div>
      {(job.salary || job.stipend) && <p className="job-pay">{job.salary || job.stipend}</p>}
      {job.required_skills?.length > 0 && <div className="job-skill-list">{job.required_skills.slice(0, 5).map((skill) => <span key={skill}>{skill}</span>)}</div>}
      {item.missing_skills?.length > 0 && <p className="skill-note"><strong>Skills to develop:</strong> {item.missing_skills.slice(0, 3).join(", ")}</p>}
      <div className="job-card-footer"><Link className="job-detail-link" to={`/jobs/${job.id}`}>View Details <ArrowUpRight size={15} /></Link></div>
    </article>
  );
}
