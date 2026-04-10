import React, { useState, useEffect, useRef, useCallback } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import { useNavigate, useLocation } from 'react-router-dom';
import { Select, Button, Spin } from 'antd';
import '../../Styles/global.css';
import { getAllDatasheet_partnoMoldthicknessFormulation } from '../../Ultility/Datasheet_partno_mold_thickness_formulation';

const { Option } = Select;

// ─── localStorage key ──────────────────────────────────────────────────────
const STORAGE_KEY = 'D_partnoMoldthicknessFormulationFilters';

const loadSavedFilters = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
        return {};
    }
};

const D_partnoMoldthicknessFormulation = () => {
    const [loading, setLoading]                       = useState(true);
    const [error, setError]                           = useState('');
    const [rowData, setRowData]                       = useState([]);
    const [filteredData, setFilteredData]             = useState([]);
    const [tempHighlightId, setTempHighlightId]       = useState(null);

    // ─── Filters (restored from localStorage on init) ─────────────────────────
    const saved = loadSavedFilters();
    const [partnoFilter,        setPartnoFilter]        = useState(saved.partnoFilter        || []);
    const [pressMoldFilter,     setPressMoldFilter]     = useState(saved.pressMoldFilter     || []);
    const [hotpressMoldFilter,  setHotpressMoldFilter]  = useState(saved.hotpressMoldFilter  || []);
    const [formulationFilter,   setFormulationFilter]   = useState(saved.formulationFilter   || []);
    const [gradeFFilter,        setGradeFFilter]        = useState(saved.gradeFFilter        || []);

    const navigate         = useNavigate();
    const location         = useLocation();
    const gridApiRef       = useRef(null);
    const pendingHighlight = useRef(null);
    const suppressClearRef = useRef(false);


    // ─── Persist filters to localStorage ──────────────────────────────────────
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            partnoFilter,
            pressMoldFilter,
            hotpressMoldFilter,
            formulationFilter,
            gradeFFilter,
        }));
    }, [partnoFilter, pressMoldFilter, hotpressMoldFilter, formulationFilter, gradeFFilter]);


    // ─── Row class ─────────────────────────────────────────────────────────────
    const getRowClass = (params) => {
        if (!tempHighlightId) return '';
        return String(params.data?.partno_mold_thickness_fomulation) === tempHighlightId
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
            (!partnoFilter.length        || partnoFilter.includes(item.partno))              &&
            (!pressMoldFilter.length     || pressMoldFilter.includes(item.press_mold))       &&
            (!hotpressMoldFilter.length  || hotpressMoldFilter.includes(item.hotpress_mold)) &&
            (!formulationFilter.length   || formulationFilter.includes(item.formulation))    &&
            (!gradeFFilter.length        || gradeFFilter.includes(item.grade_f))
        );
        setFilteredData(filtered);
    }, [rowData, partnoFilter, pressMoldFilter, hotpressMoldFilter, formulationFilter, gradeFFilter]);

    useEffect(() => {
        handleFilterChange();
    }, [handleFilterChange]);


    // ─── Clear filters ─────────────────────────────────────────────────────────
    const clearFilters = () => {
        setPartnoFilter([]);
        setPressMoldFilter([]);
        setHotpressMoldFilter([]);
        setFormulationFilter([]);
        setGradeFFilter([]);
        localStorage.removeItem(STORAGE_KEY);
    };


    // ─── Cross-filter-aware option builder ────────────────────────────────────
    // Each dropdown excludes its own filter so it always shows all its own values
    const getOptions = (field, excludeFilters = {}) => {
        const {
            partno        = partnoFilter,
            press_mold    = pressMoldFilter,
            hotpress_mold = hotpressMoldFilter,
            formulation   = formulationFilter,
            grade_f       = gradeFFilter,
        } = excludeFilters;

        return [...new Set(
            rowData
                .filter((item) =>
                    (!partno.length        || partno.includes(item.partno))              &&
                    (!press_mold.length    || press_mold.includes(item.press_mold))      &&
                    (!hotpress_mold.length || hotpress_mold.includes(item.hotpress_mold)) &&
                    (!formulation.length   || formulation.includes(item.formulation))    &&
                    (!grade_f.length       || grade_f.includes(item.grade_f))
                )
                .map((item) => item[field])
                .filter(Boolean)
        )];
    };


    // ─── Column defs ───────────────────────────────────────────────────────────
    const columnDefs = [
        {
            headerName: 'partno_mold_thickness_fomulation',
            field: 'partno_mold_thickness_fomulation',
            pinned: 'left',
            minWidth: 280,
            cellStyle: { backgroundColor: '#FFF3CD' },
        },
        { headerName: 'เบอร์',         field: 'partno',        width: 100 },
        { headerName: 'แม่พิมพ์เย็น',  field: 'press_mold',    width: 130 },
        { headerName: 'แม่พิมพ์ร้อน',  field: 'hotpress_mold', width: 150 },
        { headerName: 'ความหนา',       field: 'thickness'               },
        { headerName: 'พื้นที่',        field: 'area'                    },
        { headerName: 'สูตร',          field: 'formulation'             },
        { headerName: 'เกรด F',        field: 'grade_f'                 },
        { headerName: 'น้ำหนัก F',     field: 'weight_f'                },
        { headerName: 'เกรด U',        field: 'grade_u'                 },
        {
            headerName: 'น้ำหนัก U',
            field: 'weight_u',
            valueFormatter: (p) =>
                p.value === 0 || p.value === null || p.value === '' ? '' : p.value,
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
                            `/partnoMoldthicknessFormulation/${encodeURIComponent(
                                params.data.partno_mold_thickness_fomulation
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
            const packageData = (await getAllDatasheet_partnoMoldthicknessFormulation()).data;
            const mappedData = packageData.map((item) => ({
                ...item,
                partno_mold_thickness_fomulation: String(item.partno_mold_thickness_fomulation),
                weight_u: item.weight_u === 0 ? '' : item.weight_u,
            }));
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

                    {/* แม่พิมพ์เย็น */}
                    <div style={{ flex: '1 1 18%', minWidth: 160 }}>
                        <label>Filter by แม่พิมพ์เย็น:</label>
                        <Select
                            mode="multiple"
                            showSearch
                            style={{ width: '100%' }}
                            value={pressMoldFilter}
                            onChange={setPressMoldFilter}
                        >
                            {getOptions('press_mold', { press_mold: [] }).map((v) => (
                                <Option key={v} value={v}>{v}</Option>
                            ))}
                        </Select>
                    </div>

                    {/* แม่พิมพ์ร้อน */}
                    <div style={{ flex: '1 1 18%', minWidth: 160 }}>
                        <label>Filter by แม่พิมพ์ร้อน:</label>
                        <Select
                            mode="multiple"
                            showSearch
                            style={{ width: '100%' }}
                            value={hotpressMoldFilter}
                            onChange={setHotpressMoldFilter}
                        >
                            {getOptions('hotpress_mold', { hotpress_mold: [] }).map((v) => (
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

                    {/* เกรด F */}
                    <div style={{ flex: '1 1 18%', minWidth: 160 }}>
                        <label>Filter by เกรด F:</label>
                        <Select
                            mode="multiple"
                            showSearch
                            style={{ width: '100%' }}
                            value={gradeFFilter}
                            onChange={setGradeFFilter}
                        >
                            {getOptions('grade_f', { grade_f: [] }).map((v) => (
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
                    onClick={() => navigate('/createpartnomoldthicknesssformulation')}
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
                        String(params.data.partno_mold_thickness_fomulation)
                    }
                />
            )}
        </>
    );
};

export default D_partnoMoldthicknessFormulation;