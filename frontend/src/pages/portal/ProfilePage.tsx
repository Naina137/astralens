import React, { useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { apiRequest } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import type { User } from "../../types";

export const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [college, setCollege] = useState(user?.college || "");
  const [collegeId, setCollegeId] = useState(user?.college_id || "");
  const [branch, setBranch] = useState(user?.branch || "");
  const [skillsText, setSkillsText] = useState((user?.skills || []).join(", "));
  const [githubUrl, setGithubUrl] = useState(user?.github_url || "");
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedin_url || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [publicProfile, setPublicProfile] = useState(user?.public_profile ?? true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const updated = await apiRequest<User>("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          name,
          college,
          college_id: collegeId,
          branch,
          skills: skillsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          github_url: githubUrl,
          linkedin_url: linkedinUrl,
          bio,
          public_profile: publicProfile,
        }),
      });
      setUser(updated);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Profile Settings</h1>
        <p className="text-sm text-slate-400">
          Keep your academic details, skills, and portfolio links ready for internships.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Email</label>
            <input
              disabled
              value={user?.email || ""}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/20 border border-slate-800 text-sm text-slate-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">College / University</label>
            <input
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">College ID / Roll No</label>
            <input
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              placeholder="HIT-2026-CS042"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm font-mono uppercase outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Branch & Semester</label>
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">GitHub URL</label>
            <input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">LinkedIn URL</label>
            <input
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">Skills (comma-separated)</label>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Python, Data Structures, React, FastAPI"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          />
        </div>

        <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/30 border border-slate-700/40 cursor-pointer">
          <div>
            <p className="font-medium text-sm">Public Learner Profile</p>
            <p className="text-xs text-slate-400">
              Allow recruiters verifying your certificates to see your skills and GitHub/LinkedIn.
            </p>
          </div>
          <input
            type="checkbox"
            checked={publicProfile}
            onChange={(e) => setPublicProfile(e.target.checked)}
            className="w-4 h-4 accent-teal-400"
          />
        </label>

        <div className="flex items-center justify-between">
          {saved ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-teal-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Profile saved cleanly.
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500"
          >
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};
