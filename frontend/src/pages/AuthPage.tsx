import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FolderOpen, Ghost, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthIntegrationResult } from '../api/auth';
import { HandwrittenNote } from '../components/auth/ArchiveStamp';
import { DetectiveIllustration } from '../components/auth/DetectiveIllustration';
import { LoginForm } from '../components/auth/LoginForm';
import { SignupForm } from '../components/auth/SignupForm';
import { useAuth } from '../contexts/AuthContext';

interface AuthPageProps {
  mode: 'login' | 'signup';
}

export function AuthPage({ mode: initialMode }: AuthPageProps) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { setAuthenticatedUser, continueAsGuest } = useAuth();
  const [localMode, setLocalMode] = useState<'login' | 'signup'>(initialMode);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [lastResult, setLastResult] = useState<AuthIntegrationResult | null>(null);

  const activeMode = initialMode !== localMode ? initialMode : localMode;

  const switchMode = (target: 'login' | 'signup') => {
    setLastResult(null);
    setIsPasswordFocused(false);
    setIsPasswordVisible(false);
    setLocalMode(target);
    navigate(target === 'login' ? '/login' : '/signup');
  };

  const handleResultChange = (res: AuthIntegrationResult | null) => {
    setLastResult(res);
    if (res?.status === 'success' && res.investigator) {
      const account = res.investigator;
      window.setTimeout(() => {
        setAuthenticatedUser(account);
        navigate('/');
      }, 650);
    }
  };

  const handleGuestContinue = () => {
    continueAsGuest();
    navigate('/');
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-x-hidden bg-[#06060C] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Mysterious Purple + Midnight + Acid-Lime Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 15% 15%, rgba(88, 28, 135, 0.24), transparent 65%), radial-gradient(ellipse 55% 45% at 88% 20%, rgba(163, 230, 53, 0.08), transparent 60%), radial-gradient(ellipse 70% 50% at 50% 95%, rgba(30, 58, 138, 0.22), transparent 65%)',
        }}
      />

      {/* Subtle handwritten note floating in desktop margin */}
      <HandwrittenNote
        tilt={3}
        className="hidden 2xl:block absolute right-10 top-12 z-20 max-w-[180px]"
      >
        The archive has been expecting you. (Probably.)
      </HandwrittenNote>

      <motion.div
        initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12 lg:items-stretch"
      >
        {/* Desktop & Tablet Split Left Illustration */}
        <div className="hidden md:flex lg:col-span-6">
          <DetectiveIllustration
            mode={activeMode}
            isPasswordFocused={isPasswordFocused}
            isPasswordVisible={isPasswordVisible}
            hasError={lastResult?.status === 'error'}
            hasSuccess={lastResult?.status === 'success'}
          />
        </div>

        {/* Mobile Compact Ghost + Eye Header */}
        <div className="md:hidden">
          <DetectiveIllustration
            mode={activeMode}
            isPasswordFocused={isPasswordFocused}
            isPasswordVisible={isPasswordVisible}
            hasError={lastResult?.status === 'error'}
            hasSuccess={lastResult?.status === 'success'}
            compact
          />
        </div>

        {/* Right Side: Archive Manila/Charcoal Folder Container */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          {/* Folder Tabs Switcher */}
          <div className="ml-3 flex items-end gap-1.5">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`font-typewriter inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 px-4 py-2 text-[11px] uppercase tracking-wider transition-all duration-300 ${
                activeMode === 'login'
                  ? 'border-[#C9A66B]/45 bg-[#12101B] text-[#DFBE7D] -mb-[1px] pb-2.5 z-10'
                  : 'border-white/10 bg-[#0B0A11] text-[#7B8499] hover:text-[#CBD5E1]'
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              File A // Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`font-typewriter inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 px-4 py-2 text-[11px] uppercase tracking-wider transition-all duration-300 ${
                activeMode === 'signup'
                  ? 'border-[#C9A66B]/45 bg-[#12101B] text-[#A3E635] -mb-[1px] pb-2.5 z-10'
                  : 'border-white/10 bg-[#0B0A11] text-[#7B8499] hover:text-[#CBD5E1]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              File B // Recruit
            </button>
          </div>

          {/* Slightly Imperfect Archive File Card with Folder-Flip Transition */}
          <div className="relative rounded-2xl rounded-tl-none border border-[#C9A66B]/35 bg-gradient-to-b from-[#13111D] to-[#0B0B13] p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <span
              aria-hidden="true"
              className="absolute -right-2 top-6 h-4 w-4 rounded-full border-2 border-[#13111D] bg-[#E05252] shadow-md"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute -bottom-2.5 left-8 h-3 w-20 -rotate-1 rounded-xs bg-[#E5D3AE]/18"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMode}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateX: -6, y: 10 }
                }
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateX: 6, y: -8 }
                }
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeMode === 'login' ? (
                  <LoginForm
                    onSwitchToSignup={() => switchMode('signup')}
                    onPasswordFocusChange={setIsPasswordFocused}
                    onPasswordVisibilityChange={setIsPasswordVisible}
                    onResultChange={handleResultChange}
                  />
                ) : (
                  <SignupForm
                    onSwitchToLogin={() => switchMode('login')}
                    onPasswordFocusChange={setIsPasswordFocused}
                    onPasswordVisibilityChange={setIsPasswordVisible}
                    onResultChange={handleResultChange}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Continue as Guest Option */}
            <div className="mt-5 border-t border-dashed border-white/15 pt-4">
              <button
                type="button"
                onClick={handleGuestContinue}
                className="group flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0B12] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#CBD5E1] transition-all duration-300 hover:border-[#C9A66B]/50 hover:bg-[#141322] hover:text-[#DFBE7D]"
              >
                <Ghost className="h-4 w-4 text-[#A3E635] transition-transform group-hover:-translate-y-0.5" />
                CONTINUE AS GUEST (NO BADGE — SAVE IN BROWSER ONLY)
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
