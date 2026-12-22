// import React, { forwardRef, useImperativeHandle, useRef } from "react";

// const formatNumber = (value, decimals = 4) => {
//   if (value === null || value === undefined || value === "") return "-";
//   const num = Number(value);
//   if (Number.isNaN(num)) return String(value);
//   return num.toLocaleString("en-US", {
//     minimumFractionDigits: decimals,
//     maximumFractionDigits: decimals,
//   });
// };

// const displayValue = (value) => {
//   if (value === null || value === undefined || String(value).trim() === "") {
//     return "-";
//   }
//   return String(value);
// };

// const getSpecBadgeClass = (value) => {
//   const normalized = String(value ?? "").trim().toUpperCase();
//   if (normalized === "YES") return "bom-pill bom-pill-green";
//   if (normalized === "NO") return "bom-pill bom-pill-gray";
//   if (normalized === "RED") return "bom-pill bom-pill-red";
//   if (normalized) return "bom-spec-text";
//   return "";
// };

// const getRevisionBadgeClass = (value) => {
//   const normalized = String(value ?? "").trim();
//   if (normalized === "Approve" || normalized === "พร้อมจำหน่าย") {
//     return "bom-pill bom-pill-green";
//   }
//   if (normalized === "Wait") {
//     return "bom-pill bom-pill-gray";
//   }
//   return "";
// };

// const REPORT_STYLES = `
//   @page {
//     size: A4 portrait;
//     margin: 10mm;
//   }

//   .bom-print-wrapper {
//     background-color: #E2E8F0;
//     padding: 16px;
//     box-sizing: border-box;
//     font-family: 'Noto Sans', 'Noto Sans Thai', 'Calibri', 'Segoe UI', sans-serif;
//     color: #0F172A;
//   }

//   .bom-print-wrapper *,
//   .bom-print-wrapper *::before,
//   .bom-print-wrapper *::after {
//     box-sizing: border-box;
//   }

//   .bom-toolbar {
//     max-width: 210mm;
//     margin: 0 auto 12px auto;
//     display: flex;
//     justify-content: space-between;
//     align-items: center;
//     background: #FFFFFF;
//     padding: 10px 16px;
//     border-radius: 6px;
//     box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
//   }

//   .bom-toolbar-info {
//     font-size: 13px;
//     color: #475569;
//   }

//   .bom-print-btn {
//     background-color: #1B365D;
//     color: #FFFFFF;
//     border: none;
//     border-radius: 5px;
//     padding: 8px 18px;
//     font-size: 13px;
//     font-weight: 600;
//     cursor: pointer;
//   }

//   .bom-print-btn:hover {
//     background-color: #132744;
//   }

//   .bom-a4-sheet {
//     width: 210mm;
//     min-height: 297mm;
//     margin: 0 auto;
//     padding: 10mm;
//     background: #FFFFFF;
//     box-shadow: 0 6px 24px rgba(15, 23, 42, 0.14);
//     -webkit-print-color-adjust: exact !important;
//     print-color-adjust: exact !important;
//   }

//   .bom-header-table {
//     width: 100%;
//     border-collapse: collapse;
//     margin-bottom: 4px;
//   }

//   .bom-header-table td {
//     vertical-align: middle;
//     padding: 0;
//   }

//   .bom-logo-img {
//     height: 34px;
//     width: auto;
//     display: block;
//   }

//   .bom-title {
//     text-align: center;
//     font-size: 13pt;
//     font-weight: 700;
//     color: #1B365D;
//     letter-spacing: 0.3px;
//     line-height: 1.2;
//   }

//   .bom-subtitle {
//     text-align: center;
//     font-size: 7pt;
//     font-style: italic;
//     color: #64748B;
//     margin-top: 2px;
//   }

//   .bom-doc-ctrl {
//     width: 155px;
//     border-collapse: collapse;
//     margin-left: auto;
//   }

//   .bom-doc-ctrl td {
//     border: 1px solid #CBD5E1;
//     padding: 2.5px 6px;
//     font-size: 7.2pt;
//   }

//   .bom-doc-ctrl td.lbl {
//     background-color: #F1F5F9;
//     font-weight: 700;
//     color: #1B365D;
//     width: 56px;
//     text-align: right;
//   }

//   .bom-doc-ctrl td.val {
//     font-weight: 700;
//     text-align: center;
//     color: #0F172A;
//   }

//   .bom-accent-bar {
//     height: 3px;
//     background-color: #F37021;
//     margin-bottom: 7px;
//   }

//   .bom-meta-table {
//     width: 100%;
//     border-collapse: collapse;
//     margin-bottom: 8px;
//     table-layout: fixed;
//   }

//   .bom-meta-table td {
//     border: 1px solid #CBD5E1;
//     padding: 2.5px 6px;
//     font-size: 7.2pt;
//     word-break: break-word;
//   }

//   .bom-meta-table td.lbl {
//     background-color: #F1F5F9;
//     font-weight: 700;
//     color: #1B365D;
//     width: 16%;
//   }

