import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Table, Button, Input, Popconfirm, message, Spin, Space, Upload, Typography } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { createMultipleMaterial } from '../../Ultility/Materialapi'; // ✅ Adjust API import

// 🧩 Define Excel column schema for Material
const columnSchema = [
  { headerName: 'Compact_No (ปรับ)', field: 'Compact_No_Modify', pinned: 'left' },
  { headerName: 'Compact_No (Catalog)', field: 'Compact_No_Catalog' },
  { headerName: 'Drawing Number', field: 'Drawing_no' },
  { headerName: 'Type Drawing', field: 'Type_Drawing' },
  { headerName: 'เบอร์', field: 'Num' },
  { headerName: 'Sheet', field: 'Sheet' },
  { headerName: 'Date Approve', field: 'Data_Approve' },
  { headerName: 'Edion', field: 'Edion' },
  { headerName: 'รหัสตู้', field: 'Cabinet_Id' },
  { headerName: 'หมายเหตุ', field: 'Remark' },
  { headerName: 'รหัสเอกสาร', field: 'Document_Id' },
  { headerName: 'Type1', field: 'Type1' },
  { headerName: 'Type2', field: 'Type2' },
  { headerName: 'Type3', field: 'Type3' },
  { headerName: 'ID', field: 'ID' },
  { headerName: 'กว้าง', field: 'Width' },
  { headerName: 'ยาว', field: 'Length' },
  { headerName: 'หนา', field: 'Thick' },
  { headerName: 'หนารวมชิม', field: 'Shim_Thick' },
  { headerName: 'สูง', field: 'Height' },
  { headerName: 'ระยะการใช้งาน', field: 'Working_Duration' },
  { headerName: 'ขนาดรู', field: 'Hole_Scale' },
  { headerName: 'จำนวนชิ้น', field: 'Quantity_Shim' },
  { headerName: 'Option', field: 'Option' },
  { headerName: 'Area', field: 'Area' },
  { headerName: 'เจาะรู', field: 'Drill' },
  { headerName: 'ลักษณะชิม', field: 'Type_Shim' },
];

const columnNames = columnSchema.map(c => c.field);

const MaterialExcelImport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // 📤 Handle Excel upload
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

        setData(mapped);
      } catch (err) {
        message.error("Failed to parse Excel");
      } finally {
        setLoading(false);
      }
    };

    reader.readAsBinaryString(file);
  };

  // ✏️ Handle inline editing
  const handleChange = (key, field, value) => {
    setData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value || "-" } : item
      )
    );
  };

  // 🗑️ Delete a row
  const handleDelete = (key) => {
    setData(prev => prev.filter(item => item.key !== key));
  };

  // 🧹 Clear all data
  const handleClear = () => {
    setData([]);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  // 💾 Submit data
  const handleSubmit = async () => {
    if (data.length === 0) {
      message.warning("ไม่มีข้อมูลให้บันทึก", 3);
      return;
    }
    setLoading(true);
    try {
      console.log("Submitting data:", data); // Debug log
      const result = await createMultipleMaterial(data);
      message.success(result.msg || "บันทึกสำเร็จ", 3);
      setTimeout(() => handleClear(), 3000);
    } catch (error) {
      message.error(error.message || "เกิดข้อผิดพลาดในการบันทึก", 3);
    } finally {
      setLoading(false);
    }
  };

  // ⬇️ Download Excel Template
  const handleDownloadTemplate = () => {
    const headers = columnSchema.map(col => col.headerName);
    const sampleRow = columnSchema.map(() => "");
    const worksheet = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'Material_Template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 🧭 Build editable columns
  const editableColumns = columnSchema.map(col => ({
    title: col.headerName,
    dataIndex: col.field,
    render: (text, record) => (
      <Input
        value={text}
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
      <h2>การบันทึก Component-part จาก Excel (ไม่มีหัวตาราง)</h2>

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

export default MaterialExcelImport;
