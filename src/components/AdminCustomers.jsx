"use client";
import { useEffect, useState } from "react";
import { manageCustomers, deleteEnquiry } from "../lib/database";
import { errorMessage } from "../lib/supabase";
import EnquiryDetails from "./EnquiryDetails";
import PasswordInput from "./PasswordInput";

export default function AdminCustomers({ leads, refresh }) {
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [passwordVersion, setPasswordVersion] = useState(0);

  async function load() {
    try {
      setAccounts((await manageCustomers("list")).customers);
    } catch (error) {
      setNotice(errorMessage(error));
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function perform(action) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      await load();
      await refresh();
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h3>Customer Management ({accounts.length})</h3>
      <p role="status">{notice}</p>
      {accounts.map((account) => (
        <div key={account.id} className="enquiry-item">
          <div className="row">
            <strong>{account.name || account.email}</strong>
            <button
              onClick={() =>
                setSelected(selected === account.id ? null : account.id)
              }
            >
              {selected === account.id ? "Close" : "View / Edit"}
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    "Delete customer account? Enquiry records will be retained.",
                  )
                )
                  perform(async () => {
                    await manageCustomers("delete", { id: account.id });
                    setSelected(null);
                    setNotice("Customer deleted.");
                  });
              }}
            >
              Delete
            </button>
          </div>
          {selected === account.id && (
            <div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const values = Object.fromEntries(
                    new FormData(event.currentTarget),
                  );
                  perform(async () => {
                    await manageCustomers("update", {
                      id: account.id,
                      ...values,
                    });
                    setNotice("Customer saved.");
                  });
                }}
              >
                <label>
                  Name
                  <input name="name" defaultValue={account.name} required />
                </label>
                <label>
                  Mobile number
                  <input
                    name="phone"
                    type="tel"
                    defaultValue={account.phone || ""}
                    placeholder="+91..."
                  />
                </label>
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    defaultValue={account.email}
                    required
                  />
                </label>
                <button className="pill" disabled={busy}>
                  Save changes
                </button>
              </form>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const password = new FormData(form).get("password");
                  perform(async () => {
                    await manageCustomers("reset", {
                      id: account.id,
                      password,
                    });
                    form.reset();
                    setPasswordVersion((n) => n + 1);
                    setNotice("Password reset successfully.");
                  });
                }}
              >
                <PasswordInput
                  key={account.id + "-" + passwordVersion}
                  name="password"
                  label="New password"
                />
                <button className="pill" disabled={busy}>
                  Reset password
                </button>
              </form>
              <h4>Enquiry history</h4>
              {leads
                .filter((item) => item.owner === account.id)
                .map((item) => (
                  <div key={item.id} className="enquiry-item">
                    <div className="row">
                      <strong>{item.name}</strong>
                      <span>{item.status}</span>
                      <button
                        onClick={() =>
                          setDetail(detail === item.id ? null : item.id)
                        }
                      >
                        {detail === item.id ? "Close details" : "View details"}
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => {
                          if (confirm("Permanently delete this enquiry?"))
                            perform(async () => {
                              await deleteEnquiry(item.id);
                              setDetail(null);
                              setNotice("Enquiry deleted.");
                            });
                        }}
                      >
                        Delete
                      </button>
                    </div>
                    {detail === item.id && <EnquiryDetails enquiry={item} />}
                  </div>
                ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
