import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { decryptData } from "@/lib/security/crypto";
import { RecordModalClient } from "@/modules/patient/components/RecordModalClient";

interface InterceptedPageProps {
  params: Promise<{ id: string }>;
}

export default async function RecordModalIntercepted({ params }: InterceptedPageProps) {
  const { id } = await params;

  const record = await prisma.healthRecord.findUnique({
    where: { id },
    include: { institution: true },
  });

  if (!record) {
    notFound();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let fhirBundle: any = null;
  try {
    const decrypted = decryptData(record.encryptedFhirData);
    fhirBundle = JSON.parse(decrypted);
  } catch (err) {
    console.error("Failed to decrypt record:", err);
  }

  return (
    <RecordModalClient
      bundle={fhirBundle}
      title={record.title}
      recordType={record.recordType}
      facilityName={record.institution.name}
      recordDate={record.recordDate}
    />
  );
}
