import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/inter/index.css";
import "./base.css";
export const metadata = {
  title: "Creators.app",
  description: "Set up your creator profile and manage one-on-one bookings.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
