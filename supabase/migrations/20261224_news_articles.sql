-- News section (/news). APPLIED live 2026-12-24.
-- Drafts come from the owner's local news finder through submit_news_draft();
-- an admin publishes them in Admin → News. Only published rows are public.
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 240),
  body text not null check (char_length(body) between 1 and 8000),
  category text not null check (char_length(category) <= 40),
  region text check (char_length(region) <= 55),
  source_name text check (char_length(source_name) <= 120),
  source_url text not null unique check (source_url ~* '^https?://' and char_length(source_url) <= 2000),
  source_date date,
  image_url text check (image_url ~* '^https://' and char_length(image_url) <= 2000),  -- the source's own photo or logo, hotlinked
  image_kind text check (image_kind in ('photo','logo')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists news_articles_published_idx on public.news_articles (published_at desc) where status = 'published';

alter table public.news_articles enable row level security;
drop policy if exists "Public can read published news" on public.news_articles;
create policy "Public can read published news" on public.news_articles
  for select to anon, authenticated using (status = 'published');
drop policy if exists "Admin can manage news" on public.news_articles;
create policy "Admin can manage news" on public.news_articles
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select on public.news_articles to anon, authenticated;
grant insert, update, delete on public.news_articles to authenticated;

-- Tokens for the news finder: only the SHA-256 hash is stored, no API access.
-- New token: insert the hex sha256 of a long random string; hand the string to the owner.
create table if not exists public.news_ingest_tokens (
  token_hash text primary key,
  label text not null,
  created_at timestamptz not null default now()
);
alter table public.news_ingest_tokens enable row level security;
revoke all on public.news_ingest_tokens from anon, authenticated;

-- Callable with the publishable key, but does nothing without a valid token.
-- It can only add a draft or update one that is still a draft.
create or replace function public.submit_news_draft(
  p_token text, p_title text, p_body text, p_category text, p_region text,
  p_source_name text, p_source_url text, p_source_date date default null,
  p_image_url text default null, p_image_kind text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid := gen_random_uuid();
  v_slug text;
  v_row public.news_articles;
  v_image text := case when p_image_url ~* '^https://' and char_length(p_image_url) <= 2000 then p_image_url end;
  v_kind text := case when v_image is null then null when p_image_kind = 'logo' then 'logo' else 'photo' end;
begin
  if p_token is null or not exists (
    select 1 from public.news_ingest_tokens
    where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
  ) then
    raise exception 'Ongeldig token' using errcode = '28000';
  end if;

  select * into v_row from public.news_articles where source_url = p_source_url;
  if found and v_row.status <> 'draft' then
    return jsonb_build_object('ok', false, 'reason', 'already_' || v_row.status, 'id', v_row.id);
  end if;

  if found then
    update public.news_articles
       set title = btrim(p_title), body = btrim(p_body), category = p_category, region = nullif(btrim(p_region), ''),
           source_name = nullif(btrim(p_source_name), ''), source_date = p_source_date,
           image_url = coalesce(v_image, image_url), image_kind = case when v_image is null then image_kind else v_kind end,
           updated_at = now()
     where id = v_row.id;
    return jsonb_build_object('ok', true, 'id', v_row.id, 'updated', true);
  end if;

  v_slug := btrim(regexp_replace(lower(translate(btrim(p_title),
              'àáâãäåçèéêëìíîïñòóôõöùúûüýÿÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ',
              'aaaaaaceeeeiiiinooooouuuuyyaaaaaaceeeeiiiinooooouuuuy')), '[^a-z0-9]+', '-', 'g'), '-');
  v_slug := left(coalesce(nullif(v_slug, ''), 'nieuws'), 80) || '-' || left(v_id::text, 8);

  insert into public.news_articles (id, slug, title, body, category, region, source_name, source_url, source_date, image_url, image_kind)
  values (v_id, v_slug, btrim(p_title), btrim(p_body), p_category, nullif(btrim(p_region), ''),
          nullif(btrim(p_source_name), ''), p_source_url, p_source_date, v_image, v_kind);
  return jsonb_build_object('ok', true, 'id', v_id, 'updated', false);
end;
$$;
revoke all on function public.submit_news_draft(text,text,text,text,text,text,text,date,text,text) from public;
grant execute on function public.submit_news_draft(text,text,text,text,text,text,text,date,text,text) to anon, authenticated;
