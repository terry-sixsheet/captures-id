-- 2 Nov 2026 (Krit): 05 AI and 06 Live Gallery are part of 04 Capture. The journey goes from 8 stages to 6:
-- 01 Attract · 02 Register · 03 Play · 04 Capture · 05 Game (was 07) · 06 Profile (was 08). Nothing is deleted.

-- Stage records: AI and Live Gallery move under 04 (their `type` keeps them apart), Game and Profile take their new numbers.
UPDATE "QuestAttempt"
SET "stage" = CASE "stage" WHEN '05' THEN '04' WHEN '06' THEN '04' WHEN '07' THEN '05' WHEN '08' THEN '06' END
WHERE "stage" IN ('05', '06', '07', '08');

-- Point rules and the guest's points history
UPDATE "PointRule" SET "stage" = '05' WHERE "stage" = '07';
UPDATE "PointEntry"
SET "what" = replace("what", '07 Game', '05 Game'), "whatEn" = replace("whatEn", '07 Game', '05 Game')
WHERE "what" LIKE '07 Game%' OR "whatEn" LIKE '07 Game%';

-- Event switches: stage off 05 / 06 → the AI / Live Gallery switch of 04 Capture; 07 → 05. Phone photo sources are gone (the booth is the camera).
UPDATE "Event"
SET "journey" = ("journey" - 'aiSources' - 'stagesOff') || jsonb_build_object(
  'stagesOff', COALESCE((SELECT jsonb_agg(CASE s WHEN '07' THEN '05' ELSE s END) FROM jsonb_array_elements_text("journey" -> 'stagesOff') AS s WHERE s IN ('03', '07')), '[]'::jsonb),
  'captureOff', COALESCE((SELECT jsonb_agg(CASE s WHEN '05' THEN 'ai' ELSE 'gallery' END) FROM jsonb_array_elements_text("journey" -> 'stagesOff') AS s WHERE s IN ('05', '06')), '[]'::jsonb)
);
