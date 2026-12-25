import { Skeleton } from '@applyfields/ui';

/** Career pages draw their own full-width beige band, so the loading screen does too. */
export default function Loading() {
  return (
    <div>
      <div className="border-b border-[#f0e3cb] bg-[#F9EFDC]">
        <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-8 pb-6 sm:px-6 sm:pt-10 sm:pb-7 lg:px-8">
          <Skeleton className="h-8 w-64 rounded-lg" />
          <Skeleton className="h-4 w-96 max-w-full rounded-lg" />
          <div className="flex gap-2 pt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-32 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
      <div className="bg-[#FBF8F2]">
        <div className="mx-auto grid max-w-[1360px] gap-5 px-4 py-6 pb-12 sm:px-6 md:grid-cols-2 lg:px-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
