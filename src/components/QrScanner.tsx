import { X } from 'lucide-react';

export function QrScanner({
  onClose,
  onScan,
}: {
  onClose: () => void;
  onScan: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-black/90 text-white">
      <div className="flex items-center justify-between px-3 py-2">
        <p className="text-sm font-semibold">Scan the rating plate</p>
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
          aria-label="Close scanner"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-8">
        <div className="relative aspect-square w-full max-w-[220px]">
          <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-lg border-l-4 border-t-4 border-white" />
          <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-lg border-r-4 border-t-4 border-white" />
          <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-white" />
          <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-4 border-r-4 border-white" />
          <div className="absolute inset-6 overflow-hidden rounded-md bg-white">
            <div className="grid h-full grid-cols-5 grid-rows-5 gap-0.5 p-2">
              {Array.from({ length: 25 }, (_, i) => (
                <span
                  key={i}
                  className={`${[0, 1, 2, 5, 10, 14, 20, 21, 22, 4, 9, 24].includes(i) ? 'bg-manuel-navy' : i % 3 === 0 ? 'bg-manuel-navy' : 'bg-white'}`}
                />
              ))}
            </div>
            <div className="qr-scanline" />
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-white/80">
          Point at the rating plate. Demo plate: NT-4800 Gen 3.
        </p>
        <button
          type="button"
          onClick={onScan}
          className="mt-4 rounded-full bg-manuel-orange px-5 py-2.5 text-sm font-semibold text-white"
        >
          Use demo plate
        </button>
      </div>
    </div>
  );
}
