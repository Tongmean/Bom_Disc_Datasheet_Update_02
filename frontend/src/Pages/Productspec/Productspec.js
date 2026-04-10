import React, { useState, useEffect, useRef, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchProductspecs, fetchHistoryLog} from '../../Ultility/Productspecapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from '../Productspec/DetailModal'
import { Select, Button, Spin } from 'antd'; // Import Ant Design components
import { useNavigate, useLocation } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const STORAGE_KEYS = {
    codeFilter: 'productSpec_codeFilter',
    gradingFilter: 'productSpec_gradingFilter',
    productspecFilter: 'productSpec_productspecFilter',
    customerNameFilter: 'productSpec_customerNameFilter',
    checkStatusfilter: 'productSpec_checkStatus'
};

const Productspec = () =>{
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
    const [codeFilter, setCodeFilter] = useState([]);
    const [gradingFilter, setGradingFilter] = useState([]);
    const [productspecFilter, setProductspecFilter] = useState([]);
    const [customerNameFilter, setCustomerNameFilter] = useState([]);
    const [checkStatusfilter, setCheckstatusFilter] = useState([]);
    //Uselocation
    const location = useLocation();
    const gridApiRef = useRef(null);
    // Receive highlightedId passed from UpdateBom page
    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);
    const [sellectrow, setSelectedRow] = useState(0);

    const { lastEvent } = useContext(SocketContext);

    const columnDefs = [
        { headerName: 'No', field: 'id', checkboxSelection: true, headerCheckboxSelection: true},
        { headerName: 'Status', field: 'Status'},
        { headerName: 'รหัส Product Spec', field: 'Product_Spec_Id' , pinned: 'left' },
        
        { headerName: 'Code การขาย', field: 'Sale_Code' },
        { headerName: 'Coating', field: 'Coating' },
        { headerName: 'Scorching', field: 'Scoarching' },
        { headerName: 'รหัสการ Scorching/Coating', field: 'Scoarching_Coating_Id' },
        { headerName: 'ติดแผน Shim', field: 'Shim' },
        { headerName: 'Slot', field: 'Slot' },
        { headerName: 'Chamfer', field: 'Chamfer' },
        { headerName: 'พ่นสี', field: 'Color' },
        { headerName: 'รหัสสี', field: 'Color_Id' },
        { headerName: 'ชื่อลูกค้า', field: 'Customer_Name_Product_Spec' },
        { headerName: 'รหัสลูกค้า', field: 'Customer_Code' },
        { headerName: 'สูตรเคมี', field: 'Chem_Formular' },
        { headerName: 'สูตร Under layer', field: 'Formula_Under_Layer' },
        { headerName: 'ชื่อสติกเกอร์ 1', field: 'Sticker_Name_1' },
        { headerName: 'รหัส ERP สติกเกอร์ 1', field: 'Sticker_Erp_Id_1' },
        { headerName: 'จำนวน สติกเกอร์ 1', field: 'Num_Sticker_1' },
        { headerName: 'ชื่อสติกเกอร์ 2', field: 'Sticker_Name_2' },
        { headerName: 'รหัส ERP สติกเกอร์ 2', field: 'Sticker_Erp_Id_2' },
        { headerName: 'จำนวน สติกเกอร์ 2', field: 'Num_Sticker_2' },
        { headerName: 'ชื่อสติกเกอร์ 3', field: 'Sticker_Name_3' },
        { headerName: 'รหัส ERP สติกเกอร์ 3', field: 'Sticker_Erp_Id_3' },
        { headerName: 'จำนวน สติกเกอร์ 3', field: 'Num_Sticker_3' },
        { headerName: 'ชื่อใบแนบ 1', field: 'Name_Attach_Paper_1' },
        { headerName: 'รหัส ERP ใบแนบ 1', field: 'Attach_Paper_Erp_Id_1' },
        { headerName: 'จำนวนใบแนบ 1', field: 'Num_Attach_1' },
        { headerName: 'ชื่อใบแนบ 2', field: 'Name_Attach_Paper_2' },
        { headerName: 'รหัส ERP ใบแนบ 2', field: 'Attach_Paper_Erp_Id_2' },
        { headerName: 'จำนวนใบแนบ 2', field: 'Num_Attach_2' },
        { headerName: 'ชื่อใบแนบ 3', field: 'Name_Attach_Paper_3' },
        { headerName: 'รหัส ERP ใบแนบ 3', field: 'Attach_Paper_Erp_Id_3' },
        { headerName: 'จำนวนใบแนบ 3', field: 'Num_Attach_3' },
        { headerName: 'ชื่อใบแนบ 4', field: 'Name_Attach_Paper_4' },
        { headerName: 'รหัส ERP ใบแนบ 4', field: 'Attach_Paper_Erp_Id_4' },
        { headerName: 'จำนวนใบแนบ 4', field: 'Num_Attach_4' },

        { headerName: 'ชื่อ ERP อุปกรณ์เสริมอื่น 1', field: 'Name_Erp_Additional_Tool_1' },
        { headerName: 'รหัส ERP อุปกรณ์เสริมอื่น 1', field: 'Additional_Tool_Erp_Id_1' },
        { headerName: 'จำนวน อุปกรณ์เสริมอื่น 1', field: 'Num_Additional_Tool_1' },

        { headerName: 'ชื่อ ERP อุปกรณ์เสริมอื่น 2', field: 'Name_Erp_Additional_Tool_2' },
        { headerName: 'รหัส ERP อุปกรณ์เสริมอื่น 2', field: 'Additional_Tool_Erp_Id_2' },
        { headerName: 'จำนวน อุปกรณ์เสริมอื่น 2', field: 'Num_Additional_Tool_2' },

        { headerName: 'ชื่อ ERP อุปกรณ์เสริมอื่น 3', field: 'Name_Erp_Additional_Tool_3' },
        { headerName: 'รหัส ERP อุปกรณ์เสริมอื่น 3', field: 'Additional_Tool_Erp_Id_3' },
        { headerName: 'จำนวน อุปกรณ์เสริมอื่น 3', field: 'Num_Additional_Tool_3' },

        // { headerName: 'Status', field: 'Status'  , pinned: 'left'},

        { headerName: 'Check Status', field: 'Check_Status' },
        { headerName: 'Remark', field: 'Remark' },
        // { headerName: 'กรอกโดย', field: 'CreateBy' },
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
                        Detail : {params.data.Check_Status || '-'}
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

    useEffect(() => {
        const savedCodeFilter = JSON.parse(localStorage.getItem(STORAGE_KEYS.codeFilter) || '[]');
        const savedGradingFilter = JSON.parse(localStorage.getItem(STORAGE_KEYS.gradingFilter) || '[]');
        const savedProductspecFilter = JSON.parse(localStorage.getItem(STORAGE_KEYS.productspecFilter) || '[]');
        const savedCustomerNameFilter = JSON.parse(localStorage.getItem(STORAGE_KEYS.customerNameFilter) || '[]');
        const savedcheckstatusFilter = JSON.parse(localStorage.getItem(STORAGE_KEYS.checkStatusfilter) || '[]');
    
        setCodeFilter(savedCodeFilter);
        setGradingFilter(savedGradingFilter);
        setProductspecFilter(savedProductspecFilter);
        setCustomerNameFilter(savedCustomerNameFilter);
        setCheckstatusFilter(savedcheckstatusFilter);
    }, []);

    //fetch function
    const load = async () => {
        try {
          const Data = (await fetchProductspecs()).data;          
          const mappedData = Data.map(i => ({
              id: i.id,
              Product_Spec_Id: i.Product_Spec_Id,
              Sale_Code: i.Sale_Code,
              Coating: i.Coating,
              Scoarching: i.Scoarching,
              Scoarching_Coating_Id: i.Scoarching_Coating_Id,
              Shim: i.Shim,
              Slot: i.Slot,
              Chamfer: i.Chamfer,
              Color: i.Color,
              Color_Id: i.Color_Id,
              Customer_Name_Product_Spec: i.Customer_Name_Product_Spec,
              Customer_Code: i.Customer_Code,
              Chem_Formular: i.Chem_Formular,
              Formula_Under_Layer: i.Formula_Under_Layer,
              Sticker_Name_1: i.Sticker_Name_1,
              Sticker_Erp_Id_1: i.Sticker_Erp_Id_1,
              Num_Sticker_1: i.Num_Sticker_1,
              Sticker_Name_2: i.Sticker_Name_2,
              Sticker_Erp_Id_2: i.Sticker_Erp_Id_2,
              Num_Sticker_2: i.Num_Sticker_2,
              Sticker_Name_3: i.Sticker_Name_3,
              Sticker_Erp_Id_3: i.Sticker_Erp_Id_3,
              Num_Sticker_3: i.Num_Sticker_3,
              Name_Attach_Paper_1: i.Name_Attach_Paper_1,
              Attach_Paper_Erp_Id_1: i.Attach_Paper_Erp_Id_1,
              Num_Attach_1: i.Num_Attach_1,
              Name_Attach_Paper_2: i.Name_Attach_Paper_2,
              Attach_Paper_Erp_Id_2: i.Attach_Paper_Erp_Id_2,
              Num_Attach_2: i.Num_Attach_2,
              Name_Attach_Paper_3: i.Name_Attach_Paper_3,
              Attach_Paper_Erp_Id_3: i.Attach_Paper_Erp_Id_3,
              Num_Attach_3: i.Num_Attach_3,
              Name_Attach_Paper_4: i.Name_Attach_Paper_4,
              Attach_Paper_Erp_Id_4: i.Attach_Paper_Erp_Id_4,
              Num_Attach_4: i.Num_Attach_4,
              Name_Erp_Additional_Tool_1: i.Name_Erp_Additional_Tool_1,
              Additional_Tool_Erp_Id_1: i.Additional_Tool_Erp_Id_1,
              Num_Additional_Tool_1: i.Num_Additional_Tool_1,
              Name_Erp_Additional_Tool_2: i.Name_Erp_Additional_Tool_2,
              Additional_Tool_Erp_Id_2: i.Additional_Tool_Erp_Id_2,
              Num_Additional_Tool_2: i.Num_Additional_Tool_2,
              Name_Erp_Additional_Tool_3: i.Name_Erp_Additional_Tool_3,
              Additional_Tool_Erp_Id_3: i.Additional_Tool_Erp_Id_3,
              Num_Additional_Tool_3: i.Num_Additional_Tool_3,
              Status: i.Status,
              CreateBy: i.CreateBy,
              CreateAt: i.CreateAt,
              Check_Status: i.Check_Status,
              Remark: i.Remark,
              Check_At: i.Check_At,
              Check_By: i.Check_By,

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
        if (lastEvent.route === 'productspec') {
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
        console.log('Selected rows:', selectedRows);
        console.log('Selected rows:', selectedRows.length);
        setSelectedRow(selectedRows.length)
    };
    const handleOnClick = () => {
        navigate('/createproductspec');
    };
    const handleShowEdit = (data) => {
        navigate(`/productspec/${data.id}`);
    };

    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
          (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
          (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
          (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec)) &&
          (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
        );
        setFilteredData(filtered);
      };
    
    useEffect(handleFilterChange, [codeFilter,  gradingFilter, productspecFilter, customerNameFilter, checkStatusfilter, rowData]);

    // const clearFilters = () => {
    //     setCodeFilter([]);
    //     setGradingFilter([]);
    //     setProductspecFilter([]);
    //     setCustomerNameFilter([])
    // };
    useEffect(() => {
        handleFilterChange();
        localStorage.setItem(STORAGE_KEYS.codeFilter, JSON.stringify(codeFilter));
        localStorage.setItem(STORAGE_KEYS.gradingFilter, JSON.stringify(gradingFilter));
        localStorage.setItem(STORAGE_KEYS.productspecFilter, JSON.stringify(productspecFilter));
        localStorage.setItem(STORAGE_KEYS.customerNameFilter, JSON.stringify(customerNameFilter));
        localStorage.setItem(STORAGE_KEYS.checkStatusfilter, JSON.stringify(checkStatusfilter));
    }, [codeFilter, gradingFilter, productspecFilter,checkStatusfilter , customerNameFilter, rowData]);
    const clearFilters = () => {
        setCodeFilter([]);
        setGradingFilter([]);
        setProductspecFilter([]);
        setCustomerNameFilter([]);
        setCheckstatusFilter([]);
        Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    };
    return (

        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by สถานะ:</label>
                        <Select
                        mode="multiple"
                        showSearch
                        placeholder="Select Code สถานะ"
                        style={{ width: '100%' }}
                        value={checkStatusfilter}
                        onChange={(value) => setCheckstatusFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
                            (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
                            (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec))
                            // (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                          )
                            .map((item) => item.Check_Status))].map((Check_Status) => (
                            <Option key={Check_Status} value={Check_Status}>
                                {Check_Status}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by Code การขาย:</label>
                        <Select
                        mode="multiple"
                        showSearch
                        placeholder="Select Code การขาย"
                        style={{ width: '100%' }}
                        value={codeFilter}
                        onChange={(value) => setCodeFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            // (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
                            (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
                            (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec)) &&
                            (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                          )
                            .map((item) => item.Sale_Code))].map((Sale_Code) => (
                            <Option key={Sale_Code} value={Sale_Code}>
                                {Sale_Code}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by เกรดเคมี:</label>
                        <Select
                        mode="multiple"
                        showSearch
                        placeholder="Select เกรดเคมี"
                        style={{ width: '100%' }}
                        value={gradingFilter}
                        onChange={(value) => setGradingFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
                            // (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
                            (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec)) &&
                            (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                            )
                            .map((item) => item.Chem_Formular))].map((Chem_Formular) => (
                            <Option key={Chem_Formular} value={Chem_Formular}>
                            {Chem_Formular}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 45%' }}>
                        <label>Filter by รหัส Product Spec:</label>
                        <Select
                        mode="multiple"                        
                        showSearch
                        placeholder="Select Product Spec"
                        style={{ width: '100%' }}
                        value={productspecFilter}
                        onChange={(value) => setProductspecFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
                            (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
                            // (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec)) &&
                            (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                          )
                            .map((item) => item.Product_Spec_Id))].map((productspec) => (
                            <Option key={productspec} value={productspec}>
                            {productspec}
                            </Option>
                        ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 45%' }}>
                        <label>Filter by ชื่อลูกค้า:</label>
                        <Select
                        mode="multiple"
                        showSearch
                        placeholder="Select Customer Name."
                        style={{ width: '100%' }}
                        value={customerNameFilter}
                        onChange={(value) => setCustomerNameFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
                            (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
                            (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
                            // (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec)) &&
                            (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                          )
                            .map((item) => item.Customer_Name_Product_Spec))].map((Customer_Name_Product_Spec) => (
                            <Option key={Customer_Name_Product_Spec} value={Customer_Name_Product_Spec}>
                                {Customer_Name_Product_Spec}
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
                <ExcelExportButton gridApi={gridApi} sellectrow = {sellectrow} columnDefs={columnDefs} Tablename = "Product-spec"/>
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
                Tablename = 'Product-spec'
            />
        </>
    )
}

export default Productspec;