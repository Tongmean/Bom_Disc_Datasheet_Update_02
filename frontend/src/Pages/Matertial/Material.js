import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchMaterials, fetchHistoryLog, deleteMaterial} from '../../Ultility/Materialapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from './DetailModal';
import { Select, Button, Spin, message } from 'antd'; // Import Ant Design components
import { useNavigate, useLocation } from 'react-router-dom';
import { baseURLMaterial } from '../../Ultility/ApiSetup/api';
import { SocketContext } from '../../Context/SocketContext';
// ✅ Import at top
import DeleteConfirmModal from '../../Components/DeleteConfirmModal';
import { useAuthContext } from '../../Hook/useAuthContext';
import DeleteMultipleConfirm from './DeleteMultipleConfirm';
const { Option } = Select;
const Material = () =>{
    const { user } = useAuthContext();
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null)
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    // Individual filters
    const [filteredData, setFilteredData] = useState([]);
    const [type2Filter, setType2Filter] = useState([]);
    const [idFilter, setIdFilter] = useState([]);
    const [numberFilter, setNumberFilter] = useState([]);
    const [filterwithoutid, setFilterwithoutid] = useState([]);
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const [sellectrow, setSelectedRow] = useState(0);
    const { lastEvent } = useContext(SocketContext);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const columnDefs = [
        { headerName: 'ที่', field: 'id', checkboxSelection: true, headerCheckboxSelection: true},
        { headerName: 'Compact_No (ปรับ)', field: 'Compact_No_Modify' , pinned: 'left' },
        { headerName: 'Compact_No (Catalog)', field: 'Compact_No_Catalog' },
        { headerName: 'Drawing Number', field: 'Drawing_no' },
        { headerName: 'Type Drawing', field: 'Type_Drawing' },
        { headerName: 'เบอร์', field: 'Num' },
        { headerName: 'Sheet', field: 'Sheet' },
        { headerName: 'Date Approve', field: 'Data_Approve' },
        { headerName: 'Edion', field: 'Edion' },
        { headerName: 'รหัสตู้', field: 'Cabinet_Id' },
        { headerName: 'หมายเหตุ', field: 'Remark' },
        { headerName: 'รหัสเอกสาร', field: 'Document_Id' },
        { headerName: 'Type1', field: 'Type1' },
        { headerName: 'Type2', field: 'Type2' },
        { headerName: 'Type3', field: 'Type3' },
        { headerName: 'ID', field: 'ID' },
        { headerName: 'กว้าง', field: 'Width' },
        { headerName: 'ยาว', field: 'Length' },
        { headerName: 'หนา', field: 'Thick' },
        { headerName: 'หนารวมชิม', field: 'Shim_Thick' },
        { headerName: 'สูง', field: 'Height' },
        { headerName: 'ระยะการใช้งาน', field: 'Working_Duration' },
        { headerName: 'ขนาดรู', field: 'Hole_Scale' },
        { headerName: 'จำนวนชิ้น', field: 'Quantity_Shim' },
        { headerName: 'Option', field: 'Option' },
        { headerName: 'Area', field: 'Area' },
        { headerName: 'เจาะรู', field: 'Drill' },
        { headerName: 'ลักษณะชิม', field: 'Type_Shim' },
        { headerName: 'Check Status', field: 'Check_Status' },
        { headerName: 'ตรวจสอบโดย', field: 'Check_By' },
        // { headerName: 'กรอกโดย', field: 'CreateBy' },
        // { headerName: 'กรอกเมื่อ', field: 'CreateAt' },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right' ,
            cellRenderer: (params) => (
                <div>
                    {params.data.uniquename && (
                        <a
                            href={`${baseURLMaterial}/${encodeURIComponent(params.data.uniquename)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <button
                                className="btn btn-info btn-sm"
                                style={{ marginRight: '5px' }}
                            >
                                PDF
                            </button>
                        </a>
                    )}
                    {/* <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleShowDetails(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Detail
                    </button> */}
                    <button
                        className={`btn btn-sm ${
                            params.data.Check_Status === 'Review' ? 'btn-warning' :
                            params.data.Check_Status === 'Reject' ? 'btn-danger' :
                            params.data.Check_Status === 'Wait' ? 'btn-success' :
                            'btn-primary'
                        }`}
                        onClick={() => handleShowDetails(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        D : {params.data.Check_Status || '-'}
                    </button>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleShowEdit(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Edit
                    </button>
                     {user && (user.data.role === 'superadmin' || (user?.data.id === 20 || user?.data.id === 4)) && (
                        <Button className="btn btn-danger btn-sm" onClick={() => handleShowDelete(params.data)}>
                            Delete
                        </Button>
                    )}
                </div>
            ),
        }
    ];
    const handleShowDetails = async (data) => {
        setSelectedData(data);
        try {
            const history = await fetchHistoryLog(data.id); // API call to fetch the history log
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
    

    const load = async () => {
        try {
          const Data = (await fetchMaterials()).data;
        //   console.log('Mapped Data', Data)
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
        if (lastEvent.route === 'material') {
        //   console.log('Socket event received:', lastEvent);
          load(); // re-fetch data from API
        }
    }, [lastEvent]);
    // const onGridReady = params => {
    //     setGridApi(params.api);
    // };
    useEffect(() => {
        const savedFilters = JSON.parse(localStorage.getItem('materialFilters') || '{}');

        setType2Filter(savedFilters.type2Filter || []);
        setNumberFilter(savedFilters.numberFilter || []);
        setIdFilter(savedFilters.idFilter || []);
        // Apply filters immediately after restoring
        handleFilterChange();
    }, [rowData]);

    // 🟡 Save filters to localStorage
    useEffect(() => {
        const filters = {
            type2Filter,
            idFilter,
            numberFilter
            
        };
        localStorage.setItem('materialFilters', JSON.stringify(filters));
    }, [    type2Filter,
            idFilter,
            numberFilter
        ]
    );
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
      
    // Show delete modal
    const handleShowDelete = (record) => {
    console.log('Deleted record:', record);
    setRecordToDelete(record);
    setDeleteModalOpen(true);
    };

    // Confirm delete handler
    const handleConfirmDelete = async () => {
        setLoading(true);
        try {
            const result = await deleteMaterial(recordToDelete.id);
            message.success(result.msg);
            await load(); // reload table
        } catch (error) {
            message.error('Error deleting data');
        } finally {
            setDeleteModalOpen(false);
            setRecordToDelete(null);
            setLoading(false);
        }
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
        // console.log('Selected rows:', selectedRows.length);
        setSelectedRows(selectedRows);

        setSelectedRow(selectedRows.length)
    };

    const handleOnClick = () => {
        navigate('/createcomponentpart');
    };
    const handleOnClickbyexcel = () => {
        navigate('/createcomponentpartyexcel');
    };
    const handleShowEdit = (data) => {
        navigate(`/componentpart/${data.id}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!idFilter.length || idFilter.includes(item.ID)) &&
          (!type2Filter.length || type2Filter.includes(item.Type2)) &&
          (!numberFilter.length || numberFilter.includes(item.Num))
        );
        const filteredwithoutiddata = rowData.filter((item) =>
          (!type2Filter.length || type2Filter.includes(item.Type2)) &&
          (!numberFilter.length || numberFilter.includes(item.Num))
        );
        setFilteredData(filtered);
        setFilterwithoutid(filteredwithoutiddata)
        // console.log('filteredwithoutiddata', filteredwithoutiddata)
    };
 
    
    
    
    useEffect(handleFilterChange, [idFilter, type2Filter, numberFilter, rowData]);

    const clearFilters = () => {
        setIdFilter([]);
        setType2Filter([]);
        setNumberFilter([])
        localStorage.removeItem('materialFilters');
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by เบอร์.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select เบอร์."
                    style={{ width: '100%' }}
                    value={numberFilter}
                    onChange={(value) => setNumberFilter(value)}
                    >
                    {[...new Set(rowData.map((item) => item.Num))].map((Num) => (
                        <Option key={Num} value={Num}>
                            {Num}
                        </Option>
                    ))}
                    </Select>
                </div>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Type 2:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select Type 2"
                    style={{ width: '100%' }}
                    value={type2Filter}
                    onChange={(value) => setType2Filter(value)}
                    >
                    {[...new Set(rowData.map((item) => item.Type2))].map((Type2) => (
                        <Option key={Type2} value={Type2}>
                            {Type2}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by ID:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select ID"
                    style={{ width: '100%' }}
                    value={idFilter}
                    onChange={(value) => setIdFilter(value)}
                    >
                    {[...new Set(
                        filterwithoutid.map((item) => item.ID))].map((Id) => (
                        <Option key={Id} value={Id}>
                            {Id}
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
                <button className='btn btn-warning btn-sm' style={{ marginBottom: '10px' ,marginLeft: '10px'}} onClick={handleOnClickbyexcel}>เพิ่มรายการ By Excel</button>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "Component-Part"/>
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
                <DeleteMultipleConfirm
                    selectedRows={selectedRows}
                    onSuccess={load}
                />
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
                Tablename = 'Component-Part'
            />
            <DeleteConfirmModal
                open={deleteModalOpen}
                record={recordToDelete}
                loading={loading}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteModalOpen(false)}
            />


        </>
    )
}

export default Material;