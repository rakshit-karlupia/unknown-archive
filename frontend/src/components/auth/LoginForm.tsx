import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { useState } from 'react';
import {
  loginInvestigator,
  requestPasswordRecovery,
  type AuthIntegrationResult,
} from '../../api/auth';
import { ArchiveStamp } from './ArchiveStamp';

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onPasswordFocusChange?: (focused: boolean) => void;
  onPasswordVisibilityChange?: (visible: boolean) => void;
  onResultChange?: (result: AuthIntegrationResult | null) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({
  onSwitchToSignup,
  onPasswordFocusChange,
  onPasswordVisibilityChange,
  onResultChange,
}: LoginFormProps) {
  const shouldReduceMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<AuthIntegrationResult | null>(null);

  // Forgot password inline drawer state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryResult, setRecoveryResult] = useState<AuthIntegrationResult | null>(null);

  const toggleVisibility = () => {
    setShowPassword((prev) => {
      const next = !prev;
      onPasswordVisibilityChange?.(next);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setResult(null);
    onResultChange?.(null);

    if (!EMAIL_RE.test(email.trim())) {
      setValidationError('That email looks suspiciously invalid. Check the format.');
      return;
    }
    if (password.length < 6) {
      setValidationError('Password is too short. Even the ghost expects at least 6 characters.');
      return;
    }

    setLoading(true);
    const res = await loginInvestigator({
      email,
      password,
      rememberMe,
    });
    setLoading(false);
    setResult(res);
    onResultChange?.(res);
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryResult(null);
    if (!EMAIL_RE.test(recoveryEmail.trim())) {
      setRecoveryResult({
        status: 'error',
        message: 'Enter a valid investigator email so we know where to send the owl—uh, link.',
      });
      return;
    }
    setRecoveryLoading(true);
    const res = await requestPasswordRecovery(recoveryEmail);
    setRecoveryLoading(false);
    setRecoveryResult(res);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C9A66B]/20 pb-4">
        <div>
          <span className="font-typewriter text-[11px] uppercase tracking-[0.2em] text-[#A3E635]">
            Clearance Check // Desk 04
          </span>
          <h1 className="mt-1 font-display-weird text-2xl font-bold tracking-tight text-[#F6EFE0] sm:text-3xl">
            ENTER THE ARCHIVE
          </h1>
          <p className="mt-1 text-xs text-[#A3ACB9] sm:text-sm">
            Your suspicious activities have been missed.
          </p>
        </div>
        <ArchiveStamp label="UNEXPLAINED" tone="purple" tilt={5} />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="font-typewriter mb-1.5 block text-[11px] uppercase tracking-wider text-[#DFBE7D]"
          >
            Investigator Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8499]"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@unknown-archive.org"
              className="w-full rounded-lg border border-white/15 bg-[#090910] py-2.5 pl-10 pr-4 text-sm text-[#F6EFE0] placeholder-[#586070] transition-all duration-300 focus:border-[#A3E635]/70 focus:shadow-[0_0_16px_rgba(163,230,53,0.16)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="font-typewriter text-[11px] uppercase tracking-wider text-[#DFBE7D]"
            >
              Secret Passphrase
            </label>
            <button
              type="button"
              onClick={() => {
                setForgotOpen((p) => !p);
                setRecoveryEmail(email);
              }}
              className="font-handwritten text-sm text-[#A3E635] hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8499]"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onFocus={() => onPasswordFocusChange?.(true)}
              onBlur={() => onPasswordFocusChange?.(false)}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-white/15 bg-[#090910] py-2.5 pl-10 pr-11 text-sm text-[#F6EFE0] placeholder-[#586070] transition-all duration-300 focus:border-[#A3E635]/70 focus:shadow-[0_0_16px_rgba(163,230,53,0.16)] focus:outline-none"
            />
            <button
              type="button"
              onClick={toggleVisibility}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#8E96A8] hover:text-[#A3E635] transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#B4BCD0] select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-white/25 bg-[#090910] accent-[#A3E635]"
            />
            <span>Remember me (trust this shady computer)</span>
          </label>
        </div>

        {/* Inline Forgot Password Drawer */}
        {forgotOpen && (
          <div className="rounded-lg border border-[#C9A66B]/30 bg-[#12101D] p-3.5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#DFBE7D]">
              <HelpCircle className="h-4 w-4 shrink-0" />
              <span>Password forgotten? Happens to the best investigators.</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="Enter email for recovery..."
                aria-label="Recovery email address"
                className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#08080E] px-3 py-1.5 text-xs text-white focus:border-[#C9A66B] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleRecoverySubmit}
                disabled={recoveryLoading}
                className="rounded-md border border-[#C9A66B]/45 bg-[#C9A66B]/15 px-3 py-1.5 text-xs font-semibold text-[#F2D399] hover:bg-[#C9A66B]/25 disabled:opacity-50"
              >
                {recoveryLoading ? 'Checking...' : 'Send Signal'}
              </button>
            </div>
            {recoveryResult && (
              <p className="text-[11px] leading-relaxed text-[#CBD5E1]">
                {recoveryResult.message}
              </p>
            )}
          </div>
        )}

        {/* Validation / Backend Feedback */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[#E05252]/45 bg-[#241016] p-3 text-xs text-[#FCA5A5]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
            <span>{validationError}</span>
          </div>
        )}

        {result && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-xs leading-relaxed ${
              result.status === 'success'
                ? 'border-[#A3E635]/45 bg-[#121D13] text-[#D9F99D]'
                : result.status === 'endpoint-unavailable'
                ? 'border-[#E5B66A]/45 bg-[#1E1810] text-[#F5E7CA]'
                : 'border-[#E05252]/45 bg-[#241016] text-[#FCA5A5]'
            }`}
          >
            {result.status === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A3E635]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B66A]" />
            )}
            <div>
              <p className="font-semibold">
                {result.status === 'success'
                  ? 'Access granted. Try not to disappear.'
                  : result.status === 'endpoint-unavailable'
                  ? 'Backend Auth Endpoint Not Mounted Yet'
                  : 'Clearance Denied'}
              </p>
              <p className="mt-0.5 opacity-90">{result.message}</p>
            </div>
          </div>
        )}

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.015, y: -1 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
          className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-[#A3E635] px-5 py-3 text-sm font-bold tracking-wider text-[#08090D] shadow-[0_10px_28px_rgba(163,230,53,0.22)] transition-colors hover:bg-[#BEF264] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              CHECKING ARCHIVE LEDGER...
            </>
          ) : (
            <>
              LET ME IN
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </motion.button>
      </form>

      {/* Switch & Disclaimer */}
      <div className="space-y-3 border-t border-white/10 pt-4 text-center">
        <p className="text-xs text-[#B4BCD0]">
          Not an investigator yet?{' '}
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="font-semibold text-[#DFBE7D] underline decoration-[#C9A66B]/45 underline-offset-4 hover:text-[#A3E635]"
          >
            Create an account.
          </button>
        </p>
        <p className="font-typewriter text-[10px] tracking-wide text-[#7B8499]">
          DISCLAIMER: We are not responsible for what you discover. Probably.
        </p>
      </div>
    </div>
  );
}
