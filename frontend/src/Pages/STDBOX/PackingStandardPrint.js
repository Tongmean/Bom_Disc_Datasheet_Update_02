import React, { useState } from "react";

const printStyles = `
  /* =========================================================
     SCREEN PREVIEW STYLES
     ========================================================= */
  .ps-wrapper {
    background-color: #e2e8f0;
    padding: 20px 16px;
    font-family: "Inter", "Segoe UI", Arial, sans-serif;
    color: #0f172a;
    box-sizing: border-box;
  }

  .ps-wrapper *,
  .ps-wrapper *::before,
  .ps-wrapper *::after {
    box-sizing: border-box;
  }

  .ps-toolbar {
    max-width: 210mm;
    margin: 0 auto 14px auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #ffffff;
    padding: 10px 16px;
    border-radius: 6px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .ps-toolbar-hint {
    font-size: 13px;
    color: #475569;
  }

  .ps-print-btn {
    background-color: #034e9c;
    color: #ffffff;
    border: none;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  .ps-print-btn:hover {
    background-color: #023873;
  }

  /* A4 Paper Container (210mm x 297mm) */
  .ps-a4-container {
    width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
    background: #ffffff;
    padding: 10mm 12mm;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  }

  /* Tables */
  .ps-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 11px;
  }

  .ps-table th,
  .ps-table td {
    border: 1px solid #cbd5e1;
    padding: 4px 7px;
    overflow-wrap: break-word;
    word-break: normal;
    vertical-align: middle;
  }

  .ps-spacer {
    height: 8px;
  }

  /* Header Block */
  .ps-logo-cell {
    background: #ffffff;
    text-align: center;
    vertical-align: middle;
    padding: 4px 6px !important;
    height: 66px;
  }

  .ps-logo-img {
    display: block;
    margin: 0 auto;
    max-height: 50px;
    max-width: 135px;
    width: auto;
    height: auto;
    object-fit: contain;
  }

  .ps-logo-placeholder {
    font-weight: 700;
    color: #94a3b8;
    font-size: 12px;
    letter-spacing: 1px;
  }

  .ps-title-block {
    text-align: left;
    vertical-align: middle;
    padding: 6px 10px;
  }

  .ps-title-text {
    font-size: 14.5px;
    font-weight: 700;
    color: #034e9c;
    margin-bottom: 3px;
  }

  .ps-subtitle-text {
    font-size: 10px;
    color: #475569;
  }

  .ps-meta-label {
    background-color: #f1f5f9;
    color: #475569;
    font-weight: 700;
    text-align: left;
    white-space: nowrap;
  }

  .ps-meta-value {
    background-color: #eff6ff;
    color: #034e9c;
    font-weight: 700;
    text-align: center;
  }

  /* Info Block */
  .ps-field-label {
    background-color: #f1f5f9;
    color: #475569;
    font-weight: 700;
  }

  .ps-field-value {
    background-color: #ffffff;
    color: #0f172a;
    font-weight: 700;
  }

  /* Section Banners & Column Headers */
  .ps-section-banner {
    background-color: #034e9c;
    color: #ffffff;
    font-weight: 700;
    font-size: 11px;
    text-align: left;
    padding: 5px 8px;
  }

  .ps-col-header {
    background-color: #e2e8f0;
    color: #0f172a;
    font-weight: 700;
    white-space: nowrap;
  }

  /* Data Rows */
  .ps-data-row td {
    height: 20px;
  }

  .ps-item-num {
    background-color: #f8fafc;
    color: #64748b;
    text-align: center;
  }

  .ps-code-box {
    font-weight: 700;
    color: #0f172a;
    text-align: center;
  }

  .ps-summary-row td {
    background-color: #eff6ff;
    color: #023873;
    font-weight: 700;
    height: 22px;
  }

  /* Alignment helpers */
  .center {
    text-align: center;
  }
  .left {
    text-align: left;
  }
  .bold {
    font-weight: 700;
  }

  /* =========================================================
     A4 PRINT ISOLATION & MULTI-PAGE PAGINATION
     ========================================================= */
  @page {
    size: A4 portrait;
    margin: 10mm 10mm 12mm 10mm;
  }

  @media print {
    /* 1. Hide everything in the app (Sidebar, Top Navbar, Scrollbars) */
    body * {
      visibility: hidden !important;
    }

    html,
    body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      height: auto !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    /* 2. Reveal ONLY the A4 printable sheet and position it at top-left (0,0) */
    .ps-a4-container,
    .ps-a4-container * {
      visibility: visible !important;
    }

    .ps-a4-container {
      position: absolute !important;
      left: 0 !important;
      top: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      min-height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
    }

    .no-print {
      display: none !important;
    }

    /* 3. Repeat section banner & column headers automatically on Page 2+ */
    .ps-table thead {
      display: table-header-group;
    }

    /* 4. Prevent table rows from splitting in half across page breaks */
    .ps-table tr,
    .ps-summary-row {
      break-inside: avoid;
      page-break-inside: avoid;
    }
  }
`;

