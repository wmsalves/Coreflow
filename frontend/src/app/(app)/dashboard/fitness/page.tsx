import { FitnessWorkspace } from "@/features/fitness/components/fitness-workspace";
import { getFitnessWorkspaceData } from "@/features/fitness/queries";
import { requireUser } from "@/lib/auth";

export default async function FitnessPage() {
  const user = await requireUser();
  const fitnessData = await getFitnessWorkspaceData(user.id);

  return (
    <FitnessWorkspace
      initialActiveSession={fitnessData.initialActiveSession}
      initialExercises={fitnessData.initialExercises}
      initialLoadFailed={fitnessData.initialLoadFailed}
      initialLogs={fitnessData.initialLogs}
      initialPlans={fitnessData.initialPlans}
    />
  );
}
