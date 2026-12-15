export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
