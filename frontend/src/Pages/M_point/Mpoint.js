import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import { fetchMpoints, fetchHistoryLog } from '../../Ultility/M_pointapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../M_point/DetailModal';
import { Select, Button, Spin } from 'antd'; // Import Ant Design components
import { useNavigate, useLocation } from 'react-router-dom';
import { convertToUTCPlus7 } from '../../Ultility/Moment-timezone';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;
const Mpoint = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null);
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    // Individual filters
    const [filteredData, setFilteredData] = useState([]);
    const [partNoFilter, setPartNoFilter] = useState([]);
    const [drawingnoFilter, setDrawingnoFilter] = useState([]);
    const [typeFilter, setTypeFilter] = useState([]);
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const { lastEvent } = useContext(SocketContext);

    const columnDefs = [
        { headerName: 'No', field: 'id', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'Drawing_No', field: 'Drawing_No', pinned: 'left' },
        { headerName: 'Part No. ', field: 'Part_No' },
        { headerName: 'Type. ', field: 'Type2' },

        { headerName: 'Std m01', field: 'Std_m01' },
        { headerName: 'Plus m01', field: 'Plus_m01' },
        { headerName: 'Minus m01', field: 'Minus_m01' },
        { headerName: 'Sc m01', field: 'Sc_m01' },

        { headerName: 'Std m02', field: 'Std_m02' },
        { headerName: 'Plus m02', field: 'Plus_m02' },
        { headerName: 'Minus m02', field: 'Minus_m02' },
        { headerName: 'Sc m02', field: 'Sc_m02' },

        { headerName: 'Std m03', field: 'Std_m03' },
        { headerName: 'Plus m03', field: 'Plus_m03' },
        { headerName: 'Minus m03', field: 'Minus_m03' },
        { headerName: 'Sc m03', field: 'Sc_m03' },

        { headerName: 'Std m04', field: 'Std_m04' },
        { headerName: 'Plus m04', field: 'Plus_m04' },
        { headerName: 'Minus m04', field: 'Minus_m04' },
        { headerName: 'Sc m04', field: 'Sc_m04' },

        { headerName: 'Std m05', field: 'Std_m05' },
        { headerName: 'Plus m05', field: 'Plus_m05' },
        { headerName: 'Minus m05', field: 'Minus_m05' },
        { headerName: 'Sc m05', field: 'Sc_m05' },

        { headerName: 'Std m06', field: 'Std_m06' },
        { headerName: 'Plus m06', field: 'Plus_m06' },
        { headerName: 'Minus m06', field: 'Minus_m06' },
        { headerName: 'Sc m06', field: 'Sc_m06' },

        { headerName: 'Std m07', field: 'Std_m07' },
        { headerName: 'Plus m07', field: 'Plus_m07' },
        { headerName: 'Minus m07', field: 'Minus_m07' },
        { headerName: 'Sc m07', field: 'Sc_m07' },

        { headerName: 'Std m08', field: 'Std_m08' },
        { headerName: 'Plus m08', field: 'Plus_m08' },
        { headerName: 'Minus m08', field: 'Minus_m08' },
        { headerName: 'Sc m08', field: 'Sc_m08' },

        { headerName: 'Std m09', field: 'Std_m09' },
        { headerName: 'Plus m09', field: 'Plus_m09' },
        { headerName: 'Minus m09', field: 'Minus_m09' },
        { headerName: 'Sc m09', field: 'Sc_m09' },

        { headerName: 'Std m10', field: 'Std_m10' },
        { headerName: 'Plus m10', field: 'Plus_m10' },
        { headerName: 'Minus m10', field: 'Minus_m10' },
        { headerName: 'Sc m10', field: 'Sc_m10' },

        { headerName: 'Std m11', field: 'Std_m11' },
        { headerName: 'Plus m11', field: 'Plus_m11' },
        { headerName: 'Minus m11', field: 'Minus_m11' },
        { headerName: 'Sc m11', field: 'Sc_m11' },

        { headerName: 'Std m12', field: 'Std_m12' },
        { headerName: 'Plus m12', field: 'Plus_m12' },
        { headerName: 'Minus m12', field: 'Minus_m12' },
        { headerName: 'Sc m12', field: 'Sc_m12' },

        { headerName: 'Std m13', field: 'Std_m13' },
        { headerName: 'Plus m13', field: 'Plus_m13' },
        { headerName: 'Minus m13', field: 'Minus_m13' },
        { headerName: 'Sc m13', field: 'Sc_m13' },

        { headerName: 'Std m14', field: 'Std_m14' },
        { headerName: 'Plus m14', field: 'Plus_m14' },
        { headerName: 'Minus m14', field: 'Minus_m14' },
        { headerName: 'Sc m14', field: 'Sc_m14' },

        { headerName: 'Std m15', field: 'Std_m15' },
        { headerName: 'Plus m15', field: 'Plus_m15' },
        { headerName: 'Minus m15', field: 'Minus_m15' },
        { headerName: 'Sc m15', field: 'Sc_m15' },

        { headerName: 'Std m16', field: 'Std_m16' },
        { headerName: 'Plus m16', field: 'Plus_m16' },
        { headerName: 'Minus m16', field: 'Minus_m16' },
        { headerName: 'Sc m16', field: 'Sc_m16' },

        { headerName: 'Std m17', field: 'Std_m17' },
        { headerName: 'Plus m17', field: 'Plus_m17' },
        { headerName: 'Minus m17', field: 'Minus_m17' },
        { headerName: 'Sc m17', field: 'Sc_m17' },

        { headerName: 'Std m18', field: 'Std_m18' },
        { headerName: 'Plus m18', field: 'Plus_m18' },
        { headerName: 'Minus m18', field: 'Minus_m18' },
        { headerName: 'Sc m18', field: 'Sc_m18' },

        { headerName: 'Std m19', field: 'Std_m19' },
        { headerName: 'Plus m19', field: 'Plus_m19' },
        { headerName: 'Minus m19', field: 'Minus_m19' },
        { headerName: 'Sc m19', field: 'Sc_m19' },

        { headerName: 'Std m20', field: 'Std_m20' },
        { headerName: 'Plus m20', field: 'Plus_m20' },
        { headerName: 'Minus m20', field: 'Minus_m20' },
        { headerName: 'Sc m20', field: 'Sc_m20' },

        { headerName: 'Std m21', field: 'Std_m21' },
        { headerName: 'Plus m21', field: 'Plus_m21' },
        { headerName: 'Minus m21', field: 'Minus_m21' },
        { headerName: 'Sc m21', field: 'Sc_m21' },

        { headerName: 'Edition', field: 'Edition' },
        { headerName: 'Remark', field: 'Remark' },
        { headerName: 'Check Status', field: 'Check_Status' },
        { headerName: 'Create At', field: 'CreateAt' , valueFormatter: (params) => convertToUTCPlus7(params.value)},
        { headerName: 'Create By', field: 'CreateBy' },
        { headerName: 'Check By', field: 'CheckBy' },
        { headerName: 'Check At', field: 'CheckAt' , valueFormatter: (params) => convertToUTCPlus7(params.value)},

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
                        style={{ marginRight: '5px' }}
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
            const history = await fetchHistoryLog(data.id); // API call to fetch the history log
            // console.log('history',history)
            // console.log('data',data)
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
    const loadEmarkData = async () => {
        try {
            const Data = (await fetchMpoints()).data;
            setRowData(Data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadEmarkData();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;

        // Example: only update when route matches
        if (lastEvent.route === 'mpoint') {
        // console.log('Socket event received:', lastEvent);
            loadEmarkData(); // re-fetch data from API
        }
    }, [lastEvent]);
    // const onGridReady = (params) => {
    //     setGridApi(params.api);
    // };

    const getRowClass = (params) => {
        if (!tempHighlightId) return '';
        return params.data?.id.toString() === tempHighlightId ? 'highlight-row' : '';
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
        // console.log('Selected rows:', selectedRows);
    };

    const handleOnClick = () => {
        navigate('/creatempoint');
    };

    const handleShowEdit = (data) => {
        navigate(`/mpoint/${data.id}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
          (!drawingnoFilter.length || drawingnoFilter.includes(item.Drawing_No)) &&
          (!typeFilter.length || typeFilter.includes(item.Type2)) 
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [drawingnoFilter, typeFilter,  partNoFilter, rowData]);

    const clearFilters = () => {
        setPartNoFilter([])
        setDrawingnoFilter([])
        setTypeFilter([])
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Part No.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select Part No."
                    style={{ width: '100%' }}
                    value={partNoFilter}
                    onChange={(value) => setPartNoFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        // (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        (!drawingnoFilter.length || drawingnoFilter.includes(item.Drawing_No)) &&
                        (!typeFilter.length || typeFilter.includes(item.Type2)) 
                      )
                        .map((item) => item.Part_No))].map((partNo) => (
                        <Option key={partNo} value={partNo}>
                        {partNo}
                        </Option>
                    ))}
                    </Select>
                </div>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Type:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select Brake Pad"
                    style={{ width: '100%' }}
                    value={typeFilter}
                    onChange={(value) => setTypeFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        (!drawingnoFilter.length || drawingnoFilter.includes(item.Drawing_No)) 
                        // (!typeFilter.length || typeFilter.includes(item.Type2)) 
                      )
                        .map((item) => item.Type2))].map((Material) => (
                        <Option key={Material} value={Material}>
                            {Material}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Drawing no:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select Type of E-mark"
                    style={{ width: '100%' }}
                    value={drawingnoFilter}
                    onChange={(value) => setDrawingnoFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        // (!drawingnoFilter.length || drawingnoFilter.includes(item.Drawing_No)) &&
                        (!typeFilter.length || typeFilter.includes(item.Type2)) 
                      )
                        .map((item) => item.Drawing_No))].map((Type_Emark) => (
                        <Option key={Type_Emark} value={Type_Emark}>
                            {Type_Emark}
                        </Option>
                    ))}
                    </Select>
                </div>
                
                </div>
                <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
                Clear Filters
                </Button>
            </div>
            <div>
                <button className="btn btn-success btn-sm" style={{ marginBottom: '10px' }} onClick={handleOnClick}>
                    เพิ่มรายการ
                </button>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename="Mpoint" />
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
                    getRowId={(params) => params.data.id.toString()} // 👈 important
                />
            )}
            <DetailModal
                show={showModal}
                onHide={handleCloseModal}
                data={selectedData}
                historyLog={historyLog}
                Tablename="Mpoint"
                columnDefs = {columnDefs}
            />
        </>
    );
};

export default Mpoint;
