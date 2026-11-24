const STEPS = ["You pay Pazebook", "Seller ships", "You receive & check", "You confirm", "Seller is paid"];

/** The 5-step escrow stepper. `current` = index of the active step (0..4). */
export default function EscrowStepper({ current, done = false }: { current: number; done?: boolean }) {
  return (
    <ol className="stepper" aria-label="Protected Payment progress">
      {STEPS.map((label, i) => {
        const state = done || i < current ? "done" : i === current ? "active" : "todo";
        return (
          <li key={label} className={`stepper-step stepper-${state}`}>
            <span className="stepper-dot">{state === "done" ? "✓" : i + 1}</span>
            <span className="stepper-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
