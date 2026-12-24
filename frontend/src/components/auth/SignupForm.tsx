import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluatePasswordStrength,
  registerInvestigator,
  type AuthIntegrationResult,
} from '../../api/auth';
import { ArchiveStamp } from './ArchiveStamp';

interface SignupFormProps {
  onSwitchToLogin: () => void;
  onPasswordFocusChange?: (focused: boolean) => void;
  onPasswordVisibilityChange?: (visible: boolean) => void;
  onResultChange?: (result: AuthIntegrationResult | null) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm({
  onSwitchToLogin,
  onPasswordFocusChange,
  onPasswordVisibilityChange,
  onResultChange,
}: SignupFormProps) {
  const shouldReduceMotion = useReducedMotion();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<AuthIntegrationResult | null>(null);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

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

    if (username.trim().length < 3) {
      setValidationError('Pick an investigator codename of at least 3 characters.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setValidationError('That email address looks questionable. Enter a valid one.');
      return;
    }
    if (password.length < 8) {
      setValidationError('Use at least 8 characters—this case is getting suspicious.');
      return;
    }
    if (password !== confirmPassword) {
      setValidationError('Passwords do not match. Check your typing, detective.');
      return;
    }
    if (!acceptedTerms) {
      setValidationError('You must accept the terms before we issue an investigator badge.');
      return;
    }

    setLoading(true);
    const res = await registerInvestigator({
      username,
      email,
      password,
      acceptedTerms,
    });
    setLoading(false);
    setResult(res);
    onResultChange?.(res);
  };

  const assignedId =
    result?.status === 'success' && result.investigator?.investigatorId
      ? result.investigator.investigatorId
      : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C9A66B]/20 pb-3.5">
        <div>
          <span className="font-typewriter text-[11px] uppercase tracking-[0.2em] text-[#A3E635]">
            Induction Form // File 00-B
          </span>
          <h1 className="mt-1 font-display-weird text-2xl font-bold tracking-tight text-[#F6EFE0] sm:text-3xl">
            SO YOU WANT TO INVESTIGATE?
          </h1>
          <p className="mt-1 text-xs text-[#A3ACB9] sm:text-sm">
            Excellent. We could use more people asking uncomfortable questions.
          </p>
        </div>
        <ArchiveStamp label="TOP SECRET" tone="red" tilt={-4} />
      </div>

      {/* Investigator ID Preview Card */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#C9A66B]/45 bg-[#12101A] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <BadgeCheck className="h-4 w-4 text-[#DFBE7D]" aria-hidden="true" />
          <div>
            <div className="font-typewriter text-[10px] tracking-widest text-[#DFBE7D]">
              {assignedId ? `ISSUED ID // ${assignedId}` : 'NEW RECRUIT // ID PENDING'}
            </div>
            <div className="font-handwritten text-sm text-[#CBD5E1]">
              {username.trim()
                ? `Codename: "${username.trim()}" (Another curious mind. Interesting.)`
                : 'Badge ID will be assigned by the backend upon approval.'}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <label
            htmlFor="signup-username"
            className="font-typewriter mb-1 block text-[11px] uppercase tracking-wider text-[#DFBE7D]"
          >
            Investigator Username
          </label>
          <div className="relative">
            <UserCheck
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8499]"
              aria-hidden="true"
            />
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Detective_Mothman"
              className="w-full rounded-lg border border-white/15 bg-[#090910] py-2.5 pl-10 pr-4 text-sm text-[#F6EFE0] placeholder-[#586070] transition-all duration-300 focus:border-[#A3E635]/70 focus:shadow-[0_0_16px_rgba(163,230,53,0.16)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="font-typewriter mb-1 block text-[11px] uppercase tracking-wider text-[#DFBE7D]"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8499]"
              aria-hidden="true"
            />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="curious@basement-club.org"
              className="w-full rounded-lg border border-white/15 bg-[#090910] py-2.5 pl-10 pr-4 text-sm text-[#F6EFE0] placeholder-[#586070] transition-all duration-300 focus:border-[#A3E635]/70 focus:shadow-[0_0_16px_rgba(163,230,53,0.16)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="signup-password"
              className="font-typewriter mb-1 block text-[11px] uppercase tracking-wider text-[#DFBE7D]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8499]"
                aria-hidden="true"
              />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onFocus={() => onPasswordFocusChange?.(true)}
                onBlur={() => onPasswordFocusChange?.(false)}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full rounded-lg border border-white/15 bg-[#090910] py-2.5 pl-9 pr-10 text-sm text-[#F6EFE0] placeholder-[#586070] transition-all duration-300 focus:border-[#A3E635]/70 focus:shadow-[0_0_16px_rgba(163,230,53,0.16)] focus:outline-none"
              />
              <button
                type="button"
                onClick={toggleVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#8E96A8] hover:text-[#A3E635]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="font-typewriter mb-1 block text-[11px] uppercase tracking-wider text-[#DFBE7D]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8499]"
                aria-hidden="true"
              />
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onFocus={() => onPasswordFocusChange?.(true)}
                onBlur={() => onPasswordFocusChange?.(false)}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full rounded-lg border border-white/15 bg-[#090910] py-2.5 pl-9 pr-3 text-sm text-[#F6EFE0] placeholder-[#586070] transition-all duration-300 focus:border-[#A3E635]/70 focus:shadow-[0_0_16px_rgba(163,230,53,0.16)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Password Strength Indicator */}
        <div className="space-y-1.5 rounded-lg border border-white/8 bg-[#0B0B13] px-3 py-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-typewriter text-[#8E96A8]">
              Security Level: <strong className="text-[#F6EFE0]">{strength.label}</strong>
            </span>
            <span className="font-handwritten text-sm text-[#A3E635]">{strength.hint}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  strength.score >= step ? strength.barClass : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#B4BCD0] select-none">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/25 bg-[#090910] accent-[#A3E635]"
          />
          <span>
            I accept the Archive Terms &amp; Conditions and promise not to panic if a file blinks at
            me.
          </span>
        </label>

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
                  ? `Your investigation starts here.${assignedId ? ` Badge: ${assignedId}` : ''}`
                  : result.status === 'endpoint-unavailable'
                  ? 'Backend Registration Endpoint Not Mounted Yet'
                  : 'Enrollment Rejected'}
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
          className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#A3E635] px-5 py-3 text-sm font-bold tracking-wider text-[#08090D] shadow-[0_10px_28px_rgba(163,230,53,0.22)] transition-colors hover:bg-[#BEF264] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              REQUESTING INVESTIGATOR BADGE...
            </>
          ) : (
            <>
              JOIN THE WEIRD SIDE
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </motion.button>
      </form>

      <div className="border-t border-white/10 pt-3.5 text-center">
        <p className="text-xs text-[#B4BCD0]">
          Already part of the conspiracy?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold text-[#DFBE7D] underline decoration-[#C9A66B]/45 underline-offset-4 hover:text-[#A3E635]"
          >
            Sign in.
          </button>
        </p>
      </div>
    </div>
  );
}
