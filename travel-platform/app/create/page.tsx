"use client";
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function CreatePage() {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [user, setUser] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) { alert("Please log in"); setSubmitting(false); return; }

    const { error } = await supabase
      .from('listings')
      .insert([{
        title,
        location,
        description,
        price: parseFloat(price),
        image_url: imageUrl,
        user_email: user.email,
        user_id: user.id
      }]);

    if (error) { alert(error.message); setSubmitting(false); }
    else router.push('/');
  };

  const isComplete = title && location && price && imageUrl && description;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');

        .create-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          background: #f8f6f2;
          color: #1a1a1a;
        }

        /* ── HEADER ── */
        .create-header {
          background: #fff;
          border-bottom: 1px solid rgba(0,0,0,0.07);
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .create-header-inner {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 32px;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .header-brand {
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          font-weight: 700;
          color: #1a1a1a;
          text-decoration: none;
        }
        .header-brand span { color: #c8824a; }
        .header-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #888;
          text-decoration: none;
          padding: 8px 16px;
          border: 1.5px solid #e0ddd8;
          border-radius: 8px;
          transition: all 0.18s;
        }
        .header-back:hover { border-color: #1a1a1a; color: #1a1a1a; }

        /* ── PAGE LAYOUT ── */
        .create-body {
          max-width: 1100px;
          margin: 0 auto;
          padding: 52px 32px 80px;
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 32px;
          align-items: start;
        }
        @media (max-width: 900px) {
          .create-body { grid-template-columns: 1fr; }
          .create-sidebar { order: -1; }
        }
        @media (max-width: 600px) {
          .create-body { padding: 32px 20px 60px; }
          .create-header-inner { padding: 0 20px; }
        }

        /* ── PAGE TITLE ── */
        .page-eyebrow {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: #c8824a;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .page-eyebrow::before {
          content: '';
          display: block;
          width: 20px; height: 1px;
          background: #c8824a;
        }
        .page-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 700;
          color: #1a1a1a;
          letter-spacing: -0.5px;
          margin-bottom: 8px;
          line-height: 1.15;
        }
        .page-title em { font-style: italic; color: #c8824a; }
        .page-sub {
          font-size: 14px;
          color: #999;
          font-weight: 300;
          margin-bottom: 36px;
          line-height: 1.7;
        }

        /* ── FORM CARD ── */
        .form-card {
          background: #fff;
          border-radius: 20px;
          border: 1px solid rgba(0,0,0,0.06);
          overflow: hidden;
        }

        .form-section {
          padding: 32px 32px 28px;
          border-bottom: 1px solid #f0ede8;
        }
        .form-section:last-of-type { border-bottom: none; }

        .form-section-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: #c8824a;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .form-section-label::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #f0ede8;
        }

        /* Fields */
        .field-group { margin-bottom: 18px; }
        .field-group:last-child { margin-bottom: 0; }

        .field-label {
          display: block;
          font-size: 11.5px;
          font-weight: 700;
          color: #aaa;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }
        .field-wrap { position: relative; }
        .field-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 15px;
          pointer-events: none;
          opacity: 0.4;
        }
        .field-icon-top {
          position: absolute;
          left: 14px;
          top: 14px;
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
          background: #fdfcfb;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
          box-sizing: border-box;
        }
        .field-input:focus {
          border-color: #c8824a;
          box-shadow: 0 0 0 3px rgba(200,130,74,0.10);
          background: #fff;
        }
        .field-input::placeholder { color: #c5bfb8; }

        .field-textarea {
          width: 100%;
          padding: 13px 14px 13px 44px;
          border: 1.5px solid #e8e4de;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14.5px;
          color: #1a1a1a;
          background: #fdfcfb;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
          box-sizing: border-box;
          resize: vertical;
          min-height: 120px;
          line-height: 1.6;
        }
        .field-textarea:focus {
          border-color: #c8824a;
          box-shadow: 0 0 0 3px rgba(200,130,74,0.10);
          background: #fff;
        }
        .field-textarea::placeholder { color: #c5bfb8; }

        .field-hint {
          font-size: 11.5px;
          color: #bbb;
          margin-top: 6px;
          line-height: 1.5;
        }

        /* Price prefix */
        .price-prefix {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
          font-weight: 600;
          color: #999;
          pointer-events: none;
        }
        .price-input { padding-left: 36px !important; }

        /* Image preview */
        .img-preview {
          margin-top: 14px;
          border-radius: 10px;
          overflow: hidden;
          border: 1.5px solid #e8e4de;
          height: 180px;
          background: #f8f6f2;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .img-preview img {
          width: 100%; height: 100%;
          object-fit: cover;
          display: block;
        }
        .img-preview-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          color: #ccc;
          font-size: 13px;
        }
        .img-preview-empty span { font-size: 32px; }

        /* Form actions */
        .form-actions {
          padding: 24px 32px 32px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .submit-btn {
          width: 100%;
          padding: 15px;
          background: #1a1a1a;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .submit-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.06));
        }
        .submit-btn:hover:not(:disabled) {
          background: #2d2d2d;
          box-shadow: 0 8px 24px rgba(0,0,0,0.18);
          transform: translateY(-1px);
        }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        .gold-strip {
          height: 3px;
          background: linear-gradient(90deg, #c8824a, #e8a46a, #c8824a);
          border-radius: 0 0 10px 10px;
          margin-top: -3px;
          opacity: 0.65;
        }

        /* ── SIDEBAR ── */
        .create-sidebar { display: flex; flex-direction: column; gap: 16px; }

        .sidebar-card {
          background: #fff;
          border-radius: 16px;
          border: 1px solid rgba(0,0,0,0.06);
          padding: 24px;
        }

        .sidebar-card-title {
          font-family: 'Playfair Display', serif;
          font-size: 15px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 14px;
        }

        .tip-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
        .tip-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 13px;
          color: #777;
          line-height: 1.55;
        }
        .tip-icon {
          width: 28px; height: 28px;
          background: #f8f6f2;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          flex-shrink: 0;
          margin-top: -1px;
        }

        .progress-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #aaa;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 12px;
        }
        .progress-steps { display: flex; flex-direction: column; gap: 10px; }
        .progress-step {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: #bbb;
          transition: color 0.2s;
        }
        .progress-step.done { color: #1a1a1a; }
        .step-dot {
          width: 20px; height: 20px;
          border-radius: 50%;
          border: 2px solid #e8e4de;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          flex-shrink: 0;
          transition: all 0.2s;
          color: transparent;
        }
        .progress-step.done .step-dot {
          background: #c8824a;
          border-color: #c8824a;
          color: #fff;
        }

        .user-pill {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          background: #f8f6f2;
          border-radius: 10px;
        }
        .user-avatar {
          width: 34px; height: 34px;
          border-radius: 50%;
          background: linear-gradient(135deg, #c8824a, #e8a46a);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: #fff;
          font-weight: 700;
          flex-shrink: 0;
        }
        .user-info { display: flex; flex-direction: column; gap: 1px; }
        .user-email { font-size: 13px; font-weight: 500; color: #1a1a1a; }
        .user-role { font-size: 11px; color: #aaa; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .create-main { animation: fadeUp 0.5s ease both; }
        .create-sidebar { animation: fadeUp 0.5s 0.1s ease both; }
      `}</style>

      <div className="create-root">

        {/* ── HEADER ── */}
        <header className="create-header">
          <div className="create-header-inner">
            <a href="/" className="header-brand">Stay<span>Finder</span></a>
            <a href="/" className="header-back">← Back to listings</a>
          </div>
        </header>

        <div className="create-body">

          {/* ── MAIN FORM ── */}
          <div className="create-main">
            <div className="page-eyebrow">New listing</div>
            <h1 className="page-title">Share your <em>perfect stay</em></h1>
            <p className="page-sub">Fill in the details below and your listing will go live instantly for travelers to discover.</p>

            <form onSubmit={handleSubmit}>
              <div className="form-card">

                {/* BASICS */}
                <div className="form-section">
                  <div className="form-section-label">Basics</div>

                  <div className="field-group">
                    <label className="field-label">Listing Title</label>
                    <div className="field-wrap">
                      <span className="field-icon">🏡</span>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="e.g. Cozy Beachfront Villa in Bali"
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="field-group">
                    <label className="field-label">Location</label>
                    <div className="field-wrap">
                      <span className="field-icon">📍</span>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="e.g. Kandy, Sri Lanka"
                        onChange={(e) => setLocation(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">Price per Night (USD)</label>
                    <div className="field-wrap">
                      <span className="price-prefix">$</span>
                      <input
                        type="number"
                        className="field-input price-input"
                        placeholder="0"
                        min="0"
                        step="0.01"
                        onChange={(e) => setPrice(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="form-section">
                  <div className="form-section-label">Description</div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">Tell guests what makes this stay special</label>
                    <div className="field-wrap">
                      <span className="field-icon-top">✍️</span>
                      <textarea
                        className="field-textarea"
                        placeholder="Describe the vibe, amenities, what's nearby, house rules…"
                        onChange={(e) => setDescription(e.target.value)}
                        required
                      />
                    </div>
                    <p className="field-hint">Tip: Listings with detailed descriptions get 3× more views.</p>
                  </div>
                </div>

                {/* PHOTO */}
                <div className="form-section">
                  <div className="form-section-label">Photo</div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">Image URL</label>
                    <div className="field-wrap">
                      <span className="field-icon">🖼️</span>
                      <input
                        type="url"
                        className="field-input"
                        placeholder="https://images.unsplash.com/..."
                        onChange={(e) => setImageUrl(e.target.value)}
                        required
                      />
                    </div>
                    <p className="field-hint">Paste a direct image link. Use Unsplash for free high-quality photos.</p>

                    {/* Live preview */}
                    <div className="img-preview">
                      {imageUrl ? (
                        <img src={imageUrl} alt="Preview" onError={(e) => (e.currentTarget.style.display = 'none')} />
                      ) : (
                        <div className="img-preview-empty">
                          <span>🌅</span>
                          <span>Image preview will appear here</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* SUBMIT */}
                <div className="form-actions">
                  <button type="submit" className="submit-btn" disabled={submitting || !isComplete}>
                    {submitting ? 'Publishing…' : '✦ Publish Listing'}
                  </button>
                  <div className="gold-strip" />
                </div>

              </div>
            </form>
          </div>

          {/* ── SIDEBAR ── */}
          <div className="create-sidebar">

            {/* Logged-in user */}
            {user && (
              <div className="sidebar-card">
                <div className="sidebar-card-title">Posting as</div>
                <div className="user-pill">
                  <div className="user-avatar">
                    {user.email?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="user-info">
                    <div className="user-email">{user.email}</div>
                    <div className="user-role">Verified host</div>
                  </div>
                </div>
              </div>
            )}

            {/* Completion tracker */}
            <div className="sidebar-card">
              <div className="progress-label">Completion</div>
              <div className="progress-steps">
                {[
                  { label: 'Listing title', done: !!title },
                  { label: 'Location', done: !!location },
                  { label: 'Price', done: !!price },
                  { label: 'Description', done: !!description },
                  { label: 'Photo URL', done: !!imageUrl },
                ].map((step) => (
                  <div key={step.label} className={`progress-step ${step.done ? 'done' : ''}`}>
                    <div className="step-dot">{step.done ? '✓' : ''}</div>
                    {step.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="sidebar-card">
              <div className="sidebar-card-title">Tips for a great listing</div>
              <ul className="tip-list">
                <li className="tip-item">
                  <div className="tip-icon">📸</div>
                  Use a bright, high-resolution cover photo — it's the first thing guests see.
                </li>
                <li className="tip-item">
                  <div className="tip-icon">✍️</div>
                  Write a description that highlights unique features and nearby attractions.
                </li>
                <li className="tip-item">
                  <div className="tip-icon">💲</div>
                  Price competitively — check similar listings in your area first.
                </li>
                <li className="tip-item">
                  <div className="tip-icon">📍</div>
                  Be specific with your location so travelers can plan their trip.
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}