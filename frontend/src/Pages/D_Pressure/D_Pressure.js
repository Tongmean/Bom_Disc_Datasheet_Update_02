import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import { fetchD_Pressures, fetchHistoryLog } from '../../Ultility/D_Pressure';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../D_Pressure/DetailModal';
import { Select, Button, Spin } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const D_Pressure = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null);
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);

    const [filteredData, setFilteredData] = useState([]);

    const [mold_Machine_Cold_CodeFilter, setMold_Machine_Cold_Code] = useState([]);
    const [mold_Machine_Cold_HotFilter, setMold_Machine_Cold_Hot] = useState([]);
    const [dFilter, setDfilter] = useState([]);
    const [partnoFilter, setPartnofilter] = useState([]);
    const [formulationFilter, setFormulationfilter] = useState([]);

    const navigate = useNavigate();
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const { lastEvent } = useContext(SocketContext);


    const columnDefs = [
        { headerName: 'No', field: 'No', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'Data Sheet No. (แรงดัน)', field: 'Data_Sheet_No_Pressure', pinned: 'left' },
        { headerName: 'Data Sheet No. (น้ำหนัก)', field: 'Data_Sheet_No' },
        { headerName: 'Part_No.(รุ่น)', field: 'Compact_No' },
        { headerName: 'สูตรเคมี', field: 'Formulation' },
        { headerName: 'Mold-Machine-พิมพ์เย็น', field: 'Mold_Machine_Cold_Code' },
        { headerName: 'ชิ้นต่อพิมพ์ (พิมพ์เย็น)', field: 'Pcs_Per_Mold_Cold' },
        { headerName: 'แรงดันต่อเครื่อง (พิมพ์เย็น)', field: 'Presure_Cold' },
        { headerName: 'Mold-Machine-พิมพ์ร้อน', field: 'Mold_Machine_Cold_Hot' },
        { headerName: 'ชิ้นต่อพิมพ์ (พิมพ์ร้อน)', field: 'Pcs_Per_Mold_Hot' },
        { headerName: 'แรงดันต่อเครื่อง (พิมพ์ร้อน)', field: 'Presure_Hot' },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
            cellRenderer: (params) => (
                <div>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleShowDetails(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Detail
                    </button>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleShowEdit(params.data)}
                    >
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
            setError(err.message);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedData(null);
        setHistoryLog([]);
    };
    const loadData = async () => {
        try {
            const Data = (await fetchD_Pressures()).data;
            const mappedData = Data.map(i => ({
                No: i.id,
                Data_Sheet_No_Pressure: i.Data_Sheet_No_Pressure,
                Data_Sheet_No: i.Data_Sheet_No,
                Mold_Machine_Cold_Code: i.Mold_Machine_Cold_Code,
                Pcs_Per_Mold_Cold: i.Pcs_Per_Mold_Cold,
                Presure_Cold: i.Presure_Cold,
                Mold_Machine_Cold_Hot: i.Mold_Machine_Cold_Hot,
                Pcs_Per_Mold_Hot: i.Pcs_Per_Mold_Hot,
                Presure_Hot: i.Presure_Hot,
                Compact_No: i.Compact_No,
                Formulation: i.Formulation,
                CreateBy: i.CreateBy,
                CreateAt: i.CreateAt,
            }));
            setRowData(mappedData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;

        // Example: only update when route matches
        if (lastEvent.route === 'pressure') {
        // console.log('Socket event received:', lastEvent);
        loadData(); // re-fetch data from API
        }
    }, [lastEvent]);
    // const onGridReady = params => setGridApi(params.api);
    const getRowClass = (params) => {
        if (!tempHighlightId) return '';
        return params.data?.No.toString() === tempHighlightId ? 'highlight-row' : '';
    };
    useEffect(() => {
        if (gridApiRef.current) {
            gridApiRef.current.redrawRows();
        }
    }, [tempHighlightId]);
    
    const onGridReady = (params) => {
        setGridApi(params.api);
        gridApiRef.current = params.api;
    };
      
      
    // Scroll and highlight when highlightedId or filteredData changes
    useEffect(() => {
        if (!highlightedId || !gridApiRef.current || filteredData.length === 0) return;

        const rowNode = gridApiRef.current.getRowNode(highlightedId.toString());
        if (rowNode) {
        gridApiRef.current.ensureIndexVisible(rowNode.rowIndex, 'middle');
        setTempHighlightId(highlightedId); // Enable highlight
        }
    }, [highlightedId, filteredData]);

    useEffect(() => {
        const handleClickOutside = () => {
          if (tempHighlightId !== null || highlightedId !== null) {
            setTempHighlightId('');
            setHighlightedId('');
            // console.log("highlightedId:", highlightedId);
            // console.log("tempHighlightId:", tempHighlightId);
          }
        };
      
        document.addEventListener('click', handleClickOutside);
      
        // Cleanup listener on unmount
        return () => {
          document.removeEventListener('click', handleClickOutside);
        };
        
    }, [tempHighlightId, highlightedId]);
    const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        console.log('Selected rows:', selectedRows);
    };

    const handleOnClick = () => {
        navigate('/createdpressure');
    };

    const handleShowEdit = (data) => {
        navigate(`/dpressure/${data.No}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
            (!mold_Machine_Cold_CodeFilter.length || mold_Machine_Cold_CodeFilter.includes(item.Mold_Machine_Cold_Code)) &&
            (!dFilter.length || dFilter.includes(item.Data_Sheet_No)) &&
            (!mold_Machine_Cold_HotFilter.length || mold_Machine_Cold_HotFilter.includes(item.Mold_Machine_Cold_Hot)) &&
            (!partnoFilter.length || partnoFilter.includes(item.Compact_No)) &&
            (!formulationFilter.length || formulationFilter.includes(item.Formulation))
        );
        setFilteredData(filtered);
    };

    useEffect(handleFilterChange, [
        mold_Machine_Cold_HotFilter,
        mold_Machine_Cold_CodeFilter,
        dFilter,
        partnoFilter,
        formulationFilter,
        rowData
    ]);

    const clearFilters = () => {
        setMold_Machine_Cold_Code([]);
        setMold_Machine_Cold_Hot([]);
        setDfilter([]);
        setPartnofilter([]);
        setFormulationfilter([]);
    };

    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by Data_Sheet_No.:</label>
                        <Select mode="multiple" showSearch style={{ width: '100%' }} value={dFilter} onChange={setDfilter}>
                            {[...new Set(
                                rowData.filter(item =>
                                    (!mold_Machine_Cold_CodeFilter.length || mold_Machine_Cold_CodeFilter.includes(item.Mold_Machine_Cold_Code)) &&
                                    (!mold_Machine_Cold_HotFilter.length || mold_Machine_Cold_HotFilter.includes(item.Mold_Machine_Cold_Hot)) &&
                                    (!partnoFilter.length || partnoFilter.includes(item.Compact_No)) &&
                                    (!formulationFilter.length || formulationFilter.includes(item.Formulation))
                                ).map(item => item.Data_Sheet_No)
                            )].map(key => (
                                <Option key={key} value={key}>{key}</Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by Mold-Machine-เย็น:</label>
                        <Select mode="multiple" showSearch style={{ width: '100%' }} value={mold_Machine_Cold_CodeFilter} onChange={setMold_Machine_Cold_Code}>
                            {[...new Set(
                                rowData.filter(item =>
                                    (!dFilter.length || dFilter.includes(item.Data_Sheet_No)) &&
                                    (!mold_Machine_Cold_HotFilter.length || mold_Machine_Cold_HotFilter.includes(item.Mold_Machine_Cold_Hot)) &&
                                    (!partnoFilter.length || partnoFilter.includes(item.Compact_No)) &&
                                    (!formulationFilter.length || formulationFilter.includes(item.Formulation))
                                ).map(item => item.Mold_Machine_Cold_Code)
                            )].map(key => (
                                <Option key={key} value={key}>{key}</Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by Mold-Machine-ร้อน:</label>
                        <Select mode="multiple" showSearch style={{ width: '100%' }} value={mold_Machine_Cold_HotFilter} onChange={setMold_Machine_Cold_Hot}>
                            {[...new Set(
                                rowData.filter(item =>
                                    (!mold_Machine_Cold_CodeFilter.length || mold_Machine_Cold_CodeFilter.includes(item.Mold_Machine_Cold_Code)) &&
                                    (!dFilter.length || dFilter.includes(item.Data_Sheet_No)) &&
                                    (!partnoFilter.length || partnoFilter.includes(item.Compact_No)) &&
                                    (!formulationFilter.length || formulationFilter.includes(item.Formulation))
                                ).map(item => item.Mold_Machine_Cold_Hot)
                            )].map(key => (
                                <Option key={key} value={key}>{key}</Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by Part-No.:</label>
                        <Select mode="multiple" showSearch style={{ width: '100%' }} value={partnoFilter} onChange={setPartnofilter}>
                            {[...new Set(
                                rowData.filter(item =>
                                    (!mold_Machine_Cold_CodeFilter.length || mold_Machine_Cold_CodeFilter.includes(item.Mold_Machine_Cold_Code)) &&
                                    (!dFilter.length || dFilter.includes(item.Data_Sheet_No)) &&
                                    (!mold_Machine_Cold_HotFilter.length || mold_Machine_Cold_HotFilter.includes(item.Mold_Machine_Cold_Hot)) &&
                                    (!formulationFilter.length || formulationFilter.includes(item.Formulation))
                                ).map(item => item.Compact_No)
                            )].map(key => (
                                <Option key={key} value={key}>{key}</Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by สูตรเคมี:</label>
                        <Select mode="multiple" showSearch style={{ width: '100%' }} value={formulationFilter} onChange={setFormulationfilter}>
                            {[...new Set(
                                rowData.filter(item =>
                                    (!mold_Machine_Cold_CodeFilter.length || mold_Machine_Cold_CodeFilter.includes(item.Mold_Machine_Cold_Code)) &&
                                    (!dFilter.length || dFilter.includes(item.Data_Sheet_No)) &&
                                    (!mold_Machine_Cold_HotFilter.length || mold_Machine_Cold_HotFilter.includes(item.Mold_Machine_Cold_Hot)) &&
                                    (!partnoFilter.length || partnoFilter.includes(item.Compact_No))
                                ).map(item => item.Formulation)
                            )].map(key => (
                                <Option key={key} value={key}>{key}</Option>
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
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename="D_Pressure" />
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
                    onSelectionChanged={onSelectionChanged}
                    getRowClass={getRowClass}
                    getRowId={(params) => params.data.No.toString()} // 👈 important
                />
            )}

            <DetailModal
                show={showModal}
                onHide={handleCloseModal}
                data={selectedData}
                Tablename="D_Pressure"
                historyLog={historyLog}
            />
        </>
    );
};

export default D_Pressure;
