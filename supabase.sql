-- WURUS ONLINE - Supabase - Proyecto wurus-season-01
-- Ejecutar una sola vez en Supabase > SQL Editor > Run
create table if not exists users (id bigint primary key, username text, first_name text, is_verified boolean default false, created_at timestamptz default now());
create table if not exists balances (user_id bigint primary key references users(id), usd numeric default 0, gram numeric default 0, wurus numeric default 0, updated_at timestamptz default now());
create table if not exists mining (user_id bigint primary key references users(id), active boolean default false, ends_at timestamptz, rate_per_hour numeric default 0.85, updated_at timestamptz default now());
create table if not exists checkins (id bigserial primary key, user_id bigint references users(id), day int, reward_type text, reward_amount numeric, created_at timestamptz default now());
create table if not exists rewards (id bigserial primary key, user_id bigint references users(id), type text, amount numeric, source text, created_at timestamptz default now());
create table if not exists tasks (id bigserial primary key, user_id bigint references users(id), task_key text, done boolean default false, reward_amount numeric, created_at timestamptz default now());
create table if not exists referrals (id bigserial primary key, referrer_id bigint references users(id), referred_id bigint references users(id), active boolean default false, created_at timestamptz default now());
create table if not exists withdrawals (id bigserial primary key, user_id bigint references users(id), type text, amount numeric, network text, address text, status text default 'pending', created_at timestamptz default now());
create table if not exists trading (id bigserial primary key, user_id bigint references users(id), pair text, side text, qty numeric, created_at timestamptz default now());
create table if not exists verification (user_id bigint primary key references users(id), verified boolean default false, verified_at timestamptz, method text default 'face_liveness');
create table if not exists ads_seen (id bigserial primary key, user_id bigint references users(id), block_id int, created_at timestamptz default now());
create table if not exists ranking (user_id bigint primary key references users(id), total_wurus numeric default 0, updated_at timestamptz default now());
alter table users disable row level security;
alter table balances disable row level security;
alter table mining disable row level security;
alter table checkins disable row level security;
alter table rewards disable row level security;
alter table tasks disable row level security;
alter table referrals disable row level security;
alter table withdrawals disable row level security;
alter table trading disable row level security;
alter table verification disable row level security;
alter table ads_seen disable row level security;
alter table ranking disable row level security;
