create extension if not exists vector
with schema extensions;

create table public.site_chunks (
  id text primary key,
  title text not null,
  category text not null,
  url text not null,
  keywords text[] not null default '{}',
  content text not null,
  embedding extensions.vector(1536) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_chunks enable row level security;

create or replace function public.match_site_chunks (
  query_embedding extensions.vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id text,
  title text,
  category text,
  url text,
  keywords text[],
  content text,
  similarity float
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    site_chunks.id,
    site_chunks.title,
    site_chunks.category,
    site_chunks.url,
    site_chunks.keywords,
    site_chunks.content,
    1 - (
      site_chunks.embedding OPERATOR(extensions.<=>) query_embedding
    ) as similarity
  from public.site_chunks as site_chunks
  where 1 - (
    site_chunks.embedding OPERATOR(extensions.<=>) query_embedding
  ) >= match_threshold
  order by site_chunks.embedding OPERATOR(extensions.<=>) query_embedding asc
  limit match_count;
$$;

revoke execute on function public.match_site_chunks(
  extensions.vector,
  float,
  int
) from public, anon, authenticated;

grant execute on function public.match_site_chunks(
  extensions.vector,
  float,
  int
) to service_role;
