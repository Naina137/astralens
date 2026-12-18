import React from "react";

const policies = {
  terms: {
    title: "Terms of Service",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Platform Access & Integrity",
        body: "ASTRALENS provides educational courses, live doubt sessions, timed assessments, internship discovery, and verifiable digital certificates. Learners agree to complete assessments honestly without automated bots or unauthorized sharing of test keys.",
      },
      {
        heading: "2. Credentials & Verification",
        body: "Issued certificates carry a unique identifier and QR verification link. ASTRALENS reserves the right to revoke credentials issued through fraudulent exam activity or misrepresentation.",
      },
      {
        heading: "3. Intellectual Property",
        body: "All original course materials, illustrations, and platform code belong to ASTRALENS unless explicitly marked open-source.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Data We Collect",
        body: "We collect account details (name, email, college, College ID, branch), course progress, examination attempts, and internship resumes you choose to upload.",
      },
      {
        heading: "2. How Your Data Is Used",
        body: "Your data powers personalized progress constellations, topic performance radar analytics, certificate generation, and internship applications. Public certificate verification displays your name, College ID, course title, verified competencies, score, and issue date.",
      },
      {
        heading: "3. Security",
        body: "Passwords are salted and hashed using bcrypt, and sessions are secured via signed JWT bearer tokens.",
      },
    ],
  },
  refund: {
    title: "Refund & Cancellation Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Free & Scholarship Tracks",
        body: "Core ASTRALENS courses, assessments, and certificates on the student tier are accessible at zero cost.",
      },
      {
        heading: "2. Paid Cohorts & Mentorship",
        body: "For any paid specialized cohort, learners may request a 100% refund within 7 days of enrollment provided fewer than 25% of lessons have been completed.",
      },
      {
        heading: "3. Support Contact",
        body: "Submit refund or billing inquiries anytime via Help & Support inside your portal.",
      },
    ],
  },
};

export const LegalPage: React.FC<{ kind: "terms" | "privacy" | "refund" }> = ({ kind }) => {
  const doc = policies[kind];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="glass-card rounded-3xl p-8 sm:p-10 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
            ASTRALENS Legal · Updated {doc.updated}
          </p>
          <h1 className="font-display text-3xl font-bold mt-1">{doc.title}</h1>
        </div>
        <div className="space-y-5">
          {doc.sections.map((s) => (
            <div key={s.heading} className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold">{s.heading}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
