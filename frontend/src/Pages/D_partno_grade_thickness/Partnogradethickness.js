// import React, { useState, useEffect, useRef, useContext  } from 'react';
// import Tablecomponent from '../../Components/Tablecomponent';
// import ExcelExportButton from '../../Components/ExcelExportButton';
// import ClipboardButton from '../../Components/ClipboardButton';
// import { useNavigate , useLocation } from 'react-router-dom';
// import {Button, Select , Spin , message, Modal} from 'antd';
// import { SocketContext } from '../../Context/SocketContext';
// import '../../Styles/global.css'
// import { fetchDatasheet_partnogradethickness } from "../../Ultility/Datasheet_partnoGradethickness";

// const { Option } = Select;

// const D_partnoGradethickness = () =>{
//     const [loading, setLoading] = useState(true); 
//     const [error, setError] = useState('');
//     const [rowData, setRowData] = useState([]);
//     const navigate = useNavigate();


//     const columnDefs = [

//         { headerName: 'รุ่น + สูตร + ความหนา', field: 'partno_formulation_thickness' , pinned: 'left' , minWidth: 110, cellStyle: { backgroundColor: "#FFF3CD" }},
        
//         {
//             headerName: "ชิ้น D-1",
//             field: "partno_mold_thickness_fomulation D-1",
//             minWidth: 270,
//         },
//         {
//             headerName: "เกรด (F,U) D-1",
//             field: "grade D-1",
//             width: 150,
//         },
//         {
//             headerName: "น้ำหนัก (F,U) D-1",
//             field: "weight D-1",
//             width: 150,
//         },
//         {
//             headerName: "จำนวน D-1",
//             field: "quantity D-1",
//             width: 150,
//         },

       

//         {
//             headerName: "ชิ้น D-2",
//             field: "partno_mold_thickness_fomulation D-2",
//             minWidth: 270,

//         },
//         {
//             headerName: "เกรด (F,U) D-2",
//             field: "grade D-2",
//             width: 150,
//         },

//         {
//             headerName: "น้ำหนัก (F,U) D-2",
//             field: "weight D-2",
//             width: 150,
//         },
//         {
//             headerName: "จำนวน D-2",
//             field: "quantity D-2",
//             width: 150,
//         },
//         {
//             headerName: "ชิ้น D-3",
//             field: "partno_mold_thickness_fomulation D-3",
//             minWidth: 270,
//         },
//         {
//             headerName: "เกรด (F,U) D-3",
//             field: "grade D-3",
//             width: 150,
//         },
//         {
//             headerName: "น้ำหนัก (F,U) D-3",
//             field: "weight D-3",
//             width: 150,
//         },
//         {
//             headerName: "จำนวน D-3",
//             field: "quantity D-3",
//             width: 150,
//         },
//         {
//             headerName: "ชิ้น D4",
//             field: "partno_mold_thickness_fomulation D-4",
//             minWidth: 270,
//         },
//         {
//             headerName: "เกรด (F,U) D-4",
//             field: "grade D-4",
//             width: 150,
//         },
//         {
//             headerName: "น้ำหนัก (F,U) D-4",
//             field: "weight D-4",
//             width: 150,
//         },
//         {
//             headerName: "จำนวน D-4",
//             field: "quantity D-4",
//             width: 150,
//         },
        
//         {
//             headerName: 'Actions',
//             field: 'actions',
//             pinned: 'right',
//             cellRenderer: (params) => (
//                 <div>
                   


//                     <button
//                         className="btn btn-secondary btn-sm"
//                         onClick={() => {
//                             navigate(`/partnogradethickness/${encodeURIComponent(params.data.partno_formulation_thickness)}`)
//                         }}
//                         style={{ marginRight: '5px' }}
//                     >
//                         Edit
//                     </button>
                   

//                 </div>
//             ),
//         }
//     ];
    

//     // const handlePrint = (data) => {
//     //     navigate(`/datasheetdisplay/${data.No}/${}`);
//     // };
//     //Fetch bom function
//     const load = async () => {
//         try {
//             const packageData = (await fetchDatasheet_partnogradethickness()).data;  
//         //    console.log('packageData',packageData)
//           setRowData(packageData); // Set the users from the API response
//         } catch (err) {
//           setError(err.message); // Set the error message if something goes wrong
//         } finally {
//           setLoading(false); // Turn off the loading state once the operation is complete
//         }
//     };
//     //Initial Fetch first open
//     useEffect(() => {
//         load();
//     }, []);
    
