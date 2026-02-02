import "./globals.css";

export const metadata = {
  title: "Pastebin Lite",
  description:
    "Create and share text pastes with optional expiry and view limits",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
