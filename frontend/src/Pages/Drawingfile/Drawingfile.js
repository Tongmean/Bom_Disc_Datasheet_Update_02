import React, { useState, useEffect, useRef, useContext } from 'react';
import { baseURLdrawing } from '../../Ultility/ApiSetup/api';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchDrawingfiles, fetchHistoryLog} from '../../Ultility/Drawingfileapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { useNavigate, useLocation } from 'react-router-dom';
import DetailModal from '../Drawingfile/DetailModal'
import { Select, Button, Spin } from 'antd'; // Import Ant Design components
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select
const Drawingfile = () =>{
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null)
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [partNoFilter, setPartNoFilter] = useState([]);
    const [NoFilter, setNoFilter] = useState([]);
    const [groupFilter, setGroupFilter] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const navigate = useNavigate();
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const [sellectrow, setSelectedRow] = useState(0);
    const { lastEvent } = useContext(SocketContext);

    const columnDefs = [
        { headerName: 'No', field: 'id' , checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'รุ่น', field: 'Part_No' },
        { headerName: 'Drawing No', field: 'drawing_no' },
        { headerName: 'หมวด', field: 'groupKey' },
        { headerName: 'File name', field: 'originalname' },
        // { headerName: 'File path', field: 'path' },
        {
            headerName: 'File path',
            field: 'path',
            cellRenderer: params => `${baseURLdrawing}/${encodeURIComponent(params.data.unqiuename)}`
        },
        {
            headerName: 'Actions',
            field: 'actions',
            cellRenderer: (params) => (
                <div>
                    <>
                        
                        <a
                            href={`${baseURLdrawing}/${encodeURIComponent(params.data.unqiuename)}`} // Use drawingPath as the link
                            target="_blank" // Open link in new tab
                            rel="noopener noreferrer" // Security best practice
                            >
                            <button
                                className="btn btn-info btn-sm"
                                style={{ marginRight: '5px' }}
                            >
                                D
                            </button>
                        </a>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleShowDetails(params.data)}
                            style={{ marginRight: '5px' }}
                        >
                            Detail
                        </button>
                        
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleShowEdit(params.data.id)}
                            style={{ marginRight: '5px' }}
                        >
                            Edit
                        </button>
                    </>
                </div>
            ),
        },


        // { headerName: 'กรอกโดย', field: 'create_by' },
        // { headerName: 'กรอกเมื่อ', field: 'create_at' },
    ];

    const handleShowDetails = async (data) => {
        setSelectedData(data);
        // console.log('data', data)
        try {
            const history = await fetchHistoryLog(data.id); // API call to fetch the history log
            setHistoryLog(history);
            // console.log('history', history)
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
    const load = async () => {
        try {
            const packageData = (await fetchDrawingfiles()).data.map((item) => {
                const char = item.originalname?.substring(3, 4); // 4th character
                const num = parseInt(char, 10);

                return {
                    ...item,
                    groupKey: num >= 1 && num <= 9 ? num : 'N/A', // only 1–9 allowed
                };
            });
            // console.log('packageData', packageData)
          setRowData(packageData);
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
    };
    //Initial Fetch first open
    useEffect(() => {
        load();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;
    
        // Example: only update when route matches
        if (lastEvent.route === 'drawing') {
        //   console.log('Socket event received:', lastEvent);
          load(); // re-fetch data from API
        }
    }, [lastEvent]);


    // const onGridReady = params => {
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
        console.log('Selected rows:', selectedRows);
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    }

    const handleOnClick = () => {
        navigate('/createdrawingfile');
    };
    const handleShowEdit = (data) => {
        navigate(`/drawingfile/${data}`);
    };
    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!partNoFilter.length || partNoFilter.includes(item.drawing_no)) &&
          (!groupFilter.length || groupFilter.includes(item.groupKey)) &&
          (!NoFilter.length || NoFilter.includes(item.Part_No))
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [ partNoFilter, groupFilter, NoFilter, rowData]);

    const clearFilters = () => {
        setPartNoFilter([]);
        setGroupFilter([]);
        setNoFilter([]);
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by หมวด.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select หมวด."
                    style={{ width: '100%' }}
                    value={groupFilter}
                    onChange={(value) => setGroupFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!partNoFilter.length || partNoFilter.includes(item.drawing_no)) &&
                        (!NoFilter.length || NoFilter.includes(item.Part_No))
                        // (!groupFilter.length || groupFilter.includes(item.groupKey))
                      )
                        .map((item) => item.groupKey))].map((drawing_no) => (
                        <Option key={drawing_no} value={drawing_no}>
                            {drawing_no}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by รุ่น.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select หมวด."
                    style={{ width: '100%' }}
                    value={NoFilter}
                    onChange={(value) => setNoFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!partNoFilter.length || partNoFilter.includes(item.drawing_no)) &&
                        (!groupFilter.length || groupFilter.includes(item.groupKey))
                      )
                        .map((item) => item.Part_No))].map((Part_No) => (
                        <Option key={Part_No} value={Part_No}>
                            {Part_No}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Drawing No.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select Drawing No."
                    style={{ width: '100%' }}
                    value={partNoFilter}
                    onChange={(value) => setPartNoFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        // (!partNoFilter.length || partNoFilter.includes(item.drawing_no))
                        (!groupFilter.length || groupFilter.includes(item.groupKey)) &&
                        (!NoFilter.length || NoFilter.includes(item.Part_No))
                      )
                        .map((item) => item.drawing_no))].map((drawing_no) => (
                        <Option key={drawing_no} value={drawing_no}>
                            {drawing_no}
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
                <button className='btn btn-success btn-sm' style={{ marginBottom: '10px' }} onClick={handleOnClick}>เพิ่มรายการ</button>
                <ExcelExportButton gridApi={gridApi} sellectrow = {sellectrow} columnDefs={columnDefs} Tablename = "งานกึ่ง"/>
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
                Tablename = 'Drawing'
            />
        </>
    )
}

export default Drawingfile;