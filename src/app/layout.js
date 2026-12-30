import "./globals.css";

export const metadata = {
  title: "Sumit Real Estate",
  description:
    "Find your next home, explore projects and arrange a property tour.",
};

export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
