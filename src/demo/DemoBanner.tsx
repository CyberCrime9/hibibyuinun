import { Eye } from 'lucide-react';

/**
 * Fixed top banner shown in demo mode to make clear the site is read-only.
 */
export default function DemoBanner() {
  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] flex items-center justify-center gap-2 bg-amber-500 text-amber-950 text-xs font-semibold py-1.5 px-4 text-center select-none">
      <Eye className="h-3.5 w-3.5 shrink-0" />
      DEMO MODE — This is a read-only preview. No changes will be saved.
    </div>
  );
}
