"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { FhirBundleViewer } from "@/components/fhir/FhirBundleViewer";

export interface RecordModalClientProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  bundle: any;
  title: string;
  recordType: string;
  facilityName: string;
  recordDate: string | Date;
}

export function RecordModalClient({
  bundle,
  title,
  recordType,
  facilityName,
  recordDate,
}: RecordModalClientProps) {
  const router = useRouter();

  return (
    <Modal
      isOpen={true}
      onClose={() => router.back()}
      maxWidth="3xl"
      title="Intercepted Health Record Preview"
      description="Decrypted on-the-fly via AES-256-GCM transfer key"
    >
      <div className="py-2">
        <FhirBundleViewer
          bundle={bundle}
          title={title}
          recordType={recordType}
          facilityName={facilityName}
          recordDate={recordDate}
        />
      </div>
    </Modal>
  );
}
