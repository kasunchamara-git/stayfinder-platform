"use client";

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';


const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);


function formatTimeAgo(dateString: string) {
  const now = new Date();
  const past = new Date(dateString);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return past.toLocaleDateString();
}

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const itemsPerPage = 6;
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  useEffect(() => {
    fetchListings(true);
  }, [searchQuery]);

  useEffect(() => {
    if (page > 1) fetchListings(false);
  }, [page]);

 
  useEffect(() => {
    const onFocus = () => fetchListings(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const fetchListings = async (reset: boolean) => {
    
    if (isRequesting) return;

    setIsRequesting(true);
    reset ? setLoading(true) : setLoadingMore(true);
    const currentPage = reset ? 1 : page;

    try {
    
      let query = supabase
        .from('listings')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(0, (currentPage * itemsPerPage) - 1);

      if (searchQuery) {
        query = query.ilike('location', `%${searchQuery}%`);
      }

      const { data, error, status } = await query;

      if (error) {
       
        console.error('Error fetching listings:', JSON.stringify(error), 'status:', status);
        
        if (error.message && error.message !== 'AbortError') {
          alert('Error loading listings: ' + error.message);
        }
      } else {
        setListings(data || []);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
    } finally {
      setIsRequesting(false);
      reset ? setLoading(false) : setLoadingMore(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string, creatorEmail: string) => {
    e.preventDefault();
    e.stopPropagation();

    
    if (!user) return alert("Please sign in first");
    if (user.email !== creatorEmail) return alert("You can only delete your own posts!");

    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        
        const { error, count } = await supabase
          .from('listings')
          .delete({ count: 'exact' })
          .eq('id', id);

        if (error) throw error;

        
        alert("Delete request sent successfully");

       
        setListings((prev) => prev.filter((item) => item.id !== id));

      } catch (error: any) {
        console.error('Delete error:', error.message);
        alert('Error: ' + error.message);
      }
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

        .listings-root {
          font-family: 'DM Sans', sans-serif;
          background: #f8f6f2;
          min-height: 100vh;
          color: #1a1a1a;
        }

        /* ── HEADER ── */
        .listings-header {
          background: #fff;
          border-bottom: 1px solid rgba(0,0,0,0.07);
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .listings-header-inner {
          max-width: 1280px;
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
          letter-spacing: -0.3px;
        }
        .header-brand span { color: #c8824a; }
        .header-actions { display: flex; align-items: center; gap: 12px; }
        .header-btn {
          padding: 8px 20px;
          border-radius: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.18s ease;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .header-btn-ghost {
          background: transparent;
          border: 1.5px solid #e0ddd8;
          color: #555;
        }
        .header-btn-ghost:hover { border-color: #1a1a1a; color: #1a1a1a; }
        .header-btn-solid {
          background: #1a1a1a;
          border: 1.5px solid #1a1a1a;
          color: #fff;
        }
        .header-btn-solid:hover { background: #333; border-color: #333; }

        /* ── HERO STRIP ── */
        .listings-hero {
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2418 100%);
          padding: 64px 32px 56px;
          position: relative;
          overflow: hidden;
        }
        .listings-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle at 70% 50%, rgba(200,130,74,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .listings-hero-inner {
          max-width: 1280px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }
        .hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: #c8824a;
          margin-bottom: 16px;
        }
        .hero-eyebrow-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: #c8824a;
        }
        .hero-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(36px, 5vw, 60px);
          font-weight: 700;
          color: #fff;
          line-height: 1.1;
          letter-spacing: -1px;
          margin-bottom: 12px;
        }
        .hero-title em { font-style: italic; color: #c8824a; }
        .hero-subtitle {
          font-size: 15px;
          color: rgba(255,255,255,0.5);
          font-weight: 300;
          max-width: 480px;
          line-height: 1.7;
        }

        /* ── SEARCH BAR ── */
        .search-bar-wrap {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 32px;
          margin-top: -26px;
          position: relative;
          z-index: 10;
        }
        .search-bar-card {
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06);
          padding: 12px 12px 12px 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .search-icon {
          color: #aaa;
          font-size: 17px;
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          border: none;
          outline: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 14.5px;
          color: #1a1a1a;
          background: transparent;
        }
        .search-input::placeholder { color: #bbb; }

        /* ── MAIN CONTENT ── */
        .listings-main {
          max-width: 1280px;
          margin: 0 auto;
          padding: 48px 32px 80px;
        }

        /* Results meta */
        .results-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
        }
        .results-count {
          font-size: 13px;
          color: #888;
          font-weight: 400;
        }
        .results-count strong { color: #1a1a1a; font-weight: 600; }

        /* ── GRID ── */
        .listings-grid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: 24px;
        }
        @media (min-width: 640px) {
          .listings-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (min-width: 1024px) {
          .listings-grid { grid-template-columns: repeat(3, 1fr); }
        }

        /* ── CARD ── */
        .listing-card {
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(0,0,0,0.06);
          transition: transform 0.22s ease, box-shadow 0.22s ease;
          display: flex;
          flex-direction: column;
          text-decoration: none;
          color: inherit;
          position: relative;
        }
        .listing-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 40px rgba(0,0,0,0.10);
        }
        .card-img-wrap {
          position: relative;
          overflow: hidden;
          height: 200px;
        }
        .card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
          display: block;
        }
        .listing-card:hover .card-img { transform: scale(1.04); }

        .card-body {
          padding: 18px 20px;
          flex: 1;
        }
        .card-location {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 600;
          color: #c8824a;
          text-transform: uppercase;
          letter-spacing: 1.2px;
          margin-bottom: 8px;
        }
        .card-title {
          font-family: 'Playfair Display', serif;
          font-size: 19px;
          font-weight: 600;
          color: #1a1a1a;
          line-height: 1.3;
          margin-bottom: 10px;
        }
        .card-desc {
          font-size: 13.5px;
          color: #666;
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin-bottom: 16px;
        }

        .card-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          color: #999;
          font-weight: 500;
        }
        .meta-host { display: flex; align-items: center; gap: 6px; }
        .host-avatar {
          width: 20px; height: 20px;
          background: #f0ede8;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          color: #888;
          font-weight: 700;
          text-transform: uppercase;
        }

        .card-footer {
          padding: 14px 20px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid #f0ede8;
        }
        .card-view-link {
          font-size: 12px;
          font-weight: 600;
          color: #1a1a1a;
          letter-spacing: 0.3px;
          display: flex;
          align-items: center;
          gap: 5px;
          transition: gap 0.15s;
        }
        .listing-card:hover .card-view-link { gap: 9px; }

        .card-delete-btn {
          background: none;
          border: 1px solid #fca5a5;
          color: #dc2626;
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          font-weight: 500;
          padding: 4px 10px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.15s;
        }
        .card-delete-btn:hover { background: #fef2f2; border-color: #dc2626; }

        /* ── SKELETON ── */
        .skeleton-card {
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(0,0,0,0.06);
        }
        .skeleton-img {
          height: 200px;
          background: linear-gradient(90deg, #f0ede8 25%, #e8e4de 50%, #f0ede8 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .load-more-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #fff;
          border: 1.5px solid #e0ddd8;
          color: #1a1a1a;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          padding: 13px 36px;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .load-more-btn:hover:not(:disabled) {
          background: #1a1a1a;
          border-color: #1a1a1a;
          color: #fff;
        }
      `}</style>

      <div className="listings-root">
        {/* ── HEADER ── */}
        <header className="listings-header">
          <div className="listings-header-inner">
            <div className="header-brand">Stay<span>Finder</span></div>
            <div className="header-actions">
              <Link href="/login" className="header-btn header-btn-ghost">Sign In</Link>
              <Link href="/create" className="header-btn header-btn-solid">+ List a Stay</Link>
            </div>
          </div>
        </header>

        {/* ── HERO ── */}
        <div className="listings-hero">
          <div className="listings-hero-inner">
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" />
              Handpicked stays worldwide
            </div>
            <h1 className="hero-title">
              Find your next<br /><em>perfect stay</em>
            </h1>
            <p className="hero-subtitle">
              Browse unique listings from real hosts around the world — from Bali villas to Tokyo apartments.
            </p>
          </div>
        </div>

        {/* ── SEARCH BAR ── */}
        <div className="search-bar-wrap">
          <div className="search-bar-card">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by location — try &quot;Bali&quot; or &quot;Tokyo&quot;..."
              className="search-input"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* ── MAIN ── */}
        <main className="listings-main">
          <div className="results-meta">
            <span className="results-count">
              {!loading && (
                <><strong>{listings.length}</strong> {listings.length === 1 ? 'listing' : 'listings'} found{searchQuery && <> for <strong>"{searchQuery}"</strong></>}</>
              )}
            </span>
          </div>

          <div className="listings-grid">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton-card"><div className="skeleton-img" /></div>
              ))
            ) : listings.length === 0 ? (
              <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '60px' }}>No listings found.</div>
            ) : (
              listings.map((item) => (
                <Link key={item.id} href={`/listing/${item.id}`} className="listing-card">
                  <div className="card-img-wrap">
                    <img src={item.image_url} alt={item.title} className="card-img" />
                  </div>

                  <div className="card-body">
                    <div className="card-location">📍 {item.location}</div>
                    <div className="card-title">{item.title}</div>
                    <div className="card-desc">{item.description}</div>

                    <div className="card-meta">
                      <div className="meta-host">
                        <div className="host-avatar">{item.user_email?.[0] || 'U'}</div>
                        <span>By {item.user_email?.split('@')[0]}</span>
                      </div>
                      <span>{formatTimeAgo(item.created_at)}</span>
                    </div>
                  </div>

                  <div className="card-footer">
                    <span className="card-view-link">View details →</span>
                    {user?.email === item.user_email && (
                      <button
                        onClick={(e) => handleDelete(e, item.id, item.user_email)}
                        className="card-delete-btn"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>

          {/* ── LOAD MORE ── */}
          {!loading && listings.length > 0 && (
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <button
                className="load-more-btn"
                disabled={loadingMore}
                onClick={() => setPage(page + 1)}
              >
                {loadingMore ? "Loading…" : "Load more listings"}
              </button>
            </div>
          )}
        </main>

        <footer style={{ padding: '24px', textAlign: 'center', color: '#aaa', fontSize: '12px' }}>
          © {new Date().getFullYear()} StayFinder &nbsp;·&nbsp; All rights reserved
        </footer>
      </div>
    </>
  );
}