-- CreateTable
CREATE TABLE "PlayMission" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "nameTh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL DEFAULT '',
    "howTh" TEXT NOT NULL DEFAULT '',
    "howEn" TEXT NOT NULL DEFAULT '',
    "whereTh" TEXT NOT NULL DEFAULT '',
    "whereEn" TEXT NOT NULL DEFAULT '',
    "image" TEXT NOT NULL DEFAULT '',
    "on" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "qrVersion" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "PlayMission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionResult" (
    "id" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "labelTh" TEXT NOT NULL,
    "labelEn" TEXT NOT NULL DEFAULT '',
    "points" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "MissionResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionClaim" (
    "id" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "resultId" TEXT NOT NULL,
    "participationId" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MissionClaim_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlayMission_eventId_idx" ON "PlayMission"("eventId");

-- CreateIndex
CREATE INDEX "MissionClaim_participationId_idx" ON "MissionClaim"("participationId");

-- CreateIndex
CREATE UNIQUE INDEX "MissionClaim_missionId_participationId_key" ON "MissionClaim"("missionId", "participationId");

-- AddForeignKey
ALTER TABLE "PlayMission" ADD CONSTRAINT "PlayMission_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionResult" ADD CONSTRAINT "MissionResult_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "PlayMission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionClaim" ADD CONSTRAINT "MissionClaim_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "PlayMission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionClaim" ADD CONSTRAINT "MissionClaim_resultId_fkey" FOREIGN KEY ("resultId") REFERENCES "MissionResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionClaim" ADD CONSTRAINT "MissionClaim_participationId_fkey" FOREIGN KEY ("participationId") REFERENCES "EventParticipation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

