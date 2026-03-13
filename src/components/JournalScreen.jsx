import { useState, useEffect } from "react";
import { getJournalEntries, updateJournalEntry } from "../firebase/services";

export default function JournalScreen({ userId }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJournalEntries(userId).then(data => { setEntries(data); setLoading(false); });
  }, [userId]);

  const rateEntry = async (entryId, rating) => {
    await updateJournalEntry(userId, entryId, { rating });
    setEntries(prev => prev.map(e => e.id === entryId ? { ...e, rating } : e));
  };

  const streakCount = entries.filter((_, i) => i < 7).length;

  // Style insight based on patterns
  const outfitNames = entries.map(e => e.outfit || "").join(" ").toLowerCase();
  const hasNavyWhite = (outfitNames.match(/navy|white/g) || []).length >= 3;
  const insight = hasNavyWhite
    ? "You've worn navy + white multiple times. Your anchor combo — let's build around it."
    : entries.length >= 3
    ? "Keep logging outfits — your style patterns will surface here."
    : "Log a few more outfits to unlock style insights.";

  if (loading) return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#aaa", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>loading journal...</div>
    </div>
  );

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "0 22px", scrollbarWidth: "none" }}>
      <p style={{ color: "#aaa", fontSize: "12px", fontFamily: "'DM Mono', monospace", lineHeight: 1.7, marginBottom: "16px" }}>
        Your look history. Every outfit rated & remembered.
      </p>

      {/* Streak */}
      {entries.length > 0 && (
        <div style={{ background: "#111", borderRadius: "18px", padding: "16px", marginBottom: "18px", display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ fontSize: "28px" }}>🔥</div>
          <div>
            <div style={{ color: "#f5f0e8", fontSize: "18px", fontWeight: 700, fontFamily: "'DM Mono', monospace" }}>{streakCount} outfit{streakCount !== 1 ? "s" : ""} logged</div>
            <div style={{ color: "#555", fontSize: "12px", marginTop: "2px" }}>Keep it up — patterns emerge over time</div>
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#ccc", fontFamily: "'DM Mono', monospace", fontSize: "12px", lineHeight: 1.8 }}>
          No entries yet.<br />Confirm an outfit on the Today screen<br />and snap a photo to start your journal.
        </div>
      ) : entries.map((entry, i) => (
        <div key={entry.id} style={{
          background: "#fff", borderRadius: "18px", padding: "14px 16px",
          marginBottom: "10px", border: "1px solid rgba(0,0,0,0.07)",
          display: "flex", gap: "12px", alignItems: "center"
        }}>
          <div style={{
            width: "52px", height: "64px", borderRadius: "12px",
            background: "#ece7de", flexShrink: 0, overflow: "hidden",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            {entry.photoUrl
              ? <img src={entry.photoUrl} alt="outfit" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <span style={{ fontSize: "22px" }}>👔</span>
            }
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#111", fontSize: "14px", fontWeight: 600, marginBottom: "2px" }}>{entry.outfit}</div>
            <div style={{ color: "#bbb", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "7px" }}>
              {entry.day} · {entry.occasion}
            </div>
            <div style={{ display: "flex", gap: "5px" }}>
              {[{ val: "liked", icon: "👍" }, { val: "neutral", icon: "😐" }, { val: "disliked", icon: "👎" }].map(r => (
                <button key={r.val} onClick={() => rateEntry(entry.id, r.val)} style={{
                  background: entry.rating === r.val ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.04)",
                  border: entry.rating === r.val ? "1.5px solid rgba(0,0,0,0.2)" : "1px solid transparent",
                  borderRadius: "8px", padding: "4px 8px", fontSize: "13px", cursor: "pointer"
                }}>{r.icon}</button>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Insight */}
      {entries.length >= 2 && (
        <div style={{ background: "rgba(181,82,42,0.07)", borderRadius: "16px", padding: "14px", border: "1px solid rgba(181,82,42,0.15)", marginBottom: "24px", marginTop: "6px" }}>
          <div style={{ color: "#b5522a", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "6px" }}>STYLE INSIGHT</div>
          <div style={{ color: "#333", fontSize: "13px", lineHeight: 1.6 }}>{insight}</div>
        </div>
      )}
    </div>
  );
}
