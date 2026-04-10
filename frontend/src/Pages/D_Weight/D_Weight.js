import React, { useState, useEffect, useRef, useContext} from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {deleteD_Weightapi, fetchD_Weights, fetchHistoryLog} from '../../Ultility/D_Weight';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../D_Weight/DetailModal'
import { Select, Button, Spin, message } from 'antd'; // Import Ant Design components
import { useNavigate, useLocation } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';
import { useAuthContext } from '../../Hook/useAuthContext';
import DeleteConfirmModal from '../../Components/DeleteConfirmModal';
const { Option } = Select;
const D_Weight = () =>{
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
    const [gradingFilter, setGradingFilter] = useState([]);
    const [mold_Code_Cold_Filter, setMold_Code_Cold] = useState([]);
    const [mold_Code_Hot_Filter, setMold_Code_Hot] = useState([]);
    const [codefilter, setCodefilter ] = useState([])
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
        { headerName: 'No', field: 'No', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'Data Sheet No. (Weight)', field: 'Data_Sheet_No', pinned: 'left' },
        { headerName: 'Compact No.', field: 'Compact_No' },
        { headerName: 'พื้นที่ (mm^2).', field: 'Area' },
        { headerName: 'สูตร', field: 'Formulation' },
        { headerName: 'เกรด', field: 'Chem_Grade' },
        { headerName: 'รหัสแม่พิมพ์เย็น', field: 'Mold_Code_Cold' },
        { headerName: 'รหัสแม่พิมพ์ร้อน', field: 'Mold_Code_Hot' },
        { headerName: 'น้ำหนักเคมี F', field: 'Weight_F' },
        { headerName: 'เกรดเคมี Under layer', field: 'Chem_Grade_U' },
        { headerName: 'น้ำหนักเคมี U', field: 'Weight_U' },

        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
            cellRenderer: (params) => (
                <div>
                    
                    <button
                        className= "btn btn-primary btn-sm"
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
                    {user && (user.data.role === 'superadmin' || (user?.data.id === 10 )) && (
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
        } catch (error) {
            console.error('Failed to fetch history log:', error.message);
            setError(error.message);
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
          const Data = (await fetchD_Weights()).data;
          // console.log('packageData',packageData)
          const mappedData = Data.map(i => ({

              No: i.id,
              Data_Sheet_No: i.Data_Sheet_No,
              Compact_No: i.Compact_No,
              Formulation: i.Formulation,
              Chem_Grade: i.Chem_Grade,
              Mold_Code_Cold: i.Mold_Code_Cold,
              Mold_Code_Hot: i.Mold_Code_Hot,
              Weight_F: i.Weight_F,
              Weight_U: i.Weight_U,
              Chem_Grade_U: i.Chem_Grade_U,
              Area: i.Area,
              CreateBy: i.CreateBy,
              CreateAt: i.CreateAt,
          
          }));
          // console.log('Mapped Data', mappedData)
          setRowData(mappedData); // Set the users from the API response
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
      };
  
    useEffect(() => {
        loadData();
    }, []);
    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;

        // Example: only update when route matches
        if (lastEvent.route === 'Weight') {
        // console.log('Socket event received:', lastEvent);
        loadData(); // re-fetch data from API
        }
    }, [lastEvent]);
    useEffect(() => {
        const savedFilters = JSON.parse(localStorage.getItem('D_WeightFilters') || '{}');

        setGradingFilter(savedFilters.gradingFilter || []);
        setPartNoFilter(savedFilters.partNoFilter || []);
        setMold_Code_Cold(savedFilters.mold_Code_Cold_Filter || []);
        setMold_Code_Hot(savedFilters.mold_Code_Hot_Filter || []);
        setCodefilter(savedFilters.codefilter || []);

        // Apply filters immediately after restoring
        handleFilterChange();
    }, [rowData]);

  // 🟡 Save filters to localStorage
    useEffect(() => {
        const filters = {
            gradingFilter,
            partNoFilter,
            mold_Code_Cold_Filter,
            mold_Code_Hot_Filter,
            codefilter,
        };
        localStorage.setItem('D_WeightFilters', JSON.stringify(filters));
    }, [gradingFilter, partNoFilter, mold_Code_Cold_Filter, mold_Code_Hot_Filter, codefilter]);   
    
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
    // console.log('recordToDelete', recordToDelete);
    setRecordToDelete(record);
    setDeleteModalOpen(true);
    };

    // Confirm delete handler
    const handleConfirmDelete = async () => {
        setLoading(true);
        try {
            const result = await deleteD_Weightapi(recordToDelete.No);
            message.success(result.msg || 'Deleted successfully');
            await loadData(); // reload table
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
        // console.log('Selected rows:', selectedRows);
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };

    const handleOnClick = () => {
        navigate('/createdweight');
    };
    const handleShowEdit = (data) => {
        navigate(`/dweight/${data.No}`);
    };
    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!mold_Code_Cold_Filter.length || mold_Code_Cold_Filter.includes(item.Mold_Code_Cold)) &&
          (!mold_Code_Hot_Filter.length || mold_Code_Hot_Filter.includes(item.Mold_Code_Hot)) &&
          (!partNoFilter.length || partNoFilter.includes(item.Compact_No)) &&
          (!gradingFilter.length || gradingFilter.includes(item.Chem_Grade)) &&
          (!codefilter.length || codefilter.includes(item.Data_Sheet_No))
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [ partNoFilter, gradingFilter,mold_Code_Cold_Filter, mold_Code_Hot_Filter, codefilter , rowData]);

    const clearFilters = () => {
        setPartNoFilter([]);
        setGradingFilter([])
        setMold_Code_Cold([])
        setMold_Code_Hot([])
        setCodefilter([])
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
                    // placeholder="Select Compact No"
                    style={{ width: '100%' }}
                    value={partNoFilter}
                    onChange={(value) => setPartNoFilter(value)}
                    >
                    {[...new Set(
                        
                        rowData.filter((item) =>
                            (!mold_Code_Cold_Filter.length || mold_Code_Cold_Filter.includes(item.Mold_Code_Cold)) &&
                            (!mold_Code_Hot_Filter.length || mold_Code_Hot_Filter.includes(item.Mold_Code_Hot)) &&
                            // (!partNoFilter.length || partNoFilter.includes(item.Compact_No)) &&
                            (!gradingFilter.length || gradingFilter.includes(item.Chem_Grade)) &&
                            (!codefilter.length || codefilter.includes(item.Data_Sheet_No))
        
                        )
                        .map((item) => item.Compact_No))].map((Compact_No) => (
                        <Option key={Compact_No} value={Compact_No}>
                        {Compact_No}
                        </Option>
                    ))}
                    </Select>
                </div>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by เกรดเคมี:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    placeholder="Select เกรดเคมี"
                    style={{ width: '100%' }}
                    value={gradingFilter}
                    onChange={(value) => setGradingFilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!mold_Code_Cold_Filter.length || mold_Code_Cold_Filter.includes(item.Mold_Code_Cold)) &&
                        (!mold_Code_Hot_Filter.length || mold_Code_Hot_Filter.includes(item.Mold_Code_Hot)) &&
                        (!partNoFilter.length || partNoFilter.includes(item.Compact_No)) &&
                        // (!gradingFilter.length || gradingFilter.includes(item.Chem_Grade)) &&
                        (!codefilter.length || codefilter.includes(item.Data_Sheet_No))
                      
                      )
                        .map((item) => item.Chem_Grade))].map((Chem_Grade) => (
                        <Option key={Chem_Grade} value={Chem_Grade}>
                            {Chem_Grade}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Mold-Machine-พิมพ์เย็น:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select เกรดเคมี"
                    style={{ width: '100%' }}
                    value={mold_Code_Cold_Filter}
                    onChange={(value) => setMold_Code_Cold(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        // (!mold_Code_Cold_Filter.length || mold_Code_Cold_Filter.includes(item.Mold_Code_Cold)) &&
                        (!mold_Code_Hot_Filter.length || mold_Code_Hot_Filter.includes(item.Mold_Code_Hot)) &&
                        (!partNoFilter.length || partNoFilter.includes(item.Compact_No)) &&
                        (!gradingFilter.length || gradingFilter.includes(item.Chem_Grade)) &&
                        (!codefilter.length || codefilter.includes(item.Data_Sheet_No))
                      
                      )
                        .map((item) => item.Mold_Code_Cold))].map((Mold_Code_Cold) => (
                        <Option key={Mold_Code_Cold} value={Mold_Code_Cold}>
                            {Mold_Code_Cold}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Datasheet (น้ำหนัก):</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select เกรดเคมี"
                    style={{ width: '100%' }}
                    value={codefilter}
                    onChange={(value) => setCodefilter(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!mold_Code_Cold_Filter.length || mold_Code_Cold_Filter.includes(item.Mold_Code_Cold)) &&
                        (!mold_Code_Hot_Filter.length || mold_Code_Hot_Filter.includes(item.Mold_Code_Hot)) &&
                        (!partNoFilter.length || partNoFilter.includes(item.Compact_No)) &&
                        (!gradingFilter.length || gradingFilter.includes(item.Chem_Grade))
                        // (!codefilter.length || codefilter.includes(item.Data_Sheet_No))
                      
                      )
                        .map((item) => item.Data_Sheet_No))].map((Data_Sheet_No) => (
                        <Option key={Data_Sheet_No} value={Data_Sheet_No}>
                            {Data_Sheet_No}
                        </Option>
                    ))}
                    </Select>
                </div>
                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by Mold-Machine-พิมพ์ร้อน:</label>
                    <Select
                    mode='multiple'
                    showSearch
                    // placeholder="Select เกรดเคมี"
                    style={{ width: '100%' }}
                    value={mold_Code_Hot_Filter}
                    onChange={(value) => setMold_Code_Hot(value)}
                    >
                    {[...new Set(
                        rowData.filter((item) =>
                        (!mold_Code_Cold_Filter.length || mold_Code_Cold_Filter.includes(item.Mold_Code_Cold)) &&
                        // (!mold_Code_Hot_Filter.length || mold_Code_Hot_Filter.includes(item.Mold_Code_Hot)) &&
                        (!partNoFilter.length || partNoFilter.includes(item.Compact_No)) &&
                        (!gradingFilter.length || gradingFilter.includes(item.Chem_Grade))
                      )
                        .map((item) => item.Mold_Code_Hot))].map((Mold_Code_Hot) => (
                        <Option key={Mold_Code_Hot} value={Mold_Code_Hot}>
                            {Mold_Code_Hot}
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
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "D_Weight"/>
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
                    // rowData={filteredData}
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
                Tablename = 'D_Weight'
                historyLog={historyLog}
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

export default D_Weight;