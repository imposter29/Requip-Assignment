import type { Pagination as PaginationMeta } from '../types/user.types';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

/**
 * Build a compact list of page numbers around the current page.
 */
function getPageNumbers(current: number, total: number): number[] {
  const pages: number[] = [];
  const start = Math.max(1, current - 2);
  const end = Math.min(total, current + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  return pages;
}

function Pagination({ pagination, onPageChange }: PaginationProps) {
  const { page, totalPages, total, hasNext, hasPrev } = pagination;

  if (totalPages <= 1) {
    return (
      <div className="flex items-center justify-between px-1 py-3 text-sm text-gray-500">
        <span>{total} {total === 1 ? 'user' : 'users'}</span>
      </div>
    );
  }

  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-3">
      <span className="text-sm text-gray-500">
        Page {page} of {totalPages} · {total} {total === 1 ? 'user' : 'users'}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrev}
          className="rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Prev
        </button>

        {pageNumbers[0] > 1 && <span className="px-1 text-gray-400">…</span>}

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
            className={
              num === page
                ? 'rounded-md bg-indigo-600 px-3 py-1 text-sm font-medium text-white'
                : 'rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100'
            }
          >
            {num}
          </button>
        ))}

        {pageNumbers[pageNumbers.length - 1] < totalPages && (
          <span className="px-1 text-gray-400">…</span>
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          className="rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Pagination;
