import { useState } from "react";
import memoriesLogo from "@/assets/memories-logo.png";
import { AnimatePresence, motion } from "framer-motion";
import { X, Mail, Lock, User, Eye, LogIn } from "lucide-react";
import { toast } from "sonner";
import { login, register, type AuthUser } from "@/lib/memories-api";
import { cn } from "@/lib/utils";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuth: (user: AuthUser) => void;
  onGuest: () => void;
}

export default function AuthModal({ open, onClose, onAuth, onGuest }: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [regData, setRegData] = useState({ fullName: "", email: "", password: "" });

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(loginData.email.trim(), loginData.password);
      if (data.success && data.userId != null) {
        onAuth({
          id: data.userId,
          email: data.email ?? loginData.email,
          fullName: data.fullName ?? "",
        });
        toast.success(data.message ?? "Welcome back!");
        setLoginData({ email: "", password: "" });
        onClose();
      } else {
        toast.error(data.message ?? "Login failed");
      }
    } catch {
      toast.error("Login failed. Please try again");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await register(
        regData.fullName.trim(),
        regData.email.trim(),
        regData.password,
      );
      if (data.success && data.userId != null) {
        onAuth({
          id: data.userId,
          email: data.email ?? regData.email,
          fullName: data.fullName ?? regData.fullName,
        });
        toast.success(data.message ?? "Account created!");
        setRegData({ fullName: "", email: "", password: "" });
        onClose();
      } else {
        toast.error(data.message ?? "Registration failed");
      }
    } catch {
      toast.error("Registration failed. Please try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
          />
          <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="glass-strong relative w-full max-w-md overflow-hidden rounded-3xl shadow-[var(--shadow-elevated)]"
              role="dialog"
              aria-label="Sign in or register"
            >
              {/* Ambient glow */}
              <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -right-16 h-48 w-48 rounded-full bg-primary-glow/20 blur-3xl" />

              <button
                onClick={onClose}
                className="absolute right-4 top-4 z-10 rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative p-8">
                <div className="text-center">
                  <div className="relative mx-auto h-14 w-14">
                    <img
                      src={memoriesLogo}
                      alt="Memories"
                      className="relative z-10 h-14 w-14 rounded-full object-cover shadow-[var(--shadow-glow)]"
                    />
                    <span className="absolute -inset-1 rounded-full bg-primary/40 blur-xl" aria-hidden />
                  </div>
                  <h2 className="mt-4 text-2xl font-semibold text-foreground">
                    Welcome to Memories
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Share your stories with the world
                  </p>
                </div>

                {/* Tabs */}
                <div className="relative mt-6 grid grid-cols-2 rounded-2xl bg-surface p-1">
                  <div
                    className="absolute inset-y-1 w-[calc(50%-4px)] rounded-xl bg-gradient-to-br from-primary to-primary-glow transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                    style={{
                      transform:
                        tab === "login" ? "translateX(4px)" : "translateX(calc(100% + 4px))",
                    }}
                  />
                  {(["login", "register"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={cn(
                        "relative z-10 py-2.5 text-sm font-medium transition-colors",
                        tab === t ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                    >
                      {t === "login" ? "Sign in" : "Create account"}
                    </button>
                  ))}
                </div>

                {/* Forms */}
                <div className="mt-6">
                  <AnimatePresence mode="wait">
                    {tab === "login" ? (
                      <motion.form
                        key="login"
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleLogin}
                        className="space-y-3"
                      >
                        <Field icon={<Mail className="h-4 w-4" />}
                          type="email"
                          placeholder="you@memories.app"
                          value={loginData.email}
                          onChange={(v) => setLoginData({ ...loginData, email: v })}
                          required
                        />
                        <Field icon={<Lock className="h-4 w-4" />}
                          type="password"
                          placeholder="Your password"
                          value={loginData.password}
                          onChange={(v) => setLoginData({ ...loginData, password: v })}
                          required
                        />
                        <SubmitButton loading={loading}>
                          <LogIn className="h-4 w-4" /> Sign in
                        </SubmitButton>
                      </motion.form>
                    ) : (
                      <motion.form
                        key="register"
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleRegister}
                        className="space-y-3"
                      >
                        <Field icon={<User className="h-4 w-4" />}
                          type="text"
                          placeholder="Full name"
                          value={regData.fullName}
                          onChange={(v) => setRegData({ ...regData, fullName: v })}
                          required
                        />
                        <Field icon={<Mail className="h-4 w-4" />}
                          type="email"
                          placeholder="Email"
                          value={regData.email}
                          onChange={(v) => setRegData({ ...regData, email: v })}
                          required
                        />
                        <Field icon={<Lock className="h-4 w-4" />}
                          type="password"
                          placeholder="Strong password"
                          value={regData.password}
                          onChange={(v) => setRegData({ ...regData, password: v })}
                          required
                        />
                        <SubmitButton loading={loading}>Create account</SubmitButton>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>

                <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
                  <div className="h-px flex-1 bg-border" />
                  or
                  <div className="h-px flex-1 bg-border" />
                </div>

                <button
                  onClick={() => {
                    onGuest();
                    onClose();
                  }}
                  className="btn-magnetic inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface-elevated py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                >
                  <Eye className="h-4 w-4" /> Continue as guest
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
  required,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="relative block">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
        {icon}
      </span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-xl border border-border bg-surface py-3 pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/50 focus:bg-surface-elevated focus:ring-2 focus:ring-primary/25"
      />
    </label>
  );
}

function SubmitButton({
  loading,
  children,
}: {
  loading: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="btn-magnetic shine mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-primary to-primary-glow py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-opacity disabled:opacity-60"
    >
      {loading ? (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
      ) : (
        children
      )}
    </button>
  );
}
