import { ArrowRight, Check, FileText, MapPin, Pencil, Plus, Trash2, Upload, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";

const emptyLists = { skills: [], technologies: [], education: [], experience: [] };

function normalizeProfile(data) {
  return { ...data, ...Object.fromEntries(Object.keys(emptyLists).map((key) => [key, Array.isArray(data[key]) ? data[key] : []])) };
}

function ProfileCollection({ label, values, editing, onChange, placeholder }) {
  const [entry, setEntry] = useState("");
  const add = () => {
    const value = entry.trim();
    if (value && !values.some((item) => item.toLowerCase() === value.toLowerCase())) onChange([...values, value]);
    setEntry("");
  };

  return (
    <div className="profile-data-block">
      <h3>{label}</h3>
      {values.length ? (
        <div className="profile-value-list">
          {values.map((value) => (
            <span className={`profile-value-chip ${editing ? "editable" : ""}`} key={value}>
              {value}
              {editing && <button type="button" aria-label={`Remove ${value}`} onClick={() => onChange(values.filter((item) => item !== value))}><X size={13} /></button>}
            </span>
          ))}
        </div>
      ) : <p className="profile-empty-value">Not added yet</p>}
      {editing && <div className="profile-add-row"><input value={entry} onChange={(event) => setEntry(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), add())} placeholder={placeholder} /><button type="button" className="profile-add-button" onClick={add} disabled={!entry.trim()}><Plus size={15} /> Add</button></div>}
    </div>
  );
}

