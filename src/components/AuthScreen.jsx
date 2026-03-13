import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase/config";

export default function AuthScreen() {
  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Sign in error:", err);
    }
  };

  return (
    <div style={{
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      background: "#ccc7bf",
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>

      <div style={{
        width: "393px", background: "#f5f0e8",
        borderRadius: "32px", padding: "52px 40px",
        boxShadow: "0 40px 100px rgba(0,0,0,0.3)",
        textAlign: "center"
      }}>
        <div style={{
          width: "56px", height: "56px", background: "#111", borderRadius: "16px",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px", fontSize: "24px"
        }}>👔</div>

        <p style={{ color: "#aaa", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "8px" }}>
          Welcome to
        </p>
        <h1 style={{ color: "#111", fontSize: "36px", fontWeight: 700, letterSpacing: "-1px", marginBottom: "12px" }}>
          Wardrobe AI
        </h1>
        <p style={{ color: "#888", fontSize: "15px", lineHeight: 1.6, marginBottom: "40px" }}>
          Your personal style assistant.<br />Smart outfit suggestions, wardrobe tracking, and curated shopping — all tailored to you.
        </p>

        <button onClick={handleSignIn} style={{
          width: "100%", padding: "16px", background: "#111", color: "#f5f0e8",
          border: "none", borderRadius: "16px", fontSize: "14px",
          fontFamily: "'DM Mono', monospace", cursor: "pointer", letterSpacing: "0.05em",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "10px"
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <p style={{ color: "#ccc", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginTop: "20px" }}>
          Your data is private and stored securely.
        </p>
      </div>
    </div>
  );
}
