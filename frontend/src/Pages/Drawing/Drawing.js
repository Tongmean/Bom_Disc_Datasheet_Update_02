import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchDrawings, fetchHistoryLog, deleteDrawing} from '../../Ultility/Drawingapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../Drawing/DetailModal'
import { Select, Button, Spin, message} from 'antd'; // Import Ant Design components
import { useNavigate, useLocation } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';
import { useAuthContext } from '../../Hook/useAuthContext';
import DeleteConfirmModal from '../../Components/DeleteConfirmModal';

const { Option } = Select;
const Drawing = () =>{
    const { user } = useAuthContext();
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null)
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);
    // Individual filters
    const [filteredData, setFilteredData] = useState([]);
    const [partNoFilter, setPartNoFilter] = useState([]);
    const [numberFilter, setNumberFilter] = useState([]);
    const [checkStatusfilter, setCheckstatusFilter] = useState([]);
    const navigate = useNavigate();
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
    const columnDefs = [
        { headerName: 'No', field: 'No', checkboxSelection: true, headerCheckboxSelection: true},
        { headerName: 'Compact No (ปรับ)', field: 'Compact_No_Modify_Drawing' , pinned: 'left' },
        { headerName: 'Part No.', field: 'Part_No' },
        { headerName: 'รหัส ERP BP1', field: 'Erp_Id_BP1' },
        { headerName: 'ชื่อ ERP BP1', field: 'Name_BP1' },
        { headerName: 'ID BP1', field: 'Id_BP1' },
        { headerName: 'จำนวน BP1', field: 'Quantity_BP1' },
        { headerName: 'ความหนาผ้า 1', field: 'Thickness_Pad1' },

        { headerName: 'รหัส ERP BP2', field: 'Erp_Id_BP2' },
        { headerName: 'ชื่อ ERP BP2', field: 'Name_BP2' },
        { headerName: 'ID BP2', field: 'Id_BP2' },
        { headerName: 'จำนวน BP2', field: 'Quantity_BP2' },
        { headerName: 'ความหนาผ้า 2', field: 'Thickness_Pad2' },

        { headerName: 'รหัส ERP BP3', field: 'Erp_Id_BP3' },
        { headerName: 'ชื่อ ERP BP3', field: 'Name_BP3' },
        { headerName: 'ID BP3', field: 'Id_BP3' },
        { headerName: 'จำนวน BP3', field: 'Quantity_BP3' },
        { headerName: 'ความหนาผ้า 3', field: 'Thickness_Pad3' },

        { headerName: 'รหัส ERP BP4', field: 'Erp_Id_BP4' },
        { headerName: 'ชื่อ ERP BP4', field: 'Name_BP4' },
        { headerName: 'ID BP4', field: 'Id_BP4' },
        { headerName: 'จำนวน BP4', field: 'Quantity_BP4' },
        { headerName: 'ความหนาผ้า 4', field: 'Thickness_Pad4' },

        { headerName: 'รหัส ERP WD1', field: 'Erp_Id_WD1' },
        { headerName: 'ชื่อ ERP WD1', field: 'Name_WD1' },
        { headerName: 'ID WD1', field: 'Id_WD1' },
        { headerName: 'จำนวน WD1', field: 'Quantity_WD1' },

        { headerName: 'รหัส ERP WD2', field: 'Erp_Id_WD2' },
        { headerName: 'ชื่อ ERP WD2', field: 'Name_WD2' },
        { headerName: 'ID WD2', field: 'Id_WD2' },
        { headerName: 'จำนวน WD2', field: 'Quantity_WD2' },

        { headerName: 'รหัส ERP WD3', field: 'Erp_Id_WD3' },
        { headerName: 'ชื่อ ERP WD3', field: 'Name_WD3' },
        { headerName: 'ID WD3', field: 'Id_WD3' },
        { headerName: 'จำนวน WD3', field: 'Quantity_WD3' },
        { headerName: 'Status', field: 'Status' },

        { headerName: 'Check Status', field: 'Check_Status' },
        { headerName: 'Remark', field: 'Remark' },
        // { headerName: 'กรอกเมื่อ', field: 'CreateAt' },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right' ,
            cellRenderer: (params) => (
                <div>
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
                        Detail: {params.data.Check_Status || '-'}
                    </button>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleShowEdit(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Edit
                    </button>
                        {user && (user.data.role === 'superadmin' || (user?.data.id === 20 || user?.data.id === 4 || user?.data.id === 5)) && (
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
            const history = await fetchHistoryLog(data.No); // API call to fetch the history log
            setHistoryLog(history);
            console.log('history', history)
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
          const packageData = (await fetchDrawings()).data;
          
          const mappedData = packageData.map(i => ({
              No: i.id,
              Compact_No_Modify_Drawing: i.Compact_No_Modify_Drawing,
              Part_No: i.Part_No,
              Erp_Id_BP1: i.Erp_Id_BP1,
              Name_BP1: i.Name_BP1,
              Id_BP1: i.Id_BP1,
              Quantity_BP1: i.Quantity_BP1,
              Thickness_Pad1: i.Thickness_Pad1,

              Erp_Id_BP2: i.Erp_Id_BP2,
              Name_BP2: i.Name_BP2,
              Id_BP2: i.Id_BP2,
              Quantity_BP2: i.Quantity_BP2,
              Thickness_Pad2: i.Thickness_Pad2,

              Erp_Id_BP3: i.Erp_Id_BP3,
              Name_BP3: i.Name_BP3,
              Id_BP3: i.Id_BP3,
              Quantity_BP3: i.Quantity_BP3,
              Thickness_Pad3: i.Thickness_Pad3,

              Erp_Id_BP4: i.Erp_Id_BP4,
              Name_BP4: i.Name_BP4,
              Id_BP4: i.Id_BP4,
              Quantity_BP4: i.Quantity_BP4,
              Thickness_Pad4: i.Thickness_Pad4,

              Erp_Id_WD1: i.Erp_Id_WD1,
              Name_WD1: i.Name_WD1,
              Id_WD1: i.Id_WD1,
              Quantity_WD1: i.Quantity_WD1,

              Erp_Id_WD2: i.Erp_Id_WD2,
              Name_WD2: i.Name_WD2,
              Id_WD2: i.Id_WD2,
              Quantity_WD2: i.Quantity_WD2,

              Erp_Id_WD3: i.Erp_Id_WD3,
              Name_WD3: i.Name_WD3,
              Id_WD3: i.Id_WD3,
              Quantity_WD3: i.Quantity_WD3,
              Status: i.Status,

              Check_Status:i.Check_Status,
              Check_By:i.Check_By,
              Check_At:i.Check_At,
              Remark:i.Remark,
   

              CreateBy: i.CreateBy,
              CreateAt: i.CreateAt

          }));
          // console.log('Mapped Data', mappedData)
          setRowData(mappedData); // Set the users from the API response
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

    useEffect(() => {
        const savedFilters = JSON.parse(localStorage.getItem('drawingFilters') || '{}');

        setPartNoFilter(savedFilters.partNoFilter || []);
        setNumberFilter(savedFilters.numberFilter || []);
        setCheckstatusFilter(savedFilters.checkStatusfilter || []);
        // Apply filters immediately after restoring
        handleFilterChange();
    }, [rowData]);

    // 🟡 Save filters to localStorage
    useEffect(() => {
        const filters = {
            checkStatusfilter,
            partNoFilter,
            numberFilter
            
        };
        localStorage.setItem('drawingFilters', JSON.stringify(filters));
    }, [ partNoFilter, numberFilter, checkStatusfilter]);
    // const onGridReady = params => {
    //     setGridApi(params.api);
    // };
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
    // Show delete modal
    const handleShowDelete = (record) => {
    // console.log('Deleted record:', record);
    setRecordToDelete(record);
    setDeleteModalOpen(true);
    };

    // Confirm delete handler
    const handleConfirmDelete = async () => {
        setLoading(true);
        try {
            const result = await deleteDrawing(recordToDelete.No);
            message.success(result.msg || 'Deleted successfully');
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
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };

    const handleOnClick = () => {
        navigate('/createdrawing');
    };
    const handleShowEdit = (data) => {
        navigate(`/drawing/${data.No}`);
    };
    
    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
          (!numberFilter.length || numberFilter.includes(item.Compact_No_Modify_Drawing)) &&
          (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status))
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [ checkStatusfilter, partNoFilter, numberFilter, rowData]);

    const clearFilters = () => {
        setPartNoFilter([]);
        setNumberFilter([])
        setCheckstatusFilter([])
        localStorage.removeItem('drawingFilters');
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
                    placeholder="Select Part No."
                    style={{ width: '100%' }}
                    value={partNoFilter}
                    onChange={(value) => setPartNoFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        // (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        (!numberFilter.length || numberFilter.includes(item.Compact_No_Modify_Drawing)) &&
                        (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status))
                      )
                        .map((item) => item.Part_No))].map((partNo) => (
                        <Option key={partNo} value={partNo}>
                        {partNo}
                        </Option>
                    ))}
                    </Select>
                </div>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Compact No:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select Compact No"
                    style={{ width: '100%' }}
                    value={numberFilter}
                    onChange={(value) => setNumberFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        // (!numberFilter.length || numberFilter.includes(item.Compact_No_Modify_Drawing))
                        (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status))
                      )
                        .map((item) => item.Compact_No_Modify_Drawing))].map((Num) => (
                        <Option key={Num} value={Num}>
                        {Num}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by สถานะ.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select สถานะ."
                    style={{ width: '100%' }}
                    value={checkStatusfilter}
                    onChange={(value) => setCheckstatusFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        (!numberFilter.length || numberFilter.includes(item.Compact_No_Modify_Drawing))
                        // (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status))
                      )
                        .map((item) => item.Check_Status))].map((partNo) => (
                        <Option key={partNo} value={partNo}>
                        {partNo}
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
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "Drawing"/>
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
                historyLog={historyLog}
                Tablename = 'Drawing'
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

export default Drawing;