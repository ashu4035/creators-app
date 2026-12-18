# Creators.app

Responsive Next.js App Router prototype for creator onboarding and 1:1 bookings. Built from the Assignment Figma export, including the supplied placeholder artwork, call avatars and example data. The design reference is [Bookings, node 3:6386](https://www.figma.com/design/3awiiZ5kc0ZM6hX6vSyg8K/Assignment--Copy-?node-id=3-6386).

## Run locally

Use Node 22 and npm. Run `npm ci`, then `npm run dev`. Open [localhost:3000](http://localhost:3000). For a production preview run `npm run build` followed by `npm start`. On Windows, next.config.mjs selects WebAssembly SWC because native SWC was blocked on the development machine. Both scripts use webpack.

## Walkthrough

- Open `/` or `/landing` and select Sign In or Join as a Creator to open the login dialog.
- Use **aanya@example.com** with **Creator@1** for the existing account. Try an incorrect password or follow Forgot password → Resend link → Send Reset Link.
- Any other valid email opens registration. Choose a demo password with at least eight characters including a letter, digit and symbol. Use only sample data.
- For mobile verification use **9876543210** and **482916**.
- At `/profile`, enter first and last names, select a PNG or JPEG under 5 MB, crop and save. Try **taken** for username suggestions. Pick a color and font in the sample site preview. Both finish actions lead to the dashboard.
- At `/bookings#intro`, select Set up bookings. Click a time to edit or remove it. Use + to add a block, then confirm the checkmark. Copy hours to another day or block October 20–22, 2026 to preview conflicts. Pricing and the back link exercise the unsaved-change guard. Save keeps the current tab open and shows a green confirmation. Use the Bookings back link to open calls.
- At `/bookings#calls`, open Priya’s details and decline to see the refund confirmation. Accept Rohan’s request to move it to Upcoming. The more menu has a separate confirmation before cancelling all upcoming calls.
- Open `/bookings?call=soon#calls` or `/bookings?call=live#calls` to preview the reminder and join states immediately. The demo call starts 2 hours and 15 minutes after the first dashboard visit in this browser tab. The reminder and join button appear 10 minutes before the call, and the timer survives refreshes.
- Clear site storage for localhost to reset the sample schedule, creator preferences and request decisions.

## Scope

This is a browser-only demonstration. No authentication service, email, SMS, calendar integration, live video, payment, refund or publishing service is connected. Social buttons advance to profile setup. The photo stays in memory. Preferences, availability and booking decisions are saved in localStorage on this device. Sample dates, metrics, sidebar identity and booking link are fixture data. Open shows a local booking preview. The copied example URL is not a hosted booking destination.

The website preview illustrates a subset of the sample feed. The dedicated Pricing editor and responsive layouts are inferred from the desktop designs. Unrelated dashboard modules are outside the assignment.

## Browser checks

After a production build, run `npx playwright install chromium` and `npm test`. To use installed Chrome on PowerShell, run `$env:CHROME_CHANNEL='chrome'` before `npm test`. The suite starts a local server on port 3214, exercises both viewport sizes and captures screenshots in the ignored test-results directory.

See [the style guide](STYLEGUIDE.md) for design values and responsive conventions.


