"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { AuthEventTracker } from "@/components/analytics/auth-event-tracker";
import { CoreflowLogo } from "@/components/brand/coreflow-logo";
import { signInAction, signUpAction, type AuthState } from "@/features/auth/actions";
import { authCopy, type AuthMode } from "@/features/auth/content/auth-copy";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import { LanguageSwitcher } from "@/features/landing/components/controls/language-switcher";
import { ThemeToggle } from "@/features/landing/components/controls/theme-toggle";
import { container, lead, primaryButton } from "@/features/landing/components/sections/shared";
import { landingCopy } from "@/features/landing/content/landing-copy";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { appThemeStyle } from "@/features/landing/lib/app-theme";

const title = "text-balance text-[clamp(2.25rem,3.8vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.03em]";

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const { locale, setLocale, setTheme, theme } = useLandingPreferences();
  const [state, action, pending] = useActionState<AuthState, FormData>(
    mode === "signup" ? signUpAction : signInAction,
    {},
  );
  const copy = authCopy[locale];
  const page = copy[mode];
  const { controls } = landingCopy[locale];
  const isSignup = mode === "signup";
  const otherHref = isSignup ? "/login" : "/signup";
  const errorId = state.error ? "auth-error" : undefined;

  // The disabled submit button drops focus; put it back where the person retries.
  useEffect(() => {
    if (!state.error) return;
    document.getElementById("password")?.focus({ preventScroll: true });
    // On short screens the message sits above the fields; keep it in view.
    document.getElementById("auth-error")?.scrollIntoView({ block: "nearest" });
  }, [state]);

  return (
    <div
      className="app-theme flex min-h-screen flex-col overflow-x-clip bg-(--landing-bg) text-(--landing-text)"
      data-theme={theme}
      style={appThemeStyle(theme)}
    >
      <header className="pt-[env(safe-area-inset-top)]">
        <div className={`${container} flex items-center justify-between gap-3 py-3 lg:py-5`}>
          <CoreflowLogo
            className="gap-2.5"
            frameClassName="border-(--landing-border) bg-(--landing-logo-frame)"
            nameClassName="text-(--landing-text) max-[504px]:sr-only"
            showTagline={false}
          />
          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageSwitcher
              labels={controls.languages}
              locale={locale}
              localeLabel={controls.localeLabel}
              onLocaleChange={setLocale}
            />
            <ThemeToggle labels={controls.theme} onThemeChange={setTheme} theme={theme} />
            <Link
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full max-[410px]:hidden bg-(--landing-surface-strong) px-4 text-sm font-medium transition hover:opacity-80 sm:px-5"
              href={otherHref}
            >
              {page.other}
            </Link>
          </div>
        </div>
      </header>

      <main className={`${container} grid flex-1 grid-cols-[minmax(0,1fr)] items-center gap-16 pb-16 pt-6 lg:grid-cols-[minmax(0,27.5rem)_minmax(0,1fr)]`}>
        <div className="mx-auto w-full max-w-[27.5rem] lg:mx-0">
          {state.confirmEmail ? (
            <Confirmation email={state.confirmEmail} locale={locale} />
          ) : (
            <>
              <h1 className={title}>{page.title}</h1>
              <p className={`${lead} mt-3`}>{page.lead}</p>

              <form action={action} className="mt-8 grid gap-5">
                {state.error ? (
                  <p className="text-[0.95rem] text-(--auth-error)" id="auth-error" role="alert">
                    {copy.errors[state.error]}
                    {state.error === "emailTaken" ? (
                      <>
                        {" "}
                        <Link className="font-medium underline underline-offset-4" href="/login">
                          {copy.emailTakenAction}
                        </Link>
                      </>
                    ) : null}
                  </p>
                ) : null}

                {isSignup ? (
                  <Field
                    aria-describedby={errorId}
                    autoComplete="name"
                    defaultValue={state.values?.fullName}
                    label={copy.name}
                    maxLength={120}
                    name="fullName"
                  />
                ) : null}

                <Field
                  aria-describedby={errorId}
                  autoComplete="email"
                  defaultValue={state.values?.email}
                  label={copy.email}
                  maxLength={320}
                  name="email"
                  placeholder={copy.emailPlaceholder}
                  type="email"
                />

                <PasswordField
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  describedBy={errorId}
                  hide={[copy.hide, copy.hidePassword]}
                  hint={isSignup ? copy.passwordHint : undefined}
                  label={copy.password}
                  minLength={isSignup ? 8 : undefined}
                  name="password"
                  show={[copy.show, copy.showPassword]}
                />

                {isSignup ? (
                  <PasswordField
                    autoComplete="new-password"
                    describedBy={errorId}
                    hide={[copy.hide, copy.hideRepeated]}
                    label={copy.confirmPassword}
                    minLength={8}
                    name="confirmPassword"
                    show={[copy.show, copy.showRepeated]}
                  />
                ) : null}

                <button className={`${primaryButton} mt-1 w-full cursor-pointer disabled:cursor-wait disabled:opacity-60`} disabled={pending} type="submit">
                  {pending ? page.pending : page.submit}
                </button>
              </form>

              <p className="mt-6 flex flex-wrap items-center gap-x-3 text-(--landing-text-muted)">
                {page.question}
                <Link
                  className="inline-flex min-h-11 items-center font-medium text-(--landing-text) underline decoration-(--landing-text-faint) underline-offset-6"
                  href={otherHref}
                >
                  {page.other}
                </Link>
              </p>
            </>
          )}
        </div>

        <div aria-hidden="true" className="hidden lg:block">
          <FocusOrbit
            className="habit-orbit grid aspect-square w-[118%] max-w-[51rem] place-items-center"
            cycles={5}
            done={state.confirmEmail ? 1 : isSignup ? 0 : 4}
            strokeWidth={5.5}
          >
            {null}
          </FocusOrbit>
        </div>
      </main>
    </div>
  );
}

