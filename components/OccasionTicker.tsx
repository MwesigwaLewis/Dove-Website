const occasions = [
  "Wedding receptions",
  "Introduction ceremonies",
  "Birthday celebrations",
  "Corporate gatherings",
  "Family celebrations",
  "Photo sessions",
  "Farewell breakfasts",
];

function OccasionList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className="occasion-ticker-group flex shrink-0 items-center gap-6 pr-6 sm:gap-9 sm:pr-9" aria-hidden={duplicate}>
      {occasions.map((occasion) => (
        <li key={occasion} className="flex shrink-0 items-center gap-6 whitespace-nowrap text-xs font-medium tracking-wide text-white/85 sm:gap-9 sm:text-sm">
          <span>{occasion}</span>
          <span className="text-dove-cyan" aria-hidden="true">•</span>
        </li>
      ))}
    </ul>
  );
}

export default function OccasionTicker() {
  return (
    <section className="overflow-hidden border-y border-white/10 bg-dove-green py-4 sm:py-5" aria-label="Occasions at Dove Lawns">
      <div className="occasion-ticker flex w-max">
        <OccasionList />
        <OccasionList duplicate />
      </div>
    </section>
  );
}
