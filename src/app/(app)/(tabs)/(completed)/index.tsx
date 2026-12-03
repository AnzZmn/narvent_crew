import {
  CompletedWorksDetail,
  sampleWorkerDetails,
} from "@/components/worker-home";
import { CompletedWorksDetailProps } from "@/components/worker-home/details/CompletedWorksDetail";
import { useRouter } from "expo-router";
import { toCompletedWork, useBookedWorks } from "@/components/ongoing";

export default function CompletedWorksDetailedSection() {
  const router = useRouter();
  // works signed off in the app first, then the history (TODO: all from the API)
  const { completed } = useBookedWorks();

  const props: CompletedWorksDetailProps = {
    onBack: () => router.back(),
    works: [
      ...completed.map(toCompletedWork),
      ...sampleWorkerDetails.completed,
    ],
  };

  return <CompletedWorksDetail {...props} />;
}
