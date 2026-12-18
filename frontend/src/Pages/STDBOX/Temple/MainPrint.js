import React, { useState } from "react";
import PrintDetail from "./PrintDetail";

const MainPrint = () => {
  // 1. Header Metadata
  const [headerData] = useState({
    title: "PACKING STANDARD (INNER BOX)",
    subtitle: "Disc Brake — Packaging Specification & Revision Control Sheet",
    docNo: "####",
    revision: 1,
    productLine: "Disc Brake",
    channel: "Domestic",
    fixedColumnOrder: ["MX", "MXX", "MK", "XBX", "XBX2", "XBX3", "XBX4", "XBX5", "XBX66", "XBX77", "XBX88", "XBX64", "XBX95"],
  });

  // 2. Raw Array Objects for Pivot Table (includes partNo + dynamic columns)
  const [detailRows] = useState([
    { partNo: 100, MX: 224, MK: 1 , MXX: 220},
    { partNo: 200, MX: 224, MXX: 220, MK: 1 },
    { partNo: 120, MX: 224, MXX: 220, MK: 1 },

  ]);

  // 3. Revision & Approval History Data
  const [revisions] = useState([
    {
      fieldChanged: "Check Status",
      previousValue: "Wait",
      newValue: "Approve",
      updatedBy: "pmo_cpi02@asiacompact.com",
      timestamp: "2026-08-05 10:22:23",
    },
  ]);

  return (
    <div
      style={{
        backgroundColor: "#e2e8f0",
        minHeight: "100vh",
        padding: "16px 0 32px 0",
        fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif',
      }}
    >
      {/* Print Preview Bar (Hidden automatically on print) */}
      <div
        className="no-print"
        style={{
          width: "297mm",
          maxWidth: "calc(100% - 32px)",
          margin: "0 auto 16px auto",
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
          boxSizing: "border-box",
        }}
      >
        <span
          style={{
            color: "#334155",
            fontSize: "10.5pt",
            fontWeight: 500,
          }}
        >
          A4 Print Preview — Sidebar & Navbar are automatically hidden on print
        </span>

        <button
          onClick={() => window.print()}
          style={{
            padding: "10px 20px",
            backgroundColor: "#034e9c",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "10pt",
            fontWeight: 700,
          }}
        >
          Print / Save as PDF (A4)
        </button>
      </div>

      {/* Printable Template Child Component */}
      <PrintDetail
        headerData={headerData}
        detailRows={detailRows}
        revisions={revisions}
      />
    </div>
  );
};

export default MainPrint;