"use client";
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useParams, useRouter } from 'next/navigation';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function ListingDetail() {
    const { id } = useParams();
    const router = useRouter();

    const [listing, setListing] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    
    const [editForm, setEditForm] = useState({
        title: '',
        price: '',
        description: '',
        location: '',
        image_url: ''
    });
    const [isLiked, setIsLiked] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        async function getInitialData() {
            const listingId = Array.isArray(id) ? id[0] : id;
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            const { data, error } = await supabase
                .from('listings')
                .select('*')
                .eq('id', listingId)
                .single();

            if (error) {
                console.error(error);
            } else {
                setListing(data);
                setEditForm({
                    title: data.title,
                    price: data.price.toString(),
                    description: data.description,
                    location: data.location,
                    image_url: data.image_url || ''
                });
            }
            setLoading(false);
        }
        if (id) getInitialData();
    }, [id]);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this listing?")) return;
        setDeleting(true);
        const listingId = Array.isArray(id) ? id[0] : id;
        const { error } = await supabase.from('listings').delete().eq('id', listingId);
        if (error) {
            alert("Error: " + error.message);
            setDeleting(false);
        } else {
            setTimeout(() => router.push('/'), 100);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const listingId = Array.isArray(id) ? id[0] : id;

        console.log('attempting update', { listingId, currentListing: listing, currentUser: user, isOwner });

        if (!isOwner) {
            alert("You are not allowed to update this listing.");
            setSaving(false);
            return;
        }

        const { data, error, status } = await supabase
            .from('listings')
            .update({
                title: editForm.title,
                location: editForm.location,
                description: editForm.description,
                image_url: editForm.image_url,
                price: parseFloat(editForm.price)
            })
            .eq('id', listingId)
            .select();

        console.log('update result', { listingId, status, data, error });

        if (error) {
            alert("Error saving listing: " + error.message);
        } else if (!data || data.length === 0) {
            alert("Error: listing was not updated (no rows returned)");
            const { data: fresh } = await supabase.from('listings').select('*').eq('id', listingId).single();
            console.log('refetched record after failed update', fresh);
        } else {
            const updated = Array.isArray(data) ? data[0] : data;
            setListing(updated);
            setIsEditing(false);
            router.refresh();
        }
        setSaving(false);
    };

    const isOwner = user?.id === listing?.user_id;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');

        .detail-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          background: #f8f6f2;
          color: #1a1a1a;
        }

        /* ── HEADER ── */
        .detail-header {
          background: #fff;
          border-bottom: 1px solid rgba(0,0,0,0.07);
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .detail-header-inner {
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
          cursor: pointer;
        }
        .header-brand span { color: #c8824a; }
        .header-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #888;
          background: none;
          border: 1.5px solid #e0ddd8;
          border-radius: 8px;
          padding: 8px 16px;
          cursor: pointer;
          transition: all 0.18s;
          font-family: 'DM Sans', sans-serif;
        }
        .header-back:hover { border-color: #1a1a1a; color: #1a1a1a; }

        /* ── LOADING / NOT FOUND ── */
        .state-screen {
          min-height: 60vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          color: #bbb;
        }
        .state-icon { font-size: 48px; opacity: 0.4; }
        .state-text {
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          color: #999;
        }
        .skeleton-pulse {
          animation: pulse 1.5s ease-in-out infinite;
          background: linear-gradient(90deg, #f0ede8 25%, #e8e4de 50%, #f0ede8 75%);
          background-size: 200% 100%;
          border-radius: 12px;
        }
        @keyframes pulse {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* ── PAGE BODY ── */
        .detail-body {
          max-width: 1100px;
          margin: 0 auto;
          padding: 48px 32px 80px;
        }
        @media (max-width: 600px) {
          .detail-body { padding: 28px 20px 60px; }
          .detail-header-inner { padding: 0 20px; }
        }

        /* ── HERO IMAGE ── */
        .hero-img-wrap {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          height: 420px;
          margin-bottom: 36px;
          box-shadow: 0 12px 48px rgba(0,0,0,0.14);
        }
        @media (max-width: 600px) { .hero-img-wrap { height: 240px; border-radius: 14px; } }
        .hero-img {
          width: 100%; height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.6s ease;
        }
        .hero-img-wrap:hover .hero-img { transform: scale(1.02); }
        .hero-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 55%);
        }
        .hero-img-badge {
          position: absolute;
          top: 20px; right: 20px;
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(8px);
          border-radius: 50px;
          padding: 8px 16px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #1a1a1a;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12);
        }

        /* ── CONTENT GRID ── */
        .content-grid {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 32px;
          align-items: start;
        }
        @media (max-width: 860px) {
          .content-grid { grid-template-columns: 1fr; }
        }

        /* ── LEFT / MAIN ── */
        .listing-main {}

        .listing-location {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #c8824a;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 10px;
        }
        .listing-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(28px, 4vw, 44px);
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1.15;
          letter-spacing: -0.5px;
          margin-bottom: 28px;
        }

        .listing-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 36px;
          flex-wrap: wrap;
        }
        .action-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 18px;
          border-radius: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s ease;
          border: 1.5px solid transparent;
        }
        .action-btn-save {
          background: #fff;
          border-color: #e0ddd8;
          color: #777;
        }
        .action-btn-save:hover { border-color: #c8824a; color: #c8824a; }
        .action-btn-save.saved { background: #fff5ee; border-color: #c8824a; color: #c8824a; }
        .action-btn-edit {
          background: #f8f6f2;
          border-color: #e0ddd8;
          color: #555;
        }
        .action-btn-edit:hover { border-color: #1a1a1a; color: #1a1a1a; }
        .action-btn-delete {
          background: #fff5f5;
          border-color: #fca5a5;
          color: #dc2626;
        }
        .action-btn-delete:hover { background: #fee2e2; border-color: #dc2626; }
        .action-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Description */
        .desc-section { margin-bottom: 40px; }
        .desc-heading {
          font-family: 'Playfair Display', serif;
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .desc-heading::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #ede9e3;
        }
        .desc-text {
          font-size: 15px;
          color: #666;
          line-height: 1.85;
          white-space: pre-wrap;
          font-weight: 300;
        }

        /* Host card */
        .host-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.06);
          border-radius: 14px;
        }
        .host-avatar {
          width: 48px; height: 48px;
          border-radius: 14px;
          background: linear-gradient(135deg, #c8824a, #e8a46a);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 18px;
          font-weight: 700;
          flex-shrink: 0;
          font-family: 'Playfair Display', serif;
        }
        .host-label {
          font-size: 10.5px;
          font-weight: 700;
          color: #bbb;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 3px;
        }
        .host-email {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }
        .host-badge {
          margin-left: auto;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 600;
          color: #16a34a;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 20px;
          padding: 4px 10px;
          flex-shrink: 0;
        }

        /* ── SIDEBAR ── */
        .listing-sidebar {}

        .price-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.07);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(0,0,0,0.07);
          margin-bottom: 16px;
          position: sticky;
          top: 88px;
        }
        .price-card-top {
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2418 100%);
          padding: 28px 28px 24px;
          position: relative;
          overflow: hidden;
        }
        .price-card-top::before {
          content: '';
          position: absolute;
          top: -40px; right: -40px;
          width: 160px; height: 160px;
          border-radius: 50%;
          border: 30px solid rgba(200,130,74,0.12);
          pointer-events: none;
        }
        .price-label {
          font-size: 11px;
          font-weight: 600;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 6px;
        }
        .price-value {
          font-family: 'Playfair Display', serif;
          font-size: 52px;
          font-weight: 700;
          color: #fff;
          line-height: 1;
          letter-spacing: -1px;
        }
        .price-value sup {
          font-size: 22px;
          font-weight: 600;
          vertical-align: super;
          letter-spacing: 0;
          color: #c8824a;
        }
        .price-per {
          font-size: 12px;
          color: rgba(255,255,255,0.4);
          margin-top: 4px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        .price-card-body { padding: 24px 28px 28px; }
        .book-btn {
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
          margin-bottom: 0;
        }
        .book-btn:hover {
          background: #333;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.15);
        }
        .gold-strip {
          height: 3px;
          background: linear-gradient(90deg, #c8824a, #e8a46a, #c8824a);
          border-radius: 0 0 10px 10px;
          margin-top: -3px;
          opacity: 0.65;
        }
        .price-note {
          margin-top: 14px;
          font-size: 12px;
          color: #bbb;
          text-align: center;
          line-height: 1.5;
        }

        /* ── EDIT FORM ── */
        .edit-panel {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.07);
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 36px;
          animation: slideDown 0.3s ease both;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .edit-panel-header {
          padding: 20px 28px 18px;
          border-bottom: 1px solid #f0ede8;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .edit-panel-title {
          font-family: 'Playfair Display', serif;
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
        }
        .edit-panel-body { padding: 24px 28px 28px; display: flex; flex-direction: column; gap: 16px; }

        .edit-field-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #aaa;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 7px;
        }
        .edit-field-input {
          width: 100%;
          padding: 12px 14px;
          border: 1.5px solid #e8e4de;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #1a1a1a;
          background: #fdfcfb;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .edit-field-input:focus {
          border-color: #c8824a;
          box-shadow: 0 0 0 3px rgba(200,130,74,0.10);
          background: #fff;
        }
        .edit-field-textarea {
          width: 100%;
          padding: 12px 14px;
          border: 1.5px solid #e8e4de;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #1a1a1a;
          background: #fdfcfb;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
          resize: vertical;
          min-height: 110px;
          line-height: 1.6;
        }
        .edit-field-textarea:focus {
          border-color: #c8824a;
          box-shadow: 0 0 0 3px rgba(200,130,74,0.10);
          background: #fff;
        }
        .edit-actions { display: flex; gap: 10px; }
        .edit-save-btn {
          flex: 1;
          padding: 12px;
          background: #1a1a1a;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s;
        }
        .edit-save-btn:hover:not(:disabled) { background: #333; }
        .edit-save-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .edit-cancel-btn {
          padding: 12px 20px;
          background: transparent;
          color: #888;
          border: 1.5px solid #e0ddd8;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s;
        }
        .edit-cancel-btn:hover { border-color: #1a1a1a; color: #1a1a1a; }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-in { animation: fadeIn 0.5s ease both; }
      `}</style>

            <div className="detail-root">

                {/* ── HEADER ── */}
                <header className="detail-header">
                    <div className="detail-header-inner">
                        <div className="header-brand" onClick={() => router.push('/')}>
                            Stay<span>Finder</span>
                        </div>
                        <button className="header-back" onClick={() => router.back()}>
                            ← Back
                        </button>
                    </div>
                </header>

                {/* ── LOADING ── */}
                {loading && (
                    <div className="detail-body">
                        <div className="skeleton-pulse" style={{ height: 420, marginBottom: 32 }} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32 }}>
                            <div>
                                <div className="skeleton-pulse" style={{ height: 16, width: '30%', marginBottom: 12 }} />
                                <div className="skeleton-pulse" style={{ height: 40, width: '70%', marginBottom: 28 }} />
                                <div className="skeleton-pulse" style={{ height: 14, marginBottom: 8 }} />
                                <div className="skeleton-pulse" style={{ height: 14, marginBottom: 8 }} />
                                <div className="skeleton-pulse" style={{ height: 14, width: '60%' }} />
                            </div>
                            <div className="skeleton-pulse" style={{ height: 260, borderRadius: 20 }} />
                        </div>
                    </div>
                )}

                {/* ── NOT FOUND ── */}
                {!loading && !listing && (
                    <div className="state-screen">
                        <div className="state-icon">🏡</div>
                        <div className="state-text">Listing not found</div>
                        <button className="header-back" onClick={() => router.push('/')}>← Back to listings</button>
                    </div>
                )}

                {/* ── CONTENT ── */}
                {!loading && listing && (
                    <div className="detail-body fade-in">

                        {/* Hero image */}
                        <div className="hero-img-wrap">
                            <img src={listing.image_url} alt={listing.title} className="hero-img" />
                            <div className="hero-img-overlay" />
                            <div className="hero-img-badge">
                                📍 {listing.location}
                            </div>
                        </div>

                        <div className="content-grid">

                            {/* ── LEFT ── */}
                            <div className="listing-main">

                                <div className="listing-location">📍 {listing.location}</div>
                                <h1 className="listing-title">{listing.title}</h1>

                                {/* Action bar */}
                                <div className="listing-actions">
                                    <button
                                        className={`action-btn action-btn-save ${isLiked ? 'saved' : ''}`}
                                        onClick={() => setIsLiked(!isLiked)}
                                    >
                                        {isLiked ? '♥ Saved' : '♡ Save'}
                                    </button>
                                    {isOwner && (
                                        <>
                                            <button
                                                className="action-btn action-btn-edit"
                                                onClick={() => setIsEditing(!isEditing)}
                                            >
                                                {isEditing ? '✕ Cancel edit' : '✎ Edit listing'}
                                            </button>
                                            <button
                                                className="action-btn action-btn-delete"
                                                onClick={handleDelete}
                                                disabled={deleting}
                                            >
                                                {deleting ? 'Deleting…' : '🗑 Delete'}
                                            </button>
                                        </>
                                    )}
                                </div>

                                {/* Edit form */}
                                {isEditing && (
                                    <div className="edit-panel">
                                        <div className="edit-panel-header">
                                            <div className="edit-panel-title">Edit Listing</div>
                                        </div>
                                        <form onSubmit={handleUpdate}>
                                            <div className="edit-panel-body">
                                                <div>
                                                    <label className="edit-field-label">Title</label>
                                                    <input
                                                        className="edit-field-input"
                                                        value={editForm.title}
                                                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                                        placeholder="Listing title"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="edit-field-label">Location</label>
                                                    <input
                                                        className="edit-field-input"
                                                        value={editForm.location}
                                                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                                                        placeholder="Location"
                                                        required
                                                    />
                                                </div>
                                                {/* New Image URL field */}
                                                <div>
                                                    <label className="edit-field-label">Image URL</label>
                                                    <input
                                                        className="edit-field-input"
                                                        value={editForm.image_url}
                                                        onChange={(e) => setEditForm({ ...editForm, image_url: e.target.value })}
                                                        placeholder="https://images.unsplash.com/..."
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="edit-field-label">Price per night (USD)</label>
                                                    <input
                                                        className="edit-field-input"
                                                        type="number"
                                                        value={editForm.price}
                                                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                                        placeholder="0"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="edit-field-label">Description</label>
                                                    <textarea
                                                        className="edit-field-textarea"
                                                        value={editForm.description}
                                                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                                        placeholder="Describe the experience…"
                                                        required
                                                    />
                                                </div>
                                                <div className="edit-actions">
                                                    <button type="submit" className="edit-save-btn" disabled={saving}>
                                                        {saving ? 'Saving…' : '✓ Save Changes'}
                                                    </button>
                                                    <button type="button" className="edit-cancel-btn" onClick={() => setIsEditing(false)}>
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                )}

                                {/* Description */}
                                <div className="desc-section">
                                    <div className="desc-heading">About this stay</div>
                                    <p className="desc-text">{listing.description}</p>
                                </div>

                                {/* Host */}
                                <div className="host-card">
                                    <div className="host-avatar">
                                        {listing.user_email ? listing.user_email[0].toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <div className="host-label">Hosted by</div>
                                        <div className="host-email">{listing.user_email}</div>
                                    </div>
                                    <div className="host-badge">✓ Verified host</div>
                                </div>
                            </div>

                            {/* ── SIDEBAR ── */}
                            <div className="listing-sidebar">
                                <div className="price-card">
                                    <div className="price-card-top">
                                        <div className="price-label">Price per night</div>
                                        <div className="price-value">
                                            <sup>$</sup>{listing.price}
                                        </div>
                                        <div className="price-per">per night · USD</div>
                                    </div>
                                    <div className="price-card-body">
                                        <button className="book-btn">Reserve this stay</button>
                                        <div className="gold-strip" />
                                        <p className="price-note">You won't be charged yet. Contact the host to confirm availability.</p>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                )}
            </div>
        </>
    );
}