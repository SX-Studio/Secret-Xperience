-- Visitor analytics for the Controlekamer.
--
-- page_events has recorded every pageview since 2026-07 but never which SITE it was on,
-- and one deployment serves both the marketplace (.eu / .nl) and the storefront (.store).
-- `site` makes the two separable; control_room_analytics() is the one aggregate the
-- control room reads. Aggregates only: counts, paths, referrer hosts, countries.

alter table public.page_events add column if not exists site text;

create index if not exists page_events_site_created_idx
  on public.page_events (site, created_at desc);

-- History: /p/<id> and /b/<slug> only exist on the storefront, so those rows are safely
-- the shop's. The storefront's home ("/") is indistinguishable from the marketplace's in
-- old rows and stays with the marketplace — the split is exact only from this migration on.
update public.page_events
   set site = 'store'
 where site is null
   and (path like '/p/%' or path like '/b/%');

create or replace function public.control_room_analytics()
returns jsonb
language sql
stable
set search_path = public
as $$
with today as (
  select (now() at time zone 'Europe/Brussels')::date as t
),
ev as (
  select coalesce(e.site, 'sx') as site,
         e.path, e.referrer_host, e.country, e.session_id,
         (e.created_at at time zone 'Europe/Brussels')::date as d
    from page_events e, today
   where e.created_at >= ((today.t - 29)::timestamp at time zone 'Europe/Brussels')
),
sites as (
  select unnest(array['sx', 'store']) as site
),
totals as (
  select s.site,
         count(ev.site) filter (where ev.d = today.t)                    as views_today,
         count(distinct ev.session_id) filter (where ev.d = today.t)     as visitors_today,
         count(ev.site) filter (where ev.d > today.t - 7)                as views_7d,
         count(distinct ev.session_id) filter (where ev.d > today.t - 7) as visitors_7d,
         count(ev.site)                                                  as views_30d,
         count(distinct ev.session_id)                                   as visitors_30d
    from sites s
    cross join today
    left join ev on ev.site = s.site
   group by s.site
),
days as (
  select generate_series(today.t - 29, today.t, interval '1 day')::date as d from today
),
daily as (
  select site, d, count(distinct session_id) as visitors, count(*) as views
    from ev group by site, d
),
series as (
  select s.site,
         jsonb_agg(jsonb_build_object(
           'd', to_char(days.d, 'YYYY-MM-DD'),
           'visitors', coalesce(daily.visitors, 0),
           'views', coalesce(daily.views, 0)) order by days.d) as series
    from sites s
    cross join days
    left join daily on daily.site = s.site and daily.d = days.d
   group by s.site
)
select jsonb_build_object(
  'generated_at', now(),
  'timezone', 'Europe/Brussels',
  'sites', (
    select jsonb_object_agg(t.site, jsonb_build_object(
      'today',  jsonb_build_object('visitors', t.visitors_today, 'views', t.views_today),
      'd7',     jsonb_build_object('visitors', t.visitors_7d,    'views', t.views_7d),
      'd30',    jsonb_build_object('visitors', t.visitors_30d,   'views', t.views_30d),
      'series', sr.series,
      'pages', coalesce((
        select jsonb_agg(jsonb_build_object('path', p.path, 'views', p.views, 'visitors', p.visitors) order by p.views desc)
          from (select path, count(*) as views, count(distinct session_id) as visitors
                  from ev where ev.site = t.site group by path order by count(*) desc limit 8) p), '[]'::jsonb),
      'referrers', coalesce((
        select jsonb_agg(jsonb_build_object('host', r.referrer_host, 'visitors', r.visitors) order by r.visitors desc)
          from (select referrer_host, count(distinct session_id) as visitors
                  from ev where ev.site = t.site and referrer_host is not null
                 group by referrer_host order by count(distinct session_id) desc limit 6) r), '[]'::jsonb),
      'countries', coalesce((
        select jsonb_agg(jsonb_build_object('country', c.country, 'visitors', c.visitors) order by c.visitors desc)
          from (select country, count(distinct session_id) as visitors
                  from ev where ev.site = t.site and country is not null
                 group by country order by count(distinct session_id) desc limit 6) c), '[]'::jsonb)
    ))
    from totals t join series sr on sr.site = t.site
  )
);
$$;

-- Read by the control room's server route only. PUBLIC must be revoked explicitly:
-- anon and authenticated inherit EXECUTE from it otherwise.
revoke all on function public.control_room_analytics() from public, anon, authenticated;
grant execute on function public.control_room_analytics() to service_role;
