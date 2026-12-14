import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authEmailForIdentifier, friendlyAuthError, normalizeLoginIdentifier } from "@/lib/auth-helpers";

const searchSchema = z.object({ mode: z.enum(["login", "signup"]).catch("signup") });

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or create an account — RedPay" },
      { name: "description", content: "Sign in to your RedPay account or create an account to continue." },
      { property: "og:title", content: "Sign in or create an account — RedPay" },
      { property: "og:description", content: "Sign in to your RedPay account or create an account to continue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: searchSchema,
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(mode === "signup");
  const [welcome, setWelcome] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (active && !error && data.user) {
        void navigate({ to: "/dashboard", replace: true });
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [navigate]);

  async function signInWithGoogle() {
    setGoogleLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) throw result.error;
      if (result.redirected) return;

      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw new Error("Google sign-in did not finish.");
      await navigate({ to: "/dashboard", replace: true });
    } catch {
      toast.error("Google sign-in couldn't be completed. Please try again.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 justify-center mb-6">
          <div className="size-10 rounded-xl gradient-red grid place-items-center font-black text-white">R</div>
          <span className="font-bold text-xl">RedPay</span>
        </Link>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-glow">
          <div className="flex gap-1 rounded-full bg-muted p-1 mb-6">
            <button onClick={() => setIsSignup(false)} className={`flex-1 py-2 rounded-full text-sm font-medium ${!isSignup ? "gradient-red text-primary-foreground" : "text-muted-foreground"}`}>Sign In</button>
            <button onClick={() => setIsSignup(true)} className={`flex-1 py-2 rounded-full text-sm font-medium ${isSignup ? "gradient-red text-primary-foreground" : "text-muted-foreground"}`}>Sign Up</button>
          </div>

          {isSignup
            ? <SignupForm onDone={() => setWelcome(true)} />
            : <LoginForm onDone={() => navigate({ to: "/dashboard", replace: true })} />}

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> OR <div className="flex-1 h-px bg-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={googleLoading}
            onClick={() => { void signInWithGoogle(); }}
            className="w-full h-auto gap-2 rounded-full border-[#8E918F] bg-[#131314] px-3 py-2.5 font-medium text-[#E3E3E3] hover:bg-[#131314] hover:text-[#E3E3E3] [&_svg]:!size-[18px]"
          >
            <GoogleIcon /> {googleLoading ? "Connecting…" : "Continue with Google"}
          </Button>
        </div>
      </div>
      {welcome && <PremiumWelcome onGo={() => navigate({ to: "/dashboard" })} />}
    </div>
  );
}

function PremiumWelcome({ onGo }: { onGo: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur grid place-items-center p-4 animate-fade-in">
      <div className="max-w-sm w-full rounded-3xl gradient-red text-white p-6 text-center shadow-glow">
        <div className="text-4xl">🎉</div>
        <h2 className="mt-3 text-2xl font-black">Welcome, Premium User!</h2>
        <p className="mt-2 text-sm text-white/90 leading-relaxed">
          Congratulations — your RedPay account is now <strong>Premium</strong>. We've credited a
          <strong> ₦95,500 welcome bonus </strong> straight to your wallet as a thank-you for joining
          Nigeria's fastest-growing earning platform. Complete tasks, invite friends, and start
          withdrawing today — your journey to earning more begins right now.
        </p>
        <button onClick={onGo} className="mt-5 w-full py-3 rounded-full bg-white text-primary font-bold">
          Enter my dashboard
        </button>
      </div>
      <style>{`.animate-fade-in{animation:fade .3s ease}@keyframes fade{from{opacity:0}to{opacity:1}}`}</style>
    </div>
  );
}


function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="!size-[18px] shrink-0">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function LoginForm({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const loginIdentifier = normalizeLoginIdentifier(username);
    if (!loginIdentifier) {
      toast.error("Enter your username or email address.");
      return;
    }
    setLoading(true);
    try {
      let email = authEmailForIdentifier(loginIdentifier);
      if (!loginIdentifier.includes("@")) {
        try {
          const { data: profile } = await supabase.from("profiles").select("email").eq("username", loginIdentifier).maybeSingle();
          if (profile?.email?.trim()) email = profile.email.trim().toLowerCase();
        } catch {
          // A profile lookup is optional; the normalized signup address remains the fallback.
        }
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error(friendlyAuthError(error));
        return;
      }
      toast.success("Welcome back!");
      onDone();
    } catch (error) {
      toast.error(friendlyAuthError(error));
    } finally { setLoading(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Username">
        <input required value={username} onChange={e => setUsername(e.target.value)} className="input" placeholder="your_username" />
      </Field>
      <Field label="Password">
        <div className="relative">
          <input required type={show ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} className="input pr-10" />
          <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>
      <button disabled={loading} className="w-full py-2.5 rounded-full gradient-red font-semibold text-primary-foreground shadow-glow disabled:opacity-60 flex items-center justify-center gap-2">
        {loading && <Loader2 className="size-4 animate-spin" />} Sign In
      </button>
    </form>
  );
}

function SignupForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({ username: "", phone: "", password: "", confirm: "", referral: "", country: "Nigeria" });
  const [show, setShow] = useState(false);
  const [show2, setShow2] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error("Passwords do not match");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      const email = authEmailForIdentifier(form.username);
      const { error } = await supabase.auth.signUp({
        email, password: form.password,
        options: {
          emailRedirectTo: window.location.origin + "/dashboard",
          data: {
            username: form.username,
            phone: form.phone,
            country: form.country,
            referred_by: form.referral || null,
          },
        },
      });
      if (error) throw error;
      toast.success("Account created!");
      onDone();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign-up failed";
      toast.error(msg);
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Username">
        <input required minLength={3} value={form.username} onChange={e => setForm({ ...form, username: e.target.value.replace(/\s+/g, "") })} className="input" placeholder="choose a username" />
      </Field>
      <Field label="Phone number">
        <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input" placeholder="080..." />
      </Field>
      <Field label="Country">
        <select value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} className="input">
          {["Nigeria","Ghana","Kenya","South Africa","Other"].map(c => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Password">
        <div className="relative">
          <input required type={show ? "text" : "password"} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="input pr-10" />
          <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>
      <Field label="Confirm password">
        <div className="relative">
          <input required type={show2 ? "text" : "password"} value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} className="input pr-10" />
          <button type="button" onClick={() => setShow2(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {show2 ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>
      <Field label="Referral code (optional)">
        <input value={form.referral} onChange={e => setForm({ ...form, referral: e.target.value })} className="input" placeholder="RPXXXXXX" />
      </Field>
      <button disabled={loading} className="w-full py-2.5 rounded-full gradient-red font-semibold text-primary-foreground shadow-glow disabled:opacity-60 flex items-center justify-center gap-2">
        {loading && <Loader2 className="size-4 animate-spin" />} Create account
      </button>
      <p className="text-[11px] text-center text-muted-foreground">By signing up you agree to earn responsibly with RedPay.</p>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
      <style>{`.input{width:100%;background:var(--color-input);border:1px solid var(--color-border);border-radius:0.6rem;padding:.6rem .75rem;font-size:.9rem;color:var(--color-foreground);outline:none} .input:focus{border-color:var(--color-ring)}`}</style>
    </label>
  );
}
