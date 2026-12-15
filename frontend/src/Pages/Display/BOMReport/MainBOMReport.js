import {BomPrintReport} from "./BomPrintReport";
import { useNavigate, useParams } from 'react-router-dom';
import { fetchDisplayhomereport } from '../../../Ultility/Displayapi';
import React, { useState, useEffect, useContext } from 'react';
import { Select, Button, Spin } from 'antd'; // Import Ant Design components
export default function MainBOMReport() {
  const { id } = useParams();
  console.log("id", id)
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rowData, setRowData] = useState({});

    const load = async () => {
      try {
        const Data = (await fetchDisplayhomereport(id)).data;
        console.log('Data',Data)
  
        setRowData(Data);
        

        console.log("rowData", rowData)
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
  // 1. Header Object
  // const headerData = {
  //   docNo: "BOM-2026-0561",
  //   revision: "Rev.13",
  //   productionCode: "LENS0297-GTX-N-561MCS",
  //   erpCode: "1R08001",
  //   partNo: "BP561",
  //   drawingNo: "DWG-561-01",
  //   compactNo: "561",
  //   salesCode: "GTX-561",
  //   totalWeight: 1.645,
  //   productStatus: "พร้อมจำหน่าย",
  //   customerName: "LENSO",
  //   productSpecNo: "SPEC-561",
  //   datasheetNo: "DS-561",
  //   shimNo: "SP561 / SP562",
  //   pcsPerSet: "4 Pcs./Set",
  //   createdBy: "ornnicha@compact-brake.com",
  //   createdAt: "2026-11-19 09:59:25",
  //   status: "Approve",
  //   remark: "remark",
  //   certificate: "certificate",
  // };


  // 2. Bill of Specification Object
  // const specificationData = {
  //   scorching: "YES",
  //   slot: "I",
  //   chamfer: "YES",
  //   coating: "NO",
  //   colorSpray: "RED",
  // };

  // 3. Bill of Materials (BOM List) Object Array
  // const bomListData = [
  //   { itemNo: 1, erpCode: "R220201-00561-0002", componentId: "BP1", description: "BACKING PLATE BP561-O", quantity: 2.002002002 },
  //   { itemNo: 2, erpCode: "R220201-00561-0001", componentId: "BP2", description: "BACKING PLATE BP561-I", quantity: 1.001001001 },
  //   { itemNo: 3, erpCode: "R220201-00561-0001", componentId: "BP3", description: "BACKING PLATE BP561-I", quantity: 1.001001001 },
  //   { itemNo: 4, erpCode: "R220401-00561-0010", componentId: "WD1", description: "WEAR SENSOR DISCPAD WD561", quantity: 2 },
  //   { itemNo: 5, erpCode: "R220401-00561-0020", componentId: "WD2", description: "FITTING CLIP FC 561", quantity: 8 },
  //   { itemNo: 6, erpCode: "R210415-00561-0101", componentId: "SP2", description: "SHIM PLATE SP561-I (MG)", quantity: 2 },
  //   { itemNo: 7, erpCode: "R210415-00562-0100", componentId: "SP1", description: "SHIM PLATE SP562 (MG)", quantity: 2 },
  //   { itemNo: 8, erpCode: "P210601-00018", componentId: "Attach_Paper1", description: "ใบแนบดิสเบรก LENSO 18x21 cm. พิมพ์ 2 หน้ากระดาษปอนด์ 80 แกรม", quantity: 1 },
  //   { itemNo: 9, erpCode: "P610303-00034", componentId: "Sticker1", description: "สติ๊กเกอร์บาร์โค้ด BLANK SEMI-GLOSS ขนาด 50 x 50 mm.", quantity: 1 },
  //   { itemNo: 10, erpCode: "P610303-00036", componentId: "Sticker2", description: "สติ๊กเกอร์บาร์โค้ด BLANK SEMI-GLOSS ขนาด 100 x 50 mm. (2000 ดวง/ม้วน)", quantity: 1 },
  //   { itemNo: 11, erpCode: "P210219-01003", componentId: "Display_Box1", description: "กล่องดิสเบรก GTX-03", quantity: 1 },
  //   { itemNo: 12, erpCode: "P210102-00500", componentId: "OUTER1", description: "กล่องเอาเตอร์ DO-5", quantity: 0.125 },
  //   { itemNo: 13, erpCode: "P610505-00001", componentId: "Corner_Paper1", description: "กระดาษฉาก KA 40x4x960", quantity: 0.00806451612903225 },
  //   { itemNo: 14, erpCode: "P610505-00004", componentId: "Corner_Paper2", description: "กระดาษฉาก KA 40x4x50", quantity: 0.0161290322580645 },
  //   { itemNo: 15, erpCode: "P610502-00001", componentId: "Palete1", description: "พาเลทไม้ 1100x1100x150 มม. 2 ด้าน อบ+อาบน้ำยา", quantity: 0.00201612903225806 },
  //   { itemNo: 16, erpCode: "297", componentId: "D-1", description: "จำนวน X:2--Weight X1:139", quantity: 278 },
  //   { itemNo: 17, erpCode: "297", componentId: "D-2", description: "จำนวน X:2--Weight X1:139", quantity: 278 },
  // ];

  // 4. Revision & Approval History Object Array
  // const revisionHistoryData = [
  //   { revNo: 1, fieldChanged: "Check Status", previousValue: "Wait", newValue: "Approve", updatedBy: "pmo_cpi02@asiacompact.com", timestamp: "2026-08-05 10:22:23" },
  //   { revNo: 2, fieldChanged: "เบอร์", previousValue: "-", newValue: "561", updatedBy: "superadmin@compact.com", timestamp: "2026-08-28 15:50:57" },
  //   { revNo: 3, fieldChanged: "Remark", previousValue: "-", newValue: "-", updatedBy: "superadmin@compact.com", timestamp: "2026-08-28 15:50:57" },
  //   { revNo: 4, fieldChanged: "Production_Code", previousValue: "-", newValue: "1R08001[E]", updatedBy: "superadmin@compact.com", timestamp: "2026-08-28 15:50:57" },
  //   { revNo: 5, fieldChanged: "Status", previousValue: "ประเมินราคา", newValue: "ประเมินราคา", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-09-15 13:36:34" },
  //   { revNo: 6, fieldChanged: "Production_Code", previousValue: "1R08001[E]", newValue: "LENS0297-GTX-N-561MCS", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-09-15 13:36:34" },
  //   { revNo: 7, fieldChanged: "Status", previousValue: "ประเมินราคา", newValue: "ประเมินราคา", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-09-15 13:43:54" },
  //   { revNo: 8, fieldChanged: "รหัส ERP (Code_Fg)", previousValue: "1R08001[E]", newValue: "1R08001", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-09-18 09:31:22" },
  //   { revNo: 9, fieldChanged: "Status", previousValue: "ประเมินราคา", newValue: "พร้อมจำหน่าย", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-09-18 09:31:22" },
  //   { revNo: 10, fieldChanged: "รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มเติมมา", previousValue: "-", newValue: "Honeycomb-Paper(0.5x100m)", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-09 15:04:06" },
  //   { revNo: 11, fieldChanged: "Check Status", previousValue: "Approve", newValue: "Wait", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-09 15:14:38" },
  //   { revNo: 12, fieldChanged: "Check Status", previousValue: "Wait", newValue: "Approve", updatedBy: "pmo_cpi05@asiacompact.com", timestamp: "2026-11-09 16:55:29" },
  //   { revNo: 13, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 205, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 13, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 205, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 13, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 205, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 13, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  //   { revNo: 205, fieldChanged: "น้ำหนักรวม", previousValue: "-", newValue: "1.645", updatedBy: "ornnicha@compact-brake.com", timestamp: "2026-11-19 09:59:25" },
  // ];
  const simulatedWipListData = [
    {
      itemNo: 1,
      erpCode: "W220201-00561-0001",
      wipId: "WIP-PRESS",
      description: "ขึ้นรูปอัดร้อนผ้าเบรก (Hot Pressing / Molding) BP561",
      quantity: 4,
    },
    {
      itemNo: 2,
      erpCode: "W220201-00561-0002",
      wipId: "WIP-CURE",
      description: "อบความร้อนปรับโครงสร้างเนื้อผ้าเบรก (Heat Curing / Baking)",
      quantity: 4,
    },
    {
      itemNo: 3,
      erpCode: "W220201-00561-0003",
      wipId: "WIP-GRIND",
      description: "เจียรหน้าผ้าเบรก เซาะร่อง I และลบมุม (Surface Grinding, Slotting & Chamfering)",
      quantity: 4,
    },
    {
      itemNo: 4,
      erpCode: "W220201-00561-0004",
      wipId: "WIP-SCORCH",
      description: "เผาผิวหน้าผ้าเบรก (Scorching Treatment)",
      quantity: 4,
    },
    {
      itemNo: 5,
      erpCode: "W220201-00561-0005",
      wipId: "WIP-SPRAY",
      description: "พ่นสีแดงกันสนิมแผ่นเหล็กหลัง (Red Color Spray Coating)",
      quantity: 4,
    },
    {
      itemNo: 6,
      erpCode: "W220201-00561-0006",
      wipId: "WIP-ASSY",
      description: "ประกอบแผ่นชิม SP561/SP562 และ Wear Sensor (Sub-Assembly & Marking)",
      quantity: 1,
    },
  ];
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }
  return (
    <BomPrintReport
      header={rowData.headerData}
      specification={rowData.specificationData}
      bomList={rowData.bomListData}
      revisionHistory={rowData.revisionHistoryData}
      wipList={rowData.wipListData ?? simulatedWipListData}
      // loading = {loading}
    />
  );
}