//   .bom-meta-table td.val {
//     background-color: #FFFFFF;
//     color: #0F172A;
//     width: 34%;
//   }

//   .bom-section-table {
//     width: 100%;
//     border-collapse: collapse;
//     margin-bottom: 8px;
//     table-layout: fixed;
//   }

//   .bom-section-table thead {
//     display: table-header-group;
//   }

//   .bom-section-table tr {
//     break-inside: avoid;
//     page-break-inside: avoid;
//   }

//   .bom-section-banner th {
//     background-color: #1B365D;
//     color: #FFFFFF;
//     font-weight: 700;
//     font-size: 7.8pt;
//     padding: 4px 8px;
//     text-align: left;
//     letter-spacing: 0.3px;
//     border: 1px solid #1B365D;
//   }

//   .bom-col-headers th {
//     background-color: #D9E2EC;
//     color: #1B365D;
//     font-weight: 700;
//     border: 1px solid #CBD5E1;
//     border-top: 1.5px solid #1B365D;
//     border-bottom: 1.5px solid #1B365D;
//     padding: 3px 5px;
//     font-size: 7.1pt;
//   }

//   .bom-spec-table td {
//     border: 1px solid #CBD5E1;
//     border-bottom: 1.5px solid #1B365D;
//     padding: 4px 6px;
//     text-align: center;
//     font-size: 7.6pt;
//     background-color: #FFFFFF;
//   }

//   .bom-spec-text {
//     font-weight: 700;
//     color: #1B365D;
//   }

//   .bom-data-table td {
//     border: 1px solid #E2E8F0;
//     padding: 2.5px 5px;
//     font-size: 7pt;
//     vertical-align: middle;
//     word-wrap: break-word;
//   }

//   .bom-data-table tbody tr:nth-child(even) td {
//     background-color: #F8FAFC;
//   }

//   .bom-data-table tbody tr:last-child td {
//     border-bottom: 1.5px solid #1B365D;
//   }

//   .bom-pill {
//     display: inline-block;
//     padding: 1px 8px;
//     border-radius: 3px;
//     font-weight: 700;
//     font-size: 7pt;
//     line-height: 1.3;
//   }

//   .bom-pill-green {
//     background-color: #E6F4EA;
//     color: #137333;
//   }

//   .bom-pill-gray {
//     background-color: #F1F3F4;
//     color: #5F6368;
//   }

//   .bom-pill-red {
//     background-color: #FCE8E6;
//     color: #C5221F;
//   }

//   .tl { text-align: left; }
//   .tc { text-align: center; }
//   .tr { text-align: right; }
//   .bold { font-weight: 700; }
//   .muted { color: #475569; }
//   .nowrap { white-space: nowrap; }
//   .mono { font-family: 'Consolas', 'Noto Sans', monospace; }

//   .bom-ts-sub {
//     display: block;
//     font-size: 6.4pt;
//     color: #64748B;
//     margin-top: 1px;
//   }

//   @media print {
//     html, body {
//       margin: 0 !important;
//       padding: 0 !important;
//       background: #FFFFFF !important;
//     }

//     .no-print {
//       display: none !important;
//     }

//     .bom-print-wrapper {
//       background: #FFFFFF !important;
//       padding: 0 !important;
//       margin: 0 !important;
//     }

//     .bom-a4-sheet {
//       width: 100% !important;
//       min-height: auto !important;
//       margin: 0 !important;
//       padding: 0 !important;
//       box-shadow: none !important;
//     }
//   }
// `;

// function CompactBrakesLogo() {
//   return (
//     <svg
//       width="148"
//       height="38"
//       viewBox="0 0 194 51"
//       xmlns="http://www.w3.org/2000/svg"
//       aria-label="Compact Brakes Logo"
//       style={{ display: "block" }}
//     >
//       <path
//         d="M34 3 C14 6, 3 21, 7 36 C11 47, 26 51, 43 45 C26 48, 15 41, 13 29 C11 18, 20 9, 34 8 Z"
//         fill="#F37021"
//       />
//       <path
//         d="M36 6 C52 6, 63 16, 62 29 C61 39, 51 45, 38 45 C48 42, 55 35, 55 26 C55 16, 47 9, 36 8 Z"
//         fill="#0D4F9B"
//       />
//       <text
//         x="70"
//         y="27"
//         fontFamily="Arial Black, Impact, sans-serif"
//         fontWeight="900"
//         fontSize="21"
//         letterSpacing="1.2"
//         fill="#0F172A"
//       >
//         COMPACT
//       </text>
//       <text
//         x="71"
//         y="43"
//         fontFamily="Arial, Helvetica, sans-serif"
//         fontWeight="700"
//         fontSize="12"
//         letterSpacing="6.8"
//         fill="#0F172A"
//       >
//         BRAKES
//       </text>
//     </svg>
//   );
// }

// function printSheetInIsolatedIframe(sheetElement, documentTitle) {
//   if (!sheetElement) return;

//   const iframe = document.createElement("iframe");
//   iframe.style.position = "fixed";
//   iframe.style.right = "0";
//   iframe.style.bottom = "0";
//   iframe.style.width = "0";
//   iframe.style.height = "0";
//   iframe.style.border = "0";
//   document.body.appendChild(iframe);

