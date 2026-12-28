import type { LandingLocale } from "@/features/landing/types";

export type AuthMode = "login" | "signup";

export type AuthError =
  | "invalid"
  | "unconfirmed"
  | "throttled"
  | "signInFailed"
  | "signUpFailed"
  | "emailTaken"
  | "mismatch";

type AuthCopy = {
  login: { title: string; lead: string; submit: string; pending: string; question: string; other: string };
  signup: { title: string; lead: string; submit: string; pending: string; question: string; other: string };
  name: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  confirmPassword: string;
  passwordHint: string;
  show: string;
  hide: string;
  showPassword: string;
  hidePassword: string;
  showRepeated: string;
  hideRepeated: string;
  errors: Record<AuthError, string>;
  emailTakenAction: string;
  confirm: { title: string; sent: string; next: string; action: string };
};

export const authCopy: Record<LandingLocale, AuthCopy> = {
  en: {
    login: {
      title: "Sign in",
      lead: "Pick up where you left off.",
      submit: "Sign in",
      pending: "Signing in...",
      question: "No account yet?",
      other: "Create account",
    },
    signup: {
      title: "Create account",
      lead: "Free. No card and no paid plan.",
      submit: "Create account",
      pending: "Creating account...",
      question: "Already have an account?",
      other: "Sign in",
    },
    name: "Name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    confirmPassword: "Repeat password",
    passwordHint: "Use at least 8 characters.",
    show: "Show",
    hide: "Hide",
    showPassword: "Show password",
    hidePassword: "Hide password",
    showRepeated: "Show repeated password",
    hideRepeated: "Hide repeated password",
    errors: {
      invalid: "Email or password do not match. Try again.",
      unconfirmed: "Confirm your email before signing in. Check the message we sent you.",
      throttled: "Too many attempts. Wait a moment and try again.",
      signInFailed: "We could not sign you in right now. Try again.",
      signUpFailed: "We could not create the account. Check your details and try again.",
      mismatch: "The two passwords are different.",
      emailTaken: "This email already has an account.",
    },
    emailTakenAction: "Sign in with it",
    confirm: {
      title: "Confirm your email",
      sent: "We sent a link to",
      next: "Open the message, confirm and then sign in to Coreflow. If it does not arrive, check your spam folder.",
      action: "Go to sign in",
    },
  },
  "pt-BR": {
    login: {
      title: "Entrar",
      lead: "Continue de onde parou.",
      submit: "Entrar",
      pending: "Entrando...",
      question: "Ainda não tem conta?",
      other: "Criar conta",
    },
    signup: {
      title: "Criar conta",
      lead: "Grátis. Sem cartão e sem plano pago.",
      submit: "Criar conta",
      pending: "Criando conta...",
      question: "Já tem conta?",
      other: "Entrar",
    },
    name: "Nome",
    email: "E-mail",
    emailPlaceholder: "voce@exemplo.com",
    password: "Senha",
    confirmPassword: "Repita a senha",
    passwordHint: "Use pelo menos 8 caracteres.",
    show: "Mostrar",
    hide: "Ocultar",
    showPassword: "Mostrar senha",
    hidePassword: "Ocultar senha",
    showRepeated: "Mostrar senha repetida",
    hideRepeated: "Ocultar senha repetida",
    errors: {
      invalid: "E-mail ou senha não conferem. Tente de novo.",
      unconfirmed: "Confirme seu e-mail antes de entrar. Procure a mensagem que enviamos.",
      throttled: "Muitas tentativas. Espere um pouco e tente de novo.",
      signInFailed: "Não foi possível entrar agora. Tente de novo.",
      signUpFailed: "Não foi possível criar a conta. Confira os dados e tente de novo.",
      mismatch: "As duas senhas estão diferentes.",
      emailTaken: "Este e-mail já tem uma conta.",
    },
    emailTakenAction: "Entrar com ele",
    confirm: {
      title: "Confirme seu e-mail",
      sent: "Enviamos um link para",
      next: "Abra a mensagem, confirme e depois entre no Coreflow. Se não chegar, veja a caixa de spam.",
      action: "Ir para Entrar",
    },
  },
};
