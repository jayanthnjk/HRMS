import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
  itemsPerPageOptions?: number[];
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage, totalPages, totalItems, itemsPerPage,
  onPageChange, onItemsPerPageChange,
  itemsPerPageOptions = [10, 25, 50, 100]
}) => {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  if (totalItems === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-t border-slate-100 bg-gradient-to-r from-slate-50/50 to-white/50 rounded-b-2xl">
      {/* Items per page selector */}
      <div className="flex items-center gap-3 text-sm">
        <span className="text-slate-500 font-medium">Show</span>
        <select 
          value={itemsPerPage} 
          onChange={e => onItemsPerPageChange(Number(e.target.value))}
          className="
            px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-sm font-semibold text-slate-700
            focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10
            transition-all duration-200 cursor-pointer
            hover:border-slate-300
          "
        >
          {itemsPerPageOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <span className="text-slate-500 font-medium">entries</span>
      </div>

      {/* Results info */}
      <div className="text-sm text-slate-500">
        Showing <span className="font-bold text-slate-700">{startItem}</span> to{' '}
        <span className="font-bold text-slate-700">{endItem}</span> of{' '}
        <span className="font-bold text-cyan-600">{totalItems}</span> results
      </div>

      {/* Page navigation */}
      <div className="flex items-center gap-1.5">
        {/* First page */}
        <button 
          onClick={() => onPageChange(1)} 
          disabled={currentPage === 1}
          className="
            w-9 h-9 flex items-center justify-center rounded-xl
            text-slate-500 hover:text-cyan-600 hover:bg-cyan-50
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500
            transition-all duration-200
          "
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        {/* Previous page */}
        <button 
          onClick={() => onPageChange(currentPage - 1)} 
          disabled={currentPage === 1}
          className="
            w-9 h-9 flex items-center justify-center rounded-xl
            text-slate-500 hover:text-cyan-600 hover:bg-cyan-50
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500
            transition-all duration-200
          "
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, idx) => (
            typeof page === 'number' ? (
              <button 
                key={idx} 
                onClick={() => onPageChange(page)}
                className={`
                  w-9 h-9 flex items-center justify-center rounded-xl text-sm font-semibold
                  transition-all duration-300
                  ${currentPage === page 
                    ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/30 scale-110' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }
                `}
              >
                {page}
              </button>
            ) : (
              <span key={idx} className="px-1 text-slate-300 font-bold">•••</span>
            )
          ))}
        </div>

        {/* Next page */}
        <button 
          onClick={() => onPageChange(currentPage + 1)} 
          disabled={currentPage === totalPages}
          className="
            w-9 h-9 flex items-center justify-center rounded-xl
            text-slate-500 hover:text-cyan-600 hover:bg-cyan-50
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500
            transition-all duration-200
          "
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Last page */}
        <button 
          onClick={() => onPageChange(totalPages)} 
          disabled={currentPage === totalPages}
          className="
            w-9 h-9 flex items-center justify-center rounded-xl
            text-slate-500 hover:text-cyan-600 hover:bg-cyan-50
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500
            transition-all duration-200
          "
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