//   const iframeDoc = iframe.contentWindow.document;
//   iframeDoc.open();
//   iframeDoc.write(`<!DOCTYPE html>
// <html>
//   <head>
//     <meta charset="utf-8" />
//     <title>${documentTitle || "BILL OF MATERIAL (BOM) DISC BRAKE"}</title>
//     <style>
//       ${REPORT_STYLES}
//       html, body {
//         margin: 0;
//         padding: 0;
//         background: #FFFFFF;
//       }
//       .bom-a4-sheet {
//         width: 100%;
//         min-height: auto;
//         margin: 0;
//         padding: 0;
//         box-shadow: none;
//       }
//     </style>
//   </head>
//   <body>
//     ${sheetElement.outerHTML}
//   </body>
// </html>`);
//   iframeDoc.close();

//   const triggerPrint = () => {
//     iframe.contentWindow.focus();
//     iframe.contentWindow.print();
//     setTimeout(() => {
//       if (iframe.parentNode) {
//         iframe.parentNode.removeChild(iframe);
//       }
//     }, 1000);
//   };

//   setTimeout(triggerPrint, 250);
// }

// export const BomPrintReport = forwardRef(function BomPrintReport(
//   {
//     header = {},
//     specification = {},
//     bomList = [],
//     revisionHistory = [],
//     showToolbar = true,
//   },
//   ref
// ) {
//   const sheetRef = useRef(null);

//   const handlePrint = () => {
//     const title = header.docNo
//       ? `BOM_${header.docNo}`
//       : "BILL_OF_MATERIAL_DISC_BRAKE";
//     printSheetInIsolatedIframe(sheetRef.current, title);
//   };

//   useImperativeHandle(ref, () => ({
//     print: handlePrint,
//   }));

//   const specColumns = [
//     { label: "Scorching", value: specification.scorching },
//     { label: "Slot", value: specification.slot },
//     { label: "Chamfer", value: specification.chamfer },
//     { label: "Coating", value: specification.coating },
//     { label: "พ่นสี", value: specification.colorSpray },
//   ];

//   const metadataRows = [
//     {
//       leftLabel: "Production Code",
//       leftValue: header.productionCode,
//       rightLabel: "Customer Name",
//       rightValue: header.customerName,
//     },
//     {
//       leftLabel: "ERP Code",
//       leftValue: header.erpCode,
//       rightLabel: "Product Spec No.",
//       rightValue: header.productSpecNo,
//     },
//     {
//       leftLabel: "Part No.",
//       leftValue: header.partNo,
//       rightLabel: "Datasheet No.",
//       rightValue: header.datasheetNo,
//     },
//     {
//       leftLabel: "Drawing No.",
//       leftValue: header.drawingNo,
//       rightLabel: "Shim No.",
//       rightValue: header.shimNo,
//     },
//     {
//       leftLabel: "Compact No.",
//       leftValue: header.compactNo,
//       rightLabel: "Pcs. / Set",
//       rightValue: header.pcsPerSet,
//     },
//     {
//       leftLabel: "Sales Code",
//       leftValue: header.salesCode,
//       rightLabel: "Created By",
//       rightValue: header.createdBy,
//     },
//     {
//       leftLabel: "Total Weight (kg)",
//       leftValue:
//         header.totalWeight !== undefined &&
//         header.totalWeight !== null &&
//         header.totalWeight !== ""
//           ? formatNumber(header.totalWeight, 3)
//           : "-",
//       rightLabel: "Created At",
//       rightValue: header.createdAt,
//     },
//     {
//       leftLabel: "Product Status",
//       leftValue: header.productStatus,
//       rightLabel: "Status",
//       rightValue: header.status,
//     },
//     {
//       leftLabel: "Certificate",
//       leftValue: header.certificate,
//       rightLabel: "Remark",
//       rightValue: header.remark,
//     },
//   ];

//   return (
//     <div className="bom-print-wrapper">
//       <style>{REPORT_STYLES}</style>

//       {showToolbar && (
//         <div className="bom-toolbar no-print">
//           <span className="bom-toolbar-info">
//             A4 Print Preview — Automatically paginates onto new A4 pages if content exceeds 1 page
//           </span>
//           <button type="button" className="bom-print-btn" onClick={handlePrint}>
//             Print / Save A4 PDF
//           </button>
//         </div>
//       )}

