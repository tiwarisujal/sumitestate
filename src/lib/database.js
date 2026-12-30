import { checked, getSupabase } from "./supabase";

export async function getProjects() {
  return checked(await getSupabase().from("projects").select("*").order("id"));
}

export async function getEnquiries() {
  return checked(
    await getSupabase()
      .from("enquiries")
      .select("*")
      .order("id", { ascending: false }),
  );
}

export async function submitEnquiry(values) {
  const client = getSupabase();
  if (Boolean(checked(await client.rpc("is_admin")))) {
    throw new Error(
      "Use Add Enquiry in the Admin Dashboard, or sign in with a customer account.",
    );
  }
  return checked(
    await client.rpc("submit_enquiry", {
      p_name: values.name,
      p_email: values.email,
      p_phone: values.phone,
      p_date: values.date,
      p_time: values.time,
      p_message: values.message,
    }),
  );
}

export async function uploadCover(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  ) {
    throw new Error("Choose a JPG, PNG or WebP file up to 5 MB.");
  }
  const client = getSupabase();
  const path = crypto.randomUUID() + "." + file.type.split("/")[1];
  checked(await client.storage.from("project-images").upload(path, file));
  return client.storage.from("project-images").getPublicUrl(path).data
    .publicUrl;
}

export async function saveProject(project) {
  const client = getSupabase();
  const record = {
    name: project.name,
    city: project.city,
    price: Number(project.price),
    area: Number(project.area),
    beds: Number(project.beds),
    agent: project.agent,
    photo: String(project.photo),
    status: project.status || "Available",
  };
  if (project.file) record.photo = await uploadCover(project.file);
  return checked(
    project.id
      ? await client
          .from("projects")
          .update(record)
          .eq("id", project.id)
          .select()
          .single()
      : await client.from("projects").insert(record).select().single(),
  );
}

export async function deleteProject(id) {
  checked(await getSupabase().from("projects").delete().eq("id", id));
}

export async function saveAdminEnquiry(enquiry) {
  const record = {
    name: enquiry.name,
    email: enquiry.email.trim().toLowerCase(),
    phone: enquiry.phone,
    date: enquiry.date || null,
    time: enquiry.time || null,
    message: enquiry.message || "",
    status: enquiry.status || "New",
    source: enquiry.source || "Admin",
  };
  const client = getSupabase();
  return checked(
    enquiry.id
      ? await client
          .from("enquiries")
          .update(record)
          .eq("id", enquiry.id)
          .select()
          .single()
      : await client.from("enquiries").insert(record).select().single(),
  );
}

export async function deleteEnquiry(id) {
  checked(await getSupabase().from("enquiries").delete().eq("id", id));
}

export async function hideEnquiry(id) {
  checked(await getSupabase().rpc("hide_enquiry", { p_id: id }));
}

export async function manageCustomers(action, values = {}) {
  return checked(
    await getSupabase().functions.invoke("admin-customers", {
      body: { action, ...values },
    }),
  );
}
