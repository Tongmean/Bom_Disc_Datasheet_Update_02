import React, { useEffect, useState, useMemo } from "react";
import { Spin, message } from "antd";
import Tablecomponent from '../../Components/Tablecomponent';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
// 👉 import API ของคุณ
import { fetchdatasheet_Display_pressure } from "../../Ultility/Datasheet_Display";
   

// ✅ 1. normalize key
const normalizeKey = (key) =>
    key ? key.trim().replace(/[^a-zA-Z0-9]/g, "_") : "";

// ✅ 2. pivot
const pivotChemGrades = (data) => {
    let counter = 1;

    const machines = [
        ...new Set(data.map(d => d.machine?.trim()).filter(Boolean))
    ].sort((a, b) => a.localeCompare(b));

    const machineMap = {};
    machines.forEach(m => {
        machineMap[m] = normalizeKey(m);
    });

    const grouped = {};

    data.forEach(row => {
        const groupKey = `${row.partno}_${row.press_mold}_${row.hotpress_mold}`;
        const machineKey = machineMap[row.machine?.trim()];

        if (!grouped[groupKey]) {
            grouped[groupKey] = {
                No: counter++,
                id: groupKey,
                partno: row.partno,
                press_mold: row.press_mold,
                hotpress_mold: row.hotpress_mold,
                area: Number(row.area) || 0,
                thickness: Number(row.thickness) || 0,
            };

            // 🔥 เติม default ทุก machine
            machines.forEach(m => {
                grouped[groupKey][machineMap[m]] = 0;
            });
        }

        if (machineKey) {
            grouped[groupKey][machineKey] = Number(row.pressure_per_mold) || 0;
        }
    });

    return {
        machines,
        machineMap,
        rows: Object.values(grouped)
    };
};

// ✅ 3. columns
const createColumns = (machines, machineMap) => {
    const staticCols = [
        // { headerName: "No", field: "No", width: 80 },
        { headerName: "เบอร์.", field: "partno", width: 120,checkboxSelection: true  },
        { headerName: "แม่พิมพ์เย็น", field: "press_mold", width: 130 },
        { headerName: "แม่พิมพ์ร้อน", field: "hotpress_mold", width: 150 },
        // { headerName: "ความหนา", field: "thickness", width: 100 },
        { headerName: "พื่นที่", field: "area", width: 100 },
    ];

    const dynamicCols = machines.map(m => ({
        headerName: m,
        field: machineMap[m],
        width: 120,
        type: "numericColumn",
        valueFormatter: (params) =>
            params.value === 0 ? "" : params.value?.toLocaleString()
    }));

    return [...staticCols, ...dynamicCols];
};

// ✅ 4. MAIN COMPONENT
const DatasheetPressureGrid = () => {
    const [rowData, setRowData] = useState([]);
    const [columnDefs, setColumnDefs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [gridApi, setGridApi] = useState(null)
    const [sellectrow, setSelectedRow] = useState(0);
    // 🔥 fetch API
    const loadData = async () => {
        try {
            setLoading(true);

            const res = await fetchdatasheet_Display_pressure();
            // console.log("res", res.data)
            // ✅ map data ให้ตรง structure
            const mappedData = res.data.map(i => ({
                partno: i.partno,
                press_mold: i.press_mold,
                hotpress_mold: i.hotpress_mold,
                machine: i.machine,
                area: i.area,
                thickness: i.thickness,
                pressure_per_mold: i.pressure_per_mold
            }));

            const { machines, machineMap, rows } = pivotChemGrades(mappedData);
            const cols = createColumns(machines, machineMap);

            setRowData(rows);
            setColumnDefs(cols);

        } catch (err) {
            console.error(err);
            message.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    // load ตอน mount
    useEffect(() => {
        loadData();
    }, []);

    const defaultColDef = useMemo(() => ({
        sortable: true,
        filter: true,
        resizable: true,
    }), []);
    const onGridReady = (params) => {
        setGridApi(params.api);
        // gridApiRef.current = params.api;
    };
      const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        // console.log('Selected rows:', selectedRows);
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };
    return (
        <Spin spinning={loading}>
            <div>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "D_Pressure"/>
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

export default DatasheetPressureGrid;