//       <div ref={sheetRef} className="bom-a4-sheet">
//         {/* TOP HEADER BANNER */}
//         <table className="bom-header-table">
//           <tbody>
//             <tr>
//               <td style={{ width: "24%" }}>
//                 {header.logoUrl ? (
//                   <img
//                     src={header.logoUrl}
//                     alt="Compact Brakes"
//                     className="bom-logo-img"
//                   />
//                 ) : (
//                   <CompactBrakesLogo />
//                 )}
//               </td>
//               <td style={{ width: "52%" }}>
//                 <div className="bom-title">BILL OF MATERIAL (BOM) DISC BRAKE</div>
//                 <div className="bom-subtitle">
//                   Production & Engineering Master Specification Report
//                 </div>
//               </td>
//               <td style={{ width: "24%" }}>
//                 <table className="bom-doc-ctrl">
//                   <tbody>
//                     <tr>
//                       <td className="lbl">Doc No.</td>
//                       <td className="val">{displayValue(header.docNo)}</td>
//                     </tr>
//                     <tr>
//                       <td className="lbl">Revision</td>
//                       <td className="val">{displayValue(header.revision)}</td>
//                     </tr>
//                   </tbody>
//                 </table>
//               </td>
//             </tr>
//           </tbody>
//         </table>
//         <div className="bom-accent-bar" />

//         {/* PRODUCT & DOCUMENT METADATA */}
//         <table className="bom-meta-table">
//           <tbody>
//             {metadataRows.map((row, idx) => (
//               <tr key={idx}>
//                 <td className="lbl">{row.leftLabel}</td>
//                 <td className="val">{displayValue(row.leftValue)}</td>
//                 <td className="lbl">{row.rightLabel}</td>
//                 <td className="val">{displayValue(row.rightValue)}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>

//         {/* 1. BILL OF SPECIFICATION (Object) */}
//         <table className="bom-section-table bom-spec-table">
//           <colgroup>
//             <col style={{ width: "20%" }} />
//             <col style={{ width: "20%" }} />
//             <col style={{ width: "20%" }} />
//             <col style={{ width: "20%" }} />
//             <col style={{ width: "20%" }} />
//           </colgroup>
//           <thead>
//             <tr className="bom-section-banner">
//               <th colSpan={5}>1. BILL OF SPECIFICATION</th>
//             </tr>
//             <tr className="bom-col-headers">
//               {specColumns.map((col) => (
//                 <th key={col.label} className="tc">
//                   {col.label}
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             <tr>
//               {specColumns.map((col) => {
//                 const badgeClass = getSpecBadgeClass(col.value);
//                 return (
//                   <td key={col.label} className="tc">
//                     {badgeClass ? (
//                       <span className={badgeClass}>{displayValue(col.value)}</span>
//                     ) : (
//                       "-"
//                     )}
//                   </td>
//                 );
//               })}
//             </tr>
//           </tbody>
//         </table>

//         {/* 2. BILL OF MATERIALS (BOM LIST) (Array of Objects) */}
//         <table className="bom-section-table bom-data-table">
//           <colgroup>
//             <col style={{ width: "6%" }} />
//             <col style={{ width: "22%" }} />
//             <col style={{ width: "16%" }} />
//             <col style={{ width: "44%" }} />
//             <col style={{ width: "12%" }} />
//           </colgroup>
//           <thead>
//             <tr className="bom-section-banner">
//               <th colSpan={5}>2. BILL OF MATERIALS (BOM LIST)</th>
//             </tr>
//             <tr className="bom-col-headers">
//               <th className="tc">Item #</th>
//               <th className="tl">ERP Code</th>
//               <th className="tl">Component ID</th>
//               <th className="tl">Material / Component Description</th>
//               <th className="tr">Quantity</th>
//             </tr>
//           </thead>
//           <tbody>
//             {bomList.length > 0 ? (
//               bomList.map((item, idx) => {
//                 const itemNo = item.itemNo ?? idx + 1;
//                 const erpCode = item.erpCode ?? item.erp_code;
//                 const componentId = item.componentId ?? item.component_id;
//                 const description =
//                   item.description ?? item.erpName ?? item.erp_name;
//                 const quantity = item.quantity ?? item.qty;

//                 return (
//                   <tr key={`${erpCode}-${componentId}-${idx}`}>
//                     <td className="tc muted">{itemNo}</td>
//                     <td className="tl mono nowrap">{displayValue(erpCode)}</td>
//                     <td className="tl bold">{displayValue(componentId)}</td>
//                     <td className="tl">{displayValue(description)}</td>
//                     <td className="tr bold nowrap">{formatNumber(quantity, 4)}</td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan={5} className="tc muted">
//                   No BOM items available
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* 3. REVISION & APPROVAL HISTORY (Array of Objects) */}
//         <table className="bom-section-table bom-data-table" style={{ marginBottom: 0 }}>
//           <colgroup>
//             <col style={{ width: "6%" }} />
//             <col style={{ width: "22%" }} />
//             <col style={{ width: "20%" }} />
//             <col style={{ width: "24%" }} />
//             <col style={{ width: "28%" }} />
//           </colgroup>
//           <thead>
//             <tr className="bom-section-banner">
//               <th colSpan={5}>3. REVISION & APPROVAL HISTORY</th>
//             </tr>
//             <tr className="bom-col-headers">
//               <th className="tc">Rev #</th>
//               <th className="tl">Field Changed</th>
//               <th className="tl">Previous Value</th>
//               <th className="tl">New Value</th>
//               <th className="tl">Updated By / Timestamp</th>
//             </tr>
//           </thead>
//           <tbody>
//             {revisionHistory.length > 0 ? (
//               revisionHistory.map((rev, idx) => {
//                 const revNo = rev.revNo ?? rev.rev_no ?? idx + 1;
//                 const fieldChanged =
//                   rev.fieldChanged ?? rev.column ?? rev.field_changed;
//                 const previousValue =
//                   rev.previousValue ?? rev.oldValue ?? rev.old_value;
//                 const newValue = rev.newValue ?? rev.new_value;
//                 const updatedBy = rev.updatedBy ?? rev.updated_by;
//                 const timestamp =
//                   rev.timestamp ?? rev.updatedAt ?? rev.updated_at;
//                 const badgeClass = getRevisionBadgeClass(newValue);

