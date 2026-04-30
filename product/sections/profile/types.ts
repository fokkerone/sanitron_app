// =============================================================================
// UI Data Shapes — Profile Section
// =============================================================================

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  organization: string;
  avatarUrl: string;
  initials: string;
  phone: string;
  joinedAt: string;
}

export type NotificationChannel = "email" | "push" | "inApp";

export type SeverityThreshold = "critical" | "warning" | "info";

export interface AlertTypeNotification {
  type: string;
  label: string;
  email: boolean;
  push: boolean;
  inApp: boolean;
}

export interface NotificationSettings {
  channels: NotificationChannel[];
  severityThreshold: SeverityThreshold;
  alertTypes: AlertTypeNotification[];
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  lastPasswordChange: string;
  activeSessions: number;
}

export type ThemePreference = "dark" | "light" | "system";

export interface SelectOption {
  value: string;
  label: string;
}

export interface AppSettings {
  language: string;
  timezone: string;
  dateFormat: string;
  theme: ThemePreference;
  languageOptions: SelectOption[];
  timezoneOptions: SelectOption[];
  dateFormatOptions: SelectOption[];
  themeOptions: SelectOption[];
}

export type ActivityAction =
  | "workorder_created"
  | "workorder_completed"
  | "alert_acknowledged"
  | "alert_resolved"
  | "alert_muted"
  | "profile_updated"
  | "notification_settings_changed"
  | "password_changed"
  | "login";

export interface ActivityLogEntry {
  id: string;
  action: ActivityAction;
  label: string;
  targetType: string;
  targetId: string | null;
  targetLabel: string | null;
  timestamp: string;
}

// =============================================================================
// Component Props
// =============================================================================

export interface ProfilePageProps {
  /** Current user profile data */
  user: UserProfile;
  /** Notification preferences per alert type and channel */
  notificationSettings: NotificationSettings;
  /** Security settings (2FA, password info) */
  securitySettings: SecuritySettings;
  /** App-wide settings (language, timezone, theme) */
  appSettings: AppSettings;
  /** Recent user activity log entries */
  activityLog: ActivityLogEntry[];
  /** Called when user saves profile changes */
  onSaveProfile?: (data: Partial<UserProfile>) => void;
  /** Called when user uploads a new avatar */
  onUploadAvatar?: (file: File) => void;
  /** Called when user removes their avatar */
  onRemoveAvatar?: () => void;
  /** Called when notification toggle changes */
  onToggleNotification?: (
    type: string,
    channel: NotificationChannel,
    enabled: boolean,
  ) => void;
  /** Called when severity threshold changes */
  onSeverityThresholdChange?: (threshold: SeverityThreshold) => void;
  /** Called when user submits password change */
  onChangePassword?: (currentPassword: string, newPassword: string) => void;
  /** Called when 2FA is toggled */
  onToggle2FA?: (enabled: boolean) => void;
  /** Called when an app setting changes */
  onChangeAppSetting?: (key: string, value: string) => void;
  /** Called when user clicks an activity log entry's target */
  onActivityClick?: (entry: ActivityLogEntry) => void;
}
