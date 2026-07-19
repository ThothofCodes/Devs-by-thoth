export function Footer() {
  return (
    <footer className="border-t border-papyrus-dim/15 bg-obsidian-raised">
      <div className="mx-auto max-w-5xl px-6 py-8 text-papyrus-dim">
        <p className="text-sm">
          © {new Date().getFullYear()} Thoth Of Codes. All rights reserved.
        </p>
        <p className="mt-1 text-xs opacity-60">
          Licensed under MIT {" "}
          <a href="/LICENSE" className="underline underline-offset-2 hover:text-gold">
            LICENSE
          </a>
        </p>
      </div>
    </footer>
  );
}
