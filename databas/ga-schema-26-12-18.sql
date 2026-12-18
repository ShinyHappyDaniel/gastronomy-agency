-- Gastronomy Agency: tabeller och regler i Supabase-projektet atg-v75 (nkfxqteujqatmzwbnxrn).
-- Rör inga atg_v75_- eller fujifilm_-tabeller. Allt nytt har prefixet ga_.

begin;

-- Vem får logga in. Admin lägger upp e-postadresser här. Inloggning sker med länk via mejl,
-- och rollen läses direkt ur den här tabellen, så en borttagen rad stänger åtkomsten direkt.
create table public.ga_users (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('admin', 'chef')),
  chef_slug text,                       -- satt för kockar, t.ex. name-surname-02
  name text not null default '',
  created_at timestamptz not null default now()
);

create table public.ga_requests (       -- bokningsförfrågningar från sajten
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null, company text, email text not null, phone text,
  period text, city text, message text, type text,
  chefs text[] not null default '{}',
  status text not null default 'ny' check (status in ('ny', 'arkiverad'))
);

create table public.ga_jobs (           -- uppdrag som admin lägger upp till en kock
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null, type text, chef_slug text not null,
  date date not null, city text, guests text, brief text,
  status text not null default 'forfragan' check (status in ('forfragan', 'bokat', 'nej')),
  shop text not null default '', gear text not null default '', notes text not null default ''
);

create table public.ga_contracts (      -- avtal per kock, filen i lagringen ga-avtal
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  chef_slug text not null, title text not null, file_path text,
  status text not null default 'Utkast' check (status in ('Utkast', 'Skickat för signering', 'Signerat'))
);

create table public.ga_news (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null, body text not null,
  author_name text not null default '',
  published boolean not null default false
);

create table public.ga_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Hjälpfunktioner för reglerna
create function public.ga_role() returns text language sql stable security definer set search_path = '' as
  $$ select role from public.ga_users where email = lower(auth.jwt() ->> 'email') $$;
create function public.ga_chef() returns text language sql stable security definer set search_path = '' as
  $$ select chef_slug from public.ga_users where email = lower(auth.jwt() ->> 'email') $$;

alter table public.ga_users enable row level security;
alter table public.ga_requests enable row level security;
alter table public.ga_jobs enable row level security;
alter table public.ga_contracts enable row level security;
alter table public.ga_news enable row level security;
alter table public.ga_subscribers enable row level security;

-- Användare: man ser sin egen rad, admin ser och sköter alla
create policy ga_users_own on public.ga_users for select to authenticated using (email = lower(auth.jwt() ->> 'email') or public.ga_role() = 'admin');
create policy ga_users_admin on public.ga_users for all to authenticated using (public.ga_role() = 'admin') with check (public.ga_role() = 'admin');

-- Förfrågningar och nyhetsbrev: besökare får bara lägga till, admin läser och sköter
create policy ga_requests_insert on public.ga_requests for insert to anon, authenticated with check (status = 'ny');
create policy ga_requests_admin on public.ga_requests for all to authenticated using (public.ga_role() = 'admin') with check (public.ga_role() = 'admin');
create policy ga_subscribers_insert on public.ga_subscribers for insert to anon, authenticated with check (true);
create policy ga_subscribers_admin on public.ga_subscribers for all to authenticated using (public.ga_role() = 'admin') with check (public.ga_role() = 'admin');

-- Uppdrag: admin allt, kocken ser sina egna
create policy ga_jobs_admin on public.ga_jobs for all to authenticated using (public.ga_role() = 'admin') with check (public.ga_role() = 'admin');
create policy ga_jobs_chef_read on public.ga_jobs for select to authenticated using (chef_slug = public.ga_chef());

-- Kocken ändrar bara svar och sina tre fält, via funktioner (inte hela raden)
create function public.ga_answer_job(job uuid, answer text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if answer not in ('bokat', 'nej') then raise exception 'ogiltigt svar'; end if;
  update public.ga_jobs set status = answer where id = job and chef_slug = public.ga_chef() and status = 'forfragan';
end $$;
create function public.ga_save_job(job uuid, p_shop text, p_gear text, p_notes text) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.ga_jobs set shop = p_shop, gear = p_gear, notes = p_notes where id = job and chef_slug = public.ga_chef() and status = 'bokat';
end $$;
revoke execute on function public.ga_answer_job, public.ga_save_job from public, anon;
grant execute on function public.ga_answer_job, public.ga_save_job to authenticated;

-- Avtal: admin allt, kocken ser sina egna
create policy ga_contracts_admin on public.ga_contracts for all to authenticated using (public.ga_role() = 'admin') with check (public.ga_role() = 'admin');
create policy ga_contracts_chef_read on public.ga_contracts for select to authenticated using (chef_slug = public.ga_chef());

-- Nyheter: alla läser publicerade, admin sköter
create policy ga_news_public on public.ga_news for select to anon, authenticated using (published or public.ga_role() = 'admin');
create policy ga_news_admin on public.ga_news for all to authenticated using (public.ga_role() = 'admin') with check (public.ga_role() = 'admin');

-- Avtalsfiler: privat lagring, mapp per kock (ga-avtal/<chef_slug>/fil.pdf)
insert into storage.buckets (id, name, public) values ('ga-avtal', 'ga-avtal', false);
create policy ga_avtal_admin on storage.objects for all to authenticated
  using (bucket_id = 'ga-avtal' and public.ga_role() = 'admin') with check (bucket_id = 'ga-avtal' and public.ga_role() = 'admin');
create policy ga_avtal_chef_read on storage.objects for select to authenticated
  using (bucket_id = 'ga-avtal' and (storage.foldername(name))[1] = public.ga_chef());

commit;
