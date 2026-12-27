-- Lets an admin take a built-in program card off the /programs page and restore it later
alter table public.program_images
  add column if not exists hidden boolean not null default false;
