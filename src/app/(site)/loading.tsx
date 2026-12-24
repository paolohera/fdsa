export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center bg-parchment"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brass/30 border-t-brass" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
