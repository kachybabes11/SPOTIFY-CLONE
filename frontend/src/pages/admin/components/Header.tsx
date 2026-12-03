import { ShieldCheck } from 'lucide-react';

const Header = () => {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-400">Control center</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Admin dashboard</h1>
      </div>

      <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-300 sm:self-auto">
        <ShieldCheck className="h-4 w-4" />
        Admin access
      </div>
    </header>
  );
};

export default Header;