-- 003_constraints.sql — Add missing unique constraint on circles.topic
-- This migration runs after 001_init.sql

alter table circles
  add constraint circles_topic_unique unique (topic);