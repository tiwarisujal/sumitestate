"use client";
import { useState } from "react";
import { checked, getSupabase, errorMessage } from "../lib/supabase";
import { hideEnquiry } from "../lib/database";
import PasswordInput from "./PasswordInput";
import EnquiryDetails from "./EnquiryDetails";

const codes = [
  "India|+91",
  "United States / Canada|+1",
  "United Kingdom|+44",
  "United Arab Emirates|+971",
  "Australia|+61",
  "Singapore|+65",
  "Germany|+49",
  "France|+33",
  "Nepal|+977",
  "Bangladesh|+880",
  "Saudi Arabia|+966",
  "Qatar|+974",
  "New Zealand|+64",
  "Japan|+81",
  "South Africa|+27",
];

export default function CustomerProfile({ user, leads, refresh, logout }) {
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(null);
  const [detail, setDetail] = useState(null);
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const auth = getSupabase().auth;
  const currentPhone = user.phone ? "+" + user.phone.replace(/^\+/, "") : "";
  const code =
    codes
      .map((item) => item.split("|")[1])
      .find((c) => currentPhone.startsWith(c)) || "+91";
  const mine = leads.filter(
    (item) => item.owner === user.id && !item.customer_hidden,
  );

  async function perform(action) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      await refresh();
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  function verifyForm(kind) {
    if (pending?.kind !== kind) return null;
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const token = new FormData(event.currentTarget).get("otp").trim();
          perform(async () => {
            const data = checked(
              await auth.verifyOtp({
                [kind]: pending.value,
                token,
                type: kind + "_change",
              }),
            );
            setPending(null);
            setNotice(
              kind === "email" && data.user?.email !== pending.value
                ? "If secure email change is enabled, confirm the message sent to your original email as well."
                : "Verification successful.",
            );
          });
        }}
      >
        <h3>Verify {kind}</h3>
        <label>
          Verification code
          <input
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />
        </label>
        <div className="form-action-spacing">
          <button className="pill" disabled={busy}>
            Confirm code
          </button>
          <button type="button" onClick={() => setPending(null)}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="customer-profile">
      <h3>{user.user_metadata?.name || user.email}</h3>
      <p role="status">{notice}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const name = new FormData(event.currentTarget).get("name").trim();
          perform(async () => {
            checked(await auth.updateUser({ data: { name } }));
            setNotice("Name saved.");
          });
        }}
      >
        <label>
          Full name
          <input
            name="name"
            defaultValue={user.user_metadata?.name || ""}
            required
          />
        </label>
        <button className="pill" disabled={busy}>
          Save name
        </button>
      </form>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const phone = data.get("countryCode") + data.get("phone");
          perform(async () => {
            checked(await auth.updateUser({ phone }));
            setPending({ kind: "phone", value: phone });
            setNotice("Enter the verification code sent by SMS.");
          });
        }}
      >
        <label>
          Mobile number {user.phone_confirmed_at ? "(Verified)" : ""}
          <div className="phone-row">
            <select name="countryCode" defaultValue={code}>
              {codes.map((item) => {
                const [name, value] = item.split("|");
                return (
                  <option key={name} value={value}>
                    {name} {value}
                  </option>
                );
              })}
            </select>
            <input
              name="phone"
              type="tel"
              pattern="[0-9]{6,15}"
              defaultValue={currentPhone ? currentPhone.slice(code.length) : ""}
              required
            />
          </div>
        </label>
        <button className="pill" disabled={busy}>
          Verify mobile number
        </button>
      </form>
      {verifyForm("phone")}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const email = new FormData(event.currentTarget)
            .get("email")
            .trim()
            .toLowerCase();
          perform(async () => {
            if (email === user.email) {
              setNotice("Your current email is already verified.");
              return;
            }
            checked(
              await auth.updateUser(
                { email },
                { emailRedirectTo: location.origin + "/" },
              ),
            );
            setPending({ kind: "email", value: email });
            setNotice(
              "Check your email for the verification code or confirmation link.",
            );
          });
        }}
      >
        <label>
          Email address {user.email_confirmed_at ? "(Verified)" : ""}
          <input name="email" type="email" defaultValue={user.email} required />
        </label>
        <button className="pill" disabled={busy}>
          Verify email address
        </button>
      </form>
      {verifyForm("email")}
      <h3>Password</h3>
      <p>••••••••</p>
      <button className="pill" onClick={() => setReset((value) => !value)}>
        Reset password
      </button>
      {reset && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            perform(async () => {
              if (data.get("new") !== data.get("confirm"))
                throw new Error("Passwords do not match.");
              checked(
                await auth.signInWithPassword({
                  email: user.email,
                  password: data.get("current"),
                }),
              );
              checked(await auth.updateUser({ password: data.get("new") }));
              setReset(false);
              setNotice("Password updated.");
            });
          }}
        >
          <PasswordInput
            name="current"
            label="Current password"
            autoComplete="current-password"
          />
          <PasswordInput name="new" label="New password" />
          <PasswordInput name="confirm" label="Confirm new password" />
          <div className="form-action-spacing">
            <button className="pill" disabled={busy}>
              Save password
            </button>
            <button type="button" onClick={() => setReset(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <h3>My Enquiries &amp; Tours</h3>
      {!mine.length && <p>No enquiries yet.</p>}
      {mine.map((item) => (
        <div key={item.id} className="enquiry-item">
          <div className="row">
            <strong>{item.name}</strong>
            <span>{item.status}</span>
            <button
              onClick={() => setDetail(detail === item.id ? null : item.id)}
            >
              {detail === item.id ? "Close details" : "View details"}
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (confirm("Remove this enquiry from your account?"))
                  perform(async () => {
                    await hideEnquiry(item.id);
                    setDetail(null);
                    setNotice("Enquiry removed from your account.");
                  });
              }}
            >
              Delete
            </button>
          </div>
          {detail === item.id && <EnquiryDetails enquiry={item} />}
        </div>
      ))}
      <div className="account-logout">
        <button className="pill logout-red" onClick={logout}>
          Log out
        </button>
      </div>
    </div>
  );
}
