// import React, { useState, useEffect, useRef } from 'react';
// import * as XLSX from 'xlsx';
// import { Table, Button, Input, Popconfirm, message, Spin, Space } from 'antd';
// // import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import { fetchBoms } from '../../Ultility/Bomapi';
// import { Upload, Typography } from 'antd';
// import { UploadOutlined } from '@ant-design/icons';
// import { createmultipleBom } from '../../Ultility/Bomapi';

// const columnSchema = [
//    { headerName: 'Production_Code', field: 'Production_Code' },
//   { headerName: 'รหัส ERP (Code_Fg)', field: 'Code_Fg' },
//   { headerName: 'เบอร์', field: 'Num' },
//   { headerName: 'Part No.', field: 'Part_No' },
//   { headerName: 'Code การขาย', field: 'Sale_Code_Bom' },
//   { headerName: 'รหัสลูกค้า', field: 'Customer_Code' },
//   { headerName: 'ประเภทลูกค้า', field: 'Type_Customer' },
//   { headerName: 'ชื่อลูกค้า', field: 'Customer_Name' },
//   { headerName: 'วันเริ่มขาย', field: 'Start_Sale_Date' },
//   { headerName: 'วันยกเลิกขาย', field: 'End_Sale_Date' },
//   { headerName: 'Status', field: 'Status' },
//   { headerName: 'Drawing No.', field: 'Drawing_No' },
//   { headerName: 'Drawing No. (Specific Requirement)', field: 'Kit_Id' },
//   { headerName: 'การติด Shim', field: 'Shim_Attach' },
//   { headerName: 'Shim No', field: 'Shim_No' },
//   { headerName: 'Product Spec No.', field: 'Product_Spec_No' },
//   { headerName: 'Data Sheet No.', field: 'Data_Sheet_No' },
//   { headerName: 'เบอร์กล่อง', field: 'Display_Box_Id' },
//   { headerName: 'จำนวนกล่อง', field: 'Quantity_Display_Box' },
//   { headerName: 'ใส่ Outer', field: 'Outer_Package' },
//   { headerName: 'รหัส Outer', field: 'Outer_Id' },
//   { headerName: 'จำนวนชิ้น/ชุด', field: 'Pcs_Per_Set' },
//   { headerName: 'รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มเติมมา', field: 'Additional_Package_Id' },
//   { headerName: 'Ref Code_Fg', field: 'Ref_Code' },
//   { headerName: 'Emark Id', field: 'Emark_Id' },
//   { headerName: 'น้ำหนัก', field: 'Weight' },
// ];

// const columnNames = columnSchema.map(c => c.field);

// const BomExcelImport = () => {
//   const [data, setData] = useState([]);
//   const [duplicates, setDuplicates] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [existing, setExiting] = useState([]);
//   const fileInputRef = useRef(null);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const load = async () => {
//       try {
//         const Data = (await fetchBoms()).data;
//         // console.log('Mapped Code_Fg:', Data.map(item => item.Code_Fg));
//         setExiting(Data.map(item => item.Code_Fg));
//       } catch (err) {
//         console.log(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };
//     load();
//   }, []);

//   const handleFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const reader = new FileReader();
//     setLoading(true);

//     reader.onload = async (evt) => {
//       try {
//         const bstr = evt.target.result;
//         const wb = XLSX.read(bstr, { type: 'binary' });
//         const ws = wb.Sheets[wb.SheetNames[0]];
//         const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
//         rows.shift(); // remove header row

//         const mapped = rows.map((row, i) => {
//           const obj = { key: i };
//           columnNames.forEach((col, idx) => {
//             obj[col] = row[idx] !== undefined && row[idx] !== "" ? row[idx] : "-";
//           });
//           return obj;
//         });

//         console.log('mapped', mapped);
//         setData(mapped);
//         await checkDuplicates(mapped.map(d => d.Code_Fg));
//       } catch (err) {
//         message.error("Failed to parse Excel");
//       } finally {
//         setLoading(false);
//       }
//     };

