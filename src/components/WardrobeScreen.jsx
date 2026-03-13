import { useState, useEffect } from "react";
import { getWardrobeItems, addWardrobeItem, updateWardrobeItem, uploadPhoto } from "../firebase/services";

const statusConfig = {
  clean: { label: "Clean", dot: "#22c55e" },
  wash: { label: "In Wash", dot: "#f97316" },
  ironing: { label: "Needs Iron", dot: "#eab308" },
  dryclean: { label: "Dry Clean", dot: "#8b5cf6" },
};

const PRESET_TAGS = ["Fits well", "Too loose", "Too tight", "Perfect length"];
const POSITIVE_TAGS = ["Great shoulders", "Breathable", "No logo", "Slim fit", "Structured"];
const NEGATIVE_TAGS = ["Boxy", "Stiff collar", "Synthetic feel", "Runs small", "Runs large"];

function ItemDrawer({ item, userId, onClose, onUpdate }) {
  const [drawerTab, setDrawerTab] = useState("status");
  const [activeTags, setActiveTags] = useState(item.tags || []);
  const [customInput, setCustomInput] = useState("");
  const [labelScanned, setLabelScanned] = useState(!!item.labelData);
  const [scanning, setScanning] = useState(false);
  const [labelData, setLabelData] = useState(item.labelData || { size: "", fabric: "", care: "" });
  const [uploading, setUploading] = useState(false);

  const toggleTag = async (tag) => {
    const next = activeTags.includes(tag) ? activeTags.filter(t => t !== tag) : [...activeTags, tag];
    setActiveTags(next);
    await updateWardrobeItem(userId, item.id, { tags: next });
    onUpdate({ ...item, tags: next });
  };

  const handleCustomInput = async (e) => {
    if (e.key === "Enter" && customInput.trim()) {
      const tag = customInput.trim();
      const next = activeTags.includes(tag) ? activeTags : [...activeTags, tag];
      setActiveTags(next);
      setCustomInput("");
      await updateWardrobeItem(userId, item.id, { tags: next });
      onUpdate({ ...item, tags: next });
    }
  };

  const handleStatusChange = async (status) => {
    await updateWardrobeItem(userId, item.id, { status });
    onUpdate({ ...item, status });
  };

  const handleLabelScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(true);
    try {
      const url = await uploadPhoto(userId, file, "labels");
      // Mock AI read — in production this calls Claude vision API
      const mockRead = { size: "M / 38", fabric: "100% Cotton", care: "Machine wash 30°C · Do not tumble dry" };
      setLabelData(mockRead);
      setLabelScanned(true);
      await updateWardrobeItem(userId, item.id, { labelPhotoUrl: url, labelData: mockRead });
      onUpdate({ ...item, labelPhotoUrl: url, labelData: mockRead });
    } catch (err) {
      console.error(err);
    }
    setScanning(false);
  };

  const handleGarmentPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto(userId, file, "garments");
      await updateWardrobeItem(userId, item.id, { photoUrl: url });
      onUpdate({ ...item, photoUrl: url });
    } catch (err) {
      console.error(err);
    }
    setUploading(false);
  };

  return (
    <div style={{ marginTop: "14px", background: "#111", borderRadius: "20px", padding: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
        <div>
          <div style={{ color: "#f5f0e8", fontWeight: 700, fontSize: "15px" }}>{item.name}</div>
          <div style={{ color: "#555", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginTop: "2px" }}>{item.brand} · {item.occasion}</div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {item.color && <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: item.color, border: "1px solid rgba(255,255,255,0.1)" }} />}
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: "28px", height: "28px", color: "#aaa", cursor: "pointer", fontSize: "14px" }}>×</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "14px", background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "3px" }}>
        {[{ id: "status", label: "Status" }, { id: "photos", label: "Photos" }, { id: "fit", label: "Fit & Feel" }].map(t => (
          <button key={t.id} onClick={() => setDrawerTab(t.id)} style={{
            flex: 1, padding: "7px", borderRadius: "9px", border: "none", cursor: "pointer",
            background: drawerTab === t.id ? "#f5f0e8" : "transparent",
            color: drawerTab === t.id ? "#111" : "#555",
            fontSize: "11px", fontFamily: "'DM Mono', monospace", transition: "all 0.15s"
          }}>{t.label}</button>
        ))}
      </div>

      {/* Status */}
      {drawerTab === "status" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
          {Object.entries(statusConfig).map(([key, cfg]) => (
            <button key={key} onClick={() => handleStatusChange(key)} style={{
              padding: "8px 10px", borderRadius: "10px", border: "none",
              background: item.status === key ? "#f5f0e8" : "rgba(255,255,255,0.06)",
              color: item.status === key ? "#111" : "#555",
              fontSize: "11px", cursor: "pointer", fontFamily: "'DM Mono', monospace",
              display: "flex", alignItems: "center", gap: "5px", transition: "all 0.15s"
            }}>
              <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: cfg.dot }} />{cfg.label}
            </button>
          ))}
        </div>
      )}

      {/* Photos */}
      {drawerTab === "photos" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
            {/* Garment photo */}
            <div>
              <div style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "6px", textTransform: "uppercase" }}>Garment</div>
              <label style={{ cursor: "pointer" }}>
                <input type="file" accept="image/*" capture="environment" onChange={handleGarmentPhoto} style={{ display: "none" }} />
                <div style={{
                  height: "100px", borderRadius: "12px",
                  background: item.photoUrl ? "transparent" : "rgba(255,255,255,0.04)",
                  border: item.photoUrl ? "none" : "1.5px dashed rgba(255,255,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden"
                }}>
                  {uploading ? (
                    <div style={{ width: "20px", height: "20px", border: "2px solid rgba(255,255,255,0.2)", borderTopColor: "#f5f0e8", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  ) : item.photoUrl ? (
                    <img src={item.photoUrl} alt="garment" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "12px" }} />
                  ) : (
                    <div style={{ textAlign: "center" }}>
                      <div style={{ color: "#555", fontSize: "20px" }}>📷</div>
                      <div style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace", marginTop: "4px" }}>tap to shoot</div>
                    </div>
                  )}
                </div>
              </label>
            </div>

            {/* Label photo */}
            <div>
              <div style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "6px", textTransform: "uppercase" }}>Size Label</div>
              <label style={{ cursor: "pointer" }}>
                <input type="file" accept="image/*" capture="environment" onChange={handleLabelScan} style={{ display: "none" }} />
                <div style={{
                  height: "100px", borderRadius: "12px",
                  background: labelScanned ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)",
                  border: labelScanned ? "1px solid rgba(255,255,255,0.15)" : "1.5px dashed rgba(255,255,255,0.15)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px"
                }}>
                  {scanning ? (
                    <div style={{ width: "20px", height: "20px", border: "2px solid rgba(255,255,255,0.2)", borderTopColor: "#f5f0e8", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  ) : labelScanned ? (
                    <span style={{ color: "#22c55e", fontSize: "9px", fontFamily: "'DM Mono', monospace" }}>scanned ✓ tap to redo</span>
                  ) : (
                    <>
                      <span style={{ color: "#555", fontSize: "18px" }}>🏷</span>
                      <span style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace" }}>tap to scan</span>
                    </>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* Label data */}
          {labelScanned && (
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span style={{ color: "#aaa", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em" }}>AI READ — TAP TO CORRECT</span>
                <span style={{ color: "#22c55e", fontSize: "9px", fontFamily: "'DM Mono', monospace" }}>✓ auto-detected</span>
              </div>
              {Object.entries(labelData).map(([key, val]) => (
                <div key={key} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span style={{ color: "#555", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "capitalize" }}>{key}</span>
                  <input
                    value={val}
                    onChange={async (e) => {
                      const updated = { ...labelData, [key]: e.target.value };
                      setLabelData(updated);
                      await updateWardrobeItem(userId, item.id, { labelData: updated });
                    }}
                    style={{
                      background: "transparent", border: "none", color: "#f5f0e8",
                      fontSize: "11px", fontFamily: "'DM Mono', monospace",
                      textAlign: "right", maxWidth: "60%", outline: "none"
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fit & Feel */}
      {drawerTab === "fit" && (
        <div>
          <div style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "7px", textTransform: "uppercase" }}>Fit</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "12px" }}>
            {PRESET_TAGS.map(tag => (
              <button key={tag} onClick={() => toggleTag(tag)} style={{
                padding: "5px 10px", borderRadius: "20px", border: "none", cursor: "pointer",
                background: activeTags.includes(tag) ? "#f5f0e8" : "rgba(255,255,255,0.07)",
                color: activeTags.includes(tag) ? "#111" : "#666",
                fontSize: "11px", fontFamily: "'DM Mono', monospace", transition: "all 0.15s"
              }}>{tag}</button>
            ))}
          </div>

          <div style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "7px", textTransform: "uppercase" }}>Likes</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "12px" }}>
            {POSITIVE_TAGS.map(tag => (
              <button key={tag} onClick={() => toggleTag(tag)} style={{
                padding: "5px 10px", borderRadius: "20px", border: "none", cursor: "pointer",
                background: activeTags.includes(tag) ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
                color: activeTags.includes(tag) ? "#22c55e" : "#555",
                fontSize: "11px", fontFamily: "'DM Mono', monospace",
                border: activeTags.includes(tag) ? "1px solid rgba(34,197,94,0.3)" : "1px solid transparent"
              }}>{tag}</button>
            ))}
          </div>

          <div style={{ color: "#555", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", marginBottom: "7px", textTransform: "uppercase" }}>Dislikes</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "12px" }}>
            {NEGATIVE_TAGS.map(tag => (
              <button key={tag} onClick={() => toggleTag(tag)} style={{
                padding: "5px 10px", borderRadius: "20px", border: "none", cursor: "pointer",
                background: activeTags.includes(tag) ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.05)",
                color: activeTags.includes(tag) ? "#ef4444" : "#555",
                fontSize: "11px", fontFamily: "'DM Mono', monospace",
                border: activeTags.includes(tag) ? "1px solid rgba(239,68,68,0.3)" : "1px solid transparent"
              }}>{tag}</button>
            ))}
          </div>

          <input
            value={customInput}
            onChange={e => setCustomInput(e.target.value)}
            onKeyDown={handleCustomInput}
            placeholder="Type anything · press Enter to add tag"
            style={{
              width: "100%", padding: "10px 12px", borderRadius: "10px",
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              color: "#f5f0e8", fontSize: "11px", fontFamily: "'DM Mono', monospace", outline: "none"
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function WardrobeScreen({ userId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", brand: "", occasion: "Office", type: "Shirt", color: "#c9a96e", status: "clean" });

  useEffect(() => {
    getWardrobeItems(userId).then(data => { setItems(data); setLoading(false); });
  }, [userId]);

  const handleAdd = async () => {
    if (!newItem.name.trim()) return;
    const ref = await addWardrobeItem(userId, { ...newItem, tags: [] });
    const added = { id: ref.id, ...newItem, tags: [] };
    setItems(prev => [added, ...prev]);
    setNewItem({ name: "", brand: "", occasion: "Office", type: "Shirt", color: "#c9a96e", status: "clean" });
    setShowAddForm(false);
  };

  const handleUpdate = (updated) => {
    setItems(prev => prev.map(i => i.id === updated.id ? updated : i));
    if (selectedItem?.id === updated.id) setSelectedItem(updated);
  };

  const cleanCount = items.filter(i => i.status === "clean").length;
  const careCount = items.filter(i => i.status !== "clean").length;

  if (loading) return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#aaa", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>loading wardrobe...</div>
    </div>
  );

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "0 22px", scrollbarWidth: "none" }}>
      {/* Stats */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", paddingTop: "2px" }}>
        {[{ label: "Total", value: items.length, dot: "#111" }, { label: "Clean", value: cleanCount, dot: "#22c55e" }, { label: "In Care", value: careCount, dot: "#f97316" }].map(s => (
          <div key={s.label} style={{ flex: 1, background: "#fff", borderRadius: "14px", padding: "11px 8px", border: "1px solid rgba(0,0,0,0.07)", textAlign: "center" }}>
            <div style={{ fontSize: "19px", fontWeight: 700, color: "#111", fontFamily: "'DM Mono', monospace" }}>{s.value}</div>
            <div style={{ fontSize: "10px", color: "#aaa", marginTop: "3px", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
              <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: s.dot }} />{s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Add button */}
      <button onClick={() => setShowAddForm(!showAddForm)} style={{
        width: "100%", padding: "12px", background: "transparent",
        border: "1.5px dashed rgba(0,0,0,0.18)", borderRadius: "14px",
        color: "#bbb", fontSize: "12px", cursor: "pointer", marginBottom: "16px",
        fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em",
        display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
      }}>+ add item</button>

      {/* Add form */}
      {showAddForm && (
        <div style={{ background: "#fff", borderRadius: "18px", padding: "16px", marginBottom: "16px", border: "1px solid rgba(0,0,0,0.08)" }}>
          {[
            { key: "name", placeholder: "Item name (e.g. White Oxford Shirt)", label: "Name" },
            { key: "brand", placeholder: "Brand", label: "Brand" },
          ].map(f => (
            <div key={f.key} style={{ marginBottom: "10px" }}>
              <div style={{ color: "#aaa", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "4px", textTransform: "uppercase" }}>{f.label}</div>
              <input value={newItem[f.key]} onChange={e => setNewItem(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.1)", fontFamily: "'DM Mono', monospace", fontSize: "12px", outline: "none", background: "#f9f8f5" }} />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
            <div>
              <div style={{ color: "#aaa", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "4px", textTransform: "uppercase" }}>Occasion</div>
              <select value={newItem.occasion} onChange={e => setNewItem(p => ({ ...p, occasion: e.target.value }))}
                style={{ width: "100%", padding: "9px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.1)", fontFamily: "'DM Mono', monospace", fontSize: "12px", background: "#f9f8f5" }}>
                {["Office", "Casual", "Social", "Formal"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <div style={{ color: "#aaa", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "4px", textTransform: "uppercase" }}>Type</div>
              <select value={newItem.type} onChange={e => setNewItem(p => ({ ...p, type: e.target.value }))}
                style={{ width: "100%", padding: "9px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.1)", fontFamily: "'DM Mono', monospace", fontSize: "12px", background: "#f9f8f5" }}>
                {["Shirt", "T-Shirt", "Polo", "Pants", "Jeans", "Shoes", "Jacket", "Other"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={handleAdd} style={{ flex: 2, padding: "11px", background: "#111", color: "#f5f0e8", border: "none", borderRadius: "12px", fontSize: "12px", fontFamily: "'DM Mono', monospace", cursor: "pointer" }}>Add to Wardrobe</button>
            <button onClick={() => setShowAddForm(false)} style={{ flex: 1, padding: "11px", background: "transparent", border: "1px solid rgba(0,0,0,0.1)", borderRadius: "12px", fontSize: "12px", fontFamily: "'DM Mono', monospace", cursor: "pointer", color: "#aaa" }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Grid */}
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#ccc", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
          No items yet — add your first piece above
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {items.map(item => (
            <div key={item.id} onClick={() => setSelectedItem(selectedItem?.id === item.id ? null : item)}
              style={{
                background: "#fff", borderRadius: "18px", overflow: "hidden",
                border: selectedItem?.id === item.id ? "2px solid #111" : "1px solid rgba(0,0,0,0.07)",
                cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
              }}>
              <div style={{ height: "86px", background: item.photoUrl ? "transparent" : (item.color || "#e8e0d5"), position: "relative", overflow: "hidden" }}>
                {item.photoUrl
                  ? <img src={item.photoUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <div style={{ height: "100%", display: "flex", alignItems: "flex-start", padding: "8px" }}>
                      <span style={{ background: "rgba(245,240,232,0.9)", color: "#555", fontSize: "9px", padding: "3px 7px", borderRadius: "20px", fontFamily: "'DM Mono', monospace" }}>{item.brand}</span>
                    </div>
                }
              </div>
              <div style={{ padding: "9px 11px 11px" }}>
                <div style={{ color: "#111", fontSize: "12px", fontWeight: 600, marginBottom: "5px", lineHeight: 1.3 }}>{item.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: statusConfig[item.status]?.dot || "#ccc" }} />
                  <span style={{ color: "#aaa", fontSize: "9px", fontFamily: "'DM Mono', monospace" }}>{statusConfig[item.status]?.label || item.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedItem && (
        <ItemDrawer
          item={selectedItem}
          userId={userId}
          onClose={() => setSelectedItem(null)}
          onUpdate={handleUpdate}
        />
      )}
      <div style={{ height: "24px" }} />
    </div>
  );
}
