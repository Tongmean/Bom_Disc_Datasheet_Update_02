

import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Table, Button, Input, Popconfirm, message, Spin, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getAllDatasheet_partnoMoldthicknessFormulation } from '../../Ultility/Datasheet_partno_mold_thickness_formulation';
import { Upload, Typography } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { Update_multiplepartnoMoldthicknessFormulation } from '../../Ultility/Datasheet_partno_mold_thickness_formulation';


const columnSchema = [
  { headerName: 'partno_mold_thickness_fomulation', field: 'partno_mold_thickness_fomulation' },
  { headerName: 'partno_mold_thickness', field: 'partno_mold_thickness' },
       { headerName: 'สูตร',          field: 'formulation'             },
        { headerName: 'เกรด F',        field: 'grade_f'                 },
        { headerName: 'น้ำหนัก F',     field: 'weight_f'                },
        { headerName: 'เกรด U',        field: 'grade_u'                 },
        {
            headerName: 'น้ำหนัก U',
            field: 'weight_u'

        },
];


const columnNames = columnSchema.map(c => c.field);


const UpdatemultiplePartnomoldThicknessformulation = () => {
  const [data, setData] = useState([]);
  const [duplicates, setDuplicates] = useState([]);   // ✅ codes that EXIST in DB → eligible for update
  const [loading, setLoading] = useState(false);
  const [existing, setExiting] = useState([]);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();


  // ─── Load existing Code_Fg list from DB ───────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const Data = (await getAllDatasheet_partnoMoldthicknessFormulation()).data;
        // console.log("Data" ,Data)
        setExiting(Data.map(item => item.partno_mold_thickness_fomulation));
      } catch (err) {
        console.error(err.message);
        message.error('โหลดข้อมูลจาก DB ไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);


  // ─── Parse Excel file ─────────────────────────────────────────────────────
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
        checkDuplicates(mapped.map(d => d.partno_mold_thickness_fomulation));
      } catch (err) {
        message.error('ไม่สามารถอ่านไฟล์ Excel ได้');
      } finally {
        setLoading(false);
      }
    };

    reader.readAsBinaryString(file);
  };


  // ─── Find codes that already exist in DB (eligible to update) ────────────
  // ✅ Fixed: removed "!" — we WANT codes that ARE in existing
  const checkDuplicates = (codeFgList) => {
    const found = codeFgList.filter(code => existing.includes(code));
    setDuplicates(found);
  };


  // ─── Inline edit ──────────────────────────────────────────────────────────
  const handleChange = (key, field, value) => {
    setData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value || "-" } : item
      )
    );
  };


  // ─── Delete row ───────────────────────────────────────────────────────────
  const handleDelete = (key) => {
    const deletedCode = data.find(item => item.key === key)?.partno_mold_thickness_fomulation;
    setData(prev => prev.filter(item => item.key !== key));
    setDuplicates(prev => prev.filter(code => code !== deletedCode));
  };


  // ─── Clear all ────────────────────────────────────────────────────────────
  const handleClear = () => {
    setData([]);
    setDuplicates([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };


  // ─── Submit only rows whose Code_Fg exists in DB ─────────────────────────
  const handleSubmit = async () => {
    // ✅ Only send rows that match existing DB codes
    const cleaned = data.filter(row => duplicates.includes(row.partno_mold_thickness_fomulation));
    console.log('Payload to update:', cleaned);

    // ✅ Early return — avoid unnecessary API call
    if (cleaned.length === 0) {
      message.warning(
        'ไม่มีข้อมูลที่ตรงกับฐานข้อมูล กรุณาตรวจสอบรหัส ERP ให้ถูกต้องครับ',
        4
      );
      return;
    }

    setLoading(true);
    try {
      const result = await Update_multiplepartnoMoldthicknessFormulation(cleaned);
      // const result = await updatemultipleBom(data);
      message.success(result.msg, 3);
      setTimeout(() => handleClear(), 5000);
    } catch (error) {
      message.error(error.message, 3);
    } finally {
      setLoading(false);
    }
  };


  // ─── Download blank template ───────────────────────────────────────────────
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
    link.download = 'BOM_Template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  // ─── Table columns with color-coded Code_Fg cell ─────────────────────────
  const editableColumns = columnSchema.map(col => ({
    title: col.headerName,
    dataIndex: col.field,
    render: (text, record) => {
      let backgroundColor = undefined;
      let borderColor = undefined;

      if (col.field === 'id' && text !== '-') {
        if (duplicates.includes(text)) {
          // ✅ Green = found in DB → will be updated
          backgroundColor = '#d4edda';
          borderColor = '#28a745';
        } else {
          // ❌ Red = NOT in DB → will be skipped
          backgroundColor = '#ffe0e0';
          borderColor = '#dc3545';
        }
      }

      return (
        <Input
          value={text}
          style={{ backgroundColor, borderColor }}
          onChange={(e) => handleChange(record.key, col.field, e.target.value)}
        />
      );
    },
  }));

  const columns = [
    ...editableColumns,
    {
      title: 'Action',
      fixed: 'right',
      render: (_, record) => (
        <Popconfirm title="ลบรายการนี้?" onConfirm={() => handleDelete(record.key)}>
          <Button danger size="small">ลบ</Button>
        </Popconfirm>
      ),
    },
  ];


  // ─── Summary badge ────────────────────────────────────────────────────────
  const skippedCount = data.filter(row => !duplicates.includes(row.Code_Fg) && row.Code_Fg !== '-').length;


  return (
    <div style={{ padding: 24 }}>
      <h2>อัพเดทนำหนักจาก Excel (ไม่มีหัวตาราง)</h2>

      <Space direction="vertical" style={{ width: '100%' }}>

        {/* Upload */}
        <Upload
          accept=".xlsx, .xls"
          showUploadList={false}
          beforeUpload={(file) => {
            handleFileUpload({ target: { files: [file] } });
            return false;
          }}
        >
          <Button icon={<UploadOutlined />} type="primary">
            เลือกไฟล์ Excel
          </Button>
          <Typography.Text type="secondary" style={{ marginLeft: 10 }}>
            รองรับเฉพาะ .xlsx และ .xls (ไม่มีหัวตาราง)
          </Typography.Text>
        </Upload>

        {/* ✅ Status summary after file upload */}
        {data.length > 0 && (
          <Space>
            <Typography.Text type="success">
              ✅ พบรหัส ERP ใน DB: <strong>{duplicates.length}</strong> รายการ (จะถูก Update)
            </Typography.Text>
            {skippedCount > 0 && (
              <Typography.Text type="danger">
                ❌ ไม่พบใน DB: <strong>{skippedCount}</strong> รายการ (จะถูกข้าม)
              </Typography.Text>
            )}
          </Space>
        )}

        <Spin spinning={loading} tip="กำลังประมวลผล...">
          <Table
            columns={columns}
            dataSource={data}
            pagination={{ pageSize: 10 }}
            scroll={{ x: "max-content" }}
            style={{ marginTop: 8 }}
          />

          <Space style={{ marginTop: 16 }}>
            <Button
              type="primary"
              onClick={handleSubmit}
              disabled={data.length === 0 || duplicates.length === 0}
            >
              Save Data ({duplicates.length})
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

      </Space>
    </div>
  );
};


export default UpdatemultiplePartnomoldThicknessformulation;