//                 return (
//                   <tr key={`${revNo}-${idx}`}>
//                     <td className="tc muted">{revNo}</td>
//                     <td className="tl bold">{displayValue(fieldChanged)}</td>
//                     <td className="tl muted">{displayValue(previousValue)}</td>
//                     <td className="tl">
//                       {badgeClass ? (
//                         <span className={badgeClass}>{displayValue(newValue)}</span>
//                       ) : (
//                         displayValue(newValue)
//                       )}
//                     </td>
//                     <td className="tl muted">
//                       <span>{displayValue(updatedBy)}</span>
//                       {timestamp && <span className="bom-ts-sub">{timestamp}</span>}
//                     </td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan={5} className="tc muted">
//                   No revision history available
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// });

// export default BomPrintReport;



import React, { forwardRef, useImperativeHandle, useRef } from "react";

const formatNumber = (value, decimals = 4) => {
  if (value === null || value === undefined || value === "") return "-";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const displayValue = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "-";
  }
  return String(value);
};

const getSpecBadgeClass = (value) => {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (normalized === "YES") return "bom-pill bom-pill-green";
  if (normalized === "NO") return "bom-pill bom-pill-gray";
  if (normalized === "RED") return "bom-pill bom-pill-red";
  if (normalized) return "bom-spec-text";
  return "";
};

const getRevisionBadgeClass = (value) => {
  const normalized = String(value ?? "").trim();
  if (normalized === "Approve" || normalized === "พร้อมจำหน่าย") {
    return "bom-pill bom-pill-green";
  }
  if (normalized === "Wait") {
    return "bom-pill bom-pill-gray";
  }
  return "";
};

