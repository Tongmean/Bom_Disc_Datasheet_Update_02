import React, { useState, useEffect } from "react";
import PrintDetail from "./PrintDetail";
import { fetchstdbox } from '../../../Ultility/Displayapi';
import { Select, Button, Spin } from 'antd'; // Import Ant Design components

// fetchstdbox


const MainPrint = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
   // 1. Header Metadata
  //  const [headerData] = useState({
  //   title: "PACKING STANDARD (INNER BOX)",
  //   subtitle: "Disc Brake — Packaging Specification & Revision Control Sheet",
  //   docNo: "####",
  //   revision: 1,
  //   productLine: "Disc Brake",
  //   channel: "Domestic",
  //   fixedColumnOrder: ["MX", "MXX", "MK", "XBX", "XBX2", "XBX3", "XBX4", "XBX5", "XBX66", "XBX77", "XBX88", "XBX64", "XBX95"],
  // });

  // // 2. Raw Array Objects for Pivot Table (includes partNo + dynamic columns)
  // const [detailRows] = useState([
  //   { partNo: 100, MX: 224, MK: 1 , MXX: 220},
  //   { partNo: 200, MX: 224, MXX: 220, MK: 1 },
  //   { partNo: 120, MX: 224, MXX: 220, MK: 1 },

  // ]);
   const [headerData, setheaderData] = useState({});

  // 2. Raw Array Objects for Pivot Table (includes partNo + dynamic columns)
  const [detailRows, setdetailRows] = useState([]);

  // 3. Revision & Approval History Data
  const [revisions, setRevision] = useState([])
  //   // {
  //   //   fieldChanged: "Check Status",
  //   //   previousValue: "Wait",
  //   //   newValue: "Approve",
  //   //   updatedBy: "pmo_cpi02@asiacompact.com",
  //   //   timestamp: "2026-08-05 10:22:23",
  //   // },
  const load = async () => {
    try {
      const Data = (await fetchstdbox()).data;
      console.log('Data',Data)

      // setRowData(Data);
      setheaderData(Data.headerData);
      setdetailRows(Data.detailRows);
      setRevision(Data.revisions);
      // console.log("rowData", rowData)
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  //Initial Fetch first open
  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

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