export default function PackingStandardPrint({
  header = {},
  components = [],
  revisions = [],
}) {
  const [logoError, setLogoError] = useState(false);

  const activeComponents = components.filter(
    (item) => item.codeBox && item.codeBox.trim() !== ""
  );

  // Pad to minimum 10 rows to preserve original template layout on 1-page prints
  const minComponentRows = 10;
  const paddedComponents = [...activeComponents];
  while (paddedComponents.length < minComponentRows) {
    paddedComponents.push({ codeBox: "", size: "", qty: "", remarks: "" });
  }

  const totalCodes = activeComponents.length;
  const totalQty = activeComponents.reduce(
    (sum, item) => sum + (Number(item.qty) || 0),
    0
  );

  const activeRevisions = revisions.filter(
    (rev) => rev.fieldChanged && rev.fieldChanged.trim() !== ""
  );

  // Pad to minimum 4 rows to match original template
  const minRevisionRows = 4;
  const paddedRevisions = [...activeRevisions];
  while (paddedRevisions.length < minRevisionRows) {
    paddedRevisions.push({
      fieldChanged: "",
      previousValue: "",
      newValue: "",
      updatedBy: "",
      timestamp: "",
    });
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="ps-wrapper">
      <style>{printStyles}</style>

      {/* Screen-only toolbar */}
      <div className="ps-toolbar no-print">
        <span className="ps-toolbar-hint">
          A4 Print Preview — Sidebar & Navbar are automatically hidden on
          print
        </span>
        <button type="button" className="ps-print-btn" onClick={handlePrint}>
          Print / Save as PDF (A4)
        </button>
      </div>

      {/* Printable A4 Sheet Container */}
      <div className="ps-a4-container">
        {/* Document Header */}
        <table className="ps-table ps-header-table">
          <colgroup>
            <col style={{ width: "9%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "15%" }} />
          </colgroup>
          <tbody>
            <tr>
              <td colSpan={2} rowSpan={3} className="ps-logo-cell">
                {header.logoUrl && !logoError ? (
                  <img
                    src={header.logoUrl}
                    alt="Compact Brake Logo"
                    className="ps-logo-img"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <div className="ps-logo-placeholder">LOGO</div>
                )}
              </td>
              <td colSpan={3} rowSpan={3} className="ps-title-block">
                <div className="ps-title-text">
                  PACKING STANDARD (INNER BOX)
                </div>
                <div className="ps-subtitle-text">
                  {header.productLine} — Packaging Specification & Revision
                  Control Sheet
                </div>
              </td>
              <td className="ps-meta-label">Ref.</td>
              <td className="ps-meta-value">{header.ref || "XXXX-XXXX"}</td>
            </tr>
            <tr>
              <td className="ps-meta-label">Doc No.</td>
              <td className="ps-meta-value">{header.docNo}</td>
            </tr>
            <tr>
              <td className="ps-meta-label">Revision</td>
              <td className="ps-meta-value">{header.revision}</td>
            </tr>
          </tbody>
        </table>

        <div className="ps-spacer" />

        {/* Metadata Block */}
        <table className="ps-table ps-info-table">
          <colgroup>
            <col style={{ width: "22%" }} />
            <col style={{ width: "26%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "30%" }} />
          </colgroup>
          <tbody>
            <tr>
              <td className="ps-field-label">Part No.</td>
              <td className="ps-field-value">{header.partNo}</td>
              <td className="ps-field-label">Approval Status</td>
              <td className="ps-field-value">{header.approvalStatus}</td>
            </tr>
            <tr>
              <td className="ps-field-label">Product Line</td>
              <td className="ps-field-value">{header.productLine}</td>
              <td className="ps-field-label">Unit Weight (kg)</td>
              <td className="ps-field-value">{header.unitWeight}</td>
            </tr>
            <tr>
              <td className="ps-field-label">Created Date</td>
              <td className="ps-field-value">{header.createdDate}</td>
              <td className="ps-field-label">Created By</td>
              <td className="ps-field-value">{header.createdBy}</td>
            </tr>
          </tbody>
        </table>

        <div className="ps-spacer" />

        {/* Section 1: Inner Box Components */}
        <table className="ps-table ps-data-table">
          <colgroup>
            <col style={{ width: "9%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "53%" }} />
          </colgroup>
          <thead>
            <tr>
              <th colSpan={5} className="ps-section-banner">
                1. DETAIL LIST — INNER BOX COMPONENTS
              </th>
            </tr>
            <tr>
              <th className="ps-col-header center">Item #</th>
              <th className="ps-col-header center">Code Box</th>
              <th className="ps-col-header center">Size</th>
              <th className="ps-col-header center">Qty (pcs)</th>
              <th className="ps-col-header left">
                Remarks / Packaging Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {paddedComponents.map((row, idx) => {
              const hasValue = Boolean(row.codeBox && row.codeBox.trim());
              return (
                <tr key={idx} className="ps-data-row">
                  <td className="ps-item-num">{hasValue ? idx + 1 : ""}</td>
                  <td className="ps-code-box">{row.codeBox}</td>
                  <td className="center">{row.size}</td>
                  <td className="center">{row.qty}</td>
                  <td className="left">{row.remarks}</td>
                </tr>
              );
            })}
            <tr className="ps-summary-row">
              <td colSpan={2} className="left">
                TOTAL SUMMARY
              </td>
              <td className="center">{totalCodes} Codes</td>
              <td className="center">{totalQty}</td>
              <td className="left"></td>
            </tr>
          </tbody>
        </table>

        <div className="ps-spacer" />

        {/* Section 2: Revision & Approval History */}
        <table className="ps-table ps-revision-table">
          <colgroup>
            <col style={{ width: "9%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "29%" }} />
            <col style={{ width: "20%" }} />
          </colgroup>
          <thead>
            <tr>
              <th colSpan={6} className="ps-section-banner">
                2. REVISION & APPROVAL HISTORY
              </th>
            </tr>
            <tr>
              <th className="ps-col-header center">Rev #</th>
              <th className="ps-col-header left">Field Changed</th>
              <th className="ps-col-header center">Previous Value</th>
              <th className="ps-col-header center">New Value</th>
              <th className="ps-col-header left">Updated By</th>
              <th className="ps-col-header center">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {paddedRevisions.map((rev, idx) => {
              const hasValue = Boolean(
                rev.fieldChanged && rev.fieldChanged.trim()
              );
              return (
                <tr key={idx} className="ps-data-row">
                  <td className="ps-item-num">{hasValue ? idx + 1 : ""}</td>
                  <td className="left">{rev.fieldChanged}</td>
                  <td className="center">{rev.previousValue}</td>
                  <td className="center bold">{rev.newValue}</td>
                  <td className="left">{rev.updatedBy}</td>
                  <td className="center">{rev.timestamp}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}