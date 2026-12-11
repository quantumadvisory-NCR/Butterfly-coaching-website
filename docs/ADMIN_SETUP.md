# Admin setup guide

How to create the first administrator, add your team, and keep access secure.

## The first administrator

A new site has no accounts. The first one is created through a one-time setup screen that is protected by a secret token, so nobody else can claim your site.

1. **Find the setup token.** It is the value of `ADMIN_SETUP_TOKEN` in the site's environment settings (in `.env.local` on a development machine, or your hosting provider's environment variables in production). If it is empty, set it to a long random value first:

   ```bash
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

2. **Open** `https://butterflycoachingacademy.com/admin/` (on a development machine, `http://localhost:3000/admin/`). Because there are no accounts yet, you are taken to **Create the owner account**.
3. **Enter** the setup token, your name, your email and a password of at least 12 characters with a letter and a number.
4. You are signed in as the **Owner**.

After this, the setup screen is closed permanently. It only ever works while the site has zero accounts. You can now remove `ADMIN_SETUP_TOKEN` from the environment if you wish. The live site already has its owner account, so the token can be removed from Vercel.

## Roles

| Role | Can do |
|---|---|
| **Editor** | Pages, programmes, faculty, testimonials, FAQs, blog, resources, media uploads; read enquiries, change their status and add notes |
| **Administrator** | Everything an editor can, plus settings, navigation, redirects, CSV exports, and deleting pages, media, enquiries and subscribers |
| **Owner** | Everything, plus managing users and reading the audit log |

Give each person the lowest role that lets them do their job. Most content contributors only need **Editor**.

Permissions are enforced on the server for every screen and every action. Hiding a menu item is a convenience, not the protection: typing an address directly is refused in the same way.

## Adding a team member

1. **Users > Add a team member.**
2. Enter their name, email and role, and a temporary password.
3. Send them the password through a secure channel (not in the same email as the web address).
4. Ask them to change it straight away under **their name > Change password**.

## Resetting a password

- **Someone else's:** Users > **Reset password** next to their name. Set a new temporary password and share it securely.
- **Your own:** your name (bottom of the menu) > **Change password**.
- **You are the only owner and are locked out:** the site has no page that accepts Supabase's password-recovery link, so **Send password recovery** in the Supabase dashboard does not get you back in. The reliable way back is a second **Owner** account: it can reset your password from **Users > Reset password**. Only owners can reset passwords; an Administrator cannot. Without a second owner, a developer can set a new password with the Supabase service-role key, calling `supabase.auth.admin.updateUserById(<user id>, { password })` from a one-off script (the same call the admin's own reset uses), or in the Supabase dashboard if it offers a way to set a password directly. In local development mode, delete your row from `profiles` (its `local_credentials` row goes with it; other records only lose the link to you). If it was the only account, `/admin/setup/` opens again and you can create the owner with `ADMIN_SETUP_TOKEN`. `npm run db:reset` does not help: it clears content and keeps accounts.

**Keep a second Owner account** so that one owner can always reset the other: a trusted colleague, or a second account of your own on a different email address. Add it under **Users > Add a team member** with the role **Owner**.

There is no "forgot password" email on the sign-in screen. For a small team, owner-led resets are simpler and remove one route for attack.

## When someone leaves

1. Users > **Deactivate** stops them signing in immediately while keeping the record.
2. **Delete** removes the account. Their past changes stay in the audit log.

The system always keeps at least one active owner. You cannot remove or demote the last one, and you cannot change your own role.

## Security practices

- Use a unique, long password for the admin. A password manager is ideal.
- Review **Audit log** from time to time: it records sign-ins (including failed ones), every content change and every data export.
- Sign-in is rate limited: after repeated failures, further attempts are refused for 15 minutes.
- Only administrators and owners can export enquiries or subscribers, and every export is logged.
- For stronger protection, enable multi-factor authentication for your Supabase project's dashboard account, which controls the database itself.

## Which mode am I in?

**Settings > Connections** and the dashboard's **Setup status** show whether the site is connected to Supabase or running in local development mode. A yellow banner appears across the admin in local mode. Never run the live site in local mode: data would live only on that one machine.
