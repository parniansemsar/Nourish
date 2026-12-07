"use client";
// Interactive part of the check-in page: search for a household, review
// its status, and record the visit.
import { useRef, useState, useTransition } from "react";
import { Loader2, Phone, Search, UserRound, X } from "lucide-react";
import { checkInAction, detailsAction, searchAction } from "@/app/(staff)/check-in/actions";
import type { ActionResult, CheckInDetails, HouseholdSearchResult } from "@/lib/types";
import { cn, fullName, initials } from "@/lib/format";
import { HouseholdCard } from "./household-card";

export function CheckInPanel() {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<HouseholdSearchResult[]>([]);
  const [highlight, setHighlight] = useState(0);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [details, setDetails] = useState<CheckInDetails | null>(null);
  const [loadingDetails, startLoadingDetails] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [checkingIn, startCheckIn] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const searchId = useRef(0);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Search as the volunteer types (debounced, ignoring out-of-order replies).
  function updateTerm(value: string) {
    setTerm(value);
    setOpen(true);
    if (timer.current) clearTimeout(timer.current);
    const text = value.trim();
    const id = ++searchId.current;
    if (text.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    timer.current = setTimeout(async () => {
      const found = await searchAction(text);
      if (id !== searchId.current) return;
      setResults(found);
      setHighlight(0);
      setSearching(false);
    }, 200);
  }

  function select(household: HouseholdSearchResult) {
    setOpen(false);
    setResult(null);
    setTerm(fullName(household.fname, household.lname));
    startLoadingDetails(async () => {
      setDetails(await detailsAction(household.household_id));
    });
  }

  function clear() {
    searchId.current++;
    setSearching(false);
    setTerm("");
    setResults([]);
    setDetails(null);
    setResult(null);
    inputRef.current?.focus();
  }

  function checkIn() {
    if (!details) return;
    startCheckIn(async () => {
      const outcome = await checkInAction(details.household_id);
      setResult(outcome);
      // Reload so the status reflects the new visit.
      setDetails(await detailsAction(details.household_id));
    });
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(results[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showDropdown = open && term.trim().length >= 2;

  return (
    <div className="space-y-6">
      {/* Search box */}
      <div className="relative">
        <label htmlFor="household-search" className="mb-2 block text-sm font-semibold text-ink">
          Find a household
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            ref={inputRef}
            id="household-search"
            type="search"
            autoComplete="off"
            autoFocus
            placeholder="Phone number, household name, or proxy name"
            value={term}
            onChange={(e) => updateTerm(e.target.value)}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls="household-results"
            aria-activedescendant={showDropdown && results[highlight] ? `result-${results[highlight].household_id}` : undefined}
            className="w-full rounded-2xl border border-line bg-paper py-4 pr-12 pl-12 text-lg shadow-card placeholder:text-muted/70 focus:border-berry-500 focus:ring-4 focus:ring-berry-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {searching ? (
            <Loader2 className="absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin text-muted" aria-label="Searching" />
          ) : term ? (
            <button
              type="button"
              onClick={clear}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-cream"
              aria-label="Clear search"
            >
              <X className="size-4.5" />
            </button>
          ) : null}
        </div>

        {showDropdown && (
          <ul
            id="household-results"
            role="listbox"
            className="animate-rise absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-paper shadow-lg"
          >
            {results.length === 0 && !searching && (
              <li className="px-5 py-4 text-sm text-muted">No household matches “{term.trim()}”.</li>
            )}
            {results.map((h, i) => (
              <li
                key={h.household_id}
                id={`result-${h.household_id}`}
                role="option"
                aria-selected={i === highlight}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(h)}
                onMouseEnter={() => setHighlight(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 px-5 py-3",
                  i === highlight && "bg-leaf-50",
                )}
              >
                <span className="grid size-9 place-items-center rounded-full bg-leaf-100 text-sm font-semibold text-leaf-700">
                  {initials(h.fname, h.lname)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{fullName(h.fname, h.lname)}</span>
                  <span className="flex items-center gap-1 text-sm text-muted">
                    <Phone className="size-3.5" aria-hidden /> {h.phone_no}
                    {h.matched_proxy && (
                      <span className="ml-2 inline-flex items-center gap-1">
                        <UserRound className="size-3.5" aria-hidden /> proxy: {h.matched_proxy}
                      </span>
                    )}
                  </span>
                </span>
                <span className="text-xs text-muted">#{h.household_id}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Selected household */}
      {loadingDetails && !details && <DetailsSkeleton />}
      {details && (
        <div className={cn("transition-opacity", loadingDetails && "opacity-60")}>
          <HouseholdCard details={details} onCheckIn={checkIn} checkingIn={checkingIn} result={result} />
        </div>
      )}
      {!details && !loadingDetails && <EmptyState />}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <p className="text-xl text-ink">Who’s here today?</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
        Search by phone number or name. Proxies can be found by their own name, too.
        Try <span className="font-medium text-ink">“0101”</span> or <span className="font-medium text-ink">“Sofia”</span>.
      </p>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-4 rounded-2xl border border-line bg-paper p-6">
      <div className="h-7 w-1/3 rounded bg-cream" />
      <div className="h-4 w-1/4 rounded bg-cream" />
      <div className="h-24 rounded-xl bg-cream" />
    </div>
  );
}
