function escapeHtml(raw) {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function scoreColorHex(score) {
  if (score == null) return "#73766B";
  if (score >= 80) return "#15803D";
  if (score >= 60) return "#A16207";
  return "#C82828";
}

function severityStyle(sev) {
  switch ((sev || "").toUpperCase()) {
    case "CRITICAL":
      return { color: "#C82828", bg: "#FEF2F2", border: "#FECACA" };
    case "HIGH":
      return { color: "#C95E32", bg: "#FFF7ED", border: "#FED7AA" };
    case "MEDIUM":
      return { color: "#A16207", bg: "#FEFCE8", border: "#FEF08A" };
    default:
      return { color: "#15803D", bg: "#F0FDF4", border: "#BBF7D0" };
  }
}

function renderHealthRingSvg(score) {
  const size = 96;
  const r = 40;
  const circ = 2 * Math.PI * r;
  const safe = score != null ? Math.max(0, Math.min(100, Number(score))) : 0;
  const fill = (safe / 100) * circ;
  const color = scoreColorHex(score);

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0;">
      <circle cx="48" cy="48" r="${r}" fill="none" stroke="#E0DAC9" stroke-width="7" />
      ${
        score != null
          ? `<circle cx="48" cy="48" r="${r}" fill="none" stroke="${color}" stroke-width="7"
              stroke-dasharray="${fill.toFixed(1)} ${(circ - fill).toFixed(1)}"
              stroke-linecap="round" transform="rotate(-90 48 48)" />`
          : ""
      }
      <text x="48" y="49" text-anchor="middle" dominant-baseline="middle"
        fill="${color}" font-family="'Space Grotesk', sans-serif" font-size="22" font-weight="700">
        ${score != null ? Math.round(score) : "—"}
      </text>
    </svg>
  `;
}

export function buildReportPrintHTML(scanData, sections = {}) {
  const {
    includeHealth = true,
    includeSecurity = true,
    includeArchitecture = true,
    includeFiles = true,
    includeSummary = true,
  } = sections;

  const repoName = scanData?.repository?.fullName || scanData?.repository?.name || "Unknown Repository";
  const scanDate = scanData?.createdAt
    ? new Date(scanData.createdAt).toLocaleString()
    : new Date().toLocaleString();
  const scanId = scanData?.id || "N/A";
  const h = scanData?.healthScore || {};
  const m = scanData?.metrics || {};
  const arch = scanData?.architecture || {};
  const onboarding = scanData?.onboardingGuide || {};
  const graph = scanData?.dependencyGraph || { nodes: [], edges: [], cycles: [], hotspots: [] };
  const findings = scanData?.securityFindings || [];
  const fileList = Array.isArray(scanData?.analyzedFileList) ? scanData.analyzedFileList : [];

  const sevCounts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  findings.forEach((f) => {
    const k = (f.severity || "").toUpperCase();
    if (sevCounts[k] !== undefined) sevCounts[k]++;
  });

  const pillars = [
    { label: "Maintainability", weight: 35, value: h.maintainability, color: "#5D579E" },
    { label: "Security", weight: 35, value: h.security, color: "#15803D" },
    { label: "Architecture", weight: 20, value: h.architecture, color: "#C95E32" },
    { label: "Documentation", weight: 10, value: h.documentation, color: "#34372F" },
  ];

  const topFiles = [...fileList]
    .sort((a, b) => (b.metrics?.linesOfCode || 0) - (a.metrics?.linesOfCode || 0))
    .slice(0, 25);

  const archLayers = [
    ["Frontend Layer", arch.frontendLayer],
    ["API Layer", arch.apiLayer],
    ["Service Layer", arch.serviceLayer],
    ["Data Layer", arch.dataLayer],
    ["Auth Layer", arch.authLayer],
  ].filter(([, v]) => Boolean(v));

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>RepoLens Report — ${escapeHtml(repoName)}</title>
  <style>
    @page {
      size: A4;
      margin: 14mm 15mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #111310;
      font-family: 'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 11px;
      line-height: 1.5;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .doc { max-width: 100%; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding: 16px 18px;
      background: #111310;
      color: #F0EBDD;
      border-radius: 6px;
      margin-bottom: 18px;
      break-inside: avoid;
    }
    .brand-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
    .brand-name { font-size: 10px; font-family: monospace; letter-spacing: 0.18em; color: #D5FF45; font-weight: 700; text-transform: uppercase; }
    .repo-title { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #F0EBDD; }
    .meta-line { font-family: monospace; font-size: 9.5px; color: #B4B0A2; }
    .score-pill {
      text-align: right;
      background: #181B16;
      border: 1px solid #34372F;
      padding: 10px 14px;
      border-radius: 4px;
      min-width: 120px;
    }
    .score-pill-label { font-family: monospace; font-size: 8.5px; letter-spacing: 0.14em; color: #B4B0A2; text-transform: uppercase; }
    .score-pill-val { font-size: 26px; font-weight: 800; color: #D5FF45; line-height: 1.1; margin-top: 2px; }
    .section { margin-bottom: 18px; }
    .sec-head {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1.5px solid #111310;
      padding-bottom: 5px;
      margin-bottom: 10px;
      break-after: avoid;
    }
    .sec-tag {
      background: #111310;
      color: #D5FF45;
      font-family: monospace;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.14em;
      padding: 2px 6px;
      border-radius: 2px;
      text-transform: uppercase;
    }
    .sec-title { font-size: 13px; font-weight: 700; letter-spacing: 0.02em; text-transform: uppercase; margin: 0; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .stat-box {
      border: 1px solid #CFC8B6;
      background: #FAF8F2;
      padding: 8px 10px;
      border-radius: 4px;
      break-inside: avoid;
    }
    .stat-label { font-family: monospace; font-size: 8.5px; color: #46493F; text-transform: uppercase; letter-spacing: 0.1em; }
    .stat-val { font-size: 16px; font-weight: 700; margin-top: 2px; color: #111310; font-family: monospace; }
    .health-panel {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 12px 14px;
      border: 1px solid #CFC8B6;
      background: #FAF8F2;
      border-radius: 4px;
      break-inside: avoid;
    }
    .pillars { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 14px; }
    .pillar-head { display: flex; justify-content: space-between; font-size: 10px; font-weight: 600; margin-bottom: 3px; }
    .bar-track { height: 6px; background: #E0DAC9; border-radius: 99px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 99px; }
    .sev-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
    .finding-card {
      border: 1px solid #CFC8B6;
      border-radius: 4px;
      padding: 9px 11px;
      margin-bottom: 8px;
      background: #FFFFFF;
      break-inside: avoid;
    }
    .finding-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 4px; }
    .sev-badge {
      font-family: monospace;
      font-size: 8.5px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 2px;
      border: 1px solid;
      text-transform: uppercase;
    }
    .finding-title { font-size: 11px; font-weight: 700; color: #111310; }
    .finding-file { font-family: monospace; font-size: 9.5px; color: #46493F; margin-bottom: 4px; word-break: break-all; }
    .finding-desc { font-size: 10.5px; color: #34372F; margin: 0 0 4px; }
    .finding-fix {
      font-size: 10px;
      background: #FAF8F2;
      border-left: 2.5px solid #15803D;
      padding: 4px 8px;
      color: #111310;
      margin-top: 4px;
    }
    .snippet {
      font-family: monospace;
      font-size: 9px;
      background: #F4EFE3;
      border: 1px solid #E0DAC9;
      padding: 5px 7px;
      border-radius: 3px;
      white-space: pre-wrap;
      word-break: break-all;
      margin: 4px 0 0;
    }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; }
    th {
      text-align: left;
      font-family: monospace;
      font-size: 8.5px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: #F4EFE3;
      color: #34372F;
      padding: 6px 8px;
      border-bottom: 1px solid #CFC8B6;
    }
    td { padding: 5px 8px; border-bottom: 1px solid #EAE4D5; color: #111310; }
    .num { text-align: right; font-family: monospace; }
    .prose-box {
      border: 1px solid #CFC8B6;
      background: #FAF8F2;
      border-radius: 4px;
      padding: 10px 12px;
      font-size: 10.5px;
      white-space: pre-wrap;
      color: #111310;
    }
    .footer-note {
      margin-top: 18px;
      padding-top: 8px;
      border-top: 1px solid #CFC8B6;
      display: flex;
      justify-content: space-between;
      font-family: monospace;
      font-size: 8.5px;
      color: #73766B;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <div class="doc">
    <div class="header">
      <div>
        <div class="brand-row">
          <svg width="20" height="20" viewBox="0 0 64 64" fill="none">
            <polygon points="28,7 46.2,17.5 46.2,38.5 28,49 9.8,38.5 9.8,17.5" stroke="#D5FF45" stroke-width="6" stroke-linejoin="round" />
            <circle cx="28" cy="28" r="6" fill="#D5FF45" />
            <line x1="41" y1="41" x2="55" y2="55" stroke="#D5FF45" stroke-width="6" stroke-linecap="round" />
          </svg>
          <span class="brand-name">RepoLens V3 // Intelligence Audit Report</span>
        </div>
        <h1 class="repo-title">${escapeHtml(repoName)}</h1>
        <div class="meta-line">SCAN ID: ${escapeHtml(scanId)} &nbsp;·&nbsp; GENERATED: ${escapeHtml(scanDate)}</div>
      </div>
      <div class="score-pill">
        <div class="score-pill-label">Health Composite</div>
        <div class="score-pill-val">${h.overall != null ? `${Math.round(h.overall)}/100` : "N/A"}</div>
        <div class="meta-line" style="margin-top:3px;">Sec Grade: ${escapeHtml(h.securityGrade || "—")}</div>
      </div>
    </div>

    ${
      includeHealth
        ? `<div class="section">
            <div class="sec-head">
              <span class="sec-tag">SEC // 01</span>
              <h2 class="sec-title">Health Composite &amp; Complexity Telemetry</h2>
            </div>
            <div class="health-panel" style="margin-bottom:10px;">
              ${renderHealthRingSvg(h.overall)}
              <div class="pillars">
                ${pillars
                  .map(
                    (p) => `<div>
                      <div class="pillar-head">
                        <span>${escapeHtml(p.label)} (${p.weight}%)</span>
                        <span style="font-family:monospace;color:${scoreColorHex(p.value)};">${p.value != null ? `${p.value}/100` : "—"}</span>
                      </div>
                      <div class="bar-track">
                        <div class="bar-fill" style="width:${Math.max(0, Math.min(100, Number(p.value || 0)))}%;background:${p.color};"></div>
                      </div>
                    </div>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="grid-4">
              <div class="stat-box"><div class="stat-label">Files Analyzed</div><div class="stat-val">${Number(m.fileCount || fileList.length || 0).toLocaleString()}</div></div>
              <div class="stat-box"><div class="stat-label">Lines of Code</div><div class="stat-val">${Number(m.totalLines || 0).toLocaleString()}</div></div>
              <div class="stat-box"><div class="stat-label">Avg Fn Length</div><div class="stat-val">${Math.round(m.avgFunctionLength || 0)} LOC</div></div>
              <div class="stat-box"><div class="stat-label">Max Nesting</div><div class="stat-val">Depth ${m.maxNestingDepth ?? 0}</div></div>
            </div>
          </div>`
        : ""
    }

    ${
      includeSecurity
        ? `<div class="section">
            <div class="sec-head">
              <span class="sec-tag">SEC // 02</span>
              <h2 class="sec-title">Security Posture &amp; Findings (${findings.length})</h2>
            </div>
            <div class="sev-strip">
              ${["CRITICAL", "HIGH", "MEDIUM", "LOW"]
                .map((sev) => {
                  const st = severityStyle(sev);
                  return `<div class="stat-box" style="border-color:${st.border};background:${st.bg};">
                    <div class="stat-label" style="color:${st.color};">${sev}</div>
                    <div class="stat-val" style="color:${st.color};">${sevCounts[sev]}</div>
                  </div>`;
                })
                .join("")}
            </div>
            ${
              findings.length === 0
                ? `<div class="stat-box" style="text-align:center;color:#15803D;">No security findings recorded for this scan.</div>`
                : findings
                    .map((f) => {
                      const sev = (f.severity || "LOW").toUpperCase();
                      const st = severityStyle(sev);
                      const lineRef = f.lineNumber || f.startLine || f.line;
                      return `<div class="finding-card">
                        <div class="finding-top">
                          <span class="sev-badge" style="color:${st.color};background:${st.bg};border-color:${st.border};">${escapeHtml(sev)}</span>
                          ${f.category ? `<span class="sev-badge" style="color:#5D579E;background:#EEF2FF;border-color:#C7D2FE;">${escapeHtml(f.category)}</span>` : ""}
                          <span class="finding-title">${escapeHtml(f.type || f.ruleId || f.message || "Finding")}</span>
                          ${f.cve ? `<span class="finding-file" style="margin:0;">· ${escapeHtml(f.cve)}</span>` : ""}
                        </div>
                        <div class="finding-file">${escapeHtml(f.file || "Unknown file")}${lineRef ? `:${escapeHtml(lineRef)}` : ""}</div>
                        ${f.description || f.explanation ? `<p class="finding-desc">${escapeHtml(f.description || f.explanation)}</p>` : ""}
                        ${f.snippet || f.evidence ? `<pre class="snippet">${escapeHtml(f.snippet || f.evidence)}</pre>` : ""}
                        ${f.recommendation ? `<div class="finding-fix"><strong>Remediation:</strong> ${escapeHtml(f.recommendation)}</div>` : ""}
                      </div>`;
                    })
                    .join("")
            }
          </div>`
        : ""
    }

    ${
      includeArchitecture
        ? `<div class="section">
            <div class="sec-head">
              <span class="sec-tag">SEC // 03</span>
              <h2 class="sec-title">Architecture &amp; Dependency Graph Summary</h2>
            </div>
            <div class="grid-4" style="margin-bottom:10px;">
              <div class="stat-box"><div class="stat-label">Graph Nodes</div><div class="stat-val">${(graph.nodes || []).length}</div></div>
              <div class="stat-box"><div class="stat-label">Import Edges</div><div class="stat-val">${(graph.edges || []).length}</div></div>
              <div class="stat-box"><div class="stat-label">Circular Cycles</div><div class="stat-val">${(graph.cycles || []).length}</div></div>
              <div class="stat-box"><div class="stat-label">Hotspots</div><div class="stat-val">${(graph.hotspots || []).length}</div></div>
            </div>
            ${
              archLayers.length > 0
                ? `<div class="grid-2" style="margin-bottom:8px;">
                    ${archLayers
                      .map(
                        ([layer, text]) => `<div class="stat-box">
                          <div class="stat-label" style="margin-bottom:3px;">${escapeHtml(layer)}</div>
                          <div style="font-size:10px;color:#34372F;">${escapeHtml(text)}</div>
                        </div>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
            ${arch.summary ? `<div class="prose-box">${escapeHtml(arch.summary)}</div>` : ""}
          </div>`
        : ""
    }

    ${
      includeFiles && topFiles.length > 0
        ? `<div class="section">
            <div class="sec-head">
              <span class="sec-tag">SEC // 04</span>
              <h2 class="sec-title">Top Analyzed Files (${topFiles.length} of ${fileList.length})</h2>
            </div>
            <table>
              <thead>
                <tr>
                  <th>File Path</th>
                  <th class="num">LOC</th>
                  <th class="num">Functions</th>
                  <th class="num">Cyclomatic</th>
                  <th class="num">Nesting</th>
                  <th class="num">Classification</th>
                </tr>
              </thead>
              <tbody>
                ${topFiles
                  .map(
                    (f) => `<tr>
                      <td style="font-family:monospace;font-size:9.5px;word-break:break-all;">${escapeHtml(f.path)}</td>
                      <td class="num">${f.metrics?.linesOfCode ?? 0}</td>
                      <td class="num">${f.metrics?.functionCount ?? 0}</td>
                      <td class="num">${f.metrics?.cyclomaticComplexity ?? "—"}</td>
                      <td class="num">${f.metrics?.nestingDepth ?? "—"}</td>
                      <td class="num">${escapeHtml(f.classification?.type || f.extension || "file")}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
        : ""
    }

    ${
      includeSummary && (scanData?.summary || onboarding?.content)
        ? `<div class="section">
            <div class="sec-head">
              <span class="sec-tag">SEC // 05</span>
              <h2 class="sec-title">Executive Summary &amp; Onboarding</h2>
            </div>
            ${
              scanData?.summary
                ? `<div class="prose-box" style="margin-bottom:8px;">${escapeHtml(scanData.summary)}</div>`
                : ""
            }
            ${
              onboarding?.content
                ? `<div class="prose-box">${escapeHtml(onboarding.content)}</div>`
                : ""
            }
          </div>`
        : ""
    }

    <div class="footer-note">
      <span>Generated by RepoLens V3 — Signal &amp; Structure</span>
      <span>Deterministic CST + OSV + AI Synthesis</span>
    </div>
  </div>
</body>
</html>`;
}

export function printScanReportPDF(scanData, sections) {
  const html = buildReportPrintHTML(scanData, sections);
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 300);
  };

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    cleanup();
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  win.addEventListener("afterprint", cleanup, { once: true });

  setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      cleanup();
    }
  }, 150);

  return true;
}

export function openReportPreviewTab(scanData, sections) {
  const html = buildReportPrintHTML(scanData, sections);
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
