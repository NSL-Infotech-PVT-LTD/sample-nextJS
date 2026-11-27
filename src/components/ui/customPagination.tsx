const CustomPagination = ({
  rowsPerPage,
  rowCount,
  onChangePage,
  currentPage,
}: {
  rowsPerPage: number;
  rowCount: number;
  onChangePage: (page: number) => void;
  currentPage: number;
}) => {
  const totalPages = Math.ceil(rowCount / rowsPerPage);

  const getVisiblePages = () => {
    const pages: number[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      const start = Math.max(1, currentPage - 2);
      const end = Math.min(totalPages, currentPage + 2);
      for (let i = start; i <= end; i++) pages.push(i);
    }
    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex justify-center items-center gap-2 mt-4">
      <button
        onClick={() => onChangePage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 fa fa-chevron-left"
      />
      {visiblePages.map((page) => (
        <button
          key={page}
          onClick={() => onChangePage(page)}
          className={`px-3 py-1 rounded ${
            page === currentPage
              ? "bg-blue-500 text-white"
              : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          {page}
        </button>
      ))}
      {totalPages > 5 && currentPage + 2 < totalPages && <span>...</span>}
      {totalPages > 5 && (
        <button
          onClick={() => onChangePage(totalPages)}
          className={`px-3 py-1 rounded ${
            currentPage === totalPages
              ? "bg-blue-500 text-white"
              : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          {totalPages}
        </button>
      )}
      <button
        onClick={() => onChangePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 fa fa-chevron-right"
      />
    </div>
  );
};

export default CustomPagination;