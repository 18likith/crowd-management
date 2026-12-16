
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  ChevronDown,
  Bell,
  UserRound,
  Languages,
} from "lucide-react";

import { getSites } from "../services/siteService";
import { useSiteStore } from "../store/siteStore";
import "../styles/header.css";

function Header() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedSiteId = useSiteStore(
    (state) => state.selectedSiteId
  );

  const setSelectedSiteId = useSiteStore(
    (state) => state.setSelectedSiteId
  );

  const {
    data: sites = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["sites"],
    queryFn: getSites,
  });

  const activeSiteId = sites.some(
    (site) => site.siteId === selectedSiteId
  )
    ? selectedSiteId
    : sites[0]?.siteId;

  const activeSite = sites.find(
    (site) => site.siteId === activeSiteId
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSiteSelect = (siteId) => {
    setSelectedSiteId(siteId);
    setIsDropdownOpen(false);
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h1 className="header-title">Crowd Solutions</h1>

        <div className="header-divider" />

        <div className="site-selector" ref={dropdownRef}>
          <button
            type="button"
            className={`site-selector-button ${
              isDropdownOpen ? "open" : ""
            }`}
            onClick={() => setIsDropdownOpen((previous) => !previous)}
            aria-haspopup="listbox"
            aria-expanded={isDropdownOpen}
          >
            <MapPin size={17} />

            <span>
              {isLoading
                ? "Loading sites..."
                : isError
                  ? "Unable to load sites"
                  : activeSite?.name || "Select a site"}
            </span>

            <ChevronDown
              size={16}
              className={isDropdownOpen ? "chevron-open" : ""}
            />
          </button>

          {isDropdownOpen && (
            <div className="site-dropdown" role="listbox">
              {sites.map((site) => (
                <button
                  key={site.siteId}
                  type="button"
                  role="option"
                  aria-selected={site.siteId === activeSiteId}
                  className={`site-dropdown-option ${
                    site.siteId === activeSiteId ? "selected" : ""
                  }`}
                  onClick={() => handleSiteSelect(site.siteId)}
                >
                  <MapPin size={15} />
                  <span>{site.name}</span>
                </button>
              ))}

              {!isLoading && sites.length === 0 && (
                <p className="site-dropdown-empty">
                  No sites available
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="language-toggle"
          aria-label="Language selector"
        >
          <span className="language-active">En</span>
          <span className="language-arabic">ع</span>
        </button>

        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <button
          type="button"
          className="user-avatar"
          aria-label="User profile"
        >
          <UserRound size={19} />
        </button>
      </div>
    </header>
  );
}

export default Header;
