"use client";
import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { alert(error.message); setLoading(false); }
    else if (data.user) { router.push('/'); router.refresh(); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return alert("Please enter both email and password");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) { alert(error.message); setLoading(false); }
    else { alert("Registration successful!"); router.push('/'); router.refresh(); }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');

        .auth-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          display: flex;
          background: #f8f6f2;
          color: #1a1a1a;
        }

        /* ── LEFT PANEL ── */
        .auth-left {
          display: none;
          width: 52%;
          background: linear-gradient(145deg, #1a1a1a 0%, #2d2418 60%, #1a1a1a 100%);
          position: relative;
          overflow: hidden;
          flex-direction: column;
          justify-content: space-between;
          padding: 52px 56px;
        }
        @media (min-width: 1024px) {
          .auth-left { display: flex; }
        }

        .auth-left::before {
          content: '';
          position: absolute;
          top: -100px; right: -100px;
          width: 500px; height: 500px;
          border-radius: 50%;
          border: 80px solid rgba(200,130,74,0.07);
          pointer-events: none;
        }
        .auth-left::after {
          content: '';
          position: absolute;
          bottom: -80px; left: -60px;
          width: 380px; height: 380px;
          border-radius: 50%;
          border: 60px solid rgba(200,130,74,0.05);
          pointer-events: none;
        }

        /* Subtle animated scan lines */
        .auth-deco {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }
        .auth-deco-line {
          position: absolute;
          left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(200,130,74,0.18), transparent);
          animation: scanline 7s ease-in-out infinite;
          opacity: 0;
        }
        .auth-deco-line:nth-child(1) { top: 28%; animation-delay: 0s; }
        .auth-deco-line:nth-child(2) { top: 55%; animation-delay: 2.5s; }
        .auth-deco-line:nth-child(3) { top: 78%; animation-delay: 5s; }
        @keyframes scanline {
          0%   { opacity: 0; transform: scaleX(0); }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { opacity: 0; transform: scaleX(1); }
        }

        .left-top { position: relative; z-index: 1; animation: fadeUp 0.7s ease both; }
        .left-mid  { position: relative; z-index: 1; animation: fadeUp 0.7s 0.15s ease both; }
        .left-bot  { position: relative; z-index: 1; animation: fadeUp 0.7s 0.3s ease both; }

        .left-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .left-brand-icon {
          width: 44px; height: 44px;
          background: linear-gradient(135deg, #c8824a, #e8a46a);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          box-shadow: 0 4px 20px rgba(200,130,74,0.35);
        }
        .left-brand-name {
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.3px;
        }
        .left-brand-name span { color: #c8824a; }

        .left-heading {
          font-family: 'Playfair Display', serif;
          font-size: clamp(40px, 4.5vw, 64px);
          font-weight: 700;
          color: #fff;
          line-height: 1.05;
          letter-spacing: -1px;
          margin-bottom: 18px;
        }
        .left-heading em { font-style: italic; color: #c8824a; }

        .left-sub {
          font-size: 14.5px;
          color: rgba(255,255,255,0.45);
          line-height: 1.8;
          max-width: 360px;
          font-weight: 300;
        }

        .left-stats {
          display: flex;
          gap: 36px;
        }
        .stat-val {
          font-family: 'Playfair Display', serif;
          font-size: 28px;
          font-weight: 700;
          color: #c8824a;
          line-height: 1;
        }
        .stat-label {
          font-size: 11px;
          color: rgba(255,255,255,0.35);
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-top: 4px;
          font-weight: 500;
        }
        .stat-divider {
          width: 1px;
          background: rgba(255,255,255,0.08);
          align-self: stretch;
        }

        /* ── RIGHT PANEL ── */
        .auth-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          position: relative;
        }
        .auth-right::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.025) 1px, transparent 1px);
          background-size: 32px 32px;
          pointer-events: none;
        }

        .auth-card {
          width: 100%;
          max-width: 420px;
          position: relative;
          z-index: 1;
          animation: fadeUp 0.6s 0.1s ease both;
        }

        /* Mobile brand (only visible on small screens) */
        .mobile-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 36px;
        }
        @media (min-width: 1024px) { .mobile-brand { display: none; } }
        .mobile-brand-icon {
          width: 38px; height: 38px;
          background: linear-gradient(135deg, #c8824a, #e8a46a);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
        }
        .mobile-brand-name {
          font-family: 'Playfair Display', serif;
          font-size: 20px;
          font-weight: 700;
          color: #1a1a1a;
        }
        .mobile-brand-name span { color: #c8824a; }

        .auth-heading {
          font-family: 'Playfair Display', serif;
          font-size: 30px;
          font-weight: 700;
          color: #1a1a1a;
          letter-spacing: -0.3px;
          margin-bottom: 6px;
        }
        .auth-sub {
          font-size: 14px;
          color: #999;
          font-weight: 400;
          margin-bottom: 36px;
        }

        /* Toggle tabs */
        .auth-tabs {
          display: flex;
          background: #f0ede8;
          border-radius: 10px;
          padding: 4px;
          margin-bottom: 32px;
          gap: 4px;
        }
        .auth-tab {
          flex: 1;
          padding: 9px;
          border: none;
          border-radius: 7px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          background: transparent;
          color: #999;
        }
        .auth-tab.active {
          background: #fff;
          color: #1a1a1a;
          box-shadow: 0 1px 4px rgba(0,0,0,0.10);
        }

        /* Form fields */
        .field-group { margin-bottom: 18px; }
        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }
        .field-wrap { position: relative; }
        .field-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 15px;
          pointer-events: none;
          opacity: 0.4;
        }
        .field-input {
          width: 100%;
          padding: 13px 14px 13px 44px;
          border: 1.5px solid #e8e4de;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14.5px;
          color: #1a1a1a;
          background: #fff;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .field-input:focus {
          border-color: #c8824a;
          box-shadow: 0 0 0 3px rgba(200,130,74,0.12);
        }
        .field-input::placeholder { color: #c0bbb4; }
        .pw-toggle {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          opacity: 0.35;
          transition: opacity 0.2s;
          padding: 0;
          line-height: 1;
        }
        .pw-toggle:hover { opacity: 0.7; }

        /* Submit */
        .submit-btn {
          width: 100%;
          padding: 14px;
          background: #1a1a1a;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.5px;
          cursor: pointer;
          margin-top: 8px;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .submit-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.07));
        }
        .submit-btn:hover:not(:disabled) {
          background: #333;
          box-shadow: 0 6px 20px rgba(0,0,0,0.20);
          transform: translateY(-1px);
        }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        /* Gold strip under button */
        .gold-strip {
          height: 3px;
          background: linear-gradient(90deg, #c8824a, #e8a46a, #c8824a);
          border-radius: 0 0 10px 10px;
          margin-top: -3px;
          opacity: 0.6;
        }

        /* Footer */
        .auth-card-footer {
          margin-top: 28px;
          padding-top: 24px;
          border-top: 1px solid #ede9e3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
        }
        .auth-card-footer-note {
          font-size: 12px;
          color: #bbb;
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .secure-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 600;
          color: #16a34a;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 20px;
          padding: 3px 10px;
        }
        .back-link {
          font-size: 13px;
          color: #aaa;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .back-link:hover { color: #1a1a1a; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="auth-root">

        {/* ── LEFT PANEL ── */}
        <div className="auth-left">
          <div className="auth-deco">
            <div className="auth-deco-line" />
            <div className="auth-deco-line" />
            <div className="auth-deco-line" />
          </div>

          <div className="left-top">
            <div className="left-brand">
              <div className="left-brand-icon">🌍</div>
              <div className="left-brand-name">Stay<span>Finder</span></div>
            </div>
          </div>

          <div className="left-mid">
            <h1 className="left-heading">
              Your next<br />
              <em>adventure</em><br />
              awaits.
            </h1>
            <p className="left-sub">
              Join thousands of travelers discovering unique stays — from Bali beach houses to cosy Tokyo apartments.
            </p>
          </div>

          <div className="left-bot">
            <div className="left-stats">
              <div>
                <div className="stat-val">12k+</div>
                <div className="stat-label">Listings</div>
              </div>
              <div className="stat-divider" />
              <div>
                <div className="stat-val">80+</div>
                <div className="stat-label">Countries</div>
              </div>
              <div className="stat-divider" />
              <div>
                <div className="stat-val">4.9★</div>
                <div className="stat-label">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="auth-right">
          <div className="auth-card">

            {/* Mobile-only brand */}
            <div className="mobile-brand">
              <div className="mobile-brand-icon">🌍</div>
              <div className="mobile-brand-name">Stay<span>Finder</span></div>
            </div>

            <h2 className="auth-heading">
              {isRegistering ? 'Create account' : 'Welcome back'}
            </h2>
            <p className="auth-sub">
              {isRegistering
                ? 'Start exploring handpicked stays worldwide.'
                : 'Sign in to manage your listings and bookings.'}
            </p>

            {/* Sign In / Register toggle tabs */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${!isRegistering ? 'active' : ''}`}
                onClick={() => setIsRegistering(false)}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab ${isRegistering ? 'active' : ''}`}
                onClick={() => setIsRegistering(true)}
              >
                Register
              </button>
            </div>

            <form onSubmit={isRegistering ? handleRegister : handleLogin}>

              {/* Email */}
              <div className="field-group">
                <label className="field-label">Email Address</label>
                <div className="field-wrap">
                  <span className="field-icon">✉️</span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    className="field-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="field-group">
                <label className="field-label">Password</label>
                <div className="field-wrap">
                  <span className="field-icon">🔒</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="field-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    title="Toggle password visibility"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading
                  ? 'Processing…'
                  : isRegistering
                  ? 'Create Account'
                  : 'Sign In'}
              </button>
              <div className="gold-strip" />

            </form>

            <div className="auth-card-footer">
              <span className="secure-badge">🔒 Secured</span>
              <a href="/" className="back-link">← Back to listings</a>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}