import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function JobCard({ item }) {
  const job = item.job || item;
  return (
    <article className="job-card">
      <div className="job-logo">{job.company?.slice(0, 1)?.toUpperCase() || "J"}</div>
      <div className="job-card-main">
        <div className="job-title-row">
          <div>
            <Link className="job-title" to={`/jobs/${job.id}`}>{job.title}</Link>
            <p className="muted">{job.company}</p>
          </div>
          {Number.isFinite(item.score) && <span className="match-pill">{item.score}% match</span>}
        </div>
        <div className="job-meta">
          <span><MapPin size={14} />{job.location || "Location flexible"}</span>
          <span>{job.experience_level?.replace("_", " ") || "All levels"}</span>
          <span>{job.employment_type?.replace("_", " ") || "Employment type flexible"}</span>
        </div>
        {item.explanation && <p className="job-explanation">{item.explanation}</p>}
        {item.missing_skills?.length > 0 && (
          <p className="skill-note"><strong>To develop:</strong> {item.missing_skills.slice(0, 4).join(", ")}</p>
        )}
      </div>
      <Link aria-label={`View ${job.title}`} className="icon-link" to={`/jobs/${job.id}`}><ArrowUpRight size={18} /></Link>
    </article>
  );
}
