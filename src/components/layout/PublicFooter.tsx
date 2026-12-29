import { ResetButton } from "./ResetButton";

export function PublicFooter() {
  return (
    <footer className="mt-8 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-muted">
        <p>
          Ouro is a prototype. The factories and figures shown are fictional and
          illustrative.
        </p>
        <ResetButton />
      </div>
    </footer>
  );
}
