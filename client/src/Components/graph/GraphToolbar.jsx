import { useState, useRef, useEffect } from "react";
import { SearchInput, Select, Button, Dropdown, Badge } from "../ui/index.js";
import { ROLE_META, classifyGraphNode, getDisplayLabel } from "./graphUtils.js";

export default function GraphToolbar({
  searchQuery,
  onSearchChange,
  searchMatches = [],
  onSelectSearchResult,
  layoutMode,
  onLayoutChange,
  hideExternal,
  onToggleHideExternal,
  roleFilter,
  onRoleFilterChange,
  showIncoming,
  onToggleShowIncoming,
  showOutgoing,
  onToggleShowOutgoing,
  showEdgeLabels,
  onToggleEdgeLabels,
  nodeSpacing,
  onNodeSpacingChange,
  layerSpacing,
  onLayerSpacingChange,
  nodeSize,
  onNodeSizeChange,
  selectedNodeId,
  focusMode,
  onSetFocusMode,
  onClearSelection,
  onFitView,
  onExportSVG,
  onExportPNG,
  exporting,
  isFullscreen,
  onToggleFullscreen,
  detailsOpen,
  onToggleDetails,
  statsText,
}) {
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div className="p-2.5 border-b border-[var(--border-default)] bg-[var(--surface-2)] flex flex-col gap-2">
      {/* Row 1: Search, Layout, Actions, Export, Fullscreen */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search with jump-to-node dropdown */}
        <div ref={searchBoxRef} className="relative w-full sm:w-56">
          <SearchInput
            size="sm"
            value={searchQuery}
            onFocus={() => setSearchDropdownOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setSearchDropdownOpen(true);
            }}
            onClear={() => {
              onSearchChange("");
              setSearchDropdownOpen(false);
            }}
            placeholder="Locate file or package..."
          />
          {searchDropdownOpen && searchQuery.trim().length > 0 && (
            <div
              className="absolute left-0 top-[calc(100%+4px)] w-full sm:w-72 max-w-[calc(100vw-2rem)] max-h-60 overflow-y-auto custom-scrollbar bg-[var(--surface-1)] border border-[var(--border-default)] rounded-[var(--radius-md)] py-1 z-[var(--z-dropdown)]"
              style={{ boxShadow: "var(--shadow-lg)" }}
            >
              {searchMatches.length === 0 ? (
                <div className="px-3 py-2 text-xs text-[var(--text-tertiary)]">
                  No matching nodes
                </div>
              ) : (
                searchMatches.slice(0, 12).map((n) => {
                  const role = classifyGraphNode(n);
                  const meta = ROLE_META[role] || ROLE_META.module;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onSelectSearchResult(n.id);
                        setSearchDropdownOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[var(--surface-elevated)] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs text-[var(--text-primary)] truncate">
                          {getDisplayLabel(n)}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--text-tertiary)] truncate">
                          {n.path || n.id}
                        </div>
                      </div>
                      <span
                        className="font-mono text-[9px] font-semibold px-1 py-0.2 rounded-[3px] shrink-0"
                        style={{ background: meta.tintVar, color: meta.colorVar }}
                      >
                        {meta.short}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Layout Selector */}
        <Select
          size="sm"
          aria-label="Graph layout algorithm"
          className="w-full sm:w-auto"
          value={layoutMode}
          onChange={(e) => onLayoutChange(e.target.value)}
          options={[
            { value: "hierarchical", label: "Layout: Hierarchical (ELK)" },
            { value: "force", label: "Layout: Force-Directed" },
            { value: "radial", label: "Layout: Radial" },
            { value: "folder", label: "Layout: Folder Grouping" },
          ]}
        />

        {/* Role Filter */}
        <Select
          size="sm"
          aria-label="Filter by node role"
          className="w-full sm:w-auto"
          value={roleFilter}
          onChange={(e) => onRoleFilterChange(e.target.value)}
          options={[
            { value: "all", label: "Role: All" },
            { value: "entry", label: "Entry Points" },
            { value: "component", label: "Components" },
            { value: "controller", label: "Controllers" },
            { value: "route", label: "Routes" },
            { value: "service", label: "Services" },
            { value: "utility", label: "Utilities" },
            { value: "external", label: "External Packages" },
          ]}
        />

        {/* Filters & Spacing Popover */}
        <Dropdown
          align="left"
          width="w-64"
          trigger={
            <Button size="sm" variant="outline">
              Filters &amp; Spacing
            </Button>
          }
        >
          {() => (
            <div className="p-3 space-y-3 text-xs">
              <div className="space-y-1.5">
                <div className="font-medium text-[var(--text-secondary)]">Visibility</div>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-[var(--text-primary)]">Hide external packages</span>
                  <input
                    type="checkbox"
                    checked={hideExternal}
                    onChange={onToggleHideExternal}
                    className="accent-[var(--accent)]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-[var(--text-primary)]">Show incoming edges</span>
                  <input
                    type="checkbox"
                    checked={showIncoming}
                    onChange={onToggleShowIncoming}
                    className="accent-[var(--accent)]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-[var(--text-primary)]">Show outgoing edges</span>
                  <input
                    type="checkbox"
                    checked={showOutgoing}
                    onChange={onToggleShowOutgoing}
                    className="accent-[var(--accent)]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-[var(--text-primary)]">Show edge labels</span>
                  <input
                    type="checkbox"
                    checked={showEdgeLabels}
                    onChange={onToggleEdgeLabels}
                    className="accent-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-2.5 space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-[var(--text-secondary)] mb-1">
                    <span>Node spacing</span>
                    <span className="font-mono">{nodeSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={24}
                    max={96}
                    step={8}
                    value={nodeSpacing}
                    onChange={(e) => onNodeSpacingChange(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-[var(--text-secondary)] mb-1">
                    <span>Layer spacing</span>
                    <span className="font-mono">{layerSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={48}
                    max={160}
                    step={8}
                    value={layerSpacing}
                    onChange={(e) => onLayerSpacingChange(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-2.5 flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Node size</span>
                <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-default)] overflow-hidden">
                  {["sm", "md", "lg"].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onNodeSizeChange(sz)}
                      className={`px-2 py-0.5 font-mono text-[11px] uppercase cursor-pointer ${
                        nodeSize === sz
                          ? "bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold"
                          : "bg-[var(--surface-1)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Dropdown>

        {/* Quick Hide External pill */}
        <Button
          size="sm"
          variant={hideExternal ? "primary" : "outline"}
          onClick={onToggleHideExternal}
        >
          {hideExternal ? "Internal Only" : "Hide External"}
        </Button>

        <div className="ml-auto flex items-center gap-1.5 flex-wrap">
          {statsText && (
            <Badge tone="neutral" mono size="sm">
              {statsText}
            </Badge>
          )}
          <Button size="sm" variant="outline" onClick={onFitView}>
            Fit View
          </Button>
          <Button size="sm" variant="outline" loading={exporting === "svg"} onClick={onExportSVG}>
            SVG
          </Button>
          <Button size="sm" variant="outline" loading={exporting === "png"} onClick={onExportPNG}>
            PNG
          </Button>
          <Button
            size="sm"
            variant={isFullscreen ? "primary" : "outline"}
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </Button>
          <Button
            size="sm"
            variant={detailsOpen ? "secondary" : "outline"}
            onClick={onToggleDetails}
          >
            {detailsOpen ? "Hide Inspector" : "Inspector"}
          </Button>
        </div>
      </div>

      {/* Row 2: Active selection / focus controls (compact) */}
      {selectedNodeId && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-subtle)] text-xs">
          <span className="text-[var(--text-tertiary)]">Selection:</span>
          <span className="font-mono font-medium text-[var(--text-primary)] truncate max-w-full sm:max-w-xs">
            {selectedNodeId}
          </span>
          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
            <Button
              size="sm"
              variant={focusMode === "selected" ? "primary" : "outline"}
              onClick={() =>
                onSetFocusMode(focusMode === "selected" ? "none" : "selected")
              }
            >
              Focus Selected
            </Button>
            <Button
              size="sm"
              variant={focusMode === "neighbourhood" ? "primary" : "outline"}
              onClick={() =>
                onSetFocusMode(focusMode === "neighbourhood" ? "none" : "neighbourhood")
              }
            >
              Focus Neighbourhood
            </Button>
            <Button size="sm" variant="ghost" onClick={onClearSelection}>
              Clear Selection
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
