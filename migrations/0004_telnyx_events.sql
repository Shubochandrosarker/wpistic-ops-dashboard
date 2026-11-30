-- Durable inbound-line state for the Telnyx desk.
--
-- The webhook identity and the event log live on the DESK (not in the
-- browser), because:
--   * the messaging profile webhook must point at ONE stable URL that every
--     teammate's browser can read, and
--   * serverless instances do not share memory, so an event buffer kept in
--     process memory is lost whenever the webhook and the poll land on
--     different instances.
--
-- `desk.telnyx_token` is that stable URL token; `desk.telnyx_public_key` is
-- the account public key used to verify inbound signatures.

alter table desk add column if not exists telnyx_token text;
alter table desk add column if not exists telnyx_public_key text;
alter table desk add column if not exists telnyx_number text;

create unique index if not exists desk_telnyx_token_idx
  on desk (telnyx_token) where telnyx_token is not null;

-- Give every desk created before this migration a webhook token, so an
-- existing team desk keeps working after the cut-over.
update desk
set telnyx_token = md5(random()::text || clock_timestamp()::text)
where telnyx_token is null;

create table if not exists telnyx_event (
  id text primary key,
  desk_id text not null references desk(id) on delete cascade,
  at timestamptz not null,
  kind text not null,
  channel text not null,
  direction text not null,
  peer text not null default '',
  text text not null default '',
  status text not null default '',
  telnyx_id text,
  error text
);

create index if not exists telnyx_event_desk_at_idx on telnyx_event (desk_id, at desc);
