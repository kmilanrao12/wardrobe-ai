import { useState, useEffect } from "react";
import { getWardrobeItems, addJournalEntry, getJournalEntries, uploadPhoto } from "../firebase/services";

export default function OutfitScreen({ userId, userProfile }) {
  const [wardrobe, setWardrobe] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [showSnap, setShowSnap] = useState(false);
  const [snapUploading, setSnapUploading] = useState(false);
  const [snapDone, setSnapDone] = useState(false);
  const [todayOutfit, setTodayOutfit] = useState(null);

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const today = days[new Date().getDay()];
  const isWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;
  const occasion = isWeekend ? "Casual" : "Office";

  useEffect(() => {
    getWardrobeItems(userId).then(items => {
      setWardrobe(items);
      // Generate outfit from clean items matching occasion
      const clean = items.filter(i => i.status === "clean");
      const tops = clean.filter(i => ["Shirt", "T-Shirt", "Polo", "Jacket"].includes(i.type));
      const bottoms = clean.filter(i => ["Pants", "Jeans"].includes(i.type));
      const shoes = clean.filter(i => i.type === "Shoes");
      if (tops.length && bottoms.length) {
        setTodayOutfit({
          top: tops[0],
          bottom: bottoms[0],
          shoes: shoes[0] || null,
        });
      }
    });

    // Check if already confirmed today
    const todayKey = new Date().toDateString();
    if (localStorage.getItem(`outfit_confirmed_${userId}_${todayKey}`)) {
      setConfirmed(true);
    }
  }, [userId]);

  const handleConfirm = async () => {
    setConfirmed(true);
    setShowSnap(true);
    const todayKey = new Date().toDateString();
    localStorage.setItem(`outfit_confirmed_${userId}_${todayKey}`, "true");
  };

  const handleSnap = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSnapUploading(true);
    try {
      const url = await uploadPhoto(userId, file, "journal");
      await addJournalEntry(userId, {
        photoUrl: url,
        outfit: todayOutfit ? `${todayOutfit.top?.name} + ${todayOutfit.bottom?.name}` : "Custom outfit",
        occasion,
        day: today,
        rating: null,
      });
      setSnapDone(true);
      setShowSnap(false);
    } catch (err) {
      console.error(err);
    }
    setSnapUploading(false);
  };

  const styleTip = todayOutfit
    ? occasion === "Office"
      ? "Tuck in the shirt, roll sleeves once. Clean, sharp, effortless."
      : "Keep it relaxed — untucked, clean sneakers, you're set."
    : "Add more items to your wardrobe to get outfit suggestions.";

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "0 22px", scrollbarWidth: "none" }}>
      {/* Occasion chip */}
      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#111", borderRadius: "20px", padding: "7px 14px", marginBottom: "16px" }}>
        <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
        <span style={{ color: "#f5f0e8", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{occasion} — {today}</span>
      </div>

      {/* Photo panel */}
      <div style={{
        width: "100%", aspectRatio: "3/4", borderRadius: "22px",
        background: userProfile?.photoUrl ? "transparent" : "#ece7de",
        border: "1px solid rgba(0,0,0,0.08)", marginBottom: "12px",
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden"
      }}>
        {userProfile?.photoUrl ? (
          <>
            <img src={userProfile.photoUrl} alt="you" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {/* Outfit labels overlaid */}
            {todayOutfit && (
              <div style={{ position: "absolute", right: "12px", top: "20px", display: "flex", flexDirection: "column", gap: "6px" }}>
                {[todayOutfit.top, todayOutfit.bottom, todayOutfit.shoes].filter(Boolean).map((p, i) => (
                  <div key={i} style={{
                    background: "rgba(245,240,232,0.92)", borderRadius: "10px",
                    padding: "5px 9px", display: "flex", alignItems: "center", gap: "6px"
                  }}>
                    {p.photoUrl
                      ? <img src={p.photoUrl} alt="" style={{ width: "12px", height: "12px", borderRadius: "3px", objectFit: "cover" }} />
                      : <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: p.color || "#ccc", flexShrink: 0 }} />
                    }
                    <span style={{ fontSize: "9px", color: "#333", fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap" }}>
                      {p.name?.split(" ").slice(0, 2).join(" ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div style={{ position: "absolute", bottom: "12px", left: "12px" }}>
              <span style={{ background: "rgba(0,0,0,0.6)", color: "#f5f0e8", fontSize: "9px", padding: "4px 9px", borderRadius: "10px", fontFamily: "'DM Mono', monospace" }}>your photo</span>
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>👤</div>
            <div style={{ color: "#bbb", fontSize: "12px", fontFamily: "'DM Mono', monospace", lineHeight: 1.6 }}>Add your photo in Profile<br />to see outfit overlays</div>
          </div>
        )}
      </div>

      {/* No outfit fallback */}
      {!todayOutfit && wardrobe.length > 0 && (
        <div style={{ background: "rgba(251,146,60,0.08)", borderRadius: "14px", padding: "12px 14px", border: "1px solid rgba(251,146,60,0.2)", marginBottom: "12px" }}>
          <div style={{ color: "#f97316", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>No clean outfits available — check your laundry</div>
        </div>
      )}

      {/* Outfit stack */}
      {todayOutfit && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
          {[
            { label: "TOP", piece: todayOutfit.top },
            { label: "BTMS", piece: todayOutfit.bottom },
            todayOutfit.shoes ? { label: "SHOE", piece: todayOutfit.shoes } : null
          ].filter(Boolean).map(({ label, piece }) => (
            <div key={label} style={{
              display: "flex", alignItems: "center", gap: "12px",
              background: "#fff", borderRadius: "14px", padding: "11px 14px",
              border: "1px solid rgba(0,0,0,0.07)"
            }}>
              {piece.photoUrl
                ? <img src={piece.photoUrl} alt="" style={{ width: "38px", height: "38px", borderRadius: "10px", objectFit: "cover", flexShrink: 0 }} />
                : <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: piece.color || "#e8e0d5", flexShrink: 0 }} />
              }
              <div style={{ flex: 1 }}>
                <div style={{ color: "#111", fontSize: "13px", fontWeight: 600 }}>{piece.name}</div>
                <div style={{ color: "#bbb", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginTop: "1px" }}>{piece.brand}</div>
              </div>
              <div style={{ color: "#ddd", fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Style tip */}
      <div style={{ background: "#fff", borderRadius: "16px", padding: "13px 15px", border: "1px solid rgba(0,0,0,0.07)", marginBottom: "12px" }}>
        <div style={{ color: "#bbb", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "5px" }}>STYLE NOTE</div>
        <div style={{ color: "#333", fontSize: "14px", lineHeight: 1.6, fontStyle: "italic" }}>{styleTip}</div>
      </div>

      {/* Confirm */}
      {!confirmed ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "20px" }}>
          <button onClick={handleConfirm} style={{
            padding: "13px", borderRadius: "14px", border: "none",
            background: "#111", color: "#f5f0e8", fontSize: "13px",
            fontFamily: "'DM Mono', monospace", cursor: "pointer"
          }}>✓ Wearing this</button>
          <button onClick={() => {
            // Shuffle to next outfit
            const clean = wardrobe.filter(i => i.status === "clean");
            const tops = clean.filter(i => ["Shirt", "T-Shirt", "Polo"].includes(i.type));
            const bottoms = clean.filter(i => ["Pants", "Jeans"].includes(i.type));
            if (tops.length > 1 || bottoms.length > 1) {
              const currentTopIdx = tops.findIndex(t => t.id === todayOutfit?.top?.id);
              const nextTop = tops[(currentTopIdx + 1) % tops.length];
              const currentBtmIdx = bottoms.findIndex(t => t.id === todayOutfit?.bottom?.id);
              const nextBtm = bottoms[(currentBtmIdx + 1) % bottoms.length];
              setTodayOutfit(o => ({ ...o, top: nextTop || o?.top, bottom: nextBtm || o?.bottom }));
            }
          }} style={{
            padding: "13px", borderRadius: "14px", border: "1px solid rgba(0,0,0,0.08)",
            background: "#fff", color: "#888", fontSize: "13px",
            fontFamily: "'DM Mono', monospace", cursor: "pointer"
          }}>↻ Try another</button>
        </div>
      ) : (
        <div style={{ marginBottom: "20px" }}>
          <div style={{ background: "rgba(34,197,94,0.08)", borderRadius: "14px", padding: "12px 14px", border: "1px solid rgba(34,197,94,0.2)", marginBottom: "10px" }}>
            <span style={{ color: "#16a34a", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>✓ Outfit confirmed for today</span>
          </div>

          {showSnap && (
            <div style={{ background: "#fff", borderRadius: "16px", padding: "14px", border: "1px solid rgba(0,0,0,0.08)" }}>
              <div style={{ color: "#111", fontSize: "14px", fontWeight: 600, marginBottom: "4px" }}>Snap how it turned out?</div>
              <div style={{ color: "#aaa", fontSize: "12px", lineHeight: 1.5, marginBottom: "12px" }}>Builds your look journal & trains your style engine.</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <label style={{ cursor: "pointer" }}>
                  <input type="file" accept="image/*" capture="environment" onChange={handleSnap} style={{ display: "none" }} />
                  <div style={{
                    padding: "10px", borderRadius: "10px", background: "#111",
                    color: "#f5f0e8", fontSize: "12px", fontFamily: "'DM Mono', monospace",
                    textAlign: "center", cursor: "pointer"
                  }}>{snapUploading ? "Uploading..." : "📸 Snap now"}</div>
                </label>
                <button onClick={() => setShowSnap(false)} style={{
                  padding: "10px", borderRadius: "10px", cursor: "pointer",
                  background: "transparent", border: "1px solid rgba(0,0,0,0.1)",
                  color: "#aaa", fontSize: "12px", fontFamily: "'DM Mono', monospace"
                }}>Skip</button>
              </div>
            </div>
          )}
          {snapDone && (
            <div style={{ background: "#fff", borderRadius: "14px", padding: "12px 14px", border: "1px solid rgba(0,0,0,0.07)" }}>
              <span style={{ color: "#aaa", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>📸 Added to your Journal ✓</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
