import { CheckCircle2, FileText, RefreshCw, Trash2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";

export default function ResumePage() {
  const { onProfileUpdate } = useOutletContext();
  const inputRef = useRef(null);
  const [resume, setResume] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [profile, setProfile] = useState(null);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const refresh = async () => {
    const [r, p] = await Promise.all([api.get("/resumes/"), api.get("/accounts/profile/")]);
    setResumes(r.data.results || r.data); setProfile(p.data);
    onProfileUpdate(p.data);
  };
  useEffect(() => { refresh().catch((e) => setError(getErrorMessage(e))); }, []);
  const upload = async (selected = file) => {
    if (!selected) return;
    setLoading(true); setError(""); setResume(null);
    const data = new FormData(); data.append("file", selected);
    try {
      const result = await api.post("/resumes/", data, { headers: { "Content-Type": "multipart/form-data" } });
      setResume(result.data); setFile(null); await refresh();
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  };
  const onFile = (selected) => {
    if (!selected) return;
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) { setError("Choose a PDF file to analyze."); return; }
    setError(""); setFile(selected);
  };
  const saveSkills = async () => {
    setSaving(true); setError("");
    try {
      const { data } = await api.patch("/accounts/profile/", { skills: profile.skills });
      setProfile(data);
      onProfileUpdate(data);
    }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setSaving(false); }
  };
  const deleteResume = async (id) => {
    setDeleting(id); setError("");
    try {
      await api.delete(`/resumes/${id}/`);
      setResumes((current) => current.filter((item) => item.id !== id));
      if (resume?.id === id) setResume(null);
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setDeleting(null); }
  };
  const removeSkill = (skill) => setProfile({ ...profile, skills: profile.skills.filter((item) => item !== skill) });
  const addSkill = (event) => {
    if (event.key === "Enter" && event.currentTarget.value.trim()) {
      event.preventDefault();
      const value = event.currentTarget.value.trim();
      if (!profile.skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) setProfile({ ...profile, skills: [...profile.skills, value] });
      event.currentTarget.value = "";
    }
  };
  return <div className="page-stack">
    <div className="page-header"><div><p className="eyebrow">RESUME & SKILLS</p><h1>Bring your experience into focus.</h1><p className="muted">Upload a PDF and we'll organize the skills and experience it contains.</p></div></div>
    {error && <div className="alert error">{error}</div>}
    <section className={`upload-zone ${dragging ? "dragging" : ""}`} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); onFile(e.dataTransfer.files[0]); }}>
      <input ref={inputRef} type="file" accept=".pdf,application/pdf" hidden onChange={(e) => onFile(e.target.files[0])} />
      <span className="upload-icon"><Upload size={23} /></span><h2>Upload your resume</h2><p>Drag and drop your PDF here, or <button className="inline-button" onClick={() => inputRef.current?.click()}>browse files</button></p><span className="small-note">PDF only · Up to 10 MB · Your resume is private to your account</span>
      {file && <div className="selected-file"><FileText size={17} /><span>{file.name}</span><button aria-label="Remove file" className="icon-button" onClick={() => setFile(null)}><X size={15} /></button></div>}
      {(file || loading) && <button className="button primary upload-submit" disabled={loading} onClick={() => upload()}>{loading ? <><RefreshCw size={16} className="spin" /> Analyzing…</> : "Analyze resume"}</button>}
    </section>
    {resume && <section className="analysis-result"><div className="analysis-heading"><span className="success-icon"><CheckCircle2 size={19} /></span><div><h2>Resume analyzed</h2><p className="muted">{resume.original_name} · Review the extracted skills below.</p></div></div><p className="eyebrow">EXTRACTED SKILLS</p><div className="tag-list">{resume.extracted_skills.length ? resume.extracted_skills.map((skill) => <span className="skill-tag matched" key={skill}>{skill}</span>) : <p className="muted">We didn't identify common skills automatically. Add yours below.</p>}</div><div className="analysis-columns"><div><p className="eyebrow">EDUCATION SIGNALS</p>{resume.education.length ? resume.education.map((line, i) => <p className="analysis-line" key={i}>{line}</p>) : <p className="muted">No clear education lines found.</p>}</div><div><p className="eyebrow">EXPERIENCE SIGNALS</p>{resume.experience.length ? resume.experience.map((line, i) => <p className="analysis-line" key={i}>{line}</p>) : <p className="muted">No clear experience lines found.</p>}</div></div></section>}
    <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">YOUR CAREER PROFILE</p><h2>Review your skills</h2></div>{profile && <button className="button outline" disabled={saving} onClick={saveSkills}>{saving ? "Saving..." : "Save changes"}</button>}</div>
      {!profile ? <div className="loading-state">Loading profile…</div> : <div className="skills-editor"><p className="muted">Remove skills that aren't relevant, or add your own. Only include skills you can stand behind.</p><div className="tag-list">{profile.skills.map((skill) => <span className="skill-tag editable" key={skill}>{skill}<button aria-label={`Remove ${skill}`} onClick={() => removeSkill(skill)}><X size={13} /></button></span>)}</div><input className="add-skill-input" onKeyDown={addSkill} placeholder="Type a skill and press Enter" /></div>}
    </section>
    {resumes.length > 0 && <section className="section-block"><div className="section-title-row"><div><p className="eyebrow">UPLOAD HISTORY</p><h2>Your resumes</h2></div></div><div className="resume-history">{resumes.map((item) => <div key={item.id} className="resume-history-item"><FileText size={18} /><div><strong>{item.original_name}</strong><small>{new Date(item.created_at).toLocaleDateString()} · {item.extracted_skills.length} skills identified</small></div><span className="history-status">{item.status}</span><button className="icon-button" title="Delete resume" aria-label={`Delete ${item.original_name}`} disabled={deleting === item.id} onClick={() => deleteResume(item.id)}><Trash2 size={16} /></button></div>)}</div></section>}
  </div>;
}
