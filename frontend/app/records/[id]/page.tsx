"use client";

import { useRouter } from "next/navigation";
import { ExperienceDetail } from "@/components/experience-detail";
import { SAMPLE_RECORD_DETAIL } from "@/lib/sample-data";

export default function RecordDetailPage() {
  const router = useRouter();

  return (
    <ExperienceDetail
      record={SAMPLE_RECORD_DETAIL}
      onBack={() => router.back()}
      onEdit={() => {}}
    />
  );
}
