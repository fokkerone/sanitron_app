import data from "@/../product/sections/login-and-registration/data.json";
import { LoginPage } from "./components/LoginPage";

export default function LoginPagePreview() {
  return (
    <LoginPage
      branding={data.branding}
      socialProviders={
        data.socialProviders as Array<{
          id: string;
          name: string;
          icon: "google" | "microsoft";
          authUrl: string;
        }>
      }
      errorMessages={data.errorMessages}
      links={data.links}
      onLogin={(email, password) => console.log("Login:", { email, password })}
      onSocialLogin={(providerId) => console.log("Social login:", providerId)}
      onForgotPassword={() => console.log("Forgot password clicked")}
    />
  );
}