//     const handleOnClick = () => {
//         navigate('/CreatepartnoGradethickness');
//     };
//     return (
//         <>
//             <div>
//                 <button className='btn btn-success btn-sm' style={{ marginBottom: '10px' }} onClick={handleOnClick}>เพิ่มรายการ</button>
//                 {/* <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "Product-Register"/>
//                 <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} /> */}
//             </div>
//             {loading ? (
//                 <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
//                     <Spin size="large" />
//                 </div>
//             ) : error ? (
//                 <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
//             ) : (
//                 <Tablecomponent
//                     columnDefs={columnDefs}
//                     rowData={rowData}
//                     // onGridReady={onGridReady}
//                     // onSelectionChanged={onSelectionChanged}
//                     // getRowClass={getRowClass}
//                     // getRowId={(params) => params.data.No.toString()} // 👈 important
//                 />
//             )}

//         </>
//     )
// }

// export default D_partnoGradethickness;

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import { useNavigate, useLocation } from 'react-router-dom';
import { Select, Button, Spin } from 'antd';
import '../../Styles/global.css';
import { fetchDatasheet_partnogradethickness } from '../../Ultility/Datasheet_partnoGradethickness';

const { Option } = Select;

// ─── localStorage key ──────────────────────────────────────────────────────
const STORAGE_KEY = 'D_partnoGradethicknessFilters';

const loadSavedFilters = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
        return {};
    }
};


