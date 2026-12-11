export default function PublicLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-7 w-7 animate-spin border-2 border-dove-green/15 border-t-dove-green" />
        <p className="mt-4 font-display text-lg text-dove-green/60">Dove Lawns</p>
      </div>
    </div>
  );
}
