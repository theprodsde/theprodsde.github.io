import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Consulting Services",
  description:
    "Production AI and agent-memory consulting by Karan Gehlod (TheProdSDE): advisory sessions, architecture reviews, retainers, and team workshops.",
  pathname: "/services",
});

export const revalidate = false;

const EMAIL = "theprodsde@gmail.com";

function mailto(subject: string, body: string) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const offers = [
  {
    name: "Advisory session",
    price: "₹7,500 / $150",
    unit: "60–90 minutes",
    what: "One professional query, worked through properly: agent-memory design, RAG in production, incident/RCA systems, or eval and benchmark setup. You get a written summary with next steps after the call.",
    need: "A short brief before we talk — what you're building, where it hurts, what you've tried.",
    turnaround: "Scheduled within a week; summary within 48 hours.",
  },
  {
    name: "Architecture / code review",
    price: "₹25,000 / $400",
    unit: "fixed scope, async",
    what: "A review of a design doc or a defined area of your repo. Written findings ranked by risk — correctness, failure modes, eval gaps — plus a 45-minute walkthrough call.",
    need: "The doc or repo access, and the decision you're trying to make.",
    turnaround: "About one week from receiving materials.",
  },
  {
    name: "Advisory retainer",
    price: "₹50,000 / month",
    unit: "2–4 hrs/week, month-to-month",
    what: "Ongoing async advice plus one call a week for a team building agent memory or production AI. Design reviews, eval strategy, incident-system questions — a senior second opinion on tap.",
    need: "A named contact and a shared channel or doc where questions land.",
    turnaround: "Async replies within two business days.",
  },
  {
    name: "Team workshop",
    price: "₹40,000 / $650",
    unit: "half-day, remote",
    what: "A tailored session for your team: agent memory that doesn't silently go stale, honest evals and benchmarks, or production incident systems. Built around your stack, with time for your real problems.",
    need: "Team size, stack, and the two or three questions you most want answered.",
    turnaround: "Booked two to three weeks out.",
  },
];

const proof = [
  {
    label: "agent-memory-sdk",
    detail:
      "Open-source memory SDK and decision-safety benchmark protocol, discussed in public with Mem0 and Graphiti contributors; validity intervals, supersession, and point-in-time reads measured against its own batteries.",
    href: "https://github.com/theprodsde/agent-memory-sdk",
  },
  {
    label: "SecondShift",
    detail:
      "Incident-memory agents for ContextCon (Yugabyte): shared memory with a verification gate that refuses stale fixes, validated on 430 labeled RCAEval failure cases.",
    href: "https://github.com/theprodsde/secondshift",
  },
  {
    label: "codingharnes-kg",
    detail:
      "Portable engineering harness — 19 skills for TDD, SOLID, clean code, and production readiness across six AI coding tools.",
    href: "https://github.com/theprodsde/codingharnes-kg",
  },
  {
    label: "Writing",
    detail:
      "Technical writing on production AI systems in Level Up Coding, Towards AI, and Towards Data Engineering.",
    href: "/blog",
  },
];

export default function ServicesPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      {/* Header */}
      <div className="mb-10 sm:mb-12">
        <p className="text-xs font-mono text-lime uppercase tracking-widest mb-3">
          Consulting
        </p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-text-primary mb-4 max-w-3xl">
          Production AI and agent-memory consulting — from the person who
          benchmarks it in public.
        </h1>
        <p className="text-text-muted text-base sm:text-lg max-w-2xl">
          I help teams design agent memory that doesn&apos;t silently go
          stale, evaluate it honestly, and run AI systems in production
          without the 3 a.m. surprises. Async-first, limited slots,
          evenings and weekends IST.
        </p>
      </div>

      {/* Offers */}
      <section className="mb-12 sm:mb-16">
        <h2 className="text-xs font-mono text-text-muted uppercase tracking-widest mb-5">
          Offers
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {offers.map((offer) => (
            <article key={offer.name} className="card flex flex-col">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-display font-bold text-xl text-text-primary">
                  {offer.name}
                </h3>
                <span className="font-mono text-sm text-lime">
                  {offer.price}
                </span>
              </div>
              <p className="text-xs font-mono text-text-muted mb-3">
                {offer.unit}
              </p>
              <p className="text-sm text-text-muted leading-relaxed mb-3">
                {offer.what}
              </p>
              <p className="text-sm text-text-muted leading-relaxed mb-1">
                <span className="text-text-primary font-medium">
                  What I need from you:{" "}
                </span>
                {offer.need}
              </p>
              <p className="text-sm text-text-muted leading-relaxed mb-5">
                <span className="text-text-primary font-medium">
                  Turnaround:{" "}
                </span>
                {offer.turnaround}
              </p>
              <Link
                href={mailto(
                  `Consulting enquiry: ${offer.name}`,
                  `Hi Karan,\n\nI'm interested in the ${offer.name} (${offer.price}).\n\nWhat we're building:\nWhere it hurts:\nTimeline:\n\nThanks,`,
                )}
                className="mt-auto inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-lime/30 bg-lime/5 text-lime text-sm font-medium hover:bg-lime/15 hover:border-lime/60 transition-all duration-150"
              >
                Email to book
              </Link>
            </article>
          ))}
        </div>
        <p className="text-xs text-text-muted mt-4">
          Prices are starting rates: ₹ for India, $ for international.
          Payment and scheduling are arranged by email — no card details
          needed to enquire.
        </p>
      </section>

      {/* Proof */}
      <section className="mb-12 sm:mb-16">
        <h2 className="text-xs font-mono text-text-muted uppercase tracking-widest mb-5">
          Public proof, not promises
        </h2>
        <div className="flex flex-col gap-3">
          {proof.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              {...(item.href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="card group no-underline"
            >
              <p className="text-sm font-semibold text-text-primary group-hover:text-lime transition-colors mb-1">
                {item.label}
              </p>
              <p className="text-sm text-text-muted leading-relaxed">
                {item.detail}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="card">
        <h2 className="font-display font-bold text-2xl text-text-primary mb-2">
          Have a professional query?
        </h2>
        <p className="text-text-muted text-sm sm:text-base max-w-2xl mb-5">
          Tell me what you&apos;re building and where it hurts. If I&apos;m
          not the right person, I&apos;ll say so straight — no hype.
        </p>
        <Link
          href={mailto(
            "Consulting enquiry",
            "Hi Karan,\n\nWhat we're building:\nWhere it hurts:\nWhich offer you're considering:\nTimeline:\n\nThanks,",
          )}
          className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-lime/40 bg-lime/10 text-lime text-sm font-medium hover:bg-lime/20 hover:border-lime/70 transition-all duration-150"
        >
          {EMAIL}
        </Link>
      </section>
    </div>
  );
}
