import "./globals.css";

export const metadata = {
  title: "FlowPilot | AI Operations Teammate",
  description: "Autonomous Workflow Execution Engine",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <script dangerouslySetInnerHTML={{__html: `
          tailwind.config = {
            theme: {
              extend: {
                colors: {
                  background: "var(--background)",
                  foreground: "var(--foreground)",
                }
              }
            }
          }
        `}} />
      </head>
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
