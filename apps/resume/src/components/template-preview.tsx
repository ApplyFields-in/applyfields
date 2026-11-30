import type { ResumeTemplateId } from '@applyfields/types';

/** Compact miniature A4 thumbnail illustrating each template's layout structure. */
export function TemplateThumbnail({ template }: { template: ResumeTemplateId }) {
  if (template === 'two-column') {
    return (
      <div className="aspect-[210/297] w-full rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs flex gap-2 overflow-hidden text-[6px] leading-tight">
        <div className="w-[34%] rounded-lg bg-[#edf4fc] p-2 space-y-2">
          <div className="h-2.5 w-3/4 rounded bg-[#082046]" />
          <div className="h-1.5 w-full rounded bg-[#0e7bf4]/60" />
          <div className="pt-1 space-y-1">
            <div className="h-1 w-2/3 rounded bg-slate-400" />
            <div className="h-1 w-5/6 rounded bg-slate-300" />
          </div>
          <div className="pt-1 space-y-1">
            <div className="h-1.5 w-1/2 rounded bg-[#0e7bf4]" />
            <div className="flex flex-wrap gap-0.5">
              <span className="h-2 w-5 rounded bg-white border border-slate-200" />
              <span className="h-2 w-6 rounded bg-white border border-slate-200" />
              <span className="h-2 w-4 rounded bg-white border border-slate-200" />
            </div>
          </div>
        </div>
        <div className="flex-1 py-1 space-y-2">
          <div className="h-1.5 w-1/3 rounded bg-[#082046]" />
          <div className="space-y-1">
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-5/6 rounded bg-slate-200" />
          </div>
          <div className="h-1.5 w-1/3 rounded bg-[#0e7bf4]" />
          <div className="space-y-1">
            <div className="h-1.5 w-2/3 rounded bg-slate-700" />
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-4/5 rounded bg-slate-200" />
          </div>
          <div className="h-1.5 w-1/3 rounded bg-[#0e7bf4]" />
          <div className="h-1 w-3/4 rounded bg-slate-300" />
        </div>
      </div>
    );
  }

  if (template === 'modern') {
    return (
      <div className="aspect-[210/297] w-full rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col">
        <div className="bg-[#0e7bf4] px-3 py-2.5 space-y-1">
          <div className="h-2.5 w-1/2 rounded bg-white" />
          <div className="h-1.5 w-2/3 rounded bg-white/75" />
        </div>
        <div className="p-3 space-y-2.5 flex-1">
          <div className="space-y-1">
            <div className="h-1.5 w-1/4 rounded bg-[#0e7bf4]" />
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-4/5 rounded bg-slate-200" />
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-1/3 rounded bg-[#0e7bf4]" />
            <div className="h-1.5 w-1/2 rounded bg-slate-800" />
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-5/6 rounded bg-slate-200" />
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-1/4 rounded bg-[#0e7bf4]" />
            <div className="flex gap-1">
              <span className="h-2 w-7 rounded bg-[#e0edfb]" />
              <span className="h-2 w-6 rounded bg-[#e0edfb]" />
              <span className="h-2 w-8 rounded bg-[#e0edfb]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template === 'fresher') {
    return (
      <div className="aspect-[210/297] w-full rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2.5">
        <div className="rounded-lg bg-[#f0f6fe] p-2 space-y-1 border-l-2 border-[#0e7bf4]">
          <div className="h-2.5 w-1/2 rounded bg-[#082046]" />
          <div className="h-1.5 w-3/4 rounded bg-slate-500" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-1/3 rounded bg-[#0e7bf4]" />
          <div className="h-1.5 w-2/3 rounded bg-slate-800" />
          <div className="h-1 w-1/2 rounded bg-slate-300" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-1/4 rounded bg-[#0e7bf4]" />
          <div className="flex gap-1">
            <span className="h-2 w-8 rounded-full bg-slate-100 border border-slate-200" />
            <span className="h-2 w-6 rounded-full bg-slate-100 border border-slate-200" />
            <span className="h-2 w-7 rounded-full bg-slate-100 border border-slate-200" />
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-1/3 rounded bg-[#0e7bf4]" />
          <div className="h-1 w-full rounded bg-slate-200" />
          <div className="h-1 w-4/5 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (template === 'minimal') {
    return (
      <div className="aspect-[210/297] w-full rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-3">
        <div className="space-y-1 pb-2 border-b border-slate-200">
          <div className="h-2.5 w-1/2 rounded bg-slate-900" />
          <div className="h-1 w-3/4 rounded bg-slate-400" />
        </div>
        <div className="space-y-1.5">
          <div className="h-1 w-1/4 rounded bg-slate-500" />
          <div className="h-1 w-full rounded bg-slate-200" />
          <div className="h-1 w-5/6 rounded bg-slate-200" />
        </div>
        <div className="space-y-1.5">
          <div className="h-1 w-1/4 rounded bg-slate-500" />
          <div className="h-1.5 w-2/3 rounded bg-slate-700" />
          <div className="h-1 w-full rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (template === 'compact') {
    return (
      <div className="aspect-[210/297] w-full rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs space-y-1.5">
        <div className="flex justify-between items-center border-b border-slate-300 pb-1.5">
          <div className="h-2.5 w-2/5 rounded bg-[#082046]" />
          <div className="h-1 w-1/3 rounded bg-slate-400" />
        </div>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="space-y-0.5">
            <div className="h-1 w-1/4 rounded bg-[#082046]" />
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-11/12 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }

  // classic (govt/bank)
  return (
    <div className="aspect-[210/297] w-full rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2.5">
      <div className="text-center space-y-1 border-b-2 border-[#082046] pb-2">
        <div className="mx-auto h-2.5 w-1/2 rounded bg-[#082046]" />
        <div className="mx-auto h-1 w-3/4 rounded bg-slate-400" />
      </div>
      <div className="space-y-1">
        <div className="h-1.5 w-1/3 rounded bg-[#082046]" />
        <div className="h-1 w-full rounded bg-slate-200" />
        <div className="h-1 w-5/6 rounded bg-slate-200" />
      </div>
      <div className="space-y-1">
        <div className="h-1.5 w-1/3 rounded bg-[#082046]" />
        <div className="h-1.5 w-3/4 rounded bg-slate-700" />
        <div className="h-1 w-1/2 rounded bg-slate-300" />
      </div>
      <div className="space-y-1">
        <div className="h-1.5 w-1/4 rounded bg-[#082046]" />
        <div className="h-1 w-full rounded bg-slate-200" />
      </div>
    </div>
  );
}
