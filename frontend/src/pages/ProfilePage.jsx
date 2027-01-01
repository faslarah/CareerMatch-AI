import { Check, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";

export default function ProfilePage() {
  const { onProfileUpdate } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [newSkill, setNewSkill] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { api.get("/accounts/profile/").then(({ data }) => setProfile(data)).catch((e) => setError(getErrorMessage(e))); }, []);
  const change = (key, value) => setProfile({ ...profile, [key]: value });
  const addSkill = () => {
    const skill = newSkill.trim();
    if (skill && !profile.skills.some((item) => item.toLowerCase() === skill.toLowerCase())) change("skills", [...profile.skills, skill]);
    setNewSkill("");
  };
  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    try { const { data } = await api.patch("/accounts/profile/", profile); setProfile(data); onProfileUpdate(data); setNotice("Your profile has been updated."); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setSaving(false); }
  };
  if (!profile && !error) return <div className="loading-state">Loading your profile…</div>;
  if (error && !profile) return <div className="alert error">{error}</div>;
  return <div className="page-stack profile-page">
    <div className="page-header"><div><p className="eyebrow">YOUR INFORMATION</p><h1>Profile settings</h1><p className="muted">A more complete profile means more relevant job suggestions.</p></div></div>
    {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
    <form className="settings-card form-stack" onSubmit={save}><div className="settings-heading"><div className="avatar profile-avatar">{(profile.first_name || profile.username || "U").slice(0, 1).toUpperCase()}</div><div><h2>Candidate profile</h2><p className="muted">{profile.email}</p></div></div>
      <div className="form-row"><label>First name<input value={profile.first_name || ""} onChange={(e) => change("first_name", e.target.value)} /></label><label>Last name<input value={profile.last_name || ""} onChange={(e) => change("last_name", e.target.value)} /></label></div>
      <label>Professional headline<input maxLength="180" value={profile.headline} onChange={(e) => change("headline", e.target.value)} placeholder="e.g. Early-career software developer" /></label>
      <label>Location<input value={profile.location} onChange={(e) => change("location", e.target.value)} placeholder="City, country, or Remote" /></label>
      <label>About you<textarea rows="4" value={profile.bio} onChange={(e) => change("bio", e.target.value)} placeholder="A short overview of your experience and what you're looking for…" /></label>
      <div className="skill-edit-section"><label>Skills</label><p className="small-note">Keep this list accurate; skills help us rank relevant opportunities.</p><div className="tag-list">{profile.skills.map((skill) => <span className="skill-tag editable" key={skill}>{skill}<button aria-label={`Remove ${skill}`} type="button" onClick={() => change("skills", profile.skills.filter((item) => item !== skill))}><X size={13} /></button></span>)}</div><div className="add-skill-row"><input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Add a skill" /><button className="button outline" type="button" onClick={addSkill}><Plus size={16} /> Add</button></div></div>
      <div className="settings-footer"><span className="small-note">Profile updated {new Date(profile.updated_at).toLocaleDateString()}</span><button className="button primary" disabled={saving}>{saving ? "Saving..." : <><Check size={16} /> Save changes</>}</button></div>
    </form>
  </div>;
}
