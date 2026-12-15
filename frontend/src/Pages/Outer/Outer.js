import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchOuters, fetchHistoryLog, deleteOuter} from '../../Ultility/Outerapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../Outer/DetailModal'
import { Spin, Select, Button, message } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';
import DeleteConfirmModal from '../../Components/DeleteConfirmModal';
import { useAuthContext } from '../../Hook/useAuthContext';
const { Option } = Select;

const Outer = () =>{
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
    const [num_OuterFilter, setNum_OuterFilter] = useState([]);
    const [outer_IdFilter, setOuter_IdFilter] = useState([]);
    const [erp_Name_InnerFilter, setErp_Name_InnerFilter] = useState([]);
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const { lastEvent } = useContext(SocketContext);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState(null);
    const [sellectrow, setSelectedRow] = useState(0);
    const columnDefs = [
        { headerName: 'No', field: 'id', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'แบบการบรรจุ', field: 'Outer_Id', pinned: 'left'  },
        { headerName: 'รหัส Erp (Outer)', field: 'Erp_Id_Outer' },
        { headerName: 'ชื่อ Erp (Outer)', field: 'Name_Erp_Outer' },
        { headerName: 'เบอร์กล่อง (Outer)', field: 'Num_Outer' },
        { headerName: 'รหัส ERP (Inner)', field: 'Erp_Id_Inner' },
        { headerName: 'ชื่อ Erp (Inner)', field: 'Name_Erp_Inner' },
        { headerName: 'Die Cut', field: 'Die_Cut' },
        { headerName: 'จำนวน Set/ Outer', field: 'Set_Per_Outer' },
        { headerName: 'จำนวน Outer/ พาเลท', field: 'Outer_Per_pallet' },
        { headerName: 'จำนวน Set/ พาเลท', field: 'Set_Per_Pallet' },
        { headerName: 'รหัส ERP กระดาษฉากครอบมุมพาเลท', field: 'Corner_Paper_Erp_Id_1' },
        { headerName: 'ชื่อ ERP กระดาษฉากครอบมุมพาเลท', field: 'Corner_Paper_Erp_Name_1' },
        { headerName: 'จำนวนกระดาษฉากครอบมุมพาเลท', field: 'Corner_Num_1' },
        { headerName: 'รหัส ERP กระดาษฉากครอบรองสายรัด', field: 'Corner_Paper_Erp_Id_2' },
        { headerName: 'ชื่อ ERP กระดาษฉากครอบรองสายรัด', field: 'Corner_Paper_Erp_Name_2' },
        { headerName: 'จำนวนกระดาษฉากครอบรองสายรัด', field: 'Corner_Num_2' },
        { headerName: 'น้ำหนัก', field: 'Weight' },
        { headerName: 'รหัส ERP ไม้อัด', field: 'Plywood_Erp_Id' },
        { headerName: 'ชื่อ ERP ไม้อัด', field: 'Plywood_Erp_Name' },
        { headerName: 'จำนวนไม้อัด', field: 'Plywood_Num' },
        { headerName: 'รหัส ERP พาเลท', field: 'Palete_Erp_Id' },
        { headerName: 'ชื่อ ERP พาเลท', field: 'Palete_Erp_Name' },
        { headerName: 'จำนวนพาเลท', field: 'Palete_Num' },
        { headerName: 'รหัส ERP กระดาษ ลูกฟูก', field: 'Corrugate_paper_Erp_Id' },
        { headerName: 'ชื่อ ERP กระดาษ ลูกฟูก', field: 'Corrugate_paper_Erp_Name' },
        { headerName: 'จำนวนกระดาษ ลูกฟูก', field: 'Corrugate_paper_Num' },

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
                    {/* {user && (user.data.role === 'superadmin' || user?.data.id === 20) && (
                        <Button className="btn btn-danger btn-sm" onClick={() => handleShowDelete(params.data)}>
                            Delete
                        </Button>
                    )} */}
                    {(user?.data?.role === 'superadmin' || [6, 16, 18].includes(user?.data?.id)) && (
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


    const loadouter = async () => {
        try {
          const Data = (await fetchOuters()).data;
          setRowData(Data); // Set the users from the API response
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
      };
    useEffect(() => {
        loadouter();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;
    
        // Example: only update when route matches
        if (lastEvent.route === 'outer') {
        //   console.log('Socket event received:', lastEvent);
            loadouter(); // re-fetch data from API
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
            const result = await deleteOuter(recordToDelete.id);
            message.success(result.msg);
            await loadouter(); // reload table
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
        navigate('/createouter');
    };
    const handleShowEdit = (data) => {
        navigate(`/outer/${data.id}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!num_OuterFilter.length || num_OuterFilter.includes(item.Num_Outer)) &&
          (!outer_IdFilter.length || outer_IdFilter.includes(item.Outer_Id)) &&
          (!erp_Name_InnerFilter.length || erp_Name_InnerFilter.includes(item.Name_Erp_Inner))
        );
        
        setFilteredData(filtered);
    };
 
    
    
    
    useEffect(handleFilterChange, [num_OuterFilter, outer_IdFilter, erp_Name_InnerFilter, rowData]);

    const clearFilters = () => {
        setNum_OuterFilter([]);
        setOuter_IdFilter([]);
        setErp_Name_InnerFilter([])
    };
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by รูปแบบการบรรจุ Outer.:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select เบอร์."
                    style={{ width: '100%' }}
                    value={outer_IdFilter}
                    onChange={(value) => setOuter_IdFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!num_OuterFilter.length || num_OuterFilter.includes(item.Num_Outer)) &&
                        // (!outer_IdFilter.length || outer_IdFilter.includes(item.Outer_Id)) &&
                        (!erp_Name_InnerFilter.length || erp_Name_InnerFilter.includes(item.Name_Erp_Inner))
                      )
                        .map((item) => item.Outer_Id))].map((Outer_Id) => (
                        <Option key={Outer_Id} value={Outer_Id}>
                            {Outer_Id}
                        </Option>
                    ))}
                    </Select>
                </div>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by เบอร์ Outer:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select Type 2"
                    style={{ width: '100%' }}
                    value={num_OuterFilter}
                    onChange={(value) => setNum_OuterFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        // (!num_OuterFilter.length || num_OuterFilter.includes(item.Num_Outer)) &&
                        (!outer_IdFilter.length || outer_IdFilter.includes(item.Outer_Id)) &&
                        (!erp_Name_InnerFilter.length || erp_Name_InnerFilter.includes(item.Name_Erp_Inner))
                      )
                        .map((item) => item.Num_Outer))].map((Num_Outer) => (
                        <Option key={Num_Outer} value={Num_Outer}>
                            {Num_Outer}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by ชื่อกล่อง:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select ID"
                    style={{ width: '100%' }}
                    value={erp_Name_InnerFilter}
                    onChange={(value) => setErp_Name_InnerFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!num_OuterFilter.length || num_OuterFilter.includes(item.Num_Outer)) &&
                        (!outer_IdFilter.length || outer_IdFilter.includes(item.Outer_Id)) 
                        // (!erp_Name_InnerFilter.length || erp_Name_InnerFilter.includes(item.Name_Erp_Inner))
                      )
                        
                        .map((item) => item.Name_Erp_Inner))].map((Name_Erp_Inner) => (
                        <Option key={Name_Erp_Inner} value={Name_Erp_Inner}>
                            {Name_Erp_Inner}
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
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "การบรรจุ-Outer"/>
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
                Tablename = 'การบรรจุ-Outer'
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

export default Outer;