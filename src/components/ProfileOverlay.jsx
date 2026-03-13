import { useState, useEffect } from "react";
import { getProfile, saveProfile, uploadPhoto } from "../firebase/services";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";

const defaultMeasurements = { chest: "", shoulders: "", waist: "", height: "6'0\"", weight: "73 kg" };

export default function ProfileOverlay({ userId, user, onClose, onProfileUpdate }) {
  const [profile, setProfile] = useState(null);
  const [measurements, setMeasurements] = useState(defaultMeasurements);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getProfile(userId).then(p => {
      if (p) {
        setProfile(p);
        if (p.measurements) setMeasurements(p.measurements);
      }
    });
  }, [userId]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto(userId, file, "profile");
      const updated = { ...profile, photoUrl: url };
      await saveProfile(userId, { photoUrl: url, measurements });
      setProfile(updated);
      onProfileUpdate(updated);
    } catch (err) { console.error(err); }
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProfile(userId, { photoUrl: profile?.photoUrl || null, measurements });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { console.error(err); }
    setSaving(false);
  };

  const measurementFields = [
    { key: "chest", label: "Chest", placeholder: "e.g. 38\"" },
    { key: "shoulders", label: "Shoulders", placeholder: "e.g. 17\"" },
    { key: "waist", label: "Waist", placeholder: "e.g. 32\"" },
    { key: "height", label: "Height", placeholder: "e.g. 6'0\"" },
    { key: "weight", label: "Weight", placeholder: "e.g. 73 kg" },
  ];

  return (
    <div style={{
      position: "absolute", inset: 0, background: "#f5f0e8", zIndex: 50,
      display: "flex", flexDirection: "column", animation: "slideDown 0.25s ease"
    }}>
      {/* Header */}
      <div style={{ padding: "54px 28px 20px", borderBottom: "1px solid rgba(0,0,0,0.08)", flexShrink: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <p style={{ color: "#aaa", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "4px" }}>Your Profile</p>
            <h2 style={{ color: "#111", fontSize: "28px", fontWeight: 700, letterSpacing: "-0.5px" }}>Body & Style</h2>
          </div>
          <button onClick={onClose} style={{
            background: "#111", color: "#f5f0e8", border: "none", borderRadius: "50%",
            width: "36px", height: "36px", fontSize: "18px", cursor: "pointer", lineHeight: 1
          }}>×</button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
        {/* User info */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px", background: "#fff", borderRadius: "16px", padding: "14px", border: "1px solid rgba(0,0,0,0.07)" }}>
          {user?.photoURL
            ? <img src={user.photoURL} alt="" style={{ width: "40px", height: "40px", borderRadius: "50%" }} />
            : <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#e8e3db", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>👤</div>
          }
          <div>
            <div style={{ color: "#111", fontSize: "15px", fontWeight: 600 }}>{user?.displayName || "User"}</div>
            <div style={{ color: "#aaa", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{user?.email}</div>
          </div>
        </div>

        {/* Reference photo */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{ color: "#aaa", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "10px" }}>Reference Photo</div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <label style={{ cursor: "pointer" }}>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: "none" }} />
              <div style={{
                width: "80px", height: "100px", borderRadius: "16px",
                background: "#e8e3db", border: "1px solid rgba(0,0,0,0.08)",
                display: "flex", alignItems: "center", justifyContent: "center",
                overflow: "hidden", cursor: "pointer"
              }}>
                {uploading ? (
                  <div style={{ width: "20px", height: "20px", border: "2px solid rgba(0,0,0,0.1)", borderTopColor: "#111", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                ) : profile?.photoUrl ? (
                  <img src={profile.photoUrl} alt="you" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "22px" }}>+</div>
                    <div style={{ color: "#ccc", fontSize: "9px", fontFamily: "'DM Mono', monospace" }}>upload</div>
                  </div>
                )}
              </div>
            </label>
            <div>
              <div style={{ color: "#111", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
                {profile?.photoUrl ? "Photo uploaded ✓" : "No photo yet"}
              </div>
              <div style={{ color: "#aaa", fontSize: "12px", lineHeight: 1.5 }}>
                Used on Today & Shop screens.<br />Update as you bulk up.
              </div>
            </div>
          </div>
        </div>

        {/* Measurements */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ color: "#aaa", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "10px" }}>Measurements</div>
          <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(0,0,0,0.07)" }}>
            {measurementFields.map((f, i) => (
              <div key={f.key} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 16px",
                borderBottom: i < measurementFields.length - 1 ? "1px solid rgba(0,0,0,0.05)" : "none"
              }}>
                <span style={{ color: "#888", fontSize: "13px", fontFamily: "'DM Mono', monospace" }}>{f.label}</span>
                <input
                  value={measurements[f.key] || ""}
                  onChange={e => setMeasurements(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  style={{
                    background: "transparent", border: "none", color: "#111",
                    fontSize: "14px", fontWeight: 600, textAlign: "right",
                    width: "100px", outline: "none", fontFamily: "'DM Mono', monospace"
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button onClick={handleSave} style={{
          width: "100%", padding: "14px", background: saved ? "#22c55e" : "#111",
          color: "#f5f0e8", border: "none", borderRadius: "14px", fontSize: "13px",
          fontFamily: "'DM Mono', monospace", cursor: "pointer", marginBottom: "12px",
          transition: "background 0.2s"
        }}>
          {saving ? "Saving..." : saved ? "Saved ✓" : "Save Profile"}
        </button>

        {/* Sign out */}
        <button onClick={() => signOut(auth)} style={{
          width: "100%", padding: "12px", background: "transparent",
          color: "#ccc", border: "1px solid rgba(0,0,0,0.08)", borderRadius: "14px",
          fontSize: "12px", fontFamily: "'DM Mono', monospace", cursor: "pointer"
        }}>Sign out</button>
      </div>
    </div>
  );
}
