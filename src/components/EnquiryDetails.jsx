export default function EnquiryDetails({ enquiry }) {
  const labels = {
    name: "Name",
    phone: "Mobile number",
    email: "Email",
    date: "Preferred tour date",
    time: "Preferred tour time",
    message: "Message",
    status: "Status",
  };
  return (
    <div>
      {Object.entries(labels).map(([key, label]) => (
        <p key={key}>
          {label}: {enquiry[key] || "—"}
        </p>
      ))}
    </div>
  );
}