export default function ProfilePage() {
  const { onProfileUpdate } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/accounts/profile/")
      .then(({ data }) => {
        if (!active) return;
        const loaded = normalizeProfile(data);
        setProfile(loaded);
        setDraft(loaded);
      })
      .catch((requestError) => active && setError(getErrorMessage(requestError)))
      .finally(() => active && setLoading(false));
    api.get("/resumes/")
      .then(({ data }) => active && setResumes(data.results || data))
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const change = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const beginEdit = () => { setDraft(profile); setEditing(true); setError(""); setNotice(""); };
  const cancelEdit = () => { setDraft(profile); setEditing(false); setError(""); };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.patch("/accounts/profile/", draft);
      const saved = normalizeProfile(data);
      setProfile(saved);
      setDraft(saved);
      onProfileUpdate(data);
      setEditing(false);
      setNotice("Profile changes saved.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const deleteResume = async (resumeId) => {
    setDeleting(resumeId);
    setError("");
    try {
      await api.delete(`/resumes/${resumeId}/`);
      setResumes((current) => current.filter((resume) => resume.id !== resumeId));
      setNotice("Resume removed.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <div className="loading-state">Loading your profile…</div>;
  if (!profile) return <div className="profile-page"><div className="alert error">{error || "Profile unavailable."}</div></div>;

  const display = editing ? draft : profile;
  const initials = [profile.first_name, profile.last_name].filter(Boolean).map((name) => name[0]).join("").toUpperCase() || profile.username?.slice(0, 1).toUpperCase() || "?";

  return (
    <div className="page-stack profile-page">
      <header className="profile-page-header">
        <div className="profile-identity">
          <div className="profile-avatar-large" aria-label="Profile initials">{initials}</div>
          <div className="profile-identity-copy">
            <p className="profile-eyebrow">MY PROFILE</p>
            <h1>{[profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.username}</h1>
            <p>{profile.headline || "Add a professional headline to introduce your experience."}</p>
          </div>
        </div>
        {!editing && <button type="button" className="profile-primary-action" onClick={beginEdit}><Pencil size={15} /> Edit Profile</button>}
      </header>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="profile-notice" role="status">{notice}</div>}

      <form className="profile-form" onSubmit={save}>
        {editing && <div className="profile-edit-bar"><span>Editing your profile</span><div><button type="button" className="profile-secondary-action" onClick={cancelEdit}>Cancel</button><button type="submit" className="profile-primary-action" disabled={saving}>{saving ? "Saving…" : <><Check size={15} /> Save Changes</>}</button></div></div>}

        <section className="profile-panel">
          <div className="profile-section-heading"><span className="profile-section-icon"><UserRound size={17} /></span><div><h2>Personal information</h2><p>Your account details and professional introduction.</p></div></div>
          <div className="profile-field-grid">
            <label className="profile-field"><span>First name</span>{editing ? <input value={display.first_name || ""} onChange={(event) => change("first_name", event.target.value)} /> : <strong>{profile.first_name || "Not provided"}</strong>}</label>
            <label className="profile-field"><span>Last name</span>{editing ? <input value={display.last_name || ""} onChange={(event) => change("last_name", event.target.value)} /> : <strong>{profile.last_name || "Not provided"}</strong>}</label>
            <label className="profile-field"><span>Username</span><strong>{profile.username || "Not provided"}</strong></label>
            <label className="profile-field"><span>Email</span><strong>{profile.email || "Not provided"}</strong></label>
            <label className="profile-field"><span>Professional headline</span>{editing ? <input maxLength="180" value={display.headline || ""} onChange={(event) => change("headline", event.target.value)} placeholder="e.g. Product designer" /> : <strong>{profile.headline || "Not provided"}</strong>}</label>
            <label className="profile-field"><span><MapPin size={13} /> Location</span>{editing ? <input value={display.location || ""} onChange={(event) => change("location", event.target.value)} placeholder="City, region or remote" /> : <strong>{profile.location || "Not provided"}</strong>}</label>
            <label className="profile-field profile-field-wide"><span>About</span>{editing ? <textarea rows="3" value={display.bio || ""} onChange={(event) => change("bio", event.target.value)} placeholder="Summarize your experience and what you are looking for." /> : <p>{profile.bio || "Not provided"}</p>}</label>
          </div>
        </section>

        <section className="profile-panel">
          <div className="profile-section-heading"><span className="profile-section-icon"><FileText size={17} /></span><div><h2>Education</h2><p>Education details from your career profile.</p></div></div>
          <ProfileCollection label="Education details" values={display.education} editing={editing} onChange={(value) => change("education", value)} placeholder="Add a degree, school or qualification" />
        </section>

        <section className="profile-panel">
          <div className="profile-section-heading"><span className="profile-section-icon"><Check size={17} /></span><div><h2>Skills & technical expertise</h2><p>Skills and technologies used to personalize job matches.</p></div></div>
          <div className="profile-field-grid profile-collection-grid">
            <ProfileCollection label="Skills" values={display.skills} editing={editing} onChange={(value) => change("skills", value)} placeholder="Add a skill" />
            <ProfileCollection label="Technologies" values={display.technologies} editing={editing} onChange={(value) => change("technologies", value)} placeholder="Add a technology" />
          </div>
        </section>

        <section className="profile-panel">
          <div className="profile-section-heading"><span className="profile-section-icon"><MapPin size={17} /></span><div><h2>Career preferences</h2><p>Use your existing headline, location and experience to describe your direction.</p></div></div>
          <ProfileCollection label="Experience" values={display.experience} editing={editing} onChange={(value) => change("experience", value)} placeholder="Add a role or experience detail" />
        </section>

        <section className="profile-panel profile-resume-panel">
          <div className="profile-section-heading"><span className="profile-section-icon"><Upload size={17} /></span><div><h2>Resume</h2><p>Upload, analyze or manage your resume files.</p></div><Link className="profile-secondary-action" to="/resume"><Upload size={14} /> Upload or manage</Link></div>
          {resumes.length ? <div className="profile-resume-list">{resumes.map((resume) => <div className="profile-resume-row" key={resume.id}><FileText size={17} /><div><strong>{resume.original_name}</strong><span>{new Date(resume.created_at).toLocaleDateString()} · {resume.extracted_skills?.length || 0} skills found</span></div><button type="button" aria-label={`Delete ${resume.original_name}`} disabled={deleting === resume.id} onClick={() => deleteResume(resume.id)}><Trash2 size={15} /></button></div>)}</div> : <div className="profile-resume-empty"><span>No resumes uploaded</span><Link to="/resume">Open resume analysis <ArrowRight size={14} /></Link></div>}
        </section>

        {editing && <div className="profile-bottom-actions"><button type="button" className="profile-secondary-action" onClick={cancelEdit}>Cancel</button><button type="submit" className="profile-primary-action" disabled={saving}>{saving ? "Saving…" : <><Check size={15} /> Save Changes</>}</button></div>}
        {!editing && <p className="profile-updated">Last updated {profile.updated_at ? new Date(profile.updated_at).toLocaleDateString() : "not available"}</p>}
      </form>
    </div>
  );
}