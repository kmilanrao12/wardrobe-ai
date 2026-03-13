import { useState, useEffect } from "react";
import { getWardrobeItems, updateWardrobeItem } from "../firebase/services";

const statusConfig = {
  clean: { label: "Clean", dot: "#22c55e" },
  wash: { label: "In Wash", dot: "#f97316" },
  ironing: { label: "Needs Iron", dot: "#eab308" },
  dryclean: { label: "Dry Clean", dot: "#8b5cf6" },
};

export default function LaundryScreen({ userId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWardrobeItems(userId).then(data => { setItems(data); setLoading(false); });
  }, [userId]);

  const markDone = async (item) => {
    await updateWardrobeItem(userId, item.id, { status: "clean" });
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, status: "clean" } : i));
  };

  if (loading) return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#aaa", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>loading...</div>
    </div>
  );

  const careItems = items.filter(i => i.status !== "clean");

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "0 22px", scrollbarWidth: "none" }}>
      {careItems.length === 0 && (
        <div style={{ background: "rgba(34,197,94,0.08)", borderRadius: "16px", padding: "20px", textAlign: "center", border: "1px solid rgba(34,197,94,0.15)", marginTop: "8px" }}>
          <div style={{ fontSize: "24px", marginBottom: "8px" }}>✓</div>
          <div style={{ color: "#16a34a", fontFamily: "'DM Mono', monospace", fontSize: "13px" }}>All clothes are clean</div>
        </div>
      )}

      {Object.entries(statusConfig).filter(([k]) => k !== "clean").map(([key, cfg]) => {
        const group = items.filter(i => i.status === key);
        return (
          <div key={key} style={{ marginBottom: "22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: cfg.dot }} />
                <span style={{ color: "#333", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", textTransform: "uppercase" }}>{cfg.label}</span>
              </div>
              <span style={{ color: "#ccc", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{group.length} items</span>
            </div>

            {group.length === 0 ? (
              <div style={{ background: "#fff", borderRadius: "14px", padding: "14px", textAlign: "center", color: "#ccc", fontSize: "12px", fontFamily: "'DM Mono', monospace", border: "1px solid rgba(0,0,0,0.05)" }}>all clear ✓</div>
            ) : group.map(item => (
              <div key={item.id} style={{
                display: "flex", alignItems: "center", gap: "12px",
                background: "#fff", borderRadius: "14px", padding: "11px 13px",
                marginBottom: "8px", border: "1px solid rgba(0,0,0,0.06)"
              }}>
                {item.photoUrl
                  ? <img src={item.photoUrl} alt="" style={{ width: "36px", height: "36px", borderRadius: "10px", objectFit: "cover", flexShrink: 0 }} />
                  : <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: item.color || "#e8e0d5", flexShrink: 0 }} />
                }
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#111", fontSize: "13px", fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: "#ccc", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginTop: "2px" }}>
                    {item.brand}
                    {item.labelData?.care && <span> · {item.labelData.care}</span>}
                  </div>
                </div>
                <button onClick={() => markDone(item)} style={{
                  background: "#111", color: "#f5f0e8", border: "none",
                  borderRadius: "9px", padding: "7px 11px", fontSize: "10px",
                  cursor: "pointer", fontFamily: "'DM Mono', monospace"
                }}>Done ✓</button>
              </div>
            ))}
          </div>
        );
      })}
      <div style={{ height: "24px" }} />
    </div>
  );
}