const REPORT_STYLES = `
  @page {
    size: A4 portrait;
    margin: 10mm;
  }

  .bom-print-wrapper {
    background-color: #E2E8F0;
    padding: 16px;
    box-sizing: border-box;
    font-family: 'Noto Sans', 'Noto Sans Thai', 'Calibri', 'Segoe UI', sans-serif;
    color: #0F172A;
  }

  .bom-print-wrapper *,
  .bom-print-wrapper *::before,
  .bom-print-wrapper *::after {
    box-sizing: border-box;
  }

  .bom-toolbar {
    max-width: 210mm;
    margin: 0 auto 12px auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #FFFFFF;
    padding: 10px 16px;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  }

  .bom-toolbar-info {
    font-size: 13px;
    color: #475569;
  }

  .bom-print-btn {
    background-color: #1B365D;
    color: #FFFFFF;
    border: none;
    border-radius: 5px;
    padding: 8px 18px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  .bom-print-btn:hover {
    background-color: #132744;
  }

  .bom-a4-sheet {
    width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
    padding: 10mm;
    background: #FFFFFF;
    box-shadow: 0 6px 24px rgba(15, 23, 42, 0.14);
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .bom-header-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 4px;
  }

  .bom-header-table td {
    vertical-align: middle;
    padding: 0;
  }

  .bom-logo-img {
    height: 34px;
    width: auto;
    display: block;
  }

  .bom-title {
    text-align: center;
    font-size: 13pt;
    font-weight: 700;
    color: #1B365D;
    letter-spacing: 0.3px;
    line-height: 1.2;
  }

  .bom-subtitle {
    text-align: center;
    font-size: 7pt;
    font-style: italic;
    color: #64748B;
    margin-top: 2px;
  }

  .bom-doc-ctrl {
    width: 155px;
    border-collapse: collapse;
    margin-left: auto;
  }

  .bom-doc-ctrl td {
    border: 1px solid #CBD5E1;
    padding: 2.5px 6px;
    font-size: 7.2pt;
  }

  .bom-doc-ctrl td.lbl {
    background-color: #F1F5F9;
    font-weight: 700;
    color: #1B365D;
    width: 56px;
    text-align: right;
  }

  .bom-doc-ctrl td.val {
    font-weight: 700;
    text-align: center;
    color: #0F172A;
  }

  .bom-accent-bar {
    height: 3px;
    background-color: #F37021;
    margin-bottom: 7px;
  }

  .bom-meta-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
    table-layout: fixed;
  }

  .bom-meta-table td {
    border: 1px solid #CBD5E1;
    padding: 2.5px 6px;
    font-size: 7.2pt;
    word-break: break-word;
  }

  .bom-meta-table td.lbl {
    background-color: #F1F5F9;
    font-weight: 700;
    color: #1B365D;
    width: 16%;
  }

  .bom-meta-table td.val {
    background-color: #FFFFFF;
    color: #0F172A;
    width: 34%;
  }

  .bom-section-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
    table-layout: fixed;
  }

  .bom-section-table thead {
    display: table-header-group;
  }

  .bom-section-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .bom-section-banner th {
    background-color: #1B365D;
    color: #FFFFFF;
    font-weight: 700;
    font-size: 7.8pt;
    padding: 4px 8px;
    text-align: left;
    letter-spacing: 0.3px;
    border: 1px solid #1B365D;
  }

  .bom-col-headers th {
    background-color: #D9E2EC;
    color: #1B365D;
    font-weight: 700;
    border: 1px solid #CBD5E1;
    border-top: 1.5px solid #1B365D;
    border-bottom: 1.5px solid #1B365D;
    padding: 3px 5px;
    font-size: 7.1pt;
  }

  .bom-spec-table td {
    border: 1px solid #CBD5E1;
    border-bottom: 1.5px solid #1B365D;
    padding: 4px 6px;
    text-align: center;
    font-size: 7.6pt;
    background-color: #FFFFFF;
  }

  .bom-spec-text {
    font-weight: 700;
    color: #1B365D;
  }

  .bom-data-table td {
    border: 1px solid #E2E8F0;
    padding: 2.5px 5px;
    font-size: 7pt;
    vertical-align: middle;
    word-wrap: break-word;
  }

  .bom-data-table tbody tr:nth-child(even) td {
    background-color: #F8FAFC;
  }

  .bom-data-table tbody tr:last-child td {
    border-bottom: 1.5px solid #1B365D;
  }

  .bom-pill {
    display: inline-block;
    padding: 1px 8px;
    border-radius: 3px;
    font-weight: 700;
    font-size: 7pt;
    line-height: 1.3;
  }

  .bom-pill-green {
    background-color: #E6F4EA;
    color: #137333;
  }

  .bom-pill-gray {
    background-color: #F1F3F4;
    color: #5F6368;
  }

  .bom-pill-red {
    background-color: #FCE8E6;
    color: #C5221F;
  }

  .tl { text-align: left; }
  .tc { text-align: center; }
  .tr { text-align: right; }
  .bold { font-weight: 700; }
  .muted { color: #475569; }
  .nowrap { white-space: nowrap; }
  .mono { font-family: 'Consolas', 'Noto Sans', monospace; }

  .bom-ts-sub {
    display: block;
    font-size: 6.4pt;
    color: #64748B;
    margin-top: 1px;
  }

  @media print {
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #FFFFFF !important;
    }

    .no-print {
      display: none !important;
    }

    .bom-print-wrapper {
      background: #FFFFFF !important;
      padding: 0 !important;
      margin: 0 !important;
    }

    .bom-a4-sheet {
      width: 100% !important;
      min-height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
    }
  }
`;

function CompactBrakesLogo() {
  return (
    <svg
      width="148"
      height="38"
      viewBox="0 0 194 51"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Compact Brakes Logo"
      style={{ display: "block" }}
    >
      <path
        d="M34 3 C14 6, 3 21, 7 36 C11 47, 26 51, 43 45 C26 48, 15 41, 13 29 C11 18, 20 9, 34 8 Z"
        fill="#F37021"
      />
      <path
        d="M36 6 C52 6, 63 16, 62 29 C61 39, 51 45, 38 45 C48 42, 55 35, 55 26 C55 16, 47 9, 36 8 Z"
        fill="#0D4F9B"
      />
      <text
        x="70"
        y="27"
        fontFamily="Arial Black, Impact, sans-serif"
        fontWeight="900"
        fontSize="21"
        letterSpacing="1.2"
        fill="#0F172A"
      >
        COMPACT
      </text>
      <text
        x="71"
        y="43"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="12"
        letterSpacing="6.8"
        fill="#0F172A"
      >
        BRAKES
      </text>
    </svg>
  );
}