const D_partnoGradethickness = () => {
    const [loading, setLoading]                 = useState(true);
    const [error, setError]                     = useState('');
    const [rowData, setRowData]                 = useState([]);
    const [filteredData, setFilteredData]       = useState([]);
    const [tempHighlightId, setTempHighlightId] = useState(null);

    // ─── Filters (restored from localStorage on init) ─────────────────────────
    const saved = loadSavedFilters();
    const [partnoFilter,      setPartnoFilter]      = useState(saved.partnoFilter      || []);
    const [thicknessFilter,   setThicknessFilter]   = useState(saved.thicknessFilter   || []);
    const [formulationFilter, setFormulationFilter] = useState(saved.formulationFilter || []);

    const navigate         = useNavigate();
    const location         = useLocation();
    const gridApiRef       = useRef(null);
    const pendingHighlight = useRef(null);
    const suppressClearRef = useRef(false);


    // ─── Persist filters to localStorage ──────────────────────────────────────
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            partnoFilter,
            thicknessFilter,
            formulationFilter,
        }));
    }, [partnoFilter, thicknessFilter, formulationFilter]);


    // ─── Row class ─────────────────────────────────────────────────────────────
    const getRowClass = (params) => {
        if (!tempHighlightId) return '';
        return String(params.data?.partno_formulation_thickness) === tempHighlightId
            ? 'highlight-row'
            : '';
    };

    useEffect(() => {
        setTimeout(() => gridApiRef.current?.redrawRows(), 0);
    }, [tempHighlightId]);


    // ─── onGridReady ───────────────────────────────────────────────────────────
    const onGridReady = (params) => {
        gridApiRef.current = params.api;
        tryApplyHighlight();
    };


    // ─── Core scroll + highlight ───────────────────────────────────────────────
    const tryApplyHighlight = useCallback(() => {
        const id = pendingHighlight.current;
        if (!id || !gridApiRef.current) return;

        const rowNode = gridApiRef.current.getRowNode(String(id));
        if (!rowNode) return;

        gridApiRef.current.ensureIndexVisible(rowNode.rowIndex, 'middle');
        setTempHighlightId(String(id));
        pendingHighlight.current = null;

        suppressClearRef.current = true;
        setTimeout(() => { suppressClearRef.current = false; }, 300);
    }, []);


    // ─── Pick up highlight id from navigation state ────────────────────────────
    useEffect(() => {
        const id = location.state?.highlight;
        if (id) {
            pendingHighlight.current = String(id);
            if (filteredData.length > 0) tryApplyHighlight();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.state]);


    // ─── After filtered data loads, apply any pending highlight ───────────────
    useEffect(() => {
        if (filteredData.length > 0) tryApplyHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredData]);


    // ─── Click outside clears highlight ───────────────────────────────────────
    useEffect(() => {
        const handleClickOutside = () => {
            if (suppressClearRef.current) return;
            setTempHighlightId('');
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);


    // ─── Filter logic ──────────────────────────────────────────────────────────
    const handleFilterChange = useCallback(() => {
        const filtered = rowData.filter((item) =>
            (!partnoFilter.length      || partnoFilter.includes(item.partno))            &&
            (!thicknessFilter.length   || thicknessFilter.includes(item.thickness))      &&
            (!formulationFilter.length || formulationFilter.includes(item.formulation))
        );
        setFilteredData(filtered);
    }, [rowData, partnoFilter, thicknessFilter, formulationFilter]);

    useEffect(() => {
        handleFilterChange();
    }, [handleFilterChange]);


    // ─── Clear filters ─────────────────────────────────────────────────────────
    const clearFilters = () => {
        setPartnoFilter([]);
        setThicknessFilter([]);
        setFormulationFilter([]);
        localStorage.removeItem(STORAGE_KEY);
    };


    // ─── Cross-filter-aware option builder ────────────────────────────────────
    const getOptions = (field, excludeFilters = {}) => {
        const {
            partno      = partnoFilter,
            thickness   = thicknessFilter,
            formulation = formulationFilter,
        } = excludeFilters;

        return [...new Set(
            rowData
                .filter((item) =>
                    (!partno.length      || partno.includes(item.partno))            &&
                    (!thickness.length   || thickness.includes(item.thickness))      &&
                    (!formulation.length || formulation.includes(item.formulation))
                )
                .map((item) => item[field])
                .filter(Boolean)
        )];
    };


    // ─── Column defs ───────────────────────────────────────────────────────────
    const columnDefs = [
        {
            headerName: 'รุ่น + สูตร + ความหนา',
            field: 'partno_formulation_thickness',
            pinned: 'left',
            minWidth: 200,
            cellStyle: { backgroundColor: '#FFF3CD' },
        },
        {
            headerName: 'ชิ้น D-1',
            field: 'partno_mold_thickness_fomulation D-1',
            minWidth: 270,
        },
        {
            headerName: 'เกรด (F,U) D-1',
            field: 'grade D-1',
            width: 150,
        },
        {
            headerName: 'น้ำหนัก (F,U) D-1',
            field: 'weight D-1',
            width: 150,
        },
        {
            headerName: 'จำนวน D-1',
            field: 'quantity D-1',
            width: 120,
        },
        {
            headerName: 'ชิ้น D-2',
            field: 'partno_mold_thickness_fomulation D-2',
            minWidth: 270,
        },
        {
            headerName: 'เกรด (F,U) D-2',
            field: 'grade D-2',
            width: 150,
        },
        {
            headerName: 'น้ำหนัก (F,U) D-2',
            field: 'weight D-2',
            width: 150,
        },
        {
            headerName: 'จำนวน D-2',
            field: 'quantity D-2',
            width: 120,
        },
        {
            headerName: 'ชิ้น D-3',
            field: 'partno_mold_thickness_fomulation D-3',
            minWidth: 270,
        },
        {
            headerName: 'เกรด (F,U) D-3',
            field: 'grade D-3',
            width: 150,
        },
        {
            headerName: 'น้ำหนัก (F,U) D-3',
            field: 'weight D-3',
            width: 150,
        },
        {
            headerName: 'จำนวน D-3',
            field: 'quantity D-3',
            width: 120,
        },
        {
            headerName: 'ชิ้น D-4',
            field: 'partno_mold_thickness_fomulation D-4',
            minWidth: 270,
        },
        {
            headerName: 'เกรด (F,U) D-4',
            field: 'grade D-4',
            width: 150,
        },
        {
            headerName: 'น้ำหนัก (F,U) D-4',
            field: 'weight D-4',
            width: 150,
        },
        {
            headerName: 'จำนวน D-4',
            field: 'quantity D-4',
            width: 120,
        },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
            cellRenderer: (params) => (
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                        navigate(
                            `/partnogradethickness/${encodeURIComponent(
                                params.data.partno_formulation_thickness
                            )}`
                        )
                    }
                >
                    Edit
                </button>
            ),
        },
    ];


    // ─── Load data ─────────────────────────────────────────────────────────────
    const load = async () => {
        try {
            setLoading(true);
            const packageData = (await fetchDatasheet_partnogradethickness()).data;
            // const mappedData = packageData.map((item) => ({
            //     ...item,
            //     partno_formulation_thickness: String(item.partno_formulation_thickness),
            // }));
            const mappedData = packageData.map((item) => {
                const raw = String(item.partno_formulation_thickness || "");

                // Split: D100-213-(14.8)
                const [partnoRaw, formulation, thicknessRaw] = raw.split("-");

                return {
                    ...item,
                    partno_formulation_thickness: raw,

                    // if you want only number → 100
                    partno: partnoRaw ? partnoRaw.replace(/\D/g, "") : null,

                    // if you want full → D100, use this instead:
                    // partno: partnoRaw || null,

                    formulation: formulation || null,

                    thickness: thicknessRaw
                        ? thicknessRaw.replace(/[()]/g, "")
                        : null
                };
            });
            // console.log("mappedData",mappedData)
            setRowData(mappedData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);


    // ─── Render ────────────────────────────────────────────────────────────────
    return (
        <>
            <style>{`
                .highlight-row,
                .highlight-row .ag-cell {
                    background-color: #fff7b0 !important;
                    transition: background-color 0.3s ease;
                }
                .highlight-row:hover,
                .highlight-row:hover .ag-cell {
                    background-color: #fff3a0 !important;
                }
            `}</style>

            {/* ── Filter Panel ───────────────────────────────────────────────── */}
            <div style={{ marginBottom: 20, background: '#f7f7f7', padding: 15, borderRadius: 8 }}>
                <h3 style={{ marginBottom: 10 }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>

                    {/* เบอร์ */}
                    <div style={{ flex: '1 1 18%', minWidth: 160 }}>
                        <label>Filter by เบอร์:</label>
                        <Select
                            mode="multiple"
                            showSearch
                            style={{ width: '100%' }}
                            value={partnoFilter}
                            onChange={setPartnoFilter}
                        >
                            {getOptions('partno', { partno: [] }).map((v) => (
                                <Option key={v} value={v}>{v}</Option>
                            ))}
                        </Select>
                    </div>

                    {/* ความหนา */}
                    <div style={{ flex: '1 1 18%', minWidth: 160 }}>
                        <label>Filter by ความหนา:</label>
                        <Select
                            mode="multiple"
                            showSearch
                            style={{ width: '100%' }}
                            value={thicknessFilter}
                            onChange={setThicknessFilter}
                        >
                            {getOptions('thickness', { thickness: [] }).map((v) => (
                                <Option key={v} value={v}>{v}</Option>
                            ))}
                        </Select>
                    </div>

                    {/* สูตร */}
                    <div style={{ flex: '1 1 18%', minWidth: 160 }}>
                        <label>Filter by สูตร:</label>
                        <Select
                            mode="multiple"
                            showSearch
                            style={{ width: '100%' }}
                            value={formulationFilter}
                            onChange={setFormulationFilter}
                        >
                            {getOptions('formulation', { formulation: [] }).map((v) => (
                                <Option key={v} value={v}>{v}</Option>
                            ))}
                        </Select>
                    </div>

                </div>
                <Button
                    type="default"
                    style={{ marginTop: 10 }}
                    onClick={clearFilters}
                >
                    Clear Filters
                </Button>
            </div>

            {/* ── Toolbar ────────────────────────────────────────────────────── */}
            <div>
                <button
                    className="btn btn-success btn-sm"
                    style={{ marginBottom: 10 }}
                    onClick={() => navigate('/CreatepartnoGradethickness')}
                >
                    เพิ่มรายการ
                </button>
            </div>

            {/* ── Table ──────────────────────────────────────────────────────── */}
            {loading ? (
                <div
                    className="d-flex justify-content-center align-items-center"
                    style={{ height: '100vh' }}
                >
                    <Spin size="large" />
                </div>
            ) : error ? (
                <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
            ) : (
                <Tablecomponent
                    columnDefs={columnDefs}
                    rowData={filteredData}
                    onGridReady={onGridReady}
                    getRowClass={getRowClass}
                    getRowId={(params) =>
                        String(params.data.partno_formulation_thickness)
                    }
                />
            )}
        </>
    );
};

export default D_partnoGradethickness;