-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query
-- → paste → Run) to create the app_reviews table for the Apps directory's
-- user reviews + star ratings feature.
--
-- Safe to re-run: every statement is idempotent (create ... if not exists /
-- drop policy if exists), matching the rest of lib/db/schema.sql. This is a
-- copy of that file's "20. app_reviews" section — kept here standalone
-- purely for easy copy-paste; lib/db/schema.sql remains the source of truth
-- for the full schema.

-- 20. app_reviews -------------------------------------------------------------
-- Visitor-written star ratings + reviews for Apps directory listings.
-- Unlike the anonymous analytics tables above, this table IS publicly
-- readable (status = 'approved' rows only) — reviews are meant to display on
-- the listing page and feed a genuine schema.org AggregateRating. Auto-
-- published on insert (status defaults to 'approved'); the admin dashboard's
-- Apps tab lists every review regardless of status so a bad one can be
-- hidden after the fact by flipping it to 'rejected' — soft-hide, not a
-- delete, so nothing is destroyed if that call turns out to be wrong.
-- One review per listing per browser, enforced by the unique index below on
-- (app_id, user_session) — the same localStorage-backed anonymous id used by
-- tool_ratings/app_events. Deliberately no public UPDATE policy (matching
-- tool_ratings' existing precedent): `user_session` is a client-supplied
-- string with no server-side identity binding, so "let a user edit their own
-- row" can't be safely expressed as an RLS `using` clause — anyone holding
-- the public anon key could spoof any session id and edit someone else's
-- review. A repeat submission from the same session simply fails the unique
-- constraint; the API route returns a friendly "already reviewed" error.
do $$ begin
  create type public.app_review_status as enum ('approved', 'rejected');
exception when duplicate_object then null; end $$;

create table if not exists public.app_reviews (
  id             bigint generated always as identity primary key,
  app_id         text not null,
  rating         smallint not null check (rating between 1 and 5),
  title          text,
  body           text not null,
  reviewer_name  text not null,
  -- Optional, never displayed publicly — same "reply-only" treatment as
  -- app_suggestions.email.
  email          text,
  user_session   text not null,
  status         public.app_review_status not null default 'approved',
  created_at     timestamptz not null default now()
);

create unique index if not exists app_reviews_unique_per_session
  on public.app_reviews (app_id, user_session);
create index if not exists app_reviews_app_id_idx
  on public.app_reviews (app_id, status, created_at desc);
create index if not exists app_reviews_status_idx
  on public.app_reviews (status, created_at desc);

alter table public.app_reviews enable row level security;

drop policy if exists app_reviews_public_insert on public.app_reviews;
create policy app_reviews_public_insert on public.app_reviews
  for insert to anon, authenticated with check (true);

drop policy if exists app_reviews_public_select_approved on public.app_reviews;
create policy app_reviews_public_select_approved on public.app_reviews
  for select to anon, authenticated using (status = 'approved');
