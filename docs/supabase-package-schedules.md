# Supabase Setup for Tour Schedules

The Indonesian package cards can read their schedules from Supabase. The public site has bundled fallback data, so it remains usable before a Supabase project is connected. The editor at `/admin/tour-packages` also manages local dining and accommodation partners, using the same explicitly authorized Auth user.

## 1. Create the database tables and initial data

1. Create or select a Supabase project.
2. Open **SQL Editor** in the Supabase Dashboard.
3. Copy and run the contents of [`supabase/package-schedules.sql`](../supabase/package-schedules.sql).

The script creates or updates the `tour_packages` table, adds editable `price_idr` and `price_usd` columns, enables Realtime updates for that table, seeds the three current packages, and enables Row Level Security. Public visitors can read package schedules. Authenticated users can write only when their user ID is in `schedule_admins`.

The seed uses `ON CONFLICT DO NOTHING`, so rerunning it will not overwrite edits made through the admin page.

## Booking dates and availability

In the same Supabase project's **SQL Editor**, run [`supabase/tour-bookings.sql`](../supabase/tour-bookings.sql), then run [`supabase/tour-booking-approval.sql`](../supabase/tour-booking-approval.sql). The approval script upgrades existing installations and adds pending, approved, rejected, and completed order states. Pending orders hold their requested availability; only approved orders create public notices. Approve or reject orders at `/admin/bookings` with an account already listed in `schedule_admins`. Mark an approved order complete when the trip has run, or delete an order. Completed or deleted orders stop showing a public notice and release their date availability. An approved individual booking closes destinations for its travel date and the following day; up to two individual destination requests can be held pending review on a date. A package order closes all destinations for each day in its selected trip length. The Explore page refreshes approved notices and availability while open.

## 2. Create an admin account

1. In Supabase, open **Authentication → Users → Add user → Send invitation** and invite the staff member's email. The staff member must open the invitation link and create their own password before using email/password login. If the invite link has expired, send a new invitation.
2. In SQL Editor, add the staff member by the email shown in **Authentication → Users**. This avoids using a Team member ID, which is not an Auth user ID:

```sql
do $$
declare
  staff_user_id uuid;
  staff_email text := 'STAFF-EMAIL-HERE';
begin
  select id into staff_user_id
  from auth.users
  where lower(email) = lower(trim(staff_email));

  if staff_user_id is null then
    raise exception 'Email % is not in Supabase Auth Users. Invite the user in Authentication → Users first.', staff_email;
  end if;

  insert into public.schedule_admins (user_id)
  values (staff_user_id)
  on conflict (user_id) do nothing;
end;
$$;
```

The admin page checks this table after sign-in, and database policies independently enforce the same authorization for writes. Do not add an admin email or UUID to browser code. In **Authentication → URL Configuration**, set the Site URL to `https://dolan-bareng-kang-pir.vercel.app` and add `https://dolan-bareng-kang-pir.vercel.app/admin/tour-packages` to Redirect URLs so invitation and password links return to the admin page.

## 3. Enable partner management

In Supabase **SQL Editor**, run [`supabase/local-partners.sql`](../supabase/local-partners.sql) after `package-schedules.sql`. It creates the partner table and restricts writes to users already listed in `schedule_admins`. Public visitors can read active partner listings.

On `/admin/tour-packages`, the **Kelola Mitra Tempat Makan & Penginapan** section lets admins add, edit, hide, and delete entries. A partner can include its name, category, location, description, photo URL, and website or Maps URL.

## 4. Configure the app

In the Supabase project settings, copy the project URL and the public anon/publishable key. Add them to a local `.env.local` file:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

The checked-in `.env.example` has the variable names without values. Never put a `service_role` key in these variables or in client code. Do not commit `.env.local`.

For the production site, add both variables in **Vercel → Project Settings → Environment Variables**, select the Production environment, then redeploy. Add Preview only if you want the editor and database enabled in preview deployments too.

To let staff create or reset their password from the admin login, add `https://dolan-bareng-kang-pir.vercel.app/admin/tour-packages` under **Supabase → Authentication → URL Configuration → Redirect URLs**. The email link returns to the admin page, where the staff member can set a new password.

## 5. Use the editor

Open `/admin/tour-packages`, sign in with the Auth account, and edit each package's name, IDR and USD prices, days, time/activity rows, and included items. Use **Simpan paket** to save or **Batalkan perubahan** to reload the last saved values. The **Paket Wisata & Jadwal** cards update automatically while `/id/explore` is open. Prices can be left blank until they are set.

The editor can add and remove days and activity rows. Every day must have at least one row, and each row needs both a time and an activity description. Included items may be removed; any item left in the list must have text.

## Fallback behavior

- If either environment variable is missing, the public site renders the bundled Indonesian package schedules and the admin page explains that Supabase is not configured.
- If Supabase is configured but the database query fails or has no seeded package rows, public cards use the bundled schedules.
- To make admin edits persist across visitors and devices, apply the SQL, provision an allow-listed Auth user, configure the Vercel variables, and redeploy.
- Destination-detail itineraries are still maintained in the site source. The Supabase editor controls the schedules and inclusions shown on the package cards.
