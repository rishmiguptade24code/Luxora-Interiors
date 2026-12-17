import { Link } from 'react-router-dom';
import { LuxoraMonogram } from '../components/LuxoraMonogram';

export function NotFoundPage() {
  return (
    <div className="min-h-[75vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <LuxoraMonogram size={54} />
      <p className="text-xs tracking-[0.28em] uppercase text-[#C99A42]">404 · Page Not Found</p>
      <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD]">
        This Architectural Wing Does Not Exist
      </h1>
      <p className="text-sm text-[#BDB8AA] max-w-md">
        The room or collection you requested could not be located. Return to the main LUXORA salon or explore our curated furniture boutique.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link to="/" className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase">
          Return Home
        </Link>
        <Link
          to="/shop"
          className="px-6 py-2.5 rounded border border-[#C99A42]/45 text-xs font-semibold uppercase text-[#E8C77E] hover:bg-[#10251A]"
        >
          Browse Store
        </Link>
      </div>
    </div>
  );
}
