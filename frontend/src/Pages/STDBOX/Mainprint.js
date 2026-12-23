import React, { useState, useEffect } from "react";
import PackingStandardPrint from "./PackingStandardPrint";
import { fetchstdboxBypartno } from '../../Ultility/Displayapi';
import { Select, Button, Spin } from 'antd'; // Import Ant Design components
import { useNavigate, useParams } from 'react-router-dom';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [Row, setRowData] = useState({});
  const { id } = useParams();
  const load = async () => {
    try {
      const Data = (await fetchstdboxBypartno(id)).data;
      console.log('Data',Data)

      // setRowData(Data);
   
      setRowData(Data)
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
    <PackingStandardPrint
      header={Row.headerData}
      components={Row.componentListData}
      revisions={Row.revisionData}
    />
  );
}