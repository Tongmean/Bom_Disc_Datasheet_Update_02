import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import { fetchAdditionalpackages, fetchHistoryLog } from '../../Ultility/Additionalpackageapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../Additionalpackage/DetailModal';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, Select, Spin } from 'antd';
import '../../Styles/global.css';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const Additionalpackage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null);
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const gridApiRef = useRef(null);
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);

    // Filter States
    const [filteredData, setFilteredData] = useState([]);
    const [packageIdFilter, setPackageIdFilter] = useState([]);
    const [tool1Filter, setTool1Filter] = useState([]);
    const [tool2Filter, setTool2Filter] = useState([]);
    const [sellectrow, setSelectedRow] = useState(0);
    const { lastEvent } = useContext(SocketContext);

    const columnDefs = [
        { headerName: 'No', field: 'No', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มมา', field: 'Additional_Package_Id', pinned: 'left',},
        { headerName: 'รหัส ERP โฟมและอุปกรณ์เสริม 1', field: 'Additional_Tool_Erp_Id_1' },
        { headerName: 'ชื่อ ERP โฟมและอุปกรณ์เสริม 1', field: 'Name_Additional_Tool_1' },
        { headerName: 'จำนวนโฟมและอุปกรณ์เสริม 1', field: 'Quantity_Additional_Tool_1' },
        { headerName: 'รหัส ERP โฟมและอุปกรณ์เสริม 2', field: 'Additional_Tool_Erp_Id_2' },
        { headerName: 'ชื่อ ERP โฟมและอุปกรณ์เสริม 2', field: 'Name_Additional_Tool_2' },
        { headerName: 'จำนวนโฟมและอุปกรณ์เสริม 2', field: 'Quantity_Additional_Tool_2' },
        { headerName: 'น้ำหนัก', field: 'Weight' },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
            cellRenderer: (params) => (
                <div>
                    <button className="btn btn-primary btn-sm" onClick={() => handleShowDetails(params.data)} style={{ marginRight: '5px' }}>
                        Detail
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleShowEdit(params.data)} style={{ marginRight: '5px' }}>
                        Edit
                    </button>
                </div>
            ),
        }
    ];

    const handleShowDetails = async (data) => {
        setSelectedData(data);
        try {
            const history = await fetchHistoryLog(data.No);
            setHistoryLog(history);
        } catch (err) {
            console.error('Failed to fetch history log:', err.message);
            setError(err.message);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedData(null);
        setHistoryLog([]);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
            (!packageIdFilter.length || packageIdFilter.includes(item.Additional_Package_Id)) &&
            (!tool1Filter.length || tool1Filter.includes(item.Additional_Tool_Erp_Id_1)) &&
            (!tool2Filter.length || tool2Filter.includes(item.Additional_Tool_Erp_Id_2))
        );
        setFilteredData(filtered);
    };
    const load = async () => {
        try {
            const packageData = (await fetchAdditionalpackages()).data;
            const mappedData = packageData.map(i => ({
                No: i.id,
                Additional_Package_Id: i.Additional_Package_Id,
                Additional_Tool_Erp_Id_1: i.Additional_Tool_Erp_Id_1,
                Name_Additional_Tool_1: i.Name_Additional_Tool_1,
                Quantity_Additional_Tool_1: i.Quantity_Additional_Tool_1,
                Additional_Tool_Erp_Id_2: i.Additional_Tool_Erp_Id_2,
                Name_Additional_Tool_2: i.Name_Additional_Tool_2,
                Quantity_Additional_Tool_2: i.Quantity_Additional_Tool_2,
                Weight: i.Weight,
                CreateBy: i.CreateBy,
                CreateAt: i.CreateAt,
            }));
            setRowData(mappedData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        load();
    }, []);
    useEffect(() => {
        if (!lastEvent) return;
    
        // Example: only update when route matches
        if (lastEvent.route === 'additionaltool') {
        //   console.log('Socket event received:', lastEvent);
            load(); // re-fetch data from API
        }
    }, [lastEvent]);

    useEffect(handleFilterChange, [packageIdFilter, tool1Filter, tool2Filter, rowData]);

    const clearFilters = () => {
        setPackageIdFilter([]);
        setTool1Filter([]);
        setTool2Filter([]);
    };

    const getRowClass = (params) => {
        if (!tempHighlightId) return '';
        return params.data?.No.toString() === tempHighlightId ? 'highlight-row' : '';
    };

    useEffect(() => {
        if (gridApiRef.current) {
            gridApiRef.current.redrawRows();
        }
    }, [tempHighlightId]);

    useEffect(() => {
        if (!highlightedId || !gridApiRef.current || filteredData.length === 0) return;
        const rowNode = gridApiRef.current.getRowNode(highlightedId.toString());
        if (rowNode) {
            gridApiRef.current.ensureIndexVisible(rowNode.rowIndex, 'middle');
            setTempHighlightId(highlightedId);
        }
    }, [highlightedId, filteredData]);

    useEffect(() => {
        const handleClickOutside = () => {
            if (tempHighlightId !== null || highlightedId !== null) {
                setTempHighlightId('');
                setHighlightedId('');
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [tempHighlightId, highlightedId]);

    const onGridReady = (params) => {
        setGridApi(params.api);
        gridApiRef.current = params.api;
    };

    const handleOnClick = () => {
        navigate('/createadditionalpackage');
    };

    const handleShowEdit = (data) => {
        navigate(`/additionalpackage/${data.No}`);
    };
    const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        console.log('Selected rows:', selectedRows);
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มมา:</label>
                        <Select
                            mode='multiple'
                            showSearch
                            // placeholder="Select Additional_Package_Id"
                            style={{ width: '100%' }}
                            value={packageIdFilter}
                            onChange={(value) => setPackageIdFilter(value)}
                        >
                            {[...new Set(rowData.map(item => item.Additional_Package_Id))].map(id => (
                                <Option key={id} value={id}>{id}</Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by รหัส ERP โฟมและอุปกรณ์เสริม 1:</label>
                        <Select
                            mode='multiple'
                            showSearch
                            // placeholder="Select Tool 1"
                            style={{ width: '100%' }}
                            value={tool1Filter}
                            onChange={(value) => setTool1Filter(value)}
                        >
                            {[...new Set(rowData.map(item => item.Additional_Tool_Erp_Id_1))].map(id => (
                                <Option key={id} value={id}>{id}</Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by รหัส ERP โฟมและอุปกรณ์เสริม 2:</label>
                        <Select
                            mode='multiple'
                            showSearch
                            // placeholder="Select Tool 2"
                            style={{ width: '100%' }}
                            value={tool2Filter}
                            onChange={(value) => setTool2Filter(value)}
                        >
                            {[...new Set(rowData.map(item => item.Additional_Tool_Erp_Id_2))].map(id => (
                                <Option key={id} value={id}>{id}</Option>
                            ))}
                        </Select>
                    </div>
                </div>
                <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
                    Clear Filters
                </Button>
            </div>

            <div>
                <button className='btn btn-success btn-sm' style={{ marginBottom: '10px' }} onClick={handleOnClick}>
                    เพิ่มรายการ
                </button>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename="โฟมสำเร็จรูปอุปกรณ์เสริม" />
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
            </div>

            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                    <Spin size="large" />
                </div>
            ) : error ? (
                <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
            ) : (
                <Tablecomponent
                    columnDefs={columnDefs}
                    rowData={filteredData}
                    onGridReady={onGridReady}
                    // onSelectionChanged={() => console.log(gridApi.getSelectedRows())}
                    onSelectionChanged={onSelectionChanged}
                    getRowClass={getRowClass}
                    getRowId={(params) => params.data.No.toString()}
                />
            )}
            <DetailModal
                show={showModal}
                onHide={handleCloseModal}
                data={selectedData}
                historyLog={historyLog}
                Tablename="โฟมสำเร็จรูปอุปกรณ์เสริม"
            />
        </>
    );
};

export default Additionalpackage;