function Confirmation({ email, locale }: { email: string; locale: keyof typeof authCopy }) {
  const copy = authCopy[locale].confirm;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), []);

  return (
    <>
      <AuthEventTracker event="signup_completed" />
      <h1 className={`${title} outline-none`} ref={heading} tabIndex={-1}>
        {copy.title}
      </h1>
      <p className={`${lead} mb-8 mt-4 break-words`}>
        {copy.sent} <span className="font-medium text-(--landing-text)">{email}</span>. {copy.next}
      </p>
      <Link className={`${primaryButton} w-full`} href="/login">
        {copy.action}
      </Link>
    </>
  );
}

const input =
  "h-[3.4rem] w-full rounded-2xl bg-(--landing-surface) px-4 text-base text-(--landing-text) shadow-[inset_0_0_0_1px_var(--auth-field)] placeholder:text-(--landing-text-muted) focus:outline-2 focus:outline-(--landing-accent)";

function Field({ label, name, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  return (
    <div>
      <label className="mb-2 block text-[0.95rem]" htmlFor={name}>
        {label}
      </label>
      <input className={input} id={name} name={name} required {...props} />
    </div>
  );
}

function PasswordField({
  autoComplete,
  describedBy,
  hide,
  hint,
  label,
  minLength,
  name,
  show,
}: {
  autoComplete: string;
  describedBy?: string;
  /** Visible text and accessible name. */
  hide: [string, string];
  hint?: string;
  label: string;
  minLength?: number;
  name: string;
  show: [string, string];
}) {
  const [visible, setVisible] = useState(false);
  const [text, accessibleName] = visible ? hide : show;
  const hintId = hint ? `${name}-hint` : undefined;

  return (
    <div>
      <label className="mb-2 block text-[0.95rem]" htmlFor={name}>
        {label}
      </label>
      <div className="relative">
        <input
          aria-describedby={[hintId, describedBy].filter(Boolean).join(" ") || undefined}
          autoCapitalize="none"
          autoComplete={autoComplete}
          className={`${input} pr-24`}
          id={name}
          maxLength={1024}
          minLength={minLength}
          name={name}
          required
          spellCheck={false}
          type={visible ? "text" : "password"}
        />
        <button
          aria-controls={name}
          aria-label={accessibleName}
          className="absolute right-1.5 top-1/2 h-11 -translate-y-1/2 cursor-pointer rounded-xl px-3 text-sm text-(--landing-text-muted) hover:text-(--landing-text) focus-visible:outline-2 focus-visible:outline-(--landing-accent)"
          onClick={() => setVisible(!visible)}
          type="button"
        >
          {text}
        </button>
      </div>
      {hint ? (
        <p className="mt-2 text-sm text-(--landing-text-muted)" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
