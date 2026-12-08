import React from "react";
import _ from "lodash";
import { ChevronDoubleLeft, ChevronLeft } from "react-bootstrap-icons";
import { ChevronRight, ChevronDoubleRight } from "react-bootstrap-icons";

export default function PaginationComponent({
  pageSize,
  itemsCount,
  currentPage,
  onPageChange,
}) {
  const pagesCount = Math.ceil(itemsCount / pageSize);

  if (pagesCount <= 1) return null;

  const pages = _.range(1, pagesCount + 1);

  return (
    <nav className="d-flex justify-content-center mt-3">
      <ul className="pagination custom-pagination">
        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            aria-label="First"
          >
            <ChevronDoubleLeft />
          </button>
        </li>

        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous"
          >
            <ChevronLeft />
          </button>
        </li>

        {pages.map((page) => (
          <li
            key={page}
            className={`page-item ${page === currentPage ? "active" : ""}`}
          >
            <button
              className="page-link"
              onClick={() => onPageChange(page)}
              aria-current={page === currentPage ? "page" : undefined}
            >
              {page}
            </button>
          </li>
        ))}

        <li
          className={`page-item ${
            currentPage === pagesCount ? "disabled" : ""
          }`}
        >
          <button
            className="page-link"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === pagesCount}
            aria-label="Next"
          >
            <ChevronRight />
          </button>
        </li>

        <li
          className={`page-item ${
            currentPage === pagesCount ? "disabled" : ""
          }`}
        >
          <button
            className="page-link"
            onClick={() => onPageChange(pagesCount)}
            disabled={currentPage === pagesCount}
            aria-label="Last"
          >
            <ChevronDoubleRight />
          </button>
        </li>
      </ul>
    </nav>
  );
}
