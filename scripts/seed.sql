-- Cirqle seed data
-- Run after schema.sql in Supabase SQL Editor

-- Plain-text test phone numbers (for dev reference only — NEVER store in prod):
-- user[0]:  +12065550001  (main test user)
-- user[1]:  +12065550002
-- user[2]:  +12065550003
-- user[3]:  +12065550004
-- user[4]:  +12065550005
-- user[5]:  +12065550006
-- user[6]:  +12065550007
-- user[7]:  +12065550008
-- user[8]:  +12065550009
-- user[9]:  +12065550010
--
-- SHA-256 values below are sha256('+1206555000X') in hex.
-- To log in as user[0] in dev mode: enter phone +12065550001 → OTP 123456

-- Users (phone hashes only — no names)
insert into users (id, phone_hash, city, location_lat, location_lng) values
  ('00000000-0000-0000-0000-000000000001', encode(digest('+12065550001','sha256'),'hex'), 'Seattle, WA', 47.6062, -122.3321),
  ('00000000-0000-0000-0000-000000000002', encode(digest('+12065550002','sha256'),'hex'), 'Seattle, WA', 47.6205, -122.3493),
  ('00000000-0000-0000-0000-000000000003', encode(digest('+12065550003','sha256'),'hex'), 'Seattle, WA', 47.6101, -122.3415),
  ('00000000-0000-0000-0000-000000000004', encode(digest('+12065550004','sha256'),'hex'), 'Seattle, WA', 47.5989, -122.3350),
  ('00000000-0000-0000-0000-000000000005', encode(digest('+12065550005','sha256'),'hex'), 'Seattle, WA', 47.6142, -122.3201),
  ('00000000-0000-0000-0000-000000000006', encode(digest('+12065550006','sha256'),'hex'), 'Seattle, WA', 47.6250, -122.3450),
  ('00000000-0000-0000-0000-000000000007', encode(digest('+12065550007','sha256'),'hex'), 'Bellevue, WA', 47.6101, -122.2015),
  ('00000000-0000-0000-0000-000000000008', encode(digest('+12065550008','sha256'),'hex'), 'Seattle, WA', 47.5810, -122.3050),
  ('00000000-0000-0000-0000-000000000009', encode(digest('+12065550009','sha256'),'hex'), 'Seattle, WA', 47.6350, -122.3601),
  ('00000000-0000-0000-0000-000000000010', encode(digest('+12065550010','sha256'),'hex'), 'Redmond, WA', 47.6739, -122.1215)
on conflict (phone_hash) do nothing;

-- Contact hashes:
-- user[0] has contacts: user[1], user[2], user[3]
insert into contact_hashes (user_id, contact_hash) values
  ('00000000-0000-0000-0000-000000000001', encode(digest('+12065550002','sha256'),'hex')),
  ('00000000-0000-0000-0000-000000000001', encode(digest('+12065550003','sha256'),'hex')),
  ('00000000-0000-0000-0000-000000000001', encode(digest('+12065550004','sha256'),'hex'))
on conflict do nothing;

-- user[3] has contacts: user[4], user[5] → 2nd degree for user[0]
insert into contact_hashes (user_id, contact_hash) values
  ('00000000-0000-0000-0000-000000000004', encode(digest('+12065550005','sha256'),'hex')),
  ('00000000-0000-0000-0000-000000000004', encode(digest('+12065550006','sha256'),'hex'))
on conflict do nothing;

-- user[1] also has contacts: user[6]
insert into contact_hashes (user_id, contact_hash) values
  ('00000000-0000-0000-0000-000000000002', encode(digest('+12065550007','sha256'),'hex'))
on conflict do nothing;

