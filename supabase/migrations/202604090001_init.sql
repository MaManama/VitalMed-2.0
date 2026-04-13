create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'case_status') then
    create type case_status as enum (
      'case_received',
      'awaiting_payment',
      'under_medical_review',
      'more_info_required',
      'live_call_required',
      'not_approved',
      'approved',
      'prescription_sent_externally',
      'ready_for_pharmacy_redemption',
      'closed'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'prescription_status') then
    create type prescription_status as enum (
      'draft',
      'validation_failed',
      'ready_to_send',
      'sent_to_provider',
      'provider_accepted',
      'delivered_to_patient',
      'dispensed',
      'cancelled',
      'expired',
      'failed'
    );
  end if;
end $$;

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  first_name text not null,
  last_name text not null,
  phone text not null,
  source text not null,
  utm_source text,
  utm_campaign text
);

create table if not exists intake_submissions (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  locale text not null default 'es-ES',
  payload jsonb not null,
  bmi numeric(4,1),
  province text not null,
  preferred_contact_time text not null,
  marketing_consent boolean not null default false
);

create table if not exists legal_document_versions (
  id uuid primary key default gen_random_uuid(),
  document_key text not null,
  version text not null,
  language text not null default 'es-ES',
  title text not null,
  content text not null,
  published_at timestamptz not null,
  active boolean not null default false
);

create table if not exists consent_records (
  id uuid primary key default gen_random_uuid(),
  intake_submission_id uuid not null references intake_submissions(id) on delete cascade,
  type text not null,
  version_id uuid not null references legal_document_versions(id),
  accepted boolean not null,
  accepted_at timestamptz not null,
  ip_address text not null,
  user_agent text not null
);

create table if not exists marketing_consents (
  id uuid primary key default gen_random_uuid(),
  intake_submission_id uuid not null references intake_submissions(id) on delete cascade,
  consented boolean not null default false,
  consented_at timestamptz,
  version_id uuid not null references legal_document_versions(id)
);

create table if not exists uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  intake_submission_id uuid references intake_submissions(id) on delete cascade,
  file_name text not null,
  content_type text not null,
  storage_path text not null,
  uploaded_at timestamptz not null default now(),
  size_bytes integer not null
);

create table if not exists doctors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  password_hash text not null,
  specialty text not null,
  qualification text not null,
  colegiado_number text not null,
  professional_address text not null,
  direct_contact_details text not null,
  is_verified boolean not null default false,
  suspended_from_new_assignments boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists doctor_verifications (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references doctors(id) on delete cascade,
  verified_at timestamptz not null,
  verified_by_admin_id uuid not null references admin_users(id),
  verification_notes text not null
);

create table if not exists cases (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id),
  intake_submission_id uuid not null references intake_submissions(id),
  assigned_doctor_id uuid references doctors(id),
  status case_status not null default 'case_received',
  payment_required boolean not null default true,
  payment_completed_at timestamptz,
  payment_session_id uuid,
  status_link_id uuid,
  validation_issues jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  latest_doctor_outcome text,
  status_summary text not null default ''
);

create table if not exists case_status_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  status case_status not null,
  created_at timestamptz not null default now(),
  actor_type text not null,
  actor_id uuid,
  note text
);

create table if not exists payment_sessions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  intake_submission_id uuid not null references intake_submissions(id),
  stripe_session_id text,
  amount_cents integer not null,
  currency text not null default 'EUR',
  status text not null,
  acknowledgement_accepted boolean not null default false,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  invoice_number text not null
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'cases_payment_session_fk') then
    alter table cases
      add constraint cases_payment_session_fk
      foreign key (payment_session_id) references payment_sessions(id);
  end if;
end $$;

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  payment_session_id uuid not null references payment_sessions(id) on delete cascade,
  case_id uuid not null references cases(id) on delete cascade,
  amount_cents integer not null,
  currency text not null default 'EUR',
  provider text not null,
  provider_reference text not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references payments(id) on delete cascade,
  amount_cents integer not null,
  reason text not null,
  created_at timestamptz not null default now(),
  admin_user_id uuid not null references admin_users(id)
);

create table if not exists doctor_assignments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  doctor_id uuid not null references doctors(id),
  assigned_at timestamptz not null default now(),
  assigned_by_admin_id uuid not null references admin_users(id)
);

create table if not exists doctor_review_checklists (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  doctor_id uuid not null references doctors(id),
  payload jsonb not null,
  completed_at timestamptz
);

create table if not exists doctor_notes (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  doctor_id uuid not null references doctors(id),
  type text not null,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists medication_catalog (
  id uuid primary key default gen_random_uuid(),
  active_ingredient text not null,
  brand_name text not null,
  route text not null,
  approved_indication_summary text not null,
  pharmaceutical_form text not null,
  bmi_threshold numeric(4,1) not null,
  comorbidity_required_if_bmi_27_to_30 boolean not null default true,
  pregnancy_notes text not null,
  pancreatitis_caution text not null,
  gallbladder_caution text not null,
  gi_caution text not null,
  renal_hepatic_caution text not null,
  diabetes_retinopathy_caution text not null,
  cima_url text not null,
  availability_flag text not null,
  e_prescription_enabled boolean not null default false,
  default_dosage text not null,
  default_posology text not null,
  treatment_duration text not null,
  brand_selection_justification_required boolean not null default false
);

create table if not exists medication_rules (
  id uuid primary key default gen_random_uuid(),
  medication_id uuid references medication_catalog(id),
  name text not null,
  description text not null,
  trigger_field text not null,
  trigger_values jsonb not null,
  outcome text not null,
  active boolean not null default true,
  requires_medical_lead_sign_off boolean not null default true,
  requires_legal_sign_off boolean not null default true
);

create table if not exists prescription_requests (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  doctor_id uuid not null references doctors(id),
  medication_id uuid not null references medication_catalog(id),
  status prescription_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  payload jsonb not null,
  provider_name text not null,
  provider_reference text,
  patient_delivery_instructions text not null
);

create table if not exists prescription_status_events (
  id uuid primary key default gen_random_uuid(),
  prescription_request_id uuid not null references prescription_requests(id) on delete cascade,
  status prescription_status not null,
  created_at timestamptz not null default now(),
  note text
);

create table if not exists patient_status_links (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  last_accessed_at timestamptz
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'cases_status_link_fk') then
    alter table cases
      add constraint cases_status_link_fk
      foreign key (status_link_id) references patient_status_links(id);
  end if;
end $$;

create table if not exists notification_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id) on delete cascade,
  channel text not null,
  template_key text not null,
  recipient text not null,
  created_at timestamptz not null default now(),
  provider_reference text,
  payload jsonb not null default '{}'::jsonb
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table medication_rules is 'TODO: editable by admin/medical lead, subject to legal and clinical sign-off before production.';
comment on table prescription_requests is 'This system does not itself become the legal prescription issuer. Requires external private e-prescription workflow.';
