import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/config";
import { getProfile } from "./firebase/services";
import AuthScreen from "./components/AuthScreen";
import WardrobeScreen from "./components/WardrobeScreen";
import OutfitScreen from "./components/OutfitScreen";
import LaundryScreen from "./components/LaundryScreen";
import JournalScreen from "./components/JournalScreen";
import ShopScreen from "./components/ShopScreen";
import ProfileOverlay from "./components/ProfileOverlay";

const tabs = [
  { id: "wardrobe", icon: "▦", label: "Wardrobe" },
  { id: "outfit", icon: "✦", label: "Today" },
  { id: "laundry", icon: "◎", label: "Laundry" },
  { id: "journal", icon: "◈", label: "Journal" },
  { id: "shop", icon: "→", label: "Shop" },
];

const screenTitles = {
  wardrobe: { sub: "Your Closet", main: "Wardrobe" },
  outfit: { sub: "Today", main: "Wear This" },
  laundry: { sub: "Care", main: "Laundry" },
  journal: { sub: "Worn", main: "Journal" },
  shop: { sub: "Curated For You", main: "Shop Gaps" },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [active, setActive] = useState("wardrobe");
  const [showProfile, setShowProfile] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const p = await getProfile(u.uid);
        setUserProfile(p);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  if (authLoading) return (
    <div style={{
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      background: "#ccc7bf", minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{ color: "#888", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>loading...</div>
    </div>
  );

  if (!user) return <AuthScreen />;

  return (
    <div style={{
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      background: "#ccc7bf",
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "24px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { display: none; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.4;} }
        @keyframes spin { from{transform:rotate(0deg);} to{transform:rotate(360deg);} }
        .press:active { transform: scale(0.97); }
        input::placeholder { color: #bbb; }
      `}</style>

      {/* Phone shell */}
      <div style={{
        width: "393px",
        height: "852px",
        background: "#f5f0e8",
        borderRadius: "52px",
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 60px 140px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,0,0,0.14)",
        display: "flex",
        flexDirection: "column",
      }}>

        {/* Profile overlay */}
        {showProfile && (
          <ProfileOverlay
            userId={user.uid}
            user={user}
            onClose={() => setShowProfile(false)}
            onProfileUpdate={(p) => setUserProfile(p)}
          />
        )}

        {/* Status bar */}
        <div style={{ padding: "16px 30px 0", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <span style={{ color: "#111", fontSize: "13px", fontFamily: "'DM Mono', monospace", fontWeight: 500 }}>
            {new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false })}
          </span>
          <div style={{ width: "126px", height: "36px", background: "#111", borderRadius: "20px" }} />
          <span style={{ color: "#111", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>●●●</span>
        </div>

        {/* Header */}
        <div style={{ padding: "16px 28px 12px", flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <p style={{ color: "#aaa", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "3px" }}>
                {screenTitles[active].sub}
              </p>
              <h1 style={{ color: "#111", fontSize: "29px", fontWeight: 700, letterSpacing: "-1px", lineHeight: 1 }}>
                {screenTitles[active].main}
              </h1>
            </div>
            <button onClick={() => setShowProfile(true)} className="press" style={{
              width: "38px", height: "38px", borderRadius: "50%",
              background: "#111", border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              overflow: "hidden"
            }}>
              {user.photoURL
                ? <img src={user.photoURL} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#f5f0e8" strokeWidth="2">
                    <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                  </svg>
              }
            </button>
          </div>
          <div style={{ height: "1px", background: "rgba(0,0,0,0.1)", marginTop: "14px" }} />
        </div>

        {/* Screen content */}
        {active === "wardrobe" && <WardrobeScreen userId={user.uid} />}
        {active === "outfit" && <OutfitScreen userId={user.uid} userProfile={userProfile} />}
        {active === "laundry" && <LaundryScreen userId={user.uid} />}
        {active === "journal" && <JournalScreen userId={user.uid} />}
        {active === "shop" && <ShopScreen userId={user.uid} />}

        {/* Bottom nav */}
        <div style={{
          padding: "10px 10px 28px",
          background: "#f5f0e8",
          borderTop: "1px solid rgba(0,0,0,0.08)",
          display: "flex", justifyContent: "space-around", flexShrink: 0
        }}>
          {tabs.map(tab => (
            <button key={tab.id} className="press" onClick={() => setActive(tab.id)} style={{
              background: "none", border: "none", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
              padding: "6px 10px", borderRadius: "14px", position: "relative"
            }}>
              {active === tab.id && (
                <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "28px", height: "2.5px", background: "#111", borderRadius: "0 0 3px 3px" }} />
              )}
              <span style={{ fontSize: "16px", color: active === tab.id ? "#111" : "#ccc", transition: "color 0.15s" }}>{tab.icon}</span>
              <span style={{ fontSize: "9px", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace", color: active === tab.id ? "#111" : "#ccc", transition: "color 0.15s" }}>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
