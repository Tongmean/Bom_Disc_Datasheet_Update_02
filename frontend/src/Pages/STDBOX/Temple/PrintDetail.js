import React, { useMemo } from "react";

const DEFAULT_LOGO_BASE64 =
  "data:image/png;base64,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";

const PrintDetail = ({
  headerData = {},
  detailRows = [],
  revisions = [],
}) => {
  const {
    logo = DEFAULT_LOGO_BASE64,
    title = "PACKING STANDARD (INNER BOX)",
    subtitle = "Disc Brake — Packaging Specification & Revision Control Sheet",
    docNo = "###",
    revision = 1,
    productLine = "Disc Brake",
    channel = "Domestic",
    fixedColumnOrder = [],
  } = headerData;

  // Dynamically extract pivot columns (excluding 'partNo' which is always the first column)
  const pivotColumns = useMemo(() => {
    const keySet = new Set(fixedColumnOrder.filter((k) => k !== "partNo"));
    detailRows.forEach((row) => {
      if (row && typeof row === "object") {
        Object.keys(row).forEach((key) => {
          if (key !== "partNo") {
            keySet.add(key);
          }
        });
      }
    });
    return Array.from(keySet);
  }, [detailRows, fixedColumnOrder]);

  // Count rows with a valid partNo value across detailRows
  const totalSummarySum = useMemo(() => {
    return detailRows.reduce((acc, row) => {
      const val = row?.partNo;
      const isValid =
        val !== null && val !== undefined && String(val).trim() !== "";
      return acc + (isValid ? 1 : 0);
    }, 0);
  }, [detailRows]);

  return (
    <div id="printable-area" className="print-wrapper">
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 8mm;
          }

          html, body {
            width: 297mm !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden !important;
          }

          #printable-area,
          #printable-area * {
            visibility: visible !important;
          }

          #printable-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .no-print {
            display: none !important;
          }

          .a4-landscape-sheet {
            width: 100% !important;
            max-width: none !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }
        }

        .a4-landscape-sheet {
          width: 297mm;
          min-height: 210mm;
          margin: 16px auto;
          padding: 8mm;
          background: #ffffff;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
          font-family: Calibri, "Segoe UI", Arial, sans-serif;
          color: #0f172a;
          box-sizing: border-box;
        }

        .section-block {
          margin-bottom: 10px;
        }

        table.spec-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: auto;
          font-size: 9.5pt;
        }

        table.spec-table thead {
          display: table-header-group;
        }

        table.spec-table tr {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        table.spec-table th,
        table.spec-table td {
          border: 1px solid #cbd5e1;
          padding: 5px 8px;
          vertical-align: middle;
        }

        .banner-header {
          background-color: #034e9c;
          color: #ffffff;
          font-weight: 700;
          font-size: 10pt;
          text-align: left;
          padding: 5px 10px;
          border: 1px solid #034e9c;
          break-after: avoid;
          page-break-after: avoid;
        }

        .th-slate {
          background-color: #e2e8f0;
          color: #0f172a;
          font-weight: 700;
          text-align: center;
        }

        .td-index {
          background-color: #f8fafc;
          color: #64748b;
          text-align: center;
          width: 85px;
        }

        .summary-row td {
          background-color: #eff6ff;
          color: #023873;
          font-weight: 700;
          text-align: center;
        }

        .revision-section {
          break-inside: avoid;
          page-break-inside: avoid;
        }
      `}</style>

      <div className="a4-landscape-sheet">
        {/* PART 1: HEADER */}
        <header className="section-block">
          <table className="spec-table">
            <tbody>
              {/* Row 1: Logo (rowSpan 3) | Title/Subtitle (rowSpan 3) | Ref. */}
              <tr>
                <td
                  rowSpan={3}
                  style={{
                    width: "210px",
                    textAlign: "center",
                    backgroundColor: "#ffffff",
                    padding: "4px 6px",
                  }}
                >
                  {logo && (
                    <img
                      src={logo}
                      alt="Company Logo"
                      style={{
                        maxHeight: "44px",
                        maxWidth: "195px",
                        objectFit: "contain",
                      }}
                    />
                  )}
                </td>

                <td
                  rowSpan={3}
                  style={{
                    textAlign: "center",
                    verticalAlign: "middle",
                    padding: "6px 10px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14.5pt",
                      fontWeight: 700,
                      color: "#023873",
                      marginBottom: "3px",
                    }}
                  >
                    {title}
                  </div>
                  <div
                    style={{
                      fontSize: "9pt",
                      color: "#475569",
                    }}
                  >
                    {subtitle}
                  </div>
                </td>

                <td
                  style={{
                    width: "95px",
                    backgroundColor: "#f1f5f9",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: "9.5pt",
                  }}
                >
                  Ref.
                </td>
                <td
                  style={{
                    width: "135px",
                    backgroundColor: "#eff6ff",
                    color: "#034e9c",
                    fontWeight: 700,
                    fontSize: "10pt",
                    textAlign: "center",
                  }}
                >
                  XXXX-XXXX
                </td>
              </tr>

              {/* Row 2: Doc No. */}
              <tr>
                <td
                  style={{
                    backgroundColor: "#f1f5f9",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: "9.5pt",
                  }}
                >
                  Doc No.
                </td>
                <td
                  style={{
                    backgroundColor: "#eff6ff",
                    color: "#034e9c",
                    fontWeight: 700,
                    fontSize: "10.5pt",
                    textAlign: "center",
                  }}
                >
                  {docNo}
                </td>
              </tr>

              {/* Row 3: Revision */}
              <tr>
                <td
                  style={{
                    backgroundColor: "#f1f5f9",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: "9.5pt",
                  }}
                >
                  Revision
                </td>
                <td
                  style={{
                    backgroundColor: "#eff6ff",
                    color: "#034e9c",
                    fontWeight: 700,
                    fontSize: "10pt",
                    textAlign: "center",
                  }}
                >
                  {revision}
                </td>
              </tr>
            </tbody>
          </table>

          <table className="spec-table" style={{ marginTop: "6px" }}>
            <tbody>
              <tr>
                <td
                  style={{
                    width: "160px",
                    backgroundColor: "#f1f5f9",
                    color: "#475569",
                    fontWeight: 700,
                  }}
                >
                  Product Line
                </td>
                <td
                  style={{
                    textAlign: "center",
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  {productLine}
                </td>
                <td
                  style={{
                    width: "140px",
                    backgroundColor: "#f1f5f9",
                    color: "#475569",
                    fontWeight: 700,
                  }}
                >
                  Channel
                </td>
                <td
                  style={{
                    width: "230px",
                    textAlign: "center",
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  {channel}
                </td>
              </tr>
            </tbody>
          </table>
        </header>

        {/* PART 2: 1. DETAIL LIST — INNER BOX (Display Box) */}
        <section className="section-block">
          <div className="banner-header">1. DETAIL LIST — INNER BOX (Display Box)</div>
          <table className="spec-table">
            <thead>
              <tr>
                <th className="th-slate" style={{ width: "85px" }}>
                  Part No
                </th>
                {pivotColumns.map((colKey) => (
                  <th key={colKey} className="th-slate">
                    {colKey}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {detailRows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <td className="td-index">{row.partNo ?? ""}</td>
                  {pivotColumns.map((colKey) => (
                    <td
                      key={`${rowIndex}-${colKey}`}
                      style={{ textAlign: "center", color: "#0f172a" }}
                    >
                      {row[colKey] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}

              <tr className="summary-row">
                <td colSpan={Math.max(2, Math.ceil((pivotColumns.length + 1) / 2))}>
                  TOTAL SUMMARY
                </td>
                <td>{`${pivotColumns.length} Codes`}</td>
                <td
                  colSpan={Math.max(
                    1,
                    pivotColumns.length +
                      1 -
                      Math.max(2, Math.ceil((pivotColumns.length + 1) / 2)) -
                      1
                  )}
                >
                  {totalSummarySum} Part No
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* PART 3: 2. REVISION & APPROVAL HISTORY */}
        <section className="section-block revision-section" style={{ marginBottom: 0 }}>
          <div className="banner-header">2. REVISION & APPROVAL HISTORY</div>
          <table className="spec-table">
            <thead>
              <tr>
                <th className="th-slate" style={{ width: "70px" }}>
                  Rev #
                </th>
                <th className="th-slate" style={{ textAlign: "left" }}>
                  Field Changed
                </th>
                <th className="th-slate">Previous Value</th>
                <th className="th-slate">New Value</th>
                <th className="th-slate" style={{ textAlign: "left" }}>
                  Updated By
                </th>
                <th className="th-slate" style={{ width: "170px" }}>
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody>
              {revisions.map((rev, idx) => (
                <tr key={idx}>
                  <td className="td-index">{idx + 1}</td>
                  <td style={{ textAlign: "left" }}>{rev.fieldChanged || ""}</td>
                  <td style={{ textAlign: "center" }}>{rev.previousValue || ""}</td>
                  <td style={{ textAlign: "center", fontWeight: 700 }}>
                    {rev.newValue || ""}
                  </td>
                  <td style={{ textAlign: "left" }}>{rev.updatedBy || ""}</td>
                  <td style={{ textAlign: "center" }}>{rev.timestamp || ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};

export default PrintDetail;