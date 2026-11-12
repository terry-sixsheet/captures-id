-- J1–J7 journey switches per event (stages off, frames, games, play games); empty = everything on
ALTER TABLE "Event" ADD COLUMN "journey" JSONB NOT NULL DEFAULT '{}';