//     reader.readAsBinaryString(file);
//   };

//   const checkDuplicates = async (codeFgList) => {
//     const found = codeFgList.filter(code => existing.includes(code));
//     setDuplicates(found);
//   };

//   const handleChange = (key, field, value) => {
//     setData(prev =>
//       prev.map(item =>
//         item.key === key ? { ...item, [field]: value || "-" } : item
//       )
//     );
//     console.log('handleChange', data)
//   };

//   const handleDelete = (key) => {
//     setData(prev => prev.filter(item => item.key !== key));
//     console.log('handle Delete', data)
//   };

//   const handleClear = () => {
//     setData([]);
//     setDuplicates([]);
//     if (fileInputRef.current) {
//       fileInputRef.current.value = null;
//     }
//   };

//   const handleSubmit = async () => {
//     const cleaned = data.filter(row => !duplicates.includes(row.Code_Fg));
//     console.log('cleaned', cleaned);
//     setLoading(true);
//     try {
//       const result = await createmultipleBom(cleaned);
//       // await axios.post('/api/bom/import', cleaned);
//       message.success(result.msg, 3);
//       message.success(result.data, 3);
//       setTimeout(() => {
//         handleClear();
//       }, 5000); 
//     } catch (error) {
//       if(cleaned.length === 0){
//         message.warning(`ไม่มีข้อมูลที่ Submit ไปยัง DB เนื่องจากรหัส ERP มีอยู่ในฐานข้อมูลอยู่แล้ววและรหัสที่ซ้ำคือ ${duplicates} ครับ`,3);
//       }else{
//         message.error(error.message, 3);
//       }

//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDownloadTemplate = () => {
//     const headers = columnSchema.map(col => col.headerName);
//     const sampleRow = columnSchema.map(() => ""); // Empty sample row

//     const worksheet = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Template");

//     const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
//     const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
//     const url = window.URL.createObjectURL(blob);

