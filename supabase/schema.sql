-- Run this in your Supabase SQL editor to set up the schema

create table if not exists watchlist (
  user_id text not null,
  symbol text not null,
  primary key (user_id, symbol)
);

create table if not exists alert_settings (
  user_id text not null primary key,
  ath_sound_url text default '',
  day_low_sound_url text default ''
);
