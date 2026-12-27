import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Logo } from "@/components/shell/logo";
import { Container } from "@/components/ui/container";
import { getStaff } from "@/lib/auth/staff";
import { listForReview, type ReviewItem } from "@/lib/data/moderation";
import { formatDateTime } from "@/lib/format";
import {
  parseId,
  parseStatus,
  parseView,
  REVIEW_STATUSES,
  REVIEW_VIEWS,
  type ReviewStatus,
  type ReviewView,
} from "@/lib/validation/review";

import { signOutAction } from "../login/actions";
import { ReviewPanel } from "./review-panel";

const PAGE_SIZE = 50;
const MOST_SHOWN = 500;

const VIEW_LABELS: Record<ReviewView, string> = { messages: "Messages", names: "Names" };
const STATUS_LABELS: Record<ReviewStatus, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected" };

type QueueLink = { view: ReviewView; status: ReviewStatus; show?: number; item?: number };

function queueHref({ view, status, show, item }: QueueLink): string {
  const query = new URLSearchParams({ view, status });
  if (show && show > PAGE_SIZE) query.set("show", String(show));
  if (item) query.set("item", String(item));
  return `/staff/moderation?${query}`;
}

export default function ModerationPage({ searchParams }: PageProps<"/staff/moderation">) {
  return (
    <Suspense fallback={<div className="m-8 h-96 rounded-panel bg-forest/8" aria-busy="true" aria-label="Loading" />}>
      <Queue searchParams={searchParams} />
    </Suspense>
  );
}

async function Queue({ searchParams }: { searchParams: PageProps<"/staff/moderation">["searchParams"] }) {
  await connection(); // the session check reads the clock, so never prerender it
  const staff = await getStaff();
  if (!staff) redirect("/staff/login");

  const query = await searchParams;
  const view = parseView(query.view) ?? "messages";
  const status = parseStatus(query.status) ?? "pending";
  const show = Math.min(parseId(query.show) ?? PAGE_SIZE, MOST_SHOWN);
  const { items, hasMore } = await listForReview(view, status, show);
  // After a decision the item leaves the list, so the first one is next.
  const selected = items.find((item) => item.id === parseId(query.item)) ?? items[0] ?? null;

  return (
    <>
      <header className="border-b border-line">
        <Container className="flex flex-wrap items-center gap-x-8">
          <Logo />
          <nav aria-label="Review" className="flex gap-6">
            {REVIEW_VIEWS.map((v) => (
              <Tab key={v} href={queueHref({ view: v, status: "pending" })} current={v === view}>
                {VIEW_LABELS[v]}
              </Tab>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4 text-small text-moss">
            {staff.email}
            <form action={signOutAction}>
              <button type="submit" className="min-h-12 font-bold text-forest underline underline-offset-4">
                Sign out
              </button>
            </form>
          </div>
        </Container>
      </header>

      <main className="py-8">
        <Container>
          <h1 className="font-display text-title text-forest">{VIEW_LABELS[view]} to review</h1>
          <nav aria-label="Status" className="mt-4 flex gap-6 border-b border-line">
            {REVIEW_STATUSES.map((s) => (
              <Tab key={s} href={queueHref({ view, status: s })} current={s === status}>
                {STATUS_LABELS[s]}
              </Tab>
            ))}
          </nav>

          <div className="mt-6 grid items-start gap-8 md:grid-cols-2">
            <div>
              {items.length === 0 ? (
                <p className="text-moss">
                  {status === "pending" ? "All caught up. Nothing is waiting." : "Nothing here yet."}
                </p>
              ) : (
                <ItemTable items={items} selectedId={selected?.id} link={{ view, status, show }} />
              )}
              {hasMore && show < MOST_SHOWN && (
                <Link
                  href={queueHref({ view, status, show: show + PAGE_SIZE, item: selected?.id })}
                  scroll={false}
                  className="mt-4 inline-flex min-h-12 items-center font-bold text-forest underline underline-offset-4"
                >
                  Load more
                </Link>
              )}
            </div>
            <ReviewPanel view={view} item={selected} />
          </div>
        </Container>
      </main>
    </>
  );
}

function Tab({ href, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex min-h-12 items-center border-b-[3px] font-bold text-forest ${
        current ? "border-mustard" : "border-transparent"
      }`}
    >
      {children}
    </Link>
  );
}

type ItemTableProps = { items: ReviewItem[]; selectedId?: number; link: QueueLink };

function ItemTable({ items, selectedId, link }: ItemTableProps) {
  const showType = link.view === "messages";

  return (
    <div className="overflow-x-auto rounded-sp border border-line bg-white">
      <table className="w-full text-left text-small">
        <thead className="bg-forest text-paper">
          <tr>
            <th scope="col" className="px-4 py-3">Family</th>
            <th scope="col" className="px-4 py-3">Toy</th>
            {showType && <th scope="col" className="px-4 py-3">Type</th>}
            <th scope="col" className="px-4 py-3">Sent</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={`border-t border-line ${item.id === selectedId ? "bg-forest/8" : ""}`}>
              <td className="px-4">
                <Link
                  href={queueHref({ ...link, item: item.id })}
                  scroll={false}
                  aria-current={item.id === selectedId ? "true" : undefined}
                  className="inline-flex min-h-12 items-center font-bold text-forest underline underline-offset-4"
                >
                  {item.firstName}
                </Link>
              </td>
              <td className="px-4">{item.toyName}</td>
              {showType && <td className="px-4">{item.content?.kind === "voice" ? "Voice" : "Written"}</td>}
              <td className="px-4 whitespace-nowrap">{formatDateTime(item.sentAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
