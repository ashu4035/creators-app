import { createHash, randomBytes } from "node:crypto";

const digest = (token) => createHash("sha256").update(token).digest("hex");
const invalid = "This link is invalid or has expired. Request a new link.";

export async function requestReset(account, id, save) {
  const { RESEND_API_KEY, RESET_FROM } = process.env;
  if (!RESEND_API_KEY || !RESET_FROM) {
    return "Reset emails are temporarily unavailable. No email was sent.";
  }
  if (!account) return;
  const now = Date.now();
  if (account.reset?.sent > now - 60000) {
    return "Please wait a minute before requesting another link.";
  }
  const token = randomBytes(32).toString("hex");
  const link =
    "https://creators-app-ashish.vercel.app/reset#" + id + "." + token;
  await save({ ...account, reset: { hash: digest(token), sent: now } });
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESET_FROM,
        to: [account.email],
        subject: "Reset your Creators.app password",
        text:
          "Choose a new password within 15 minutes using this one-time link:\n\n" +
          link +
          "\n\nIf you didn't request this, ignore this email.",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return;
  } catch {}
  return "We couldn’t send the reset email. Please try again in a minute.";
}

export async function resetPassword(account, token, password, save, derive) {
  if (
    !account?.reset ||
    account.reset.sent + 900000 <= Date.now() ||
    account.reset.hash !== digest(token)
  )
    return invalid;
  if (
    typeof password !== "string" ||
    password.length > 256 ||
    !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(password)
  )
    return "Use 8–256 characters, including a letter, number and symbol.";
  const salt = randomBytes(32).toString("hex");
  const key = await derive(password, salt, 64);
  await save({
    ...account,
    salt,
    digest: key.toString("hex"),
    session: null,
    expires: 0,
    reset: null,
  });
}
