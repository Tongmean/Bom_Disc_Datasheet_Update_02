import React, { useState, useEffect, useRef , useContext} from 'react';
import { baseURLshim, baseURL } from '../../Ultility/ApiSetup/api';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchShimfiles, fetchHistoryLog} from '../../Ultility/Shimfileapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { useNavigate, useLocation } from 'react-router-dom';
import DetailModal from '../Shimfile/DetailModal'
import { SocketContext } from '../../Context/SocketContext';
import { Select, Button } from 'antd'; // Import Ant Design components
const { Option } = Select;

const Shimfile = () =>{
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null)
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [partNoFilter, setPartNoFilter] = useState([]);
    const [filteredData, setFilteredData] = useState([]);

    const navigate = useNavigate();
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const { lastEvent } = useContext(SocketContext);

    const columnDefs = [
        { headerName: 'No', field: 'id' , checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'Compact No (ปรับ)', field: 'shim_no' },
        { headerName: 'File name', field: 'unqiuename' },
        // { headerName: 'File path', field: 'path' },
        {
            headerName: 'File path',
            field: 'path',
            cellRenderer: params => `${baseURL}/${encodeURIComponent(params.data.path)}`
        },
        {
            headerName: 'Actions',
            field: 'actions',
            cellRenderer: (params) => (
                <div>
                    <>
                        
                        <a
                            href={`${baseURLshim}/${encodeURIComponent(params.data.unqiuename)}`} // Use drawingPath as the link
                            target="_blank" // Open link in new tab
                            rel="noopener noreferrer" // Security best practice
                            >
                            <button
                                className="btn btn-warning btn-sm"
                                style={{ marginRight: '5px' }}
                            >
                                S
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
          const Data = (await fetchShimfiles()).data;
          // console.log('aa', Data)
          setRowData(Data); // Set the users from the API response
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
    };
    useEffect(() => {
        load();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;
    
        // Example: only update when route matches
        if (lastEvent.route === 'shim') {
          console.log('Socket event received:', lastEvent);
          load(); // re-fetch data from API
        }
    }, [lastEvent]);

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
        navigate('/createshimfile');
    };
    const handleShowEdit = (data) => {
        navigate(`/shimfile/${data}`);
    };
    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!partNoFilter.length || partNoFilter.includes(item.shim_no))
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [ partNoFilter, rowData]);

    const clearFilters = () => {
        setPartNoFilter([]);
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Compact No.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select Compact No."
                    style={{ width: '100%' }}
                    value={partNoFilter}
                    onChange={(value) => setPartNoFilter(value)}
                    >
                    {[...new Set(filteredData.map((item) => item.shim_no))].map((shim_no) => (
                        <Option key={shim_no} value={shim_no}>
                            {shim_no}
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
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename = "shim"/>
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
            </div>
            {loading ? (
                <div>Loading...</div>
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
                Tablename = 'shim'
            />
        </>
    )
}

export default Shimfile;