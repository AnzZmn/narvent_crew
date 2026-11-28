import Verify from "@/components/verify";
import { useRouter } from "expo-router";

export default function OTP() {
  const router = useRouter();
  return (
    <Verify
      onBack={() => router.back()}
      onSubmit={async (code) => {
        router.replace("/(onboarding)/profile_setup");
      }}
      onResend={() => {}}
    />
  );
}
