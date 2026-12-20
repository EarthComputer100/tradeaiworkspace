create table if not exists public.user_favorite_assets (
  user_id uuid not null references auth.users(id) on delete cascade,
  symbol text not null check (char_length(symbol) between 2 and 16),
  created_at timestamptz not null default now(),
  primary key (user_id, symbol)
);

alter table public.user_favorite_assets enable row level security;

create policy "Anyone can read favorite counts"
  on public.user_favorite_assets for select
  using (true);

create policy "Users manage own favorites"
  on public.user_favorite_assets for insert
  with check (auth.uid() = user_id);

create policy "Users remove own favorites"
  on public.user_favorite_assets for delete
  using (auth.uid() = user_id);
