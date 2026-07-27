export default function Sidebar() {
  const menus = [
    "🏠 Dashboard",
    "✍️ Caption Checker",
    "📖 Instruction Analyzer",
    "🤖 Ask AI",
    "📚 Rule Search",
    "⚙️ Settings",
  ];

  return (
    <aside className="w-72 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur">
      <h2 className="mb-8 text-xl font-bold text-white">
        EGO AI Assistant
      </h2>

      <div className="space-y-2">
        {menus.map((menu) => (
          <button
            key={menu}
            className="w-full rounded-xl px-4 py-3 text-left text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            {menu}
          </button>
        ))}
      </div>
    </aside>
  );
}