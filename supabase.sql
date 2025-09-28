-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.pages (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT pages_pkey PRIMARY KEY (id),
  CONSTRAINT pages_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.profiles (
  id uuid NOT NULL,
  username text UNIQUE,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.pages enable row level security;

create policy profiles_insert_own on public.profiles for a as permissive to  with check ((auth.uid() = id));
create policy profiles_select_own on public.profiles for r as permissive to  using (true);
create policy profiles_update_own on public.profiles for w as permissive to  using ((auth.uid() = id)) with check ((auth.uid() = id));

create policy pages_insert_owner on public.pages for a as permissive to  with check ((auth.uid() = user_id));
create policy pages_read_anyone on public.pages for r as permissive to  using (true);
create policy pages_update_owner on public.pages for w as permissive to  using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));