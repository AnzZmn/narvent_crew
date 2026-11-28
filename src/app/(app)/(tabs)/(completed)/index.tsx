import {
  CompletedWorksDetail,
  sampleWorkerDetails,
} from "@/components/worker-home";
import { CompletedWorksDetailProps } from "@/components/worker-home/details/CompletedWorksDetail";
import { useRouter } from "expo-router";

export default function CompletedWorksDetailedSection() {
  const router = useRouter();

  const props: CompletedWorksDetailProps = {
    onBack: () => router.back(),
    works: sampleWorkerDetails.completed,
  };

  return <CompletedWorksDetail {...props} />;
}
