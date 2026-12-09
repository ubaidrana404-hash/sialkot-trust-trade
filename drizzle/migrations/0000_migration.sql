CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  buyer text NOT NULL,
  exporter text NOT NULL,
  product text NOT NULL,
  qty integer NOT NULL,
  spec text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'In production',
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.makers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  machines_free boolean NOT NULL DEFAULT true,
  capacity_per_day integer NOT NULL DEFAULT 350,
  franking_score integer NOT NULL DEFAULT 96,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.karigar_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  order_code text,
  from_company text NOT NULL,
  task_ur text NOT NULL,
  task_en text NOT NULL,
  due_ur text NOT NULL,
  pay text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  accepted_at timestamptz,
  sort integer NOT NULL DEFAULT 0
);
CREATE TABLE public.proof_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL,
  kind text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  captured_at timestamptz NOT NULL DEFAULT now(),
  image_data text NOT NULL,
  source text NOT NULL DEFAULT 'live_camera'
);
CREATE INDEX proof_logs_order_idx ON public.proof_logs (order_code, captured_at DESC);
CREATE INDEX karigar_jobs_sort_idx ON public.karigar_jobs (sort);
GRANT ALL ON public.orders, public.makers, public.karigar_jobs, public.proof_logs TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.makers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.karigar_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_logs ENABLE ROW LEVEL SECURITY;

INSERT INTO public.orders (code, buyer, exporter, product, qty, spec, status, due_date) VALUES
 ('KF-104','Concrete Saints (Brooklyn, NY)','Apex Sportswear','Heavyweight Puff-Print Hoodies',500,'420 GSM Fleece · Double needle · Puff print front','In production','2026-12-28'),
 ('KF-109','Kinetic Combat (Birmingham)','Apex Sportswear','Pro Boxing Gloves 12oz',120,'1.2mm Cowhide','Sampling','2026-12-20'),
 ('KF-112','Saddle & Stitch (Nashville, TN)','Northstar Leather','Café Racer Biker Jackets',60,'1.2mm Cowhide','Awaiting golden sample','2027-01-05');
INSERT INTO public.makers (id, name, machines_free, capacity_per_day, franking_score) VALUES
 ('00000000-0000-0000-0000-0000000000a1','Ustad Rashid Workshop',true,350,96);
INSERT INTO public.karigar_jobs (code, order_code, from_company, task_ur, task_en, due_ur, pay, sort) VALUES
 ('KF-104','KF-104','Apex Sportswear','500 ہوڈی · 420 جی ایس ایم فلیس · ڈبل نیڈل · پف پرنٹ فرنٹ','500 Puff-Print Hoodies, 420 GSM','28 دسمبر','Rs 1,25,000',1),
 ('KF-109','KF-109','Apex Sportswear','120 باکسنگ دستانے · 1.2 ملی میٹر گائے کا چمڑا','120 Boxing Gloves, 1.2mm cowhide','20 دسمبر','Rs 36,000',2),
 ('KF-112','KF-112','Northstar Leather','60 بائیکر جیکٹ · کٹنگ اور سلائی','60 Biker Jackets — cut & stitch','5 جنوری','Rs 84,000',3);