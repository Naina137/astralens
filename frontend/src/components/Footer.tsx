import React from "react";
import { Link } from "react-router-dom";
import { AstralensLogo } from "./AstralensLogo";

export const Footer: React.FC = () => (
  <footer className="border-t border-slate-200/60 dark:border-slate-800/70 mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
      <div className="md:col-span-2 space-y-3">
        <div className="flex items-center gap-2.5">
          <AstralensLogo size={34} />
          <span className="font-display font-bold text-lg">ASTRALENS</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 max-w-md">
          See clearly. Learn deeply. Rise with proof. A 3D learning observatory uniting courses,
          live mentor doubt sessions, rank diagnostics, internships, and QR-verified credentials.
        </p>
      </div>
      <div className="space-y-2">
        <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-400">
          Platform
        </h4>
        <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
          <li><Link to="/courses" className="hover:text-violet-400">Course Catalogue</Link></li>
          <li><Link to="/verify" className="hover:text-violet-400">Verify Certificate</Link></li>
          <li><Link to="/portal/doubts" className="hover:text-violet-400">Doubt Sessions</Link></li>
          <li><Link to="/portal/internships" className="hover:text-violet-400">Internships</Link></li>
        </ul>
      </div>
      <div className="space-y-2">
        <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-400">
          Trust & Legal
        </h4>
        <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
          <li><Link to="/terms" className="hover:text-violet-400">Terms of Service</Link></li>
          <li><Link to="/privacy" className="hover:text-violet-400">Privacy Policy</Link></li>
          <li><Link to="/refund" className="hover:text-violet-400">Refund Policy</Link></li>
          <li><Link to="/portal/help" className="hover:text-violet-400">Help & Support</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-slate-200/40 dark:border-slate-800/50 py-4 text-center text-xs text-slate-500">
      © {new Date().getFullYear()} ASTRALENS Observatory. Built for clarity under the stars.
    </div>
  </footer>
);
