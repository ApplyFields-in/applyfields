import { Skeleton } from '@applyfields/ui';

/** Career pages draw their own full-width beige band, so the loading screen does too. */
export default function Loading() {
  return (
    <div>
      <div className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-8 pb-6 sm:px-6 sm:pt-10 sm:pb-7 lg:px-8">
          <Skeleton className="h-8 w-64 rounded-md" />
          <Skeleton className="h-4 w-96 max-w-full rounded-md" />
          <div className="flex gap-2 pt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-32 rounded-md" />
            ))}
          </div>
        </div>
      </div>
      <div className="bg-[#F2F1ED]">
        <div className="mx-auto grid max-w-[1360px] gap-5 px-4 py-6 pb-12 sm:px-6 md:grid-cols-2 lg:px-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}
