import "@/styles/globals.css";

export const metadata = {
  title: "UDAAN — Understanding Mistakes, Guiding Progress",
  description:
    "UDAAN is an adaptive learning platform that helps students understand their mistakes, build confidence, and soar to new academic heights.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
