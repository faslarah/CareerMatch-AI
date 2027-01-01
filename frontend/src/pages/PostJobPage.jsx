import { ArrowRight, BriefcaseBusiness, Plus, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import api, { getErrorMessage } from "../services/api";

const EXPERIENCE_LEVELS = [
  { value: "internship", label: "Internship" },
  { value: "entry", label: "Entry level" },
  { value: "mid", label: "Mid level" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead" },
];

const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

export default function PostJobPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    company: "",
    description: "",
    location: "",
    experience_level: "entry",
    employment_type: "full_time",
    required_skills: [],
  });
  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const change = (key, value) => setForm({ ...form, [key]: value });

  const addSkill = () => {
    const skill = newSkill.trim();
    if (skill && !form.required_skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      change("required_skills", [...form.required_skills, skill]);
    }
    setNewSkill("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.required_skills.length) { setError("Add at least one required skill."); return; }
    setLoading(true); setError("");
    try {
      await api.post("/jobs/", form);
      navigate("/search");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">STAFF — POST A LISTING</p>
          <h1>Add a job listing.</h1>
          <p className="muted">New listings are immediately visible to candidates and included in semantic search and recommendations.</p>
        </div>
        <Link className="button outline" to="/search"><BriefcaseBusiness size={16} /> View all jobs</Link>
      </div>

      {error && <div className="alert error">{error}</div>}

      <form className="settings-card form-stack" onSubmit={submit}>
        <div className="settings-heading">
          <div className="avatar profile-avatar"><Plus size={20} /></div>
          <div><h2>Job details</h2><p className="muted">Fill in all fields — richer descriptions improve matching quality.</p></div>
        </div>

        <div className="form-row">
          <label>Job title *<input required maxLength="180" value={form.title} onChange={(e) => change("title", e.target.value)} placeholder="e.g. Senior React Developer" /></label>
          <label>Company *<input required maxLength="180" value={form.company} onChange={(e) => change("company", e.target.value)} placeholder="e.g. Acme Corp" /></label>
        </div>

        <label>Description *<textarea required rows="6" value={form.description} onChange={(e) => change("description", e.target.value)} placeholder="Describe the role, responsibilities, team, and what success looks like…" /></label>

        <label>Location<input maxLength="180" value={form.location} onChange={(e) => change("location", e.target.value)} placeholder="e.g. Remote, New York NY, London UK" /></label>

        <div className="form-row">
          <label>Experience level *
            <select value={form.experience_level} onChange={(e) => change("experience_level", e.target.value)}>
              {EXPERIENCE_LEVELS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>Employment type *
            <select value={form.employment_type} onChange={(e) => change("employment_type", e.target.value)}>
              {EMPLOYMENT_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        <div className="skill-edit-section">
          <label>Required skills *</label>
          <p className="small-note">Skills are used for matching and semantic search. Be precise.</p>
          <div className="tag-list">
            {form.required_skills.map((skill) => (
              <span className="skill-tag editable" key={skill}>
                {skill}
                <button aria-label={`Remove ${skill}`} type="button" onClick={() => change("required_skills", form.required_skills.filter((s) => s !== skill))}><X size={13} /></button>
              </span>
            ))}
          </div>
          <div className="add-skill-row">
            <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Type a skill and press Enter" />
            <button className="button outline" type="button" onClick={addSkill}><Plus size={16} /> Add</button>
          </div>
        </div>

        <div className="settings-footer">
          <span className="small-note">The listing will be immediately visible to all candidates.</span>
          <button className="button primary" disabled={loading}>{loading ? "Posting..." : <><BriefcaseBusiness size={16} /> Post listing</>}</button>
        </div>
      </form>
    </div>
  );
}
