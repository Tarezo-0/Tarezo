import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, LockKeyhole, Loader2 } from "lucide-react";
import { Brand } from "@/components/tarezo/UI";
import { t } from "@/lib/i18n";

function safeNextPath() {
  const requested = new URLSearchParams(window.location.search).get("next");
  return requested && requested.startsWith("/") && !requested.startsWith("//") && requested !== "/login"
    ? requested
    : "/";
}

export default function Login() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, rememberMe: true }),
      });
      if (!response.ok) {
        setError(t("البريد أو كلمة المرور غير صحيحة."));
        return;
      }
      navigate(safeNextPath());
      window.location.reload();
    } catch {
      setError(t("تعذر الاتصال بخدمة الدخول. حاول مرة أخرى."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <Brand />
        <LockKeyhole size={30} />
        <h1>{t("دخول المالك")}</h1>
        <p>{t("هذه مساحة خاصة. لا يتوفر إنشاء حسابات عامة.")}</p>
        <form onSubmit={submit}>
          <label>
            {t("البريد الإلكتروني")}
            <input
              className="field"
              type="email"
              autoComplete="username"
              inputMode="email"
              required
              maxLength={320}
              value={email}
              onChange={event => setEmail(event.target.value)}
            />
          </label>
          <label style={{ display: "block", marginTop: 14 }}>
            {t("كلمة المرور")}
            <input
              className="field"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
            />
          </label>
          {error && <p role="alert" className="auth-error">{error}</p>}
          <button className="btn primary full" style={{ marginTop: 18 }} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" size={16} /> : <ArrowLeft size={16} />}
            {t("دخول آمن")}
          </button>
        </form>
        <small>{t("حساب واحد للمالك · لا تسجيل عام")}</small>
      </div>
    </div>
  );
}
