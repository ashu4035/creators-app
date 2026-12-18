# Creators.app

Responsive Next.js App Router prototype for creator onboarding and 1:1 bookings. Built from the Assignment Figma export, including the supplied placeholder artwork, call avatars and example data. The design reference is [Bookings, node 3:6386](https://www.figma.com/design/3awiiZ5kc0ZM6hX6vSyg8K/Assignment--Copy-?node-id=3-6386).

## Run locally

Use Node 22 and npm. Run `npm ci`, then `npm run dev`. Open [localhost:3000](http://localhost:3000). For a production preview run `npm run build` followed by `npm start`. On Windows, next.config.mjs selects WebAssembly SWC because native SWC was blocked on the development machine. Both scripts use webpack.

## Try a real booking

Visit [the deployed app](https://creators-app-ashish.vercel.app). Register with a new email and a unique test password. Finish the profile, set up availability and press Save availability to publish your schedule. Open the copied booking URL in another browser. Request a time and keep the private status link. Return to Bookings and accept or decline. The guest page checks for changes every 30 seconds. An accepted booking shows a Jitsi link ten minutes before the call.

Use test information only. Your profile name, username, photo and available times are public. The guest's email and message are visible to the creator. Anyone holding a private booking status URL can see its status and access its meeting link during the join window.

## Figma demo walkthrough

- Open `/` or `/landing` and select Sign In or Join as a Creator to open the login dialog.
- Use **aanya@example.com** with **Creator@1** for the existing account. Try an incorrect password or follow Forgot password → Resend link → Send Reset Link.
- Other email addresses use the server for registration and login. Choose a test password with at least eight characters including a letter, digit and symbol. Use only sample data.
- For mobile verification use **9876543210** and **482916**.
- At `/profile`, enter first and last names, select a PNG or JPEG under 5 MB, crop and save. Try **taken** for username suggestions. Pick a color and font in the sample site preview. Both finish actions lead to the dashboard.
- At `/bookings#intro`, select Set up bookings. Click a time to edit or remove it. Use + to add a block, then confirm the checkmark. Copy hours to another day or block October 20–22, 2026 to preview conflicts. Pricing and the back link exercise the unsaved-change guard. Save keeps the current tab open and shows a green confirmation. Use the Bookings back link to open calls.
- At `/bookings#calls`, open Priya’s details and decline to see the refund confirmation. Accept Rohan’s request to move it to Upcoming. The more menu has a separate confirmation before cancelling all upcoming calls.
- Open `/bookings?call=soon#calls` or `/bookings?call=live#calls` to preview the reminder and join states immediately. The demo call starts 2 hours and 15 minutes after the first dashboard visit in this browser tab. The reminder appears at 30 minutes and the join button activates 10 minutes before the call, and the timer survives refreshes.
- Clear site storage for localhost to reset the sample schedule, creator preferences and request decisions.

## Scope

Registered accounts use scrypt password hashes and seven-day HTTP-only sessions. A new login replaces the previous session. Vercel uses a private Blob store via BLOB_READ_WRITE_TOKEN with conditional writes per account. Local runs without this variable use process memory and reset on server restart. Use a dedicated test store or local memory for tests.

Registered accounts use one-time password reset links that expire after 15 minutes. Set RESEND_API_KEY and RESET_FROM (a sender on a verified Resend domain) in Vercel production settings and redeploy. Keep credentials out of Git. Without these settings, the reset screen reports that email is unavailable.

The sample account and its recovery flow, mobile code, social buttons and unsigned dashboard are design demonstrations. Demo data uses localStorage. The live account flow does not deliver SMS, collect payments, issue refunds or synchronize external calendars. Jitsi is an external meeting service. Identity verification, abuse controls and production-scale storage are outside this interview build.

The website preview illustrates a subset of the sample feed. The dedicated Pricing editor and responsive layouts are inferred from the desktop designs. Unrelated dashboard modules are outside the assignment.

## Browser checks

After a production build, run `npx playwright install chromium` and `npm test`. To use installed Chrome on PowerShell, run `$env:CHROME_CHANNEL='chrome'` before `npm test`. The suite starts a local server on port 3214, exercises both viewport sizes and captures screenshots in the ignored test-results directory.

See [the style guide](STYLEGUIDE.md) for design values and responsive conventions.


