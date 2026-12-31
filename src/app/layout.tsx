import "./globals.css";
export const metadata = { title: "Electronics Shop" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
