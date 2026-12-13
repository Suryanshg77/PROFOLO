create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null default 'analyst',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  name text not null,
  business_model text not null,
  industry text not null,
  currency text not null default 'INR',
  is_synthetic_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists business_cases (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  title text not null,
  problem_statement text not null,
  active_scenario text not null default 'base',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists product_categories (
  id text primary key,
  company_id uuid not null references companies(id) on delete cascade,
  name text not null
);

create table if not exists products (
  id text primary key,
  company_id uuid not null references companies(id) on delete cascade,
  category_id text references product_categories(id),
  name text not null,
  sku text not null,
  channel text not null default 'D2C Web',
  campaign text not null default 'Always-On',
  assumed_elasticity numeric(6,3) not null default -1.200,
  empirical_elasticity numeric(6,3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reporting_periods (
  id text primary key,
  company_id uuid not null references companies(id) on delete cascade,
  label text not null,
  start_date date not null,
  end_date date not null,
  sort_order integer not null
);

create table if not exists sales_transactions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  product_id text not null references products(id) on delete cascade,
  period_id text not null references reporting_periods(id) on delete cascade,
  units_sold integer not null check (units_sold >= 0),
  orders_count integer not null check (orders_count >= 0),
  discounted_orders_share numeric(5,4) not null default 0.5,
  created_at timestamptz not null default now()
);

create table if not exists pricing_history (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id) on delete cascade,
  period_id text not null references reporting_periods(id) on delete cascade,
  list_price numeric(12,2) not null check (list_price >= 0),
  selling_price numeric(12,2) not null check (selling_price >= 0),
  effective_date date not null
);

create table if not exists cost_records (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id) on delete cascade,
  period_id text not null references reporting_periods(id) on delete cascade,
  unit_cost numeric(12,2) not null check (unit_cost >= 0),
  fulfilment_cost_per_unit numeric(12,2) not null check (fulfilment_cost_per_unit >= 0),
  payment_cost_per_unit numeric(12,2) not null check (payment_cost_per_unit >= 0)
);

create table if not exists discounts (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id) on delete cascade,
  period_id text not null references reporting_periods(id) on delete cascade,
  discount_per_unit numeric(12,2) not null check (discount_per_unit >= 0),
  promo_code text
);

create table if not exists marketing_campaigns (
  id text primary key,
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  channel text not null,
  product_id text references products(id) on delete set null,
  period_id text references reporting_periods(id) on delete cascade,
  spend numeric(14,2) not null check (spend >= 0),
  attributed_orders integer not null check (attributed_orders >= 0),
  attributed_revenue numeric(14,2) not null check (attributed_revenue >= 0),
  new_customers integer not null check (new_customers >= 0)
);

create table if not exists marketing_allocations (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id) on delete cascade,
  period_id text not null references reporting_periods(id) on delete cascade,
  allocated_spend numeric(14,2) not null check (allocated_spend >= 0)
);

create table if not exists scenarios (
  id text primary key,
  case_id uuid not null references business_cases(id) on delete cascade,
  name text not null,
  price_delta_pct numeric(6,2) not null default 0,
  units_delta_pct numeric(6,2) not null default 0,
  discount_delta_pp numeric(6,2) not null default 0,
  unit_cost_delta_pct numeric(6,2) not null default 0,
  marketing_delta_pct numeric(6,2) not null default 0,
  fulfilment_delta_pct numeric(6,2) not null default 0,
  elasticity_override numeric(6,3) not null default -1.200,
  updated_at timestamptz not null default now()
);

create table if not exists simulation_results (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  product_id text references products(id) on delete set null,
  inputs_snapshot jsonb not null,
  outputs_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists recommendations (
  id text primary key,
  case_id uuid not null references business_cases(id) on delete cascade,
  recommendation_type text not null,
  finding text not null,
  supporting_metric text not null,
  evidence_calculation text not null,
  suggested_action text not null,
  expected_impact_estimate text not null,
  risk_limitation text not null,
  confidence text not null,
  status text not null default 'Open' check (status in ('Open','Accepted','Rejected','Implemented')),
  updated_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references business_cases(id) on delete cascade,
  report_type text not null,
  period_id text not null,
  scenario_id text not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists data_imports (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  file_name text not null,
  dataset_type text not null,
  rows_imported integer not null default 0,
  error_count integer not null default 0,
  imported_at timestamptz not null default now()
);

create index if not exists idx_sales_period on sales_transactions(period_id, product_id);
create index if not exists idx_campaigns_period on marketing_campaigns(period_id, channel);
create index if not exists idx_cases_user on business_cases(user_id);

alter table business_cases enable row level security;
create policy "users_manage_own_profolo_cases" on business_cases
  for all using (auth.uid() = user_id);