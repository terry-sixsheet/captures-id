-- CreateTable
CREATE TABLE "BoothQr" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "participationId" TEXT NOT NULL,
    "cloudEventId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'open',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkedAt" TIMESTAMP(3),
    "doneAt" TIMESTAMP(3),
    "mockResult" JSONB,

    CONSTRAINT "BoothQr_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BoothQr_sessionId_key" ON "BoothQr"("sessionId");

-- CreateIndex
CREATE INDEX "BoothQr_participationId_status_idx" ON "BoothQr"("participationId", "status");

-- CreateIndex
CREATE INDEX "BoothQr_eventId_status_idx" ON "BoothQr"("eventId", "status");

-- AddForeignKey
ALTER TABLE "BoothQr" ADD CONSTRAINT "BoothQr_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BoothQr" ADD CONSTRAINT "BoothQr_participationId_fkey" FOREIGN KEY ("participationId") REFERENCES "EventParticipation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

