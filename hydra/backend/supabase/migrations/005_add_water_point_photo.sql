-- ============================================================
-- Migration 005: Photo support for water points
-- Applied directly to the live project on 2026-09-14.
-- Adds a photo_url column + a public storage bucket to hold the images,
-- consistent with the existing "open public read/write, lock down when auth
-- is added" policy style used on water_points and reports.
-- ============================================================

ALTER TABLE water_points ADD COLUMN IF NOT EXISTS photo_url TEXT;

insert into storage.buckets (id, name, public)
values ('water-point-photos', 'water-point-photos', true)
on conflict (id) do nothing;

drop policy if exists "Public read water point photos" on storage.objects;
create policy "Public read water point photos"
on storage.objects for select
using (bucket_id = 'water-point-photos');

drop policy if exists "Public upload water point photos" on storage.objects;
create policy "Public upload water point photos"
on storage.objects for insert
with check (bucket_id = 'water-point-photos');
