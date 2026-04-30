// =============================================================================
// UI Data Shapes — Login & Registration Section
// =============================================================================

export interface SocialProvider {
  id: string
  name: string
  icon: 'google' | 'microsoft'
  authUrl: string
}

export interface Branding {
  productName: string
  tagline: string
  logoUrl: string
}

export interface ErrorMessages {
  invalidCredentials: string
  generic: string
}

export interface LoginLinks {
  forgotPassword: string
  adminContact: string
}

// =============================================================================
// Component Props
// =============================================================================

export interface LoginPageProps {
  /** Branding-Daten für die Gradient-Seite (Logo, Name, Tagline) */
  branding: Branding
  /** Verfügbare Social-Login-Provider */
  socialProviders: SocialProvider[]
  /** Fehlermeldungen für verschiedene Login-Fehler */
  errorMessages: ErrorMessages
  /** Links für Passwort vergessen und Admin-Kontakt */
  links: LoginLinks
  /** Wird aufgerufen wenn der Nutzer sich per E-Mail/Passwort anmeldet */
  onLogin?: (email: string, password: string) => void
  /** Wird aufgerufen wenn der Nutzer einen Social-Provider wählt */
  onSocialLogin?: (providerId: string) => void
  /** Wird aufgerufen wenn der Nutzer "Passwort vergessen" klickt */
  onForgotPassword?: () => void
}
