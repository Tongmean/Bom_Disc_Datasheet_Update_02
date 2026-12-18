import React from "react";
import PackingStandardPrint from "./PackingStandardPrint";

// =========================================================
// RAW DATA SEPARATED INTO 3 PARTS
// =========================================================

// 1. Header & Document Metadata
const headerData = {
  docNo: "100",
  revision: "1",
  partNo: "100",
  approvalStatus: "Approve",
  productLine: "Disc Brake",
  unitWeight: "1.5",
  createdDate: "2020-10-10",
  createdBy: "pmo_cpi02@asiacompact.com",
  logoUrl: "https://www.compact-brake.com/images/LOGO_COMPACT-03%207.png",
};

// 2. Detail List — Inner Box Components (Array of Objects)
const componentListData = [
  { codeBox: "MC", size: 220, qty: 1, remarks: "" },
  { codeBox: "MCJ", size: 220, qty: 1, remarks: "" },
  { codeBox: "MCK", size: 220, qty: 1, remarks: "" },
  { codeBox: "KJJ", size: 220, qty: 1, remarks: "" },
  { codeBox: "DEX", size: 220, qty: 1, remarks: "" },
  { codeBox: "DCC", size: 220, qty: 1, remarks: "" },
  { codeBox: "MDX", size: 220, qty: 1, remarks: "" },
  { codeBox: "MCJ", size: 220, qty: 1, remarks: "" },
  { codeBox: "MCK", size: 220, qty: 1, remarks: "" },
  { codeBox: "KJJ", size: 220, qty: 1, remarks: "" },
  { codeBox: "DEX", size: 220, qty: 1, remarks: "" },
  { codeBox: "DCC", size: 220, qty: 1, remarks: "" },
  { codeBox: "MDX", size: 220, qty: 1, remarks: "" },
  { codeBox: "DLL", size: 220, qty: 1, remarks: "" },
  { codeBox: "DEX", size: 220, qty: 1, remarks: "" },
  { codeBox: "DCC", size: 220, qty: 1, remarks: "" },
  { codeBox: "MDX", size: 220, qty: 1, remarks: "" },
  { codeBox: "DLL", size: 220, qty: 1, remarks: "" },
];

// 3. Revision & Approval History
const revisionData = [
  {
    fieldChanged: "Check Status",
    previousValue: "Wait",
    newValue: "Approve",
    updatedBy: "pmo_cpi02@asiacompact.com",
    timestamp: "2026-08-05 10:22:23",
  },
  {
    fieldChanged: "Check Status",
    previousValue: "Wait",
    newValue: "Approve",
    updatedBy: "pmo_cpi02@asiacompact.com",
    timestamp: "2026-08-05 10:22:23",
  },
  {
    fieldChanged: "Check Status",
    previousValue: "Wait",
    newValue: "Approve",
    updatedBy: "pmo_cpi02@asiacompact.com",
    timestamp: "2026-08-05 10:22:23",
  },
];

// =========================================================
// MAIN COMPONENT
// =========================================================
export default function Mainprint() {
  return (
    <PackingStandardPrint
      header={headerData}
      components={componentListData}
      revisions={revisionData}
    />
  );
}