const nodemailer = require("nodemailer");

// Render Free supports HTTPS. Build the same MIME message used by the SMTP mailer.
async function sendGmail(message) {
  const sender = process.env.GMAIL_SENDER;
  const credentials = {
    client_id: process.env.GMAIL_CLIENT_ID,
    client_secret: process.env.GMAIL_CLIENT_SECRET,
    refresh_token: process.env.GMAIL_REFRESH_TOKEN,
  };
  if (!sender || Object.values(credentials).some(value => !value)) {
    throw new Error("Gmail authorization is incomplete.");
  }
  const auth = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ ...credentials, grant_type: "refresh_token" }),
    signal: AbortSignal.timeout(15000),
  });
  if (!auth.ok) throw new Error("Gmail authorization failed (" + auth.status + ").");
  const { access_token } = await auth.json();
  const mime = await nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "windows" })
    .sendMail({ ...message, from: { name: "Mng’ale Spa", address: sender } });
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: "Bearer " + access_token, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: mime.message.toString("base64url") }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Gmail delivery failed (" + response.status + ").");
  return response.json();
}

module.exports = { sendGmail };
