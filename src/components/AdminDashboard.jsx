"use client";
import React from "react";
import AdminCustomers from "./AdminCustomers";

export default function AdminDashboard({
  admin,
  authForm,
  authenticate,
  all,
  leads,
  A,
  L,
  notice,
  busy,
  refresh,
  logout,
  edit,
  E,
  leadEdit,
  setLeadEdit,
  link,
}) {
  const h = React.createElement;
  return (
    <section>
      <small>{"SUMIT REAL ESTATE"}</small>
      <div className="admin-title-row">
        <h2>{"Admin dashboard"}</h2>
        {null}
      </div>
      <p role="status">{notice}</p>
      {!admin ? (
        <div>{authForm("admin", (v) => authenticate("admin", v))}</div>
      ) : edit ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            let item = {
              ...edit,
              ...Object.fromEntries(new FormData(e.target)),
            };
            const success = await A(
              edit.id
                ? all.map((a) => (a.id === item.id ? item : a))
                : [
                    {
                      ...item,
                      id: Date.now(),
                    },
                    ...all,
                  ],
            );
            if (success) E(null);
          }}
        >
          {Object.entries({
            name: "Project name",
            city: "City",
            price: "Price in \u20B9 crore",
            area: "Area in sq ft",
            beds: "Bedrooms",
            agent: "Advisor",
          }).map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                name={key}
                required={true}
                defaultValue={edit[key]}
                type={
                  ["name", "city", "agent"].includes(key) ? "text" : "number"
                }
                min={key === "price" ? "0.01" : "1"}
                step={key === "price" ? "0.01" : "1"}
              />
            </label>
          ))}
          <select name="status" defaultValue={edit.status}>
            <option>{"Available"}</option>
            <option>{"Reserved"}</option>
            <option>{"Sold"}</option>
          </select>
          <label>
            {"Cover photo"}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                let file = e.target.files[0];
                if (file)
                  E({
                    ...edit,
                    file,
                  });
              }}
            />
          </label>
          <div className="form-action-spacing">
            <button className="pill" disabled={busy}>
              {"Save project"}
            </button>
            <button type="button" onClick={() => E(null)}>
              {"Cancel"}
            </button>
          </div>
        </form>
      ) : (
        <React.Fragment>
          <div className="admin-project-actions">
            <button
              className="pill"
              onClick={() =>
                E({
                  photo: 2,
                  agent: "Asha Rao",
                })
              }
            >
              {"Add Project"}
            </button>
            <button
              type="button"
              className="pill"
              onClick={() =>
                A((old) => [
                  {
                    id: Date.now(),
                    name: "Sample Project",
                    city: "Mumbai",
                    price: 2.5,
                    area: 1200,
                    beds: 2,
                    agent: "Sample Advisor",
                    status: "Available",
                    photo: 2,
                  },
                  ...old,
                ])
              }
            >
              {"Add Sample Project"}
            </button>
          </div>
          <h3>
            {"Projects ("}
            {all.length}
            {")"}
          </h3>
          {all.map((a) => (
            <div className="row" key={a.id}>
              {link(
                "property/" + a.id,
                a.name + " \xB7 \u20B9" + a.price + " Cr",
              )}
              <button
                onClick={() => {
                  E(a);
                  scrollTo(0, 0);
                }}
              >
                {"Edit"}
              </button>
              <button
                onClick={() => {
                  if (confirm("Remove this listing?"))
                    A(all.filter((b) => b !== a));
                }}
              >
                {"Delete"}
              </button>
            </div>
          ))}
          <h3>
            {"Enquiries ("}
            {leads.length}
            {")"}
          </h3>
          <div className="form-action-spacing">
            <button
              type="button"
              className="pill"
              onClick={() => {
                setLeadEdit("new");
                requestAnimationFrame(() =>
                  document
                    .querySelector(".sample-enquiry-form")
                    ?.scrollIntoView({
                      block: "start",
                      behavior: "smooth",
                    }),
                );
              }}
            >
              {"Add Enquiry"}
            </button>
            <button
              type="button"
              className="pill"
              onClick={() => {
                L((old) => [
                  ...old,
                  {
                    name: "Sample Customer",
                    phone: "+91 0000000000",
                    email: "sample@example.com",
                    date: "",
                    time: "",
                    message: "Sample property enquiry",
                    status: "New",
                    source: "Sample",
                  },
                ]);
                setLeadEdit(null);
              }}
            >
              {"Add Sample Enquiry"}
            </button>
          </div>
          {leadEdit === "new" && (
            <form
              className="sample-enquiry-form"
              key="new-enquiry"
              onSubmit={async (e) => {
                e.preventDefault();
                const v = Object.fromEntries(new FormData(e.currentTarget));
                if (
                  await L((old) => [
                    ...old,
                    {
                      ...v,
                      source: "Admin",
                    },
                  ])
                )
                  setLeadEdit(null);
              }}
            >
              <h3>{"Add Enquiry"}</h3>
              {Object.entries({
                name: "Name",
                phone: "Mobile number",
                email: "Email",
                date: "Preferred tour date",
                time: "Preferred tour time",
                message: "Message",
              }).map(([k, label]) => (
                <label key={k}>
                  {label}
                  {h(k === "message" ? "textarea" : "input", {
                    name: k,
                    type:
                      k === "date" || k === "time"
                        ? k
                        : k === "email"
                          ? "email"
                          : k === "phone"
                            ? "tel"
                            : "text",
                    required: k !== "message",
                  })}
                </label>
              ))}
              <label>
                {"Status"}
                <select name="status" defaultValue="New">
                  {["New", "Contacted", "Visit Scheduled", "Closed"].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    ),
                  )}
                </select>
              </label>
              <div className="form-action-spacing">
                <button className="pill" disabled={busy}>
                  {"Save enquiry"}
                </button>
                <button type="button" onClick={() => setLeadEdit(null)}>
                  {"Cancel"}
                </button>
              </div>
            </form>
          )}
          {leads.map((l) => (
            <div key={l.id} className="enquiry-item">
              {leadEdit === l.id ? (
                <form
                  key={"edit-" + l.id}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const v = Object.fromEntries(new FormData(e.currentTarget));
                    if (
                      await L((old) =>
                        old.map((a) =>
                          a.id === l.id
                            ? {
                                ...a,
                                ...v,
                              }
                            : a,
                        ),
                      )
                    )
                      setLeadEdit(null);
                  }}
                >
                  {Object.entries({
                    name: "Name",
                    phone: "Mobile number",
                    email: "Email",
                    date: "Preferred tour date",
                    time: "Preferred tour time",
                    message: "Message",
                  }).map(([k, label]) => (
                    <label key={k}>
                      {label}
                      {h(k === "message" ? "textarea" : "input", {
                        name: k,
                        type:
                          k === "date" || k === "time"
                            ? k
                            : k === "email"
                              ? "email"
                              : "text",
                        defaultValue: l[k] || "",
                        required: k === "name",
                      })}
                    </label>
                  ))}
                  <label>
                    {"Status"}
                    <select name="status" defaultValue={l.status || "New"}>
                      {["New", "Contacted", "Visit Scheduled", "Closed"].map(
                        (v) => (
                          <option key={v}>{v}</option>
                        ),
                      )}
                    </select>
                  </label>
                  <div className="enquiry-actions">
                    <button className="pill" disabled={busy}>
                      {"Save changes"}
                    </button>
                    <button type="button" onClick={() => setLeadEdit(null)}>
                      {"Cancel"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="row">
                  <div>
                    <strong>{l.name}</strong>
                    <div className="enquiry-meta">
                      {(l.source || "Website") + " · " + (l.status || "New")}
                    </div>
                  </div>
                  <button type="button" onClick={() => setLeadEdit(l.id)}>
                    {"Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Delete enquiry?")) {
                        L((old) => old.filter((item) => item.id !== l.id));
                        setLeadEdit(null);
                      }
                    }}
                  >
                    {"Delete"}
                  </button>
                </div>
              )}
            </div>
          ))}
          {admin && <AdminCustomers leads={leads} refresh={refresh} />}
          {admin && (
            <div className="admin-logout">
              <button
                type="button"
                className="pill logout-red"
                onClick={() => {
                  logout();
                  E(null);
                  setLeadEdit(null);
                }}
              >
                {"Log out"}
              </button>
            </div>
          )}
        </React.Fragment>
      )}
    </section>
  );
}
