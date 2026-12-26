"use client";

import {
  Children,
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface ExpansionContextValue {
  isExpanded: boolean;
  toggle: () => void;
}

const ExpansionContext = createContext<ExpansionContextValue | null>(null);

export function PropertyCommunitiesFooterExpansionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const value = useMemo(
    () => ({
      isExpanded,
      toggle: () => setIsExpanded((current) => !current),
    }),
    [isExpanded],
  );

  return (
    <ExpansionContext.Provider value={value}>
      {children}
    </ExpansionContext.Provider>
  );
}

export function PropertyCommunitiesExpandableGrid({
  children,
  viewAllLabel = "View all",
  viewLessLabel = "View less",
}: {
  children: ReactNode;
  viewAllLabel?: string;
  viewLessLabel?: string;
}) {
  const expansion = useContext(ExpansionContext);
  const items = Children.toArray(children);

  if (!expansion) {
    throw new Error(
      "PropertyCommunitiesExpandableGrid must be used inside PropertyCommunitiesFooterExpansionProvider",
    );
  }

  const displayedItems = expansion.isExpanded ? items : items.slice(0, 12);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3">
        {displayedItems}
      </div>

      {items.length > 12 ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={expansion.toggle}
            className="text-sm font-semibold text-primary underline hover:text-primary/80 transition-colors py-1 inline-flex items-center gap-1"
          >
            {expansion.isExpanded ? viewLessLabel : viewAllLabel}
          </button>
        </div>
      ) : null}
    </>
  );
}
