"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import { Loader2, Eye, EyeOff, AlertCircle, Leaf } from "lucide-react";

export default function LoginForm({ t }: { t: any }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const currentLocale = pathname.split("/")[1] || "en";

  const changeLocale = (locale: string) => {
    const segments = pathname.split("/");
    const newPath = "/" + [locale, ...segments.slice(2)].join("/");

    router.push(newPath);
  };

  // const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const callbackUrl =
    searchParams.get("callbackUrl") || `/${currentLocale}/dashboard`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          result.error === "CredentialsSignin"
            ? t.login.errors.invalidCredentials
            : result.error,
        );
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError(t.login.errors.unexpected);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <div className="absolute top-4 right-4 z-50">
        <select
          onChange={(e) => changeLocale(e.target.value)}
          defaultValue={pathname.split("/")[1]}
          className="border px-2 py-1 rounded bg-white text-black"
        >
          <option value="en">English</option>
          <option value="am">አማርኛ</option>
          <option value="or">Oromoo</option>
        </select>
      </div>

      {/* Left: Brand panel */}
      <div className="hidden lg:flex lg:w-[420px] flex-col justify-between bg-gradient-to-br from-primary to-emerald-700 p-10 text-white">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
              <Leaf className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight">
                {t.login.brand}
              </h2>
              <p className="text-[12px] text-white/70">{t.login.title}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold leading-tight">
              {t.login.header}
            </h1>
            <p className="mt-3 text-[14px] text-white/80 leading-relaxed max-w-[320px]">
              {t.login.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: t.stats.regions, value: "11+" },
              { label: t.stats.users, value: "1,200+" },
              { label: t.stats.mtTracked, value: "74M+" },
              { label: t.stats.uptime, value: "99.9%" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg bg-white/10 p-3">
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-[11px] text-white/60">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-white/40">
          {t.login.copyright.replace(
            "{year}",
            new Date().getFullYear().toString(),
          )}
        </p>
      </div>

      {/* Right: Sign in form */}
      <div className="flex flex-1 items-center justify-center px-6">
        <div className="w-full max-w-[400px]">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-foreground">
              {t.login.brand}
            </span>
          </div>

          {/* Sign in card */}
          <div className="rounded-lg border bg-card p-8 shadow-sm">
            <div className="mb-6">
              <h1 className="text-xl font-semibold text-foreground">
                {t.login.title}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.login.subtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/20 p-3 text-[13px] text-red-700 dark:text-red-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm text-foreground">
                  {t.login.emailLabel}
                </Label>
                <Input
                  id="email"
                  type="text"
                  placeholder={t.login.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  autoFocus
                  disabled={loading}
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm text-foreground">
                  {t.login.passwordLabel}
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t.login.passwordPlaceholder}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    disabled={loading}
                    className="h-10 pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <Button type="submit" className="w-full h-10" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? t.login.signingIn : t.login.signInButton}
              </Button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 rounded-md border bg-muted/50 p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                {t.login.demoAccounts.title}
              </p>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">
                    {t.login.demoAccounts.adminLabel}
                  </span>{" "}
                  admin@fms.gov.et / Admin@123456
                </p>
                <p>
                  <span className="font-medium text-foreground">
                    {t.login.demoAccounts.userLabel}
                  </span>{" "}
                  demo@fms.gov.et / User@123456
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
