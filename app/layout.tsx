export const metadata = {
  title: "Herald Watch",
  description: "TikTok, YouTube & Twitch launcher for smart glasses",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, backgroundColor: "#000" }}>
        {children}
      </body>
    </html>
  );
}
