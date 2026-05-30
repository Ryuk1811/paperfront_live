import { Suspense } from "react";
import { SearchPage } from "@/components/SearchPage";

export const metadata = {
  title: "Search",
};

export default function SearchRoute() {
  return (
    <Suspense
      fallback={
        <div className="p-8 uppercase text-sm tracking-widest animate-pulse">
          Loading search…
        </div>
      }
    >
      <SearchPage />
    </Suspense>
  );
}