//     const link = document.createElement('a');
//     link.href = url;
//     link.download = 'BOM_Template.xlsx';
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const editableColumns = columnSchema.map(col => ({
//     title: col.headerName,
//     dataIndex: col.field,
//     render: (text, record) => (
//       <Input
//         value={text}
//         style={{
//           backgroundColor: col.field === 'Code_Fg' && duplicates.includes(text) ? '#fff3cd' : undefined,
//           borderColor: col.field === 'Code_Fg' && duplicates.includes(text) ? 'orange' : undefined
//         }}
//         onChange={(e) => handleChange(record.key, col.field, e.target.value)}
//       />
//     )
//   }));

//   const columns = [
//     ...editableColumns,
//     {
//       title: 'Action',
//       render: (_, record) => (
//         <Popconfirm title="ลบรายการนี้?" onConfirm={() => handleDelete(record.key)}>
//           <Button danger size="small">ลบ</Button>
//         </Popconfirm>
//       )
//     }
//   ];

//   return (
//     <div style={{ padding: 24 }}>
//       <h2>การบันทึก Product Register จาก Excel (ไม่มีหัวตาราง)</h2>

//       {/* <input
//         type="file"
//         accept=".xlsx, .xls"
//         onChange={handleFileUpload}
//         ref={fileInputRef}
        
//       /> */}
//         <Upload
//           accept=".xlsx, .xls"
//           showUploadList={false}
//           beforeUpload={(file) => {
//             handleFileUpload({ target: { files: [file] } });
//             return false; // Prevent auto-upload
//           }}
//         >
//           <Button icon={<UploadOutlined />} type="primary">
//             เลือกไฟล์ Excel
//           </Button>
//           <Typography.Text type="secondary" style={{ marginLeft: 10 }}>
//             รองรับเฉพาะ .xlsx และ .xls (ไม่มีหัวตาราง)
//           </Typography.Text>
//         </Upload>
//       <Spin spinning={loading} tip="กำลังประมวลผล...">
//         <Table
//           columns={columns}
//           dataSource={data}
//           pagination={{ pageSize: 10 }}
//           scroll={{ x: "max-content" }}
//           style={{ marginTop: 20 }}
//         />

//         <Space style={{ marginTop: 20 }}>
//           <Button type="primary" onClick={handleSubmit} disabled={data.length === 0}>
//             Save Data
//           </Button>
//           <Button danger onClick={handleClear} disabled={data.length === 0}>
//             Clear
//           </Button>
          
//           <Button onClick={() => navigate(-1)}>
//             Back
//           </Button>
//           <Button onClick={handleDownloadTemplate}>
//             Download Template
//           </Button>
//         </Space>
//       </Spin>
//     </div>
//   );
// };

// export default BomExcelImport;

import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Table, Button, Input, Popconfirm, message, Spin, Space, Upload, Typography } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { fetchBoms, createmultipleBom } from '../../Ultility/Bomapi';

const columnSchema = [
  // Added Production_Code to schema so it maps from the Excel columns
  { headerName: 'Production Code', field: 'Production_Code' },
  { headerName: 'รหัส ERP (Code_Fg)', field: 'Code_Fg' },
  { headerName: 'เบอร์', field: 'Num' },
  { headerName: 'Part No.', field: 'Part_No' },
  { headerName: 'Code การขาย', field: 'Sale_Code_Bom' },
  { headerName: 'รหัสลูกค้า', field: 'Customer_Code' },
  { headerName: 'ประเภทลูกค้า', field: 'Type_Customer' },
  { headerName: 'ชื่อลูกค้า', field: 'Customer_Name' },
  { headerName: 'วันเริ่มขาย', field: 'Start_Sale_Date' },
  { headerName: 'วันยกเลิกขาย', field: 'End_Sale_Date' },
  { headerName: 'Status', field: 'Status' },
  { headerName: 'Drawing No.', field: 'Drawing_No' },
  { headerName: 'Drawing No. (Specific Requirement)', field: 'Kit_Id' },
  { headerName: 'การติด Shim', field: 'Shim_Attach' },
  { headerName: 'Shim No', field: 'Shim_No' },
  { headerName: 'Product Spec No.', field: 'Product_Spec_No' },
  { headerName: 'Data Sheet No.', field: 'Data_Sheet_No' },
  { headerName: 'เบอร์กล่อง', field: 'Display_Box_Id' },
  { headerName: 'จำนวนกล่อง', field: 'Quantity_Display_Box' },
  { headerName: 'ใส่ Outer', field: 'Outer_Package' },
  { headerName: 'รหัส Outer', field: 'Outer_Id' },
  { headerName: 'จำนวนชิ้น/ชุด', field: 'Pcs_Per_Set' },
  { headerName: 'รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มเติมมา', field: 'Additional_Package_Id' },
  { headerName: 'Ref Code_Fg', field: 'Ref_Code' },
  { headerName: 'Emark Id', field: 'Emark_Id' },
  { headerName: 'น้ำหนัก', field: 'Weight' },
];

const columnNames = columnSchema.map(c => c.field);

const BomExcelImport = () => {
  const [data, setData] = useState([]);
  const [duplicates, setDuplicates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [existing, setExiting] = useState([]);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const Data = (await fetchBoms()).data;
        // Map to Production_Code for duplicate checking
        setExiting(Data.map(item => item.Production_Code));
      } catch (err) {
        console.log(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    setLoading(true);

    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
        rows.shift(); // remove header row

        const mapped = rows.map((row, i) => {
          const obj = { key: i };
          columnNames.forEach((col, idx) => {
            obj[col] = row[idx] !== undefined && row[idx] !== "" ? row[idx] : "-";
          });
          return obj;
        });

        console.log('mapped', mapped);
        setData(mapped);
        
        // Pass Production_Code list to checkDuplicates
        await checkDuplicates(mapped.map(d => d.Production_Code));
      } catch (err) {
        message.error("Failed to parse Excel");
      } finally {
        setLoading(false);
      }
    };

    reader.readAsBinaryString(file);
  };

  const checkDuplicates = async (codeList) => {
    const found = codeList.filter(code => existing.includes(code));
    setDuplicates(found);
  };

  const handleChange = (key, field, value) => {
    setData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value || "-" } : item
      )
    );
    console.log('handleChange', data)
  };

  const handleDelete = (key) => {
    setData(prev => prev.filter(item => item.key !== key));
    console.log('handle Delete', data)
  };

  const handleClear = () => {
    setData([]);
    setDuplicates([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  const handleSubmit = async () => {
    // Filter out rows where Production_Code is in duplicates
    const cleaned = data.filter(row => !duplicates.includes(row.Production_Code));
    console.log('cleaned', cleaned);
    setLoading(true);
    try {
      const result = await createmultipleBom(cleaned);
      message.success(result.msg, 3);
      message.success(result.data, 3);
      setTimeout(() => {
        handleClear();
      }, 5000); 
    } catch (error) {
      if(cleaned.length === 0){
        message.warning(`ไม่มีข้อมูลที่ Submit ไปยัง DB เนื่องจาก Production Code มีอยู่ในฐานข้อมูลอยู่แล้วและรหัสที่ซ้ำคือ ${duplicates} ครับ`, 3);
      } else {
        message.error(error.message, 3);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = columnSchema.map(col => col.headerName);
    const sampleRow = columnSchema.map(() => ""); // Empty sample row

    const worksheet = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'BOM_Template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const editableColumns = columnSchema.map(col => ({
    title: col.headerName,
    dataIndex: col.field,
    render: (text, record) => (
      <Input
        value={text}
        style={{
          // Update highlight logic to target Production_Code
          backgroundColor: col.field === 'Production_Code' && duplicates.includes(text) ? '#fff3cd' : undefined,
          borderColor: col.field === 'Production_Code' && duplicates.includes(text) ? 'orange' : undefined
        }}
        onChange={(e) => handleChange(record.key, col.field, e.target.value)}
      />
    )
  }));

  const columns = [
    ...editableColumns,
    {
      title: 'Action',
      render: (_, record) => (
        <Popconfirm title="ลบรายการนี้?" onConfirm={() => handleDelete(record.key)}>
          <Button danger size="small">ลบ</Button>
        </Popconfirm>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <h2>การบันทึก Product Register จาก Excel (ไม่มีหัวตาราง)</h2>
        <Upload
          accept=".xlsx, .xls"
          showUploadList={false}
          beforeUpload={(file) => {
            handleFileUpload({ target: { files: [file] } });
            return false; // Prevent auto-upload
          }}
        >
          <Button icon={<UploadOutlined />} type="primary">
            เลือกไฟล์ Excel
          </Button>
          <Typography.Text type="secondary" style={{ marginLeft: 10 }}>
            รองรับเฉพาะ .xlsx และ .xls (ไม่มีหัวตาราง)
          </Typography.Text>
        </Upload>
      <Spin spinning={loading} tip="กำลังประมวลผล...">
        <Table
          columns={columns}
          dataSource={data}
          pagination={{ pageSize: 10 }}
          scroll={{ x: "max-content" }}
          style={{ marginTop: 20 }}
        />

        <Space style={{ marginTop: 20 }}>
          <Button type="primary" onClick={handleSubmit} disabled={data.length === 0}>
            Save Data
          </Button>
          <Button danger onClick={handleClear} disabled={data.length === 0}>
            Clear
          </Button>
          
          <Button onClick={() => navigate(-1)}>
            Back
          </Button>
          <Button onClick={handleDownloadTemplate}>
            Download Template
          </Button>
        </Space>
      </Spin>
    </div>
  );
};

export default BomExcelImport;