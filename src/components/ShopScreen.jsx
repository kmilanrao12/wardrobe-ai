import { useState } from "react";
import { saveShopFeedback } from "../firebase/services";

const shopItems = [
  { id: "s1", name: "Slim Merino Polo", brand: "Andamen", price: "₹4,500", reason: "Fills your polo gap — works office to dinner", tag: "Gap Filler", color: "#1a3a2a", ring: 1, url: "https://andamen.com" },
  { id: "s2", name: "Textured Linen Shirt", brand: "Mango Men", price: "₹5,800", reason: "Same silhouette you love, subtle texture adds depth", tag: "Adjacent Move", color: "#b5a898", ring: 2, url: "https://shop.mango.com/in/men" },
  { id: "s3", name: "Dark Wash Slim Jeans", brand: "Massimo Dutti", price: "₹8,900", reason: "A versatile dark jean anchors smart-casual looks", tag: "Staple", color: "#1c2535", ring: 1, url: "https://www.massimodutti.com/in" },
  { id: "s4", name: "Terracotta Overshirt", brand: "Andamen", price: "₹6,400", reason: "You own zero warm tones. This changes everything.", tag: "Comfort Zone ↗", color: "#b5522a", ring: 3, url: "https://andamen.com" },
  { id: "s5", name: "White Crew Neck Tee", brand: "Andamen", price: "₹3,200", reason: "Foundation piece — wear under everything", tag: "Essential", color: "#e8e4de", ring: 1, url: "https://andamen.com" },
];

const ringConfig = {
  1: { label: "Your Zone", color: "#111" },
  2: { label: "Adjacent Move", color: "#6b7280" },
  3: { label: "Out of Zone ↗", color: "#b5522a" },
};

export default function ShopScreen({ userId }) {
  const [feedback, setFeedback] = useState({});
  const [activeRing, setActiveRing] = useState(0);

  const handleFeedback = async (itemId, val) => {
    setFeedback(prev => ({ ...prev, [itemId]: val }));
    try { await saveShopFeedback(userId, itemId, val); } catch (e) { console.error(e); }
  };

  const filtered = activeRing === 0 ? shopItems : shopItems.filter(i => i.ring === activeRing);

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "0 22px", scrollbarWidth: "none" }}>
      {/* Ring filter */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "16px", overflowX: "auto", paddingBottom: "2px" }}>
        {[{ id: 0, label: "All" }, { id: 1, label: "Your Zone" }, { id: 2, label: "Adjacent" }, { id: 3, label: "Stretch ↗" }].map(f => (
          <button key={f.id} onClick={() => setActiveRing(f.id)} style={{
            padding: "7px 13px", borderRadius: "20px", border: "none", cursor: "pointer",
            background: activeRing === f.id ? "#111" : "#fff",
            color: activeRing === f.id ? "#f5f0e8" : "#aaa",
            fontSize: "11px", fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap",
            border: "1px solid rgba(0,0,0,0.08)", transition: "all 0.15s", flexShrink: 0
          }}>{f.label}</button>
        ))}
      </div>

      <p style={{ color: "#aaa", fontSize: "12px", fontFamily: "'DM Mono', monospace", lineHeight: 1.7, marginBottom: "14px" }}>
        Gaps found. Tell us what fits your style — we'll keep refining.
      </p>

      {filtered.map(item => (
        <div key={item.id} style={{
          background: "#fff", borderRadius: "20px", overflow: "hidden",
          marginBottom: "14px", border: "1px solid rgba(0,0,0,0.07)",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)"
        }}>
          {item.ring === 3 && (
            <div style={{ background: "#b5522a", padding: "7px 16px" }}>
              <span style={{ color: "#fff", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em" }}>OUT OF YOUR COMFORT ZONE — BUT HEAR US OUT</span>
            </div>
          )}
          <div style={{ display: "flex", gap: "14px", padding: "14px 14px 10px" }}>
            <div style={{ width: "62px", height: "78px", borderRadius: "14px", background: item.color, flexShrink: 0, position: "relative" }}>
              <span style={{
                position: "absolute", bottom: "5px", left: "50%", transform: "translateX(-50%)",
                background: "rgba(245,240,232,0.92)", color: "#555", fontSize: "8px",
                padding: "2px 6px", borderRadius: "10px", whiteSpace: "nowrap",
                fontFamily: "'DM Mono', monospace"
              }}>{ringConfig[item.ring].label}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#111", fontSize: "16px", fontWeight: 700, marginBottom: "2px" }}>{item.name}</div>
              <div style={{ color: "#bbb", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginBottom: "7px" }}>{item.brand}</div>
              <div style={{ color: "#666", fontSize: "12px", lineHeight: 1.5 }}>{item.reason}</div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(0,0,0,0.05)", padding: "10px 14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "9px" }}>
              <span style={{ color: "#111", fontWeight: 700, fontSize: "17px", fontFamily: "'DM Mono', monospace" }}>{item.price}</span>
              <a href={item.url} target="_blank" rel="noreferrer" style={{
                background: "#111", color: "#f5f0e8", border: "none", borderRadius: "10px",
                padding: "8px 14px", fontSize: "11px", fontFamily: "'DM Mono', monospace",
                cursor: "pointer", textDecoration: "none", display: "inline-block"
              }}>View →</a>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              {["This works", "Maybe", "Not my style"].map(opt => (
                <button key={opt} onClick={() => handleFeedback(item.id, opt)} style={{
                  flex: 1, padding: "7px 4px", borderRadius: "9px", cursor: "pointer",
                  fontSize: "10px", fontFamily: "'DM Mono', monospace", transition: "all 0.15s",
                  background: feedback[item.id] === opt ? "#111" : "transparent",
                  color: feedback[item.id] === opt ? "#f5f0e8" : "#bbb",
                  border: feedback[item.id] === opt ? "1.5px solid #111" : "1.5px solid rgba(0,0,0,0.1)",
                }}>{opt}</button>
              ))}
            </div>
            {feedback[item.id] && (
              <div style={{ marginTop: "7px", fontSize: "10px", fontFamily: "'DM Mono', monospace", textAlign: "center",
                color: feedback[item.id] === "This works" ? "#16a34a" : feedback[item.id] === "Maybe" ? "#ca8a04" : "#dc2626"
              }}>
                {feedback[item.id] === "This works" ? "✓ Taste profile updated" : feedback[item.id] === "Maybe" ? "~ Keeping in mind" : "✕ Noted — refining your style rings"}
              </div>
            )}
          </div>
        </div>
      ))}
      <div style={{ height: "24px" }} />
    </div>
  );
}
