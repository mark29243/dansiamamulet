/** Everything under /th is Thai. The root <html lang> is shared, so the language is marked here for the server HTML. */
export default function ThaiLayout({ children }: { children: React.ReactNode }) {
  return <div lang="th">{children}</div>;
}
