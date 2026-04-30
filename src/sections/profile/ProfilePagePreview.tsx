import data from "@/../product/sections/profile/data.json";
import { ProfilePage } from "./components/ProfilePage";

const nav = (path: string) => {
  (window.top ?? window).location.href = path;
};

export default function ProfilePagePreview() {
  return (
    <ProfilePage
      user={data.user as any}
      notificationSettings={data.notificationSettings as any}
      securitySettings={data.securitySettings as any}
      appSettings={data.appSettings as any}
      activityLog={data.activityLog as any[]}
      onSaveProfile={(d) => console.log("Save profile:", d)}
      onUploadAvatar={(f) => console.log("Upload avatar:", f.name)}
      onRemoveAvatar={() => console.log("Remove avatar")}
      onToggleNotification={(type, ch, enabled) =>
        console.log("Toggle notification:", type, ch, enabled)
      }
      onSeverityThresholdChange={(t) =>
        console.log("Severity threshold:", t)
      }
      onChangePassword={(curr, next) =>
        console.log("Change password:", curr, "→", next)
      }
      onToggle2FA={(enabled) => console.log("Toggle 2FA:", enabled)}
      onChangeAppSetting={(key, value) =>
        console.log("App setting:", key, "=", value)
      }
      onActivityClick={(entry) => {
        if (entry.targetType === "workorder" && entry.targetId) {
          nav(
            `/sections/workorders/screen-designs/WorkorderDetailPreview?workorderId=${entry.targetId}`,
          );
        } else if (entry.targetType === "alert" && entry.targetId) {
          nav("/sections/alerts/screen-designs/AlertFeedPreview");
        } else {
          console.log("Activity click:", entry);
        }
      }}
    />
  );
}