-- Vendors — 15 across Seattle neighborhoods
insert into vendors (id, name, category, city, location_lat, location_lng, phone, description) values
  -- Electricians
  ('10000000-0000-0000-0000-000000000001', 'Bright Spark Electric',    'Electrician', 'Capitol Hill, Seattle', 47.6205, -122.3202, '(206) 555-1001', 'Licensed master electrician. Panel upgrades, EV charger installs, smart home wiring. 15 years serving Seattle.'),
  ('10000000-0000-0000-0000-000000000002', 'Volt Pro Services',         'Electrician', 'Ballard, Seattle',      47.6654, -122.3831, '(206) 555-1002', 'Residential and commercial electrical. Same-day service. Fully insured and bonded.'),
  ('10000000-0000-0000-0000-000000000003', 'Northwest Electric Co.',    'Electrician', 'Fremont, Seattle',      47.6502, -122.3497, '(206) 555-1003', 'Family-owned electrical contractor. Generator installs, rewiring, code corrections.'),
  -- Plumbers
  ('10000000-0000-0000-0000-000000000004', 'Pacific Plumbing Co.',      'Plumber',     'Queen Anne, Seattle',   47.6363, -122.3568, '(206) 555-2001', '24/7 emergency plumbing. Pipe repair, water heater install, drain cleaning across King County.'),
  ('10000000-0000-0000-0000-000000000005', 'Flow Right Plumbers',       'Plumber',     'Wallingford, Seattle',  47.6601, -122.3357, '(206) 555-2002', 'Trenchless pipe lining, fixture installation. Upfront pricing, no surprises.'),
  ('10000000-0000-0000-0000-000000000006', 'Rainier Plumbing',          'Plumber',     'Columbia City, Seattle',47.5586, -122.2909, '(206) 555-2003', 'Specializing in older homes. Cast iron to PEX conversions, bathroom remodels.'),
  -- Furniture
  ('10000000-0000-0000-0000-000000000007', 'Nordic Woodcraft',          'Furniture',   'Georgetown, Seattle',   47.5553, -122.3213, '(206) 555-3001', 'Custom handcrafted furniture. Sustainably sourced hardwoods, 6–8 week lead time.'),
  ('10000000-0000-0000-0000-000000000008', 'Assembly Experts',          'Furniture',   'South Lake Union, Seattle', 47.6254, -122.3380, '(206) 555-3002', 'Fast furniture assembly. IKEA, Wayfair, any flat-pack done right, same day available.'),
  -- Painters
  ('10000000-0000-0000-0000-000000000009', 'Cascade Paint Works',       'Painter',     'Madrona, Seattle',      47.6101, -122.2893, '(206) 555-4001', 'Interior and exterior painting. Low-VOC paints, meticulous prep. Insured.'),
  ('10000000-0000-0000-0000-000000000010', 'True Tone Painters',        'Painter',     'Madison Park, Seattle', 47.6253, -122.2820, '(206) 555-4002', 'Color consultation included. Specializing in Victorian and craftsman restoration.'),
  -- Landscapers
  ('10000000-0000-0000-0000-000000000011', 'Green Thumb Landscaping',   'Landscaper',  'Magnolia, Seattle',     47.6475, -122.4006, '(206) 555-5001', 'Year-round lawn care, garden design, irrigation systems. Family-owned since 2005.'),
  ('10000000-0000-0000-0000-000000000012', 'Rainier Outdoor Design',    'Landscaper',  'Ravenna, Seattle',      47.6709, -122.2972, '(206) 555-5002', 'Native plant gardens, hardscaping, drainage solutions. Eco-certified.'),
  ('10000000-0000-0000-0000-000000000013', 'Urban Garden Co.',          'Landscaper',  'Phinney Ridge, Seattle',47.6612, -122.3563, '(206) 555-5003', 'Rooftop gardens, edible landscapes, seasonal maintenance plans.'),
  -- Handymen
  ('10000000-0000-0000-0000-000000000014', 'All-Fix Handyman',          'Handyman',    'Beacon Hill, Seattle',  47.5720, -122.3115, '(206) 555-6001', 'Drywall, tile, caulking, door hanging. The jobs that need doing but don''t need a specialist.'),
  ('10000000-0000-0000-0000-000000000015', 'Dependable Home Repairs',   'Handyman',    'West Seattle',          47.5610, -122.3858, '(206) 555-6002', 'Deck repair, fence installation, gutter cleaning. Hourly or project-based.')
on conflict do nothing;

-- Hire events (25 entries creating a dense trust graph)
-- user[1] + user[2] hire vendors → 1st degree for user[0]
-- user[4] + user[5] hire vendors → 2nd degree for user[0]
insert into hire_events (user_id, vendor_id, rating, review, created_at) values
  -- 1st degree: user[1] (contact of user[0])
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 5, 'Showed up on time, left the place clean. Highly recommend.', now() - interval '14 days'),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 4, 'Fixed a nasty leak fast. Fair price.', now() - interval '45 days'),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000009', 5, 'Immaculate finish on our living room. Will hire again.', now() - interval '7 days'),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000015', 5, 'Fixed our deck in one afternoon. Very efficient.', now() - interval '2 days'),
  -- 1st degree: user[2] (contact of user[0])
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000014', 4, 'Solid work, very thorough.', now() - interval '21 days'),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000011', 5, 'Garden looks amazing. Great attention to detail.', now() - interval '60 days'),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000007', 5, 'Beautiful custom table. Worth every penny.', now() - interval '3 days'),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 4, 'Quick and professional. No upselling.', now() - interval '9 days'),
  -- 1st degree: user[3] (contact of user[0])
  ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000009', 5, 'Great communication throughout.', now() - interval '6 days'),
  ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000014', 3, 'Decent work but took longer than expected.', now() - interval '55 days'),
  -- 2nd degree: user[4] (contact of user[3])
  ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 4, 'Super knowledgeable. Fixed in one visit.', now() - interval '10 days'),
  ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 5, 'Upfront pricing, no surprises. 5 stars.', now() - interval '30 days'),
  ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000012', 4, 'Our yard has never looked better.', now() - interval '50 days'),
  -- 2nd degree: user[5] (contact of user[3])
  ('00000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000010', 5, 'Came recommended and lived up to the hype.', now() - interval '5 days'),
  ('00000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000008', 4, 'All IKEA assembled same day. Great service.', now() - interval '8 days'),
  ('00000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000003', 5, 'Very professional, explained everything.', now() - interval '20 days'),
  -- Other users (visible as "others nearby")
  ('00000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000015', 5, 'Hired for fence install. Excellent result.', now() - interval '12 days'),
  ('00000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000007', 4, 'Great craftsmanship, reasonable lead time.', now() - interval '25 days'),
  ('00000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000001', 4, 'Panel upgrade done correctly first time.', now() - interval '33 days'),
  ('00000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000004', 5, 'Emergency call at 9pm, they came. Lifesavers.', now() - interval '18 days'),
  ('00000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000011', 4, 'Regular lawn service, always reliable.', now() - interval '40 days'),
  ('00000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000013', 5, 'Built us a beautiful rooftop garden.', now() - interval '15 days'),
  ('00000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000006', 4, 'Old cast iron pipes replaced, no mess.', now() - interval '22 days'),
  ('00000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000010', 5, 'Victorian trim painting — stunning result.', now() - interval '35 days'),
  ('00000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000013', 4, 'Edible garden install. Kids love it.', now() - interval '28 days')
on conflict do nothing;
