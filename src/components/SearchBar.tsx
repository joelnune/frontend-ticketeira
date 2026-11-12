// components/SearchBar.tsx
import { useState, useRef, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [city, setCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleClearFilters() {
  setCity("");
  setStartDate("");
  setEndDate("");
}

  function buildSearchUrl() {
    const params = new URLSearchParams();

    if (query.trim()) params.set("name", query.trim());
    if (city.trim()) params.set("city", city.trim());
    if (startDate) params.set("start_date_from", startDate);
    if (endDate) params.set("start_date_to", endDate);

    return `/search?${params.toString()}`;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    navigate(buildSearchUrl());
    setIsFilterOpen(false);
  }

  function handleApplyFilters() {
    navigate(buildSearchUrl());
    setIsFilterOpen(false);
  }

  return (
    <div className="search-bar-container" ref={containerRef}>
      <form className="search-bar" onSubmit={handleSubmit}>
        <div className="search-input-wrapper">
          <button
            type="button"
            className="search-filter-icon"
            aria-label="Filtros"
            onClick={() => setIsFilterOpen((prev) => !prev)}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
              <circle cx="8" cy="6" r="2" fill="#2563eb" stroke="#2563eb" />
              <circle cx="16" cy="12" r="2" fill="#2563eb" stroke="#2563eb" />
              <circle cx="10" cy="18" r="2" fill="#2563eb" stroke="#2563eb" />
            </svg>
          </button>

          <input
            type="text"
            placeholder="Buscar eventos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <button type="submit">Buscar</button>
      </form>

      {isFilterOpen && (
        <div className="filter-panel">
          <div className="filter-panel__row">
            <label htmlFor="filter-city">Cidade</label>
            <input
              id="filter-city"
              type="text"
              placeholder="São Paulo"
              value={city}
              className="filter-input"
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="filter-panel__row">
            <label htmlFor="filter-start-date">Data inicial</label>
            <input
              id="filter-start-date"
              type="date"
              value={startDate}
              className="filter-input"
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="filter-panel__row">
            <label htmlFor="filter-end-date">Data final</label>
            <input
              id="filter-end-date"
              type="date"
              value={endDate}
              className="filter-input"
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="filter-panel__apply"
            onClick={handleApplyFilters}
          >
            Aplicar filtros
          </button>

          <button
            type="button"
            className="filter-panel__clear"
            onClick={handleClearFilters}
          >
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}