import Link from "next/link";

const quickLinks = [
  { href: "/themes", label: "主题监控", desc: "SpaceX、光伏、半导体……你关注的主题集合" },
  { href: "/inventory", label: "资产盘点", desc: "多账户多币种总资产与 6 buckets 配比" },
  { href: "/analysts", label: "AI 分析师", desc: "巴菲特、芒格、RIM、DCF 视角即时问答" },
  { href: "/triggers", label: "触发器", desc: "规则命中即推送信号，支持冷却期" },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-12">
        <p className="mb-2 text-sm font-medium uppercase tracking-wider text-brand-500">
          ThemeTrack · W1
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          欢迎回来，kaya
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">
          这是你的私有化投资助手骨架。W1 Sprint 已搭起脚手架与数据模型；
          主题监控、资产盘点与 AI 分析师会在后续 Sprint 逐步可用。
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-1 text-lg font-semibold text-slate-900 group-hover:text-brand-500 dark:text-white">
              {item.label}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</div>
          </Link>
        ))}
      </section>

      <footer className="mt-16 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800">
        Build · 0.0.1 · W1 scaffold · Private deployment (SQLite + Ollama)
      </footer>
    </main>
  );
}
