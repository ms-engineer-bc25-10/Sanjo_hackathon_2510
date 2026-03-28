"use client";

import { useRouter } from "next/navigation";
import { RecordView } from "@/components/record-view";

export default function NewRecordPage() {
  const router = useRouter();

  return (
    <RecordView
      onBack={() => router.back()}
      onSave={(recordId) => router.push(`/records/${recordId}`)}
    />
  );
}
