import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchPackages, fetchHistoryLog, deletePackage} from '../../Ultility/Packageapi';
import { baseURLpackage} from '../../Ultility/ApiSetup/api';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../Package/DetailModal'
import { Select, Button, Spin, message } from 'antd'; // Import Ant Design components
import { useNavigate, useLocation } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';
import DeleteConfirmModal from '../../Components/DeleteConfirmModal';
import { useAuthContext } from '../../Hook/useAuthContext';
const { Option } = Select;
const Package = () =>{
    const { user } = useAuthContext();
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null)
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    // Individual filters
    const [filteredData, setFilteredData] = useState([]);
    const [pkFilter, setPkFilter] = useState([]);
    const [matcatFilter, setMatcatFilter] = useState([]);
    const [submatcatFilter, setSubmatcatFilter] = useState([]);
    const [groupFilter, setGroupFilter] = useState([]);
    const [erpidFilter, setErpidFilter] = useState([]);
    
    const [sellectrow, setSelectedRow] = useState(0);
    const { lastEvent } = useContext(SocketContext);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState(null);
    const columnDefs = [
        { headerName: 'No', field: 'id', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'รหัสเรียก', field: 'Rm_Pk_Id' ,pinned: 'left'},
        { headerName: 'กลุ่มสินค้า', field: 'Mat_Cat' },
        { headerName: 'กลุ่ม', field: 'Group' },
        { headerName: 'กลุ่มสินค้าย่อย', field: 'Sub_Mat_Cat' },


        { headerName: 'รหัสสินค้า Erp', field: 'Erp_Id' },
        { headerName: 'ชื่อสินค้า Erp', field: 'Name_Erp' },
        { headerName: 'ขนาด (Demension)', field: 'Dimension' },
        { headerName: 'น้ำหนัก', field: 'Weight' },
        { headerName: 'Spec', field: 'Spec' },
        { headerName: 'หน่วย', field: 'Unit' },
        { headerName: 'Status', field: 'Status' },
        // { headerName: 'Check Status', field: 'Check_Status' },
        // { headerName: 'กรอกโดย', field: 'Check_By' },
        // { headerName: 'กรอกเมื่อ', field: 'CreateAt' },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
            cellRenderer: (params) => (
                <div>
                    {params.data.unqiuename && (
                        <a
                            href={`${baseURLpackage}/${encodeURIComponent(params.data.unqiuename)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <button
                                className="btn btn-info btn-sm"
                                style={{ marginRight: '5px' }}
                            >
                                P
                            </button>
                        </a>
                    )}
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
                    {(user?.data?.role === 'superadmin' || [6, 16, 18,5].includes(user?.data?.id)) && (
                        <Button 
                            className="btn btn-danger btn-sm" 
                            onClick={() => handleShowDelete(params.data)}
                        >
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

    const loadpackages = async () => {
        try {
          const packageData = (await fetchPackages()).data;
          setRowData(packageData); // Set the users from the API response
        //   console.log('packageData', packageData)
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
    };

    useEffect(() => {
        loadpackages();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;
    
        // Example: only update when route matches
        if (lastEvent.route === 'package') {
        //   console.log('Socket event received:', lastEvent);
          loadpackages(); // re-fetch data from API
        }
    }, [lastEvent]);

    useEffect(() => {
        const savedFilters = JSON.parse(localStorage.getItem('packageFilters') || '{}');

        setPkFilter(savedFilters.pkFilter || []);
        setMatcatFilter(savedFilters.matcatFilter || []);
        setSubmatcatFilter(savedFilters.submatcatFilter || []);
        setGroupFilter(savedFilters.groupFilter || []);
        setErpidFilter(savedFilters.erpidFilter || []);
        handleFilterChange();
    }, [rowData]);

    // 🟡 Save filters to localStorage
    useEffect(() => {
        const filters = {
            pkFilter,
            matcatFilter,
            submatcatFilter,
            groupFilter,
            erpidFilter
            
        };
        localStorage.setItem('packageFilters', JSON.stringify(filters));
    }, [     pkFilter,
            matcatFilter,
            submatcatFilter,
            groupFilter,
            erpidFilter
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
            const result = await deletePackage(recordToDelete.id);
            message.success(result.msg);
            await loadpackages(); // reload table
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
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };

    const handleOnClick = () => {
        navigate('/createPackage');
    };
    const handleShowEdit = (data) => {
        navigate(`/package/${data.id}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!pkFilter.length || pkFilter.includes(item.Rm_Pk_Id)) &&
          (!groupFilter.length || groupFilter.includes(item.Group)) &&
          (!matcatFilter.length || matcatFilter.includes(item.Mat_Cat)) &&
          (!erpidFilter.length || erpidFilter.includes(item.Erp_Id)) &&
          (!submatcatFilter.length || submatcatFilter.includes(item.Sub_Mat_Cat))
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [erpidFilter, submatcatFilter,matcatFilter, pkFilter, groupFilter, rowData]);

    const clearFilters = () => {
        setSubmatcatFilter([])
        setMatcatFilter([])
        setPkFilter([])
        setGroupFilter([])
        setErpidFilter([])
        localStorage.removeItem('packageFilters');
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 45%' }}>
                    <label>Filter by กลุ่มสินค้า</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select กลุ่มสินค้า"
                    style={{ width: '100%' }}
                    value={matcatFilter}
                    onChange={(value) => setMatcatFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!pkFilter.length || pkFilter.includes(item.Rm_Pk_Id)) &&
                        (!groupFilter.length || groupFilter.includes(item.Group)) &&
                        // (!matcatFilter.length || matcatFilter.includes(item.Mat_Cat)) &&
                        (!erpidFilter.length || erpidFilter.includes(item.Mat_Cat)) &&
                        (!submatcatFilter.length || submatcatFilter.includes(item.Sub_Mat_Cat))
                      )
                        .map((item) => item.Mat_Cat))].map((Mat_Cat) => (
                        <Option key={Mat_Cat} value={Mat_Cat}>
                            {Mat_Cat}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 45%' }}>
                    <label>Filter by กลุ่ม.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select กลุ่ม"
                    style={{ width: '100%' }}
                    value={groupFilter}
                    onChange={(value) => setGroupFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!pkFilter.length || pkFilter.includes(item.Rm_Pk_Id)) &&
                        // (!groupFilter.length || groupFilter.includes(item.Group)) &&
                        (!matcatFilter.length || matcatFilter.includes(item.Mat_Cat)) &&
                        (!erpidFilter.length || erpidFilter.includes(item.Mat_Cat)) &&
                        (!submatcatFilter.length || submatcatFilter.includes(item.Sub_Mat_Cat))
                      )
                        .map((item) => item.Group))].map((group) => (
                        <Option key={group} value={group}>
                            {group}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by กลุ่มสินค้าย่อย</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select กลุ่มสินค้าย่อย"
                    style={{ width: '100%' }}
                    value={submatcatFilter}
                    onChange={(value) => setSubmatcatFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!pkFilter.length || pkFilter.includes(item.Rm_Pk_Id)) &&
                        (!groupFilter.length || groupFilter.includes(item.Group)) &&
                        (!matcatFilter.length || matcatFilter.includes(item.Mat_Cat)) &&
                        (!erpidFilter.length || erpidFilter.includes(item.Mat_Cat))
                        // (!submatcatFilter.length || submatcatFilter.includes(item.Sub_Mat_Cat))
                      )
                        
                        .map((item) => item.Sub_Mat_Cat))].map((Sub_Mat_Cat) => (
                        <Option key={Sub_Mat_Cat} value={Sub_Mat_Cat}>
                            {Sub_Mat_Cat}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by รหัสเรียก</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select รหัสเรียก"
                    style={{ width: '100%' }}
                    value={pkFilter}
                    onChange={(value) => setPkFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        // (!pkFilter.length || pkFilter.includes(item.Rm_Pk_Id)) &&
                        (!groupFilter.length || groupFilter.includes(item.Group)) &&
                        (!matcatFilter.length || matcatFilter.includes(item.Mat_Cat)) &&
                        (!erpidFilter.length || erpidFilter.includes(item.Mat_Cat)) &&
                        (!submatcatFilter.length || submatcatFilter.includes(item.Sub_Mat_Cat))
                      )
                        .map((item) => item.Rm_Pk_Id))].map((Rm_Pk_Id) => (
                        <Option key={Rm_Pk_Id} value={Rm_Pk_Id}>
                            {Rm_Pk_Id}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by รหัส ERP</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select ERP"
                    style={{ width: '100%' }}
                    value={erpidFilter}
                    onChange={(value) => setErpidFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!pkFilter.length || pkFilter.includes(item.Rm_Pk_Id)) &&
                        (!groupFilter.length || groupFilter.includes(item.Group)) &&
                        (!matcatFilter.length || matcatFilter.includes(item.Mat_Cat)) &&
                        // (!erpidFilter.length || erpidFilter.includes(item.Mat_Cat)) &&
                        (!submatcatFilter.length || submatcatFilter.includes(item.Sub_Mat_Cat))
                      )
                        .map((item) => item.Erp_Id))].map((Erp_Id) => (
                        <Option key={Erp_Id} value={Erp_Id}>
                            {Erp_Id}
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
                <ExcelExportButton gridApi={gridApi} sellectrow = {sellectrow} columnDefs={columnDefs} Tablename = "Package"/>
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
                Tablename = 'RM&PK'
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

export default Package;