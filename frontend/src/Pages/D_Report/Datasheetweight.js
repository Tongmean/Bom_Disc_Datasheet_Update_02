import React, { useEffect, useState, useMemo } from "react";
import { Spin, message } from "antd";
import Tablecomponent from '../../Components/Tablecomponent';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { fetchdatasheet_Display_weight } from "../../Ultility/Datasheet_Display";

// ─────────────────────────────────────────────────────────────
// 1. Normalize key — แปลง grade string เป็น JS field name ที่ปลอดภัย
//    "261, 003"  →  "261__003"
//    "295"       →  "295"
//    "261I"      →  "261I"
// ─────────────────────────────────────────────────────────────
const normalizeKey = (key) =>
    key ? key.trim().replace(/[^a-zA-Z0-9]/g, "_") : "";

// ─────────────────────────────────────────────────────────────
// 2. Pivot — group by (partno + press_mold + hotpress_mold + thickness)
//           ใช้ grade string ทั้งก้อนเป็น column header
//           ใช้ weight string ทั้งก้อนเป็นค่าในช่องนั้น
//
//    Input row: { grade: "261, 003", weight: "102, 18" }
//    → column header: "261, 003"
//    → cell value:    "102, 18"
// ─────────────────────────────────────────────────────────────
const pivotWeightByGrade = (data) => {
    // รวบรวม grade unique ทั้งหมด (ใช้ string เต็มๆ, sorted)
    const grades = [
        ...new Set(data.map((d) => d.grade?.trim()).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));

    // map grade string → safe JS field key
    const gradeMap = {};
    grades.forEach((g) => {
        gradeMap[g] = normalizeKey(g);
    });

    let counter = 1;
    const grouped = {};

    data.forEach((row) => {
        const thickness  = Number(row.thickness) || 0;
        const gradeName  = row.grade?.trim();           // "261, 003"
        const gradeKey   = gradeMap[gradeName];         // "261__003"
        const weightVal  = row.weight?.toString().trim() ?? ""; // "102, 18"

        const groupKey = `${row.partno}_${row.press_mold}_${row.hotpress_mold}_${thickness}`;

        // สร้าง row ใหม่ถ้ายังไม่มี
        if (!grouped[groupKey]) {
            grouped[groupKey] = {
                No:            counter++,
                id:            groupKey,
                partno:        row.partno,
                thickness:     thickness,
                thickness_plus: parseFloat((thickness + 0.5).toFixed(2)),
                press_mold:    row.press_mold,
                hotpress_mold: row.hotpress_mold,
                area:          Number(row.area) || 0,
            };

            // เติม default "" ทุก grade column
            grades.forEach((g) => {
                grouped[groupKey][gradeMap[g]] = "";
            });
        }

        // ใส่ weight string ทั้งก้อนลงใน grade column ที่ตรงกัน
        if (gradeKey) {
            grouped[groupKey][gradeKey] = weightVal;
        }
    });

    return { grades, gradeMap, rows: Object.values(grouped) };
};

// ─────────────────────────────────────────────────────────────
// 3. สร้าง Column Definitions
//    Static : partno | thickness | thickness+0.5 | press_mold | hotpress_mold
//    Dynamic: grade columns — header = grade string เต็ม, value = weight string เต็ม
// ─────────────────────────────────────────────────────────────
const createColumns = (grades, gradeMap) => {
    const staticCols = [
        {
            headerName: "เบอร์",
            field: "partno",
            width: 120,
            checkboxSelection: true,
            pinned: "left",
        },
        {
            headerName: "ความหนา",
            field: "thickness",
            width: 100,
            type: "numericColumn",
            pinned: "left",
        },
        {
            headerName: "ความหนา +0.5",
            field: "thickness_plus",
            width: 100,
            type: "numericColumn",
            pinned: "left",
        },
        {
            headerName: "พื่นที่",
            field: "area",
            width: 100,
            type: "numericColumn",
            pinned: "left",
        },
        {
            headerName: "แม่พิมพ์เย็น",
            field: "press_mold",
            width: 130,
        },
        {
            headerName: "แม่พิมพ์ร้อน",
            field: "hotpress_mold",
            width: 150,
        },
    ];

    const dynamicCols = grades.map((g) => ({
        headerName: g,           // ✅ แสดง grade เต็ม เช่น "261, 003" หรือ "295"
        field: gradeMap[g],      // ✅ field key ที่ปลอดภัย เช่น "261__003" หรือ "295"
        width: 120,
        // ❌ ไม่ใช้ type: "numericColumn" เพราะ value เป็น string เช่น "102, 18"
        valueFormatter: (params) =>
            params.value === "" ? "" : params.value,
    }));

    return [...staticCols, ...dynamicCols];
};

// ─────────────────────────────────────────────────────────────
// 4. Main Component
// ─────────────────────────────────────────────────────────────
const DatasheetWeightGrid = () => {
    const [rowData,    setRowData]    = useState([]);
    const [columnDefs, setColumnDefs] = useState([]);
    const [loading,    setLoading]    = useState(false);
    const [gridApi,    setGridApi]    = useState(null);
    const [sellectrow, setSelectedRow] = useState(0);

    const loadData = async () => {
        try {
            setLoading(true);
            const res = await fetchdatasheet_Display_weight();
            // console.log(res, "res")
            const mappedData = res.data.map((i) => ({
                partno:        i.partno,
                thickness:     i.thickness,
                press_mold:    i.press_mold,
                hotpress_mold: i.hotpress_mold,
                grade:         i.grade,    // ✅ ใช้ทั้งก้อน ไม่ split
                weight:        i.weight,   // ✅ ใช้ทั้งก้อน ไม่ split
                area:          i.area,
            }));

            const { grades, gradeMap, rows } = pivotWeightByGrade(mappedData);
            const cols = createColumns(grades, gradeMap);

            setRowData(rows);
            setColumnDefs(cols);
        } catch (err) {
            console.error(err);
            message.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const defaultColDef = useMemo(() => ({
        sortable:   true,
        filter:     true,
        resizable:  true,
    }), []);

    const onGridReady = (params) => setGridApi(params.api);

    const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        setSelectedRow(selectedRows.length);
    };

    return (
        <Spin spinning={loading}>
            <div>
                <ExcelExportButton
                    gridApi={gridApi}
                    columnDefs={columnDefs}
                    sellectrow={sellectrow}
                    Tablename="D_Weight"
                />
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
            </div>
            <div >
                <Tablecomponent
                    rowData={rowData}
                    columnDefs={columnDefs}
                    defaultColDef={defaultColDef}
                    getRowId={(params) => params.data.id}
                    animateRows={true}
                    onGridReady={onGridReady}
                    onSelectionChanged={onSelectionChanged}
                />
            </div>
        </Spin>
    );
};

export default DatasheetWeightGrid;