function printSheetInIsolatedIframe(sheetElement, documentTitle) {
  if (!sheetElement) return;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow.document;
  iframeDoc.open();
  iframeDoc.write(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${documentTitle || "BILL OF MATERIAL (BOM) DISC BRAKE"}</title>
    <style>
      ${REPORT_STYLES}
      html, body {
        margin: 0;
        padding: 0;
        background: #FFFFFF;
      }
      .bom-a4-sheet {
        width: 100%;
        min-height: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
    </style>
  </head>
  <body>
    ${sheetElement.outerHTML}
  </body>
</html>`);
  iframeDoc.close();

  const triggerPrint = () => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  setTimeout(triggerPrint, 250);
}

export const BomPrintReport = forwardRef(function BomPrintReport(
  {
    header = {},
    specification = {},
    bomList = [],
    wipList = [],
    revisionHistory = [],
    showToolbar = true,
  },
  ref
) {
  const sheetRef = useRef(null);

  const handlePrint = () => {
    const title = header.docNo
      ? `BOM_${header.docNo}`
      : "BILL_OF_MATERIAL_DISC_BRAKE";
    printSheetInIsolatedIframe(sheetRef.current, title);
  };

  useImperativeHandle(ref, () => ({
    print: handlePrint,
  }));

  const specColumns = [
    { label: "Scorching", value: specification.scorching },
    { label: "Slot", value: specification.slot },
    { label: "Chamfer", value: specification.chamfer },
    { label: "Coating", value: specification.coating },
    { label: "พ่นสี", value: specification.colorSpray },
  ];

  const metadataRows = [
    {
      leftLabel: "Production Code",
      leftValue: header.productionCode,
      rightLabel: "Customer Name",
      rightValue: header.customerName,
    },
    {
      leftLabel: "ERP Code",
      leftValue: header.erpCode,
      rightLabel: "Product Spec No.",
      rightValue: header.productSpecNo,
    },
    {
      leftLabel: "Part No.",
      leftValue: header.partNo,
      rightLabel: "Datasheet No.",
      rightValue: header.datasheetNo,
    },
    {
      leftLabel: "Drawing No.",
      leftValue: header.drawingNo,
      rightLabel: "Shim No.",
      rightValue: header.shimNo,
    },
    {
      leftLabel: "Compact No.",
      leftValue: header.compactNo,
      rightLabel: "Pcs. / Set",
      rightValue: header.pcsPerSet,
    },
    {
      leftLabel: "Sales Code",
      leftValue: header.salesCode,
      rightLabel: "Created By",
      rightValue: header.createdBy,
    },
    {
      leftLabel: "Total Weight (kg)",
      leftValue:
        header.totalWeight !== undefined &&
        header.totalWeight !== null &&
        header.totalWeight !== ""
          ? formatNumber(header.totalWeight, 3)
          : "-",
      rightLabel: "Created At",
      rightValue: header.createdAt,
    },
    {
      leftLabel: "Product Status",
      leftValue: header.productStatus,
      rightLabel: "Status",
      rightValue: header.status,
    },
    {
      leftLabel: "Certificate",
      leftValue: header.certificate,
      rightLabel: "Remark",
      rightValue: header.remark,
    },
  ];

  return (
    <div className="bom-print-wrapper">
      <style>{REPORT_STYLES}</style>

      {showToolbar && (
        <div className="bom-toolbar no-print">
          <span className="bom-toolbar-info">
            A4 Print Preview — Automatically paginates onto new A4 pages if content exceeds 1 page
          </span>
          <button type="button" className="bom-print-btn" onClick={handlePrint}>
            Print / Save A4 PDF
          </button>
        </div>
      )}

      <div ref={sheetRef} className="bom-a4-sheet">
        {/* TOP HEADER BANNER */}
        <table className="bom-header-table">
          <tbody>
            <tr>
              <td style={{ width: "24%" }}>
                {header.logoUrl ? (
                  <img
                    src={header.logoUrl}
                    alt="Compact Brakes"
                    className="bom-logo-img"
                  />
                ) : (
                  <CompactBrakesLogo />
                )}
              </td>
              <td style={{ width: "52%" }}>
                <div className="bom-title">BILL OF MATERIAL (BOM) DISC BRAKE</div>
                <div className="bom-subtitle">
                  Production & Engineering Master Specification Report
                </div>
              </td>
              <td style={{ width: "24%" }}>
                <table className="bom-doc-ctrl">
                  <tbody>
                    <tr>
                      <td className="lbl">Ref.</td>
                      <td className="val">XXXX-XXXX</td>
                    </tr>
                    <tr>
                      <td className="lbl">Doc No.</td>
                      <td className="val">{displayValue(header.docNo)}</td>
                    </tr>
                    <tr>
                      <td className="lbl">Revision</td>
                      <td className="val">{displayValue(header.revision)}</td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
        <div className="bom-accent-bar" />

        {/* PRODUCT & DOCUMENT METADATA */}
        <table className="bom-meta-table">
          <tbody>
            {metadataRows.map((row, idx) => (
              <tr key={idx}>
                <td className="lbl">{row.leftLabel}</td>
                <td className="val">{displayValue(row.leftValue)}</td>
                <td className="lbl">{row.rightLabel}</td>
                <td className="val">{displayValue(row.rightValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 1. BILL OF SPECIFICATION (Object) */}
        <table className="bom-section-table bom-spec-table">
          <colgroup>
            <col style={{ width: "20%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "20%" }} />
          </colgroup>
          <thead>
            <tr className="bom-section-banner">
              <th colSpan={5}>1. BILL OF SPECIFICATION</th>
            </tr>
            <tr className="bom-col-headers">
              {specColumns.map((col) => (
                <th key={col.label} className="tc">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {specColumns.map((col) => {
                const badgeClass = getSpecBadgeClass(col.value);
                return (
                  <td key={col.label} className="tc">
                    {badgeClass ? (
                      <span className={badgeClass}>{displayValue(col.value)}</span>
                    ) : (
                      "-"
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>

        {/* 2. BILL OF MATERIALS (BOM LIST) (Array of Objects) */}
        <table className="bom-section-table bom-data-table">
          <colgroup>
            <col style={{ width: "6%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "44%" }} />
            <col style={{ width: "12%" }} />
          </colgroup>
          <thead>
            <tr className="bom-section-banner">
              <th colSpan={5}>2. BILL OF MATERIALS (BOM LIST)</th>
            </tr>
            <tr className="bom-col-headers">
              <th className="tc">Item #</th>
              <th className="tl">ERP Code</th>
              <th className="tl">Component ID</th>
              <th className="tl">Material / Component Description</th>
              <th className="tr">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {bomList.length > 0 ? (
              bomList.map((item, idx) => {
                const itemNo = item.itemNo ?? idx + 1;
                const erpCode = item.erpCode ?? item.erp_code;
                const componentId = item.componentId ?? item.component_id;
                const description =
                  item.description ?? item.erpName ?? item.erp_name;
                const quantity = item.quantity ?? item.qty;

                return (
                  <tr key={`${erpCode}-${componentId}-${idx}`}>
                    <td className="tc muted">{itemNo}</td>
                    <td className="tl mono nowrap">{displayValue(erpCode)}</td>
                    <td className="tl bold">{displayValue(componentId)}</td>
                    <td className="tl">{displayValue(description)}</td>
                    <td className="tr bold nowrap">{formatNumber(quantity, 2)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="tc muted">
                  No BOM items available
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 3. WORK IN PROCESS (WIP) (Array of Objects) */}
        <table className="bom-section-table bom-data-table">
          <colgroup>
            <col style={{ width: "6%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "44%" }} />
            <col style={{ width: "12%" }} />
          </colgroup>
          <thead>
            <tr className="bom-section-banner">
              <th colSpan={5}>3. WORK IN PROCESS (WIP)</th>
            </tr>
            <tr className="bom-col-headers">
              <th className="tc">Item #</th>
              <th className="tl">ERP Code</th>
              <th className="tl">WIP ID</th>
              <th className="tl">WIP / Process Description</th>
              <th className="tr">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {wipList.length > 0 ? (
              wipList.map((item, idx) => {
                const itemNo = item.itemNo ?? item.item_no ?? idx + 1;
                const erpCode = item.erpCode ?? item.erp_code;
                const wipId =
                  item.wipId ??
                  item.wip_id ??
                  item.componentId ??
                  item.component_id;
                const description =
                  item.description ??
                  item.wipName ??
                  item.wip_name ??
                  item.erpName ??
                  item.erp_name;
                const quantity = item.quantity ?? item.qty;

                return (
                  <tr key={`wip-${erpCode}-${wipId}-${idx}`}>
                    <td className="tc muted">{itemNo}</td>
                    <td className="tl mono nowrap">{displayValue(erpCode)}</td>
                    <td className="tl bold">{displayValue(wipId)}</td>
                    <td className="tl">{displayValue(description)}</td>
                    <td className="tr bold nowrap">{formatNumber(quantity, 2)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="tc muted">
                  No WIP items available
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 4. REVISION & APPROVAL HISTORY (Array of Objects) */}
        <table className="bom-section-table bom-data-table" style={{ marginBottom: 0 }}>
          <colgroup>
            <col style={{ width: "6%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "24%" }} />
            <col style={{ width: "28%" }} />
          </colgroup>
          <thead>
            <tr className="bom-section-banner">
              <th colSpan={5}>4. REVISION & APPROVAL HISTORY</th>
            </tr>
            <tr className="bom-col-headers">
              <th className="tc">Rev #</th>
              <th className="tl">Field Changed</th>
              <th className="tl">Previous Value</th>
              <th className="tl">New Value</th>
              <th className="tl">Updated By / Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {revisionHistory.length > 0 ? (
              revisionHistory.map((rev, idx) => {
                const revNo = rev.revNo ?? rev.rev_no ?? idx + 1;
                const fieldChanged =
                  rev.fieldChanged ?? rev.column ?? rev.field_changed;
                const previousValue =
                  rev.previousValue ?? rev.oldValue ?? rev.old_value;
                const newValue = rev.newValue ?? rev.new_value;
                const updatedBy = rev.updatedBy ?? rev.updated_by;
                const timestamp =
                  rev.timestamp ?? rev.updatedAt ?? rev.updated_at;
                const badgeClass = getRevisionBadgeClass(newValue);

                return (
                  <tr key={`${revNo}-${idx}`}>
                    <td className="tc muted">{revNo}</td>
                    <td className="tl bold">{displayValue(fieldChanged)}</td>
                    <td className="tl muted">{displayValue(previousValue)}</td>
                    <td className="tl">
                      {badgeClass ? (
                        <span className={badgeClass}>{displayValue(newValue)}</span>
                      ) : (
                        displayValue(newValue)
                      )}
                    </td>
                    <td className="tl muted">
                      <span>{displayValue(updatedBy)}</span>
                      {timestamp && <span className="bom-ts-sub">{timestamp}</span>}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="tc muted">
                  No revision history available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});

export default BomPrintReport;