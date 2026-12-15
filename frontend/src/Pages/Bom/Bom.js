import React, { useState, useEffect, useRef, useContext  } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchBoms, fetchHistoryLog , deleteBom} from '../../Ultility/Bomapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../Bom/DetailModal'
import { useNavigate , useLocation } from 'react-router-dom';
import {Button, Select , Spin , message, Modal} from 'antd';
import { SocketContext } from '../../Context/SocketContext';
import '../../Styles/global.css'
import { useAuthContext } from '../../Hook/useAuthContext';
import BulkCheckStatusModal from './BulkCheckStatusModal';

const { Option } = Select;

const Bom = () =>{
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
    
    //Filter
    const [filteredData, setFilteredData] = useState([]);
    const [codeFgFilter, setCodeFgFilter] = useState([]);
    const [partNoFilter, setPartNoFilter] = useState([]);
    const [statusFilter, setStatusFilter] = useState([]);
    const [customerNameFilter, setCustomerNameFilter] = useState([]);
    const [saleCodeBomFilter, setSaleCodeBomFilter] = useState([]);
    const [checkStatusfilter, setCheckstatusFilter] = useState([]);
    const [productionCodeFilter, setProductionCodeFilter] = useState([]); 
    const [productSpecNoFilter, setProductSpecNoFilter] = useState([]); 
    
    const [sellectrow, setSelectedRow] = useState(0);
    //Delete
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState(null);
    //Update update Sockit io
    const { lastEvent } = useContext(SocketContext);

    const columnDefs = [
        { headerName: 'No', field: 'No', checkboxSelection: true, headerCheckboxSelection: true, cellDataType: 'number'
        },
        { headerName: 'Production_Code', field: 'Production_Code' ,pinned: 'left', minWidth: 125, cellStyle: { backgroundColor: "#FFF3CD" }},
        // 🔴 Removed duplicate highlight from Code_Fg
        { headerName: 'รหัส ERP (Code_Fg)', field: 'Code_Fg' , pinned: 'left' , minWidth: 110},
        // { headerName: 'เบอร์', field: 'Num' },
        { headerName: 'เบอร์', field: 'Number' },
        { headerName: 'Part No.', field: 'Part_No'},
        { headerName: 'Code การขาย', field: 'Sale_Code_Bom' },
        { headerName: 'รหัสลูกค้า', field: 'Customer_Code' },

        { headerName: 'ประเภทลูกค้า', field: 'Type_Customer' },
        { headerName: 'ชื่อลูกค้า', field: 'Customer_Name' , minWidth: 200},
        { headerName: 'วันเริ่มขาย', field: 'Start_Sale_Date' },
        { headerName: 'วันยกเลิกขาย', field: 'End_Sale_Date' },
        //{ headerName: 'Status', field: 'Status'},
        {
            headerName: 'Status',
            field: 'Status',
            //headerStyle: { 
            //    color: 'red',
            //   backgroundColor: 'green'
            //}
            cellStyle: { backgroundColor: "#fff3cd" } // highlight column
        },

        { headerName: 'Drawing No.', field: 'Drawing_No' , minWidth: 110},
        { headerName: 'Drawing No. (Specific Requirement)', field: 'Kit_Id', minWidth: 120 },

        { headerName: 'การติด Shim', field: 'Shim_Attach', minWidth: 100 },
        { headerName: 'Shim No', field: 'Shim_No' , minWidth: 150},
        { headerName: 'Product Spec No.', field: 'Product_Spec_No' , minWidth: 170},
        { headerName: 'Data Sheet No.', field: 'Data_Sheet_No', minWidth: 250 },
        { headerName: 'เบอร์กล่อง', field: 'Display_Box_Id' },
        { headerName: 'จำนวนกล่อง', field: 'Quantity_Display_Box' },
        { headerName: 'ใส่ Outer', field: 'Outer_Package' },
        { headerName: 'รหัส Outer', field: 'Outer_Id' , minWidth: 150},
        { headerName: 'จำนวนชิ้น/ชุด', field: 'Pcs_Per_Set' },
        { headerName: 'รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มเติมมา', field: 'Additional_Package_Id' },
        { headerName: 'Ref Code_Fg', field: 'Ref_Code' },
        { headerName: 'Emark Id', field: 'Emark_Id' },
        { headerName: 'น้ำหนัก', field: 'Weight' },
        { headerName: 'Check Status', field: 'Check_Status' },
        { headerName: 'Remark', field: 'Remark' },
        // { headerName: 'Check_By', field: 'Check_By' },
        // { headerName: 'Check_At', field: 'Check_At' },


        // { headerName: 'กรอกโดย', field: 'CreateBy' },
        // { headerName: 'กรอกเมื่อ', field: 'CreateAt' },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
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
                        D : {params.data.Check_Status || '-'}
                    </button>


                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleShowEdit(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Edit
                    </button>
                    {/* {user && user.data.role === 'superadmin' || [6, 16, 18].includes(user?.data?.id) && (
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
            const history = await fetchHistoryLog(data.No); // API call to fetch the history log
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
    
    const handleShowDelete = (record) => {
        console.log('Deleted record:', record);
        setRecordToDelete(record);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        setLoading(true);
        try {
            const result = await deleteBom(recordToDelete.No);
            console.log('Deleted record:', recordToDelete);
            message.success(result.msg);
            await load();
        } catch (error) {
            message.error('Error deleting data');
        } finally {
            setDeleteModalOpen(false);
            setRecordToDelete(null);
            setLoading(false);
        }
    };
    // 🟡 Restore filters on first load
    useEffect(() => {
        const savedFilters = localStorage.getItem('bomFilters');
        if (savedFilters) {
            const parsed = JSON.parse(savedFilters);
            setCodeFgFilter(parsed.codeFgFilter || []);
            setPartNoFilter(parsed.partNoFilter || []);
            setStatusFilter(parsed.statusFilter || []);
            setCustomerNameFilter(parsed.customerNameFilter || []);
            setSaleCodeBomFilter(parsed.saleCodeBomFilter || []);
            setCheckstatusFilter(parsed.checkStatusfilter || []);
            setProductionCodeFilter(parsed.productionCodeFilter || []);
            setProductSpecNoFilter(parsed.productSpecNoFilter || []);
        }
    }, []);

    //Fetch bom function
    const load = async () => {
        try {
            const packageData = (await fetchBoms()).data;        
            const mappedData = packageData.map(i => ({
                No: i.id,
                Production_Code: i.Production_Code,
                Code_Fg: i.Code_Fg,
                Num: i.Num,
                Number: i.Number,
                Part_No: i.Part_No,
                Sale_Code_Bom: i.Sale_Code_Bom,
                Customer_Code: i.Customer_Code,
                Type_Customer: i.Type_Customer,
                Customer_Name: i.Customer_Name,
                Start_Sale_Date: i.Start_Sale_Date,
                End_Sale_Date: i.End_Sale_Date,
                Status: i.Status,
                Drawing_No: i.Drawing_No,
                Shim_Attach: i.Shim_Attach,
                Shim_No: i.Shim_No,
                Product_Spec_No: i.Product_Spec_No,
                Data_Sheet_No: i.Data_Sheet_No,
                Display_Box_Id: i.Display_Box_Id,
                Quantity_Display_Box: i.Quantity_Display_Box,
                Outer_Package: i.Outer_Package,
                Outer_Id: i.Outer_Id,

                Pcs_Per_Set: i.Pcs_Per_Set,
                Additional_Package_Id: i.Additional_Package_Id,


                CreateBy: i.CreateBy,
                CreateAt: i.CreateAt,

                Ref_Code:i.Ref_Code,
                Emark_Id:i.Emark_Id,
                Weight:i.Weight,
                Kit_Id:i.Kit_Id,
                
                Check_Status:i.Check_Status,
                Check_By:i.Check_By,
                Check_At:i.Check_At,
                Remark:i.Remark

            }));
          // console.log('Mapped Data', mappedData)
          // console.log('Bom Data', packageData)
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
        if (lastEvent.route === 'bom') {
        //   console.log('Socket event received:', lastEvent);
          load(); // re-fetch data from API
        }
    }, [lastEvent]);
    // 🟡 Save filters to localStorage
    useEffect(() => {
        const filters = {
            codeFgFilter,
            partNoFilter,
            statusFilter,
            customerNameFilter,
            saleCodeBomFilter,
            checkStatusfilter,
            productionCodeFilter,
            productSpecNoFilter
        };
        localStorage.setItem('bomFilters', JSON.stringify(filters));
    }, [codeFgFilter, partNoFilter, statusFilter, customerNameFilter, saleCodeBomFilter, checkStatusfilter, productionCodeFilter, productSpecNoFilter]);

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
      
    // console.log("highlightedId:", location.state);
    // console.log("rowData:", filteredData);

    const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        console.log('Selected rows:', selectedRows);
        // console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };

    const handleOnClick = () => {
        navigate('/createproductregister');
    };
    const handleOnClickexcel = () => {
        navigate('/createproductregisterbyexcel');
    };
    const handleOnClickexcelupdate = () => {
        navigate('/updateproductregister');
    };
    const handleShowEdit = (data) => {
        navigate(`/productregister/${data.No}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
          (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
          (!statusFilter.length || statusFilter.includes(item.Status)) &&
          (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
          (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
          (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
          (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
          (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
        );
        setFilteredData(filtered);
    };
    
    useEffect(handleFilterChange, [checkStatusfilter, codeFgFilter,  partNoFilter, statusFilter, customerNameFilter, saleCodeBomFilter, productionCodeFilter, productSpecNoFilter, rowData]);
    
    const clearFilters = () => {
        setCodeFgFilter([]);
        setPartNoFilter([]);
        setStatusFilter([]);
        setCustomerNameFilter([]);
        setSaleCodeBomFilter([]);
        setCheckstatusFilter([]);
        setProductionCodeFilter([]);
        setProductSpecNoFilter([]);
        localStorage.removeItem('bomFilters');
    };
    
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                {/* 🔴 Applied CSS grid for 4 columns across 2 rows */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>

                    <div>
                        <label>Filter by รหัส Status:</label>
                        <Select
                        mode='multiple'
                        showSearch
                        placeholder="Select Status"
                        style={{ width: '100%' }}
                        value={statusFilter}
                        onChange={(value) => setStatusFilter(value)}
                        >
                        {[...new Set(
                           rowData.filter((item) =>
                           (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                           (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                        //    (!statusFilter.length || statusFilter.includes(item.Status)) &&
                           (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                           (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                           (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                           (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                           (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                         )
                            .map((item) => item.Status))].map((Status) => (
                            <Option key={Status} value={Status}>
                            {Status}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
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
                           (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                        //    (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                           (!statusFilter.length || statusFilter.includes(item.Status)) &&
                           (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                           (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                           (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                           (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                           (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                         )
                            .map((item) => item.Part_No))].map((partNo) => (
                            <Option key={partNo} value={partNo}>
                            {partNo}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
                        <label>Filter by สถานะ.:</label>
                        <Select
                        mode='multiple'
                        showSearch
                        placeholder="Select สถานะ"
                        style={{ width: '100%' }}
                        value={checkStatusfilter}
                        onChange={(value) => setCheckstatusFilter(value)}
                        >
                        {[...new Set(
                           rowData.filter((item) =>
                            (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                            (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                            (!statusFilter.length || statusFilter.includes(item.Status)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                            (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                            (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                            (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                            // (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                            )
                            .map((item) => item.Check_Status))].map((partNo) => (
                            <Option key={partNo} value={partNo}>
                            {partNo}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
                        <label>Filter by ชื่อลูกค้า:</label>
                        <Select
                        mode='multiple'
                        showSearch
                        placeholder="Select Customer Name."
                        style={{ width: '100%' }}
                        value={customerNameFilter}
                        onChange={(value) => setCustomerNameFilter(value)}
                        >
                        {[...new Set(
                           rowData.filter((item) =>
                           (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                           (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                           (!statusFilter.length || statusFilter.includes(item.Status)) &&
                        //    (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                           (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                           (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                           (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                           (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                           )
                            .map((item) => item.Customer_Name))].map((Customer_Name) => (
                            <Option key={Customer_Name} value={Customer_Name}>
                            {Customer_Name}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
                        <label>Filter by Code การขาย:</label>
                        <Select
                        mode='multiple'
                        showSearch
                        placeholder="Select Code การขาย."
                        style={{ width: '100%' }}
                        value={saleCodeBomFilter}
                        onChange={(value) => setSaleCodeBomFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                            (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                            (!statusFilter.length || statusFilter.includes(item.Status)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                            // (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                            (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                            (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                            (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                            )
                            .map((item) => item.Sale_Code_Bom))].map((Sale_Code_Bom) => (
                            <Option key={Sale_Code_Bom} value={Sale_Code_Bom}>
                            {Sale_Code_Bom}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
                        <label>Filter by Code_Fg (ERP):</label>
                        <Select
                        showSearch
                        mode='multiple'
                        placeholder="Select Code_Fg"
                        style={{ width: '100%' }}
                        value={codeFgFilter}
                        onChange={(value) => setCodeFgFilter(value)}
                        >
                        {[...new Set(
                               rowData.filter((item) =>
                            //    (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                               (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                               (!statusFilter.length || statusFilter.includes(item.Status)) &&
                               (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                               (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                               (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                               (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                               (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                               )
                            .map((item) => item.Code_Fg))].map((code) => (
                            <Option key={code} value={code}>
                                {code}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
                        <label>Filter by Production Code:</label>
                        <Select
                        showSearch
                        mode='multiple'
                        placeholder="Select Production Code"
                        style={{ width: '100%' }}
                        value={productionCodeFilter}
                        onChange={(value) => setProductionCodeFilter(value)}
                        >
                        {[...new Set(
                               rowData.filter((item) =>
                               (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                               (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                               (!statusFilter.length || statusFilter.includes(item.Status)) &&
                               (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                               (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                               (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                            //    (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) &&
                               (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                               )
                            .map((item) => item.Production_Code))].map((prodCode) => (
                            <Option key={prodCode} value={prodCode}>
                                {prodCode}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div>
                        <label>Filter by Product Spec No.:</label>
                        <Select
                        showSearch
                        mode='multiple'
                        placeholder="Select Product Spec No"
                        style={{ width: '100%' }}
                        value={productSpecNoFilter}
                        onChange={(value) => setProductSpecNoFilter(value)}
                        >
                        {[...new Set(
                               rowData.filter((item) =>
                               (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                               (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                               (!statusFilter.length || statusFilter.includes(item.Status)) &&
                               (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                               (!saleCodeBomFilter.length || saleCodeBomFilter.includes(item.Sale_Code_Bom)) &&
                               (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) &&
                               (!productionCodeFilter.length || productionCodeFilter.includes(item.Production_Code)) 
                            //    (!productSpecNoFilter.length || productSpecNoFilter.includes(item.Product_Spec_No))
                               )
                            .map((item) => item.Product_Spec_No))].map((specNo) => (
                            <Option key={specNo} value={specNo}>
                                {specNo}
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
                <button className='btn btn-info btn-sm' style={{ marginBottom: '10px', marginLeft: '10px' }} onClick={()=> navigate('/createproductregisterv2')}>เพิ่มรายการ V-2</button>
                <button className='btn btn-warning btn-sm' style={{ marginBottom: '10px' ,marginLeft: '10px'}} onClick={handleOnClickexcel}>เพิ่มรายการโดยไฟล์ Excel</button>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {sellectrow} Tablename = "Product-Register"/>
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
                <button className='btn btn-info btn-sm' style={{ marginBottom: '10px' , marginLeft: '10px'}} onClick={handleOnClickexcelupdate}>อัพเดทรายการโดยไฟล์ Excel</button>
                {/* <button className='btn btn-info btn-sm' style={{ marginBottom: '10px' , marginLeft: '10px'}} onClick={handleOnClickexcelupdate}>อัพเดทรายการโดยไฟล์ Excel</button> */}
                <BulkCheckStatusModal gridApi={gridApi} onSuccess={load} />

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
                Tablename = 'Product-Register'
            />
            {/* Delete Confirmation Modal */}
            <Modal
                title="Confirm Delete"
                open={deleteModalOpen}
                onOk={handleConfirmDelete}
                onCancel={() => setDeleteModalOpen(false)}
                okText="Yes"
                okType="danger"
                cancelText="No"
            >
                {recordToDelete && (
                    <p>Are you sure you want to delete <b>{recordToDelete.Code_Fg}</b>?</p>
                )}
            </Modal>
        </>
    )
}

export default Bom;