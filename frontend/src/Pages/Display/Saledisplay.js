import React, { useState, useEffect, useContext } from 'react';
import { Select, Button, Spin } from 'antd'; // Import Ant Design components
import Tablecomponent from '../../Components/Tablecomponent';
import { fetchDisplaySale } from '../../Ultility/Displayapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { baseURLdrawing, baseURLproductspec } from '../../Ultility/ApiSetup/api';
import DetailModal from './DetailModalSale';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const Saledisplay = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rowData, setRowData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [gridApi, setGridApi] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedData, setSelectedData] = useState(null);
  // Individual filters
  const [codeFgFilter, setCodeFgFilter] = useState([]);
  const [partNoFilter, setPartNoFilter] = useState([]);
  const [productspecFilter, setProductspecFilter] = useState([]);

  const [customerNameFilter, setCustomerNameFilter] = useState([]);
  const [formilationfilter, setFormilationfilter] = useState([]);
  const [drawingNoFilter, setDrawingNoFilter] = useState([]);

  const { lastEvent } = useContext(SocketContext);
  const [sellectrow, setSelectedRow] = useState(0);

  const columnDefs = [
        { headerName: 'Production_code', field: 'Production_Code', checkboxSelection: true, headerCheckboxSelection: true , pinned: 'left', cellStyle: { backgroundColor: "#FFF3CD" }},
    { headerName: 'รหัส ERP (Code_Fg)', field: 'Code_Fg', checkboxSelection: true, headerCheckboxSelection: true , pinned: 'left', cellStyle: { backgroundColor: "#FFF3CD" }},
    // { headerName: 'เบอร์', field: 'Num' },
    { headerName: 'Part No.', field: 'Part_No' },
    { headerName: 'ชื่อลูกค้า', field: 'Customer_Name' , minWidth: 250 },

    { headerName: 'Code การขาย', field: 'Sale_Code_Bom' },
    { headerName: 'Status', field: 'Status' },
    { headerName: 'สูตรเคมี', field: 'Formulation' },
    { headerName: 'น้ำหนักเคมี', field: 'Weight_F' },
    { headerName: 'Drawing No.', field: 'Drawing_No' },
    { headerName: 'รหัส Product Spec', field: 'Product_Spec_No' },
    { headerName: 'ติด Shim', field: 'Shim_No' },
    // { headerName: 'Data sheet no', field: 'Data_Sheet_No' },
    { headerName: 'เบอร์กล่อง', field: 'Display_Box_Id' },
    // { headerName: 'จำนวนชิ้น/ชุด', field: 'Pcs_Per_Set' },
    { headerName: 'ใส่ Outer', field: 'Outer_Id' },

    {
        headerName: 'Actions',
        field: 'actions',
        pinned: 'right',
        cellRenderer: (params) => (
            <div>
                <>
                    {params.data.productspecfile && (
                        <a
                            href={`${baseURLproductspec}/${encodeURIComponent(params.data.productspecfile)}`}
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

                    {params.data.drawingfile && (
                        <a
                            href={`${baseURLdrawing}/${encodeURIComponent(params.data.drawingfile)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <button
                                className="btn btn-success btn-sm"
                                style={{ marginRight: '5px' }}
                            >
                                D
                            </button>
                        </a>
                    )}
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleShowDetails(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Detail
                    </button>
                  </>
            </div>
        ),
    },
  ];

  const load = async () => {
    try {
      const packageData = (await fetchDisplaySale()).data;
      // console.log('packageData', packageData)
      setRowData(packageData);
      setFilteredData(packageData);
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
      if (lastEvent.route === 'bom' || lastEvent.route === 'drawing' || lastEvent.route === 'Weight' || lastEvent.route === 'productspec' || lastEvent.route === 'package' || lastEvent.route === 'outer' || lastEvent.route === 'additionaltool' || lastEvent.route === 'shim' || lastEvent.route === 'emark' || lastEvent.route === 'drawingspecific') {
        // console.log('Socket event received:', lastEvent);
        load(); // re-fetch data from API
      }
  }, [lastEvent]);
  useEffect(() => {
    const savedFilters = JSON.parse(localStorage.getItem('SaleFilters') || '{}');

    setCodeFgFilter(savedFilters.codeFgFilter || []);
    setPartNoFilter(savedFilters.partNoFilter || []);
    setFormilationfilter(savedFilters.formilationfilter || []);
    setCustomerNameFilter(savedFilters.customerNameFilter || []);
    setDrawingNoFilter(savedFilters.drawingNoFilter || []);
    setProductspecFilter(savedFilters.productspecFilter || []);

    // Apply filters immediately after restoring
    handleFilterChange();
  }, [rowData]);

  // 🟡 Save filters to localStorage
  useEffect(() => {
      const filters = {
          codeFgFilter,
          partNoFilter,
          formilationfilter,
          customerNameFilter,
          drawingNoFilter,
          productspecFilter
      };
      localStorage.setItem('SaleFilters', JSON.stringify(filters));
  }, [codeFgFilter, partNoFilter, formilationfilter, customerNameFilter, drawingNoFilter, productspecFilter]);
  const onGridReady = (params) => {
    setGridApi(params.api);
  };
  const onSelectionChanged = () => {
    const selectedRows = gridApi.getSelectedRows();
    console.log('Selected rows:', selectedRows);
    setSelectedRow(selectedRows.length)
  };
  const handleShowDetails = async (data) => {
      setSelectedData(data);
      setShowModal(true);
  };

  const handleCloseModal = () => {
      setShowModal(false);
      setSelectedData(null);
  };
  

  const handleFilterChange = () => {
    const filtered = rowData.filter((item) =>
      (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
      (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
      (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
      (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
      (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
      (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No))
    );
    setFilteredData(filtered);
  };

  useEffect(handleFilterChange, [codeFgFilter,  partNoFilter, productspecFilter, formilationfilter, drawingNoFilter, customerNameFilter, rowData]);

  const clearFilters = () => {
    setCodeFgFilter([]);
    setPartNoFilter([]);
    setProductspecFilter([]);
    setCustomerNameFilter([]);
    setFormilationfilter([]);
    setDrawingNoFilter([]);
  };

  return (
    <div>
      <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
        <h3 style={{ marginBottom: '10px' }}>Filters</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by Code_Fg (ERP):</label>
            <Select
              mode='multiple'
              showSearch
              placeholder="Select Code_Fg"
              style={{ width: '100%' }}
              value={codeFgFilter}
              onChange={(value) => setCodeFgFilter(value)}
            >
              {[...new Set(
                rowData.filter((item) =>
                // (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
                (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
                (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No))
              )
                .map((item) => item.Code_Fg))].map((code) => (
                <Option key={code} value={code}>
                  {code}
                </Option>
              ))}
            </Select>
          </div>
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
                (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                // (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
                (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
                (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No))
              )
                .map((item) => item.Part_No))].map((partNo) => (
                <Option key={partNo} value={partNo}>
                  {partNo}
                </Option>
              ))}
            </Select>
          </div>

          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by ชื่อลูกค้า:</label>
            <Select
              mode='multiple'

              showSearch
              placeholder="Select Customer Name"
              style={{ width: '100%' }}
              value={customerNameFilter}
              onChange={(value) => setCustomerNameFilter(value)}
            >
              {[...new Set(
                rowData.filter((item) =>
                (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
                // (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
                (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No))
              )
                .map((item) => item.Customer_Name))].map((customerName) => (
                <Option key={customerName} value={customerName}>
                  {customerName}
                </Option>
              ))}
            </Select>
          </div>
          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by รหัส Formulation:</label>
            <Select
              mode='multiple'

              showSearch
              placeholder="Select Formulation"
              style={{ width: '100%' }}
              value={formilationfilter}
              onChange={(value) => setFormilationfilter(value)}
            >
              {[...new Set(
                rowData.filter((item) =>
                (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
                // (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
                (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No)) &&
                (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name))
              )
                .map((item) => item.Formulation))].map((formulation) => (
                <Option key={formulation} value={formulation}>
                  {formulation}
                </Option>
              ))}
            </Select>
          </div>
          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by รหัส Drawing:</label>
            <Select
              mode='multiple'

              showSearch
              placeholder="Select Drawing No"
              style={{ width: '100%' }}
              value={drawingNoFilter}
              onChange={(value) => setDrawingNoFilter(value)}
            >
              {[...new Set(
                rowData.filter((item) =>
                (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&
                (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
                (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
                (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name)) &&
                (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No))
              )
                .map((item) => item.Drawing_No))].map((drawingNo) => (
                <Option key={drawingNo} value={drawingNo}>
                  {drawingNo}
                </Option>
              ))}
            </Select>
          </div>
          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by รหัส Product Spec:</label>
            <Select
              mode='multiple'

              showSearch
              placeholder="Select Product Spec"
              style={{ width: '100%' }}
              value={productspecFilter}
              onChange={(value) => setProductspecFilter(value)}
            >
              {[...new Set(
                rowData.filter((item) =>
                (!codeFgFilter.length || codeFgFilter.includes(item.Code_Fg)) &&
                (!partNoFilter.length || partNoFilter.includes(item.Part_No)) &&  
                // (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No)) &&
                (!formilationfilter.length || formilationfilter.includes(item.Formulation)) &&
                (!drawingNoFilter.length || drawingNoFilter.includes(item.Drawing_No)) &&
                (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name))
              )
                .map((item) => item.Product_Spec_No))].map((productspec) => (
                <Option key={productspec} value={productspec}>
                  {productspec}
                </Option>
              ))}
            </Select>
          </div>
        </div>
        <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
          Clear Filters
        </Button>
      </div>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
          <Spin size="large" />
        </div>
        // <div>Loading...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
      ) : (
        <div style={{ marginBottom: '20px'}}>
            {/* <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} sellectrow = {(gridApi.getSelectedRows() || 0).length || 0} Tablename="Bom" /> */}
            <ExcelExportButton
                gridApi={gridApi}
                columnDefs={columnDefs}
                sellectrow={sellectrow}
                Tablename="Bom"
            />
            <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
            <Tablecomponent
                columnDefs={columnDefs}
                rowData={filteredData}
                onGridReady={onGridReady}
                onSelectionChanged={onSelectionChanged}

            />
            <DetailModal
                show={showModal}
                onHide={handleCloseModal}
                data={selectedData}
                columnDefs = {columnDefs}
                Tablename = 'Sale-Display'
            />
        </div>
      )}
    </div>
  );
};

export default Saledisplay;
