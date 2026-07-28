import ComingSoonPanel from "@/components/ComingSoonPanel";

export default function QualityControlPage() {
  return (
    <ComingSoonPanel
      icon="🛡️"
      title="Quality Control"
      description="Review queues, inter-annotator agreement, and QA scoring across all project types."
      plannedFeatures={[
        "Review queue with accept / reject / send-back-for-fix actions",
        "Inter-annotator agreement scoring",
        "Automated rule checks reused from the Caption Checker rule engine",
        "QA dashboard with per-annotator accuracy trends",
      ]}
    />
  );
}
