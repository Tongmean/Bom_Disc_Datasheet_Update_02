
// export default Productspecfile;
import React, { useState, useEffect, useRef, useContext } from 'react';
import { baseURLproductspec } from '../../Ultility/ApiSetup/api';
import Tablecomponent from '../../Components/Tablecomponent';
import { fetchProductspecfiles, fetchHistoryLog } from '../../Ultility/Productspecfileapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { useNavigate, useLocation } from 'react-router-dom';
import DetailModal from '../Productspecfile/DetailModal';
import { Spin, Select, Button , Modal} from 'antd';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const Productspecfile = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null);
    const [selectedData, setSelectedData] = useState(null);
    const [historyLog, setHistoryLog] = useState([]);
    const [showModal, setShowModal] = useState(false);

    const [productspecNoFilter, setProductspecNoFilter] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [codeFilter, setCodeFilter] = useState([]);
    const [gradingFilter, setGradingFilter] = useState([]);
    const [customerNameFilter, setCustomerNameFilter] = useState([]);
    const [checkStatusfilter, setCheckstatusFilter] = useState([]);

    const navigate = useNavigate();
    const location = useLocation();
    const gridApiRef = useRef(null);

    const [highlightedId, setHighlightedId] = useState(location.state?.highlightedId || null);
    const [tempHighlightId, setTempHighlightId] = useState(highlightedId);

    const { lastEvent } = useContext(SocketContext);
    // const [iframeVisible, setIframeVisible] = useState(false);
    // const [iframeSrc, setIframeSrc] = useState('');

    const columnDefs = [
        { headerName: 'No', field: 'id', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'รหัส Product Spec', field: 'productspec_no' },
        { headerName: 'ชื่อลูกค้า', field: 'Customer_Name_Product_Spec' },
        { headerName: 'Code การขาย', field: 'Sale_Code' },
        { headerName: 'เกรดเคมี', field: 'Chem_Formular' },
        { headerName: 'การติดชิม', field: 'Shim' },
        { headerName: 'File name', field: 'unqiuename' },
        // { headerName: 'File path', field: 'path' },
        {
            headerName: 'File path',
            field: 'path',
            cellRenderer: params => `${baseURLproductspec}/${encodeURIComponent(params.data.unqiuename)}`
        },
        {
            headerName: 'Actions',
            field: 'actions',
            cellRenderer: (params) => (
                <div>
                    <a
                        href={`${baseURLproductspec}/${encodeURIComponent(params.data.unqiuename)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <button className="btn btn-info btn-sm" style={{ marginRight: '5px' }}>P</button>
                    </a>
                    {/* <button
                        className="btn btn-info btn-sm"
                        style={{ marginRight: '5px' }}
                        onClick={() => handlePreviewFile(params.data.unqiuename)}
                    >
                        P
                    </button> */}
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
                </div>
            ),
        },
    ];
    // const handlePreviewFile = (fileName) => {
    //     setIframeSrc(`${baseURLproductspec}/${encodeURIComponent(fileName)}`);
    //     setIframeVisible(true);
    // };

    // const handleCloseIframe = () => {
    //     setIframeVisible(false);
    //     setIframeSrc('');
    // };

    const handleShowDetails = async (data) => {
        setSelectedData(data);
        try {
            const history = await fetchHistoryLog(data.id);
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
            const packageData = (await fetchProductspecfiles()).data;
            setRowData(packageData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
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

    useEffect(() => {
        if (!highlightedId || !gridApiRef.current || filteredData.length === 0) return;
        const rowNode = gridApiRef.current.getRowNode(highlightedId.toString());
        if (rowNode) {
            gridApiRef.current.ensureIndexVisible(rowNode.rowIndex, 'middle');
            setTempHighlightId(highlightedId);
        }
    }, [highlightedId, filteredData]);

    useEffect(() => {
        const handleClickOutside = () => {
            if (tempHighlightId !== null || highlightedId !== null) {
                setTempHighlightId('');
                setHighlightedId('');
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [tempHighlightId, highlightedId]);

    const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        console.log('Selected rows:', selectedRows);
    };

    const handleOnClick = () => {
        navigate('/createproductspecfile');
    };

    const handleShowEdit = (id) => {
        navigate(`/productspecfile/${id}`);
    };

    // // Filtering logic
    // const handleFilterChange = () => {
    //     const filtered = rowData.filter((item) =>
    //         !productspecNoFilter.length || productspecNoFilter.includes(item.productspec_no)
    //     );
    //     setFilteredData(filtered);
    // };

    // useEffect(handleFilterChange, [productspecNoFilter, rowData]);
    const handleFilterChange = () => {
        const filtered = rowData.filter((item) =>
          (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
          (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
          (!productspecNoFilter.length || productspecNoFilter.includes(item.productspec_no)) &&
          (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec)) &&
          (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
        );
        setFilteredData(filtered);
      };
    
    useEffect(handleFilterChange, [codeFilter,  gradingFilter, productspecNoFilter, customerNameFilter, checkStatusfilter, rowData]);
    const clearFilters = () => {
        setProductspecNoFilter([]);
        setCodeFilter([]);
        setGradingFilter([]);
        // setProductspecFilter([]);
        setCustomerNameFilter([]);
        setCheckstatusFilter([]);
    };

    return (
        <>
            {/* Filter UI
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ flex: '1 1 30%' }}>
                        <label>Filter by Product Spec No.:</label>
                        <Select
                            mode='multiple'
                            showSearch
                            placeholder="Select Product Spec No."
                            style={{ width: '100%' }}
                            value={productspecNoFilter}
                            onChange={(value) => setProductspecNoFilter(value)}
                        >
                            {[...new Set(rowData.map((item) => item.productspec_no))].map((psn) => (
                                <Option key={psn} value={psn}>
                                    {psn}
                                </Option>
                            ))}
                        </Select>
                    </div>
                </div>
                <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
                    Clear Filters
                </Button>
            </div> */}
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>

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
                            (!productspecNoFilter.length || productspecNoFilter.includes(item.productspec_no)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec))
                            // (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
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
                            (!productspecNoFilter.length || productspecNoFilter.includes(item.productspec_no)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec))
                            // (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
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
                        value={productspecNoFilter}
                        onChange={(value) => setProductspecNoFilter(value)}
                        >
                        {[...new Set(
                            rowData.filter((item) =>
                            (!codeFilter.length || codeFilter.includes(item.Sale_Code)) &&
                            (!gradingFilter.length || gradingFilter.includes(item.Chem_Formular)) &&
                            // (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_Id)) &&
                            (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name_Product_Spec))
                            // (!checkStatusfilter.length || checkStatusfilter.includes(item.Check_Status)) 
                            )
                            .map((item) => item.productspec_no))].map((productspec) => (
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
                            (!productspecNoFilter.length || productspecNoFilter.includes(item.productspec_no)) &&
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

            {/* Action Buttons */}
            <div>
                <button className='btn btn-success btn-sm' style={{ marginBottom: '10px' }} onClick={handleOnClick}>
                    เพิ่มรายการ
                </button>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename="Product-spec-file" />
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
            </div>

            {/* Table */}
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
                    getRowId={(params) => params.data.id.toString()}
                />
            )}

            {/* Detail Modal */}
            <DetailModal
                show={showModal}
                onHide={handleCloseModal}
                data={selectedData}
                historyLog={historyLog}
                Tablename='Product-spec-file'
            />
            {/* <Modal
                title="Preview Product Spec File"
                open={iframeVisible}
                onCancel={handleCloseIframe}
                footer={null}
                width="80%"
                bodyStyle={{ height: "80vh", padding: 0 }}
            >
                <iframe
                    src={iframeSrc  + "#toolbar=0"}
                    title="Product Spec Preview"
                    width="100%"
                    height="100%"
                    style={{ border: "none" }}
                />
            </Modal> */}
        </>
    );
};

export default Productspecfile;
