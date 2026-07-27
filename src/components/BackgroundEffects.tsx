export default function BackgroundEffects() {
  return (
    <>
      <div className="fixed left-[-150px] top-[-150px] h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />

      <div className="fixed right-[-150px] bottom-[-150px] h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="fixed left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/10 blur-3xl" />
    </>
  );
}