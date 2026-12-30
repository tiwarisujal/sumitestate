// Replace these sample details with your company's verified contact information.
export const company = {
  name: "Sumit Real Estate",
  address: "Bandra West, Mumbai, Maharashtra, India",
  phone: "+91 12345 67890",
  email: "hello@sumitrealestate.example",
  whatsapp: "911234567890",
  instagram: "https://www.instagram.com/",
  linkedin: "https://www.linkedin.com/",
  x: "https://x.com/",
  // Set false only after replacing and verifying the sample information.
  sample: true,
};

export const whatsappUrl = (
  message = "Hi, I would like to enquire about a property.",
) =>
  "https://wa.me/" + company.whatsapp + "?text=" + encodeURIComponent(message);

export const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(company.address);
export const mapEmbedUrl =
  "https://maps.google.com/maps?q=" +
  encodeURIComponent(company.address) +
  "&output=embed";
