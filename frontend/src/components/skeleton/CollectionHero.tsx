import type { collectionDetails } from './collectionDetails';

type CollectionDetails = (typeof collectionDetails)[keyof typeof collectionDetails];

const CollectionHero = ({ details }: { details: CollectionDetails }) => {
    const Icon = details.icon;

    return (
        <section className={`relative isolate overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-gradient-to-br ${details.accent} px-6 py-8 sm:px-10 sm:py-11`}>
            <div className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-white/[0.035] blur-3xl" />
            <div className="relative max-w-2xl">
                <div className="mb-5 grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-emerald-100">
                    <Icon className="size-5" />
                </div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">{details.eyebrow}</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{details.title}</h1>
                <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-400 sm:text-base">{details.description}</p>
            </div>
        </section>
    );
};

export default CollectionHero;
