
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Select, Button, Spin } from 'antd';
import Tablecomponent from '../../Components/Tablecomponent';
import { fetchDisplaySdpackage } from '../../Ultility/Displayapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import DetailModal from './DetailModalQc';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const PIVOT_KEY   = 'BOX_Code';
const PIVOT_VALUE = 'BOX_Size';

// ── Pivot filtered raw rows → grouped rows + dynamic boxCodes ─────────────────
function pivotPackageData(data) {
  if (!data || data.length === 0) return { rows: [], boxCodes: [] };

  const boxCodes = [...new Set(data.map((item) => item[PIVOT_KEY]).filter(Boolean))];

  const groupMap = {};

  data.forEach((item) => {
    // GroupBy key: excludes Product_Spec_No intentionally
    const key = `${item.Part_No}|${item.Customer_Name}|${item.Num_Outer}|${item.Set_Per_Outer}|${item.Outer_Per_Pallet}|${item.Set_Per_Pallet}`;

    if (!groupMap[key]) {
      groupMap[key] = {
        Part_No:          item.Part_No,
        Customer_Name:    item.Customer_Name,
        Num_Outer:        item.Num_Outer,
        Set_Per_Outer:    item.Set_Per_Outer,
        Outer_Per_Pallet: item.Outer_Per_Pallet,
        Set_Per_Pallet:   item.Set_Per_Pallet,
      };
      // Pre-fill each pivot column with an empty Set
      boxCodes.forEach((code) => (groupMap[key][`_set_${code}`] = new Set()));
    }

    // ✅ Accumulate into Set → no overwrite, auto-deduplicates
    if (item[PIVOT_KEY] && item[PIVOT_VALUE]) {
      groupMap[key][`_set_${item[PIVOT_KEY]}`].add(item[PIVOT_VALUE]);
    }
  });

  // ── Convert Sets → display strings ────────────────────────────────────────
  const rows = Object.values(groupMap).map((row) => {
    const displayRow = { ...row };
    boxCodes.forEach((code) => {
      const values = row[`_set_${code}`];
      displayRow[code] = values && values.size > 0
        ? [...values].join(', ')  // e.g. "2D, 2C"
        : '-';
      delete displayRow[`_set_${code}`]; // remove temp key
    });
    return displayRow;
  });

  return { rows, boxCodes };
}

// ── Static column definitions ─────────────────────────────────────────────────
const STATIC_COLS_BEFORE = [
  {
    headerName: 'Part No.',
    field: 'Part_No',
    pinned: 'left',
    checkboxSelection: true,
    headerCheckboxSelection: true,
    cellStyle: { backgroundColor: '#FFF3CD' },
  },
  { headerName: 'ชื่อลูกค้า', field: 'Customer_Name' },
];

const STATIC_COLS_AFTER = [
  { headerName: 'Num Outer',      field: 'Num_Outer' },
  { headerName: 'Set / Outer',    field: 'Set_Per_Outer' },
  { headerName: 'Outer / Pallet', field: 'Outer_Per_Pallet' },
  { headerName: 'Set / Pallet',   field: 'Set_Per_Pallet' },
];

// ─────────────────────────────────────────────────────────────────────────────
const Sdpackaging = () => {
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');
  const [rawData, setRawData]               = useState([]);   // full unfiltered API data
  const [gridApi, setGridApi]               = useState(null);
  const [selectedData, setSelectedData]     = useState(null);
  const [showModal, setShowModal]           = useState(false);
  const [sellectrow, setSelectedRow]        = useState(0);

  // Filters — applied on rawData BEFORE pivot
  const [partNoFilter,       setPartNoFilter]       = useState([]);
  const [productspecFilter,  setProductspecFilter]  = useState([]);
  const [customerNameFilter, setCustomerNameFilter] = useState([]);

  const { lastEvent } = useContext(SocketContext);

  // ── Fetch all data ──────────────────────────────────────────────────────────
  const load = async () => {
    try {
      setLoading(true);
      const data = (await fetchDisplaySdpackage()).data;
      setRawData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!lastEvent) return;
    const watched = [
      'bom', 'drawing', 'Weight', 'productspec', 'package',
      'outer', 'additionaltool', 'shim', 'emark', 'drawingspecific',
    ];
    if (watched.includes(lastEvent.route)) load();
  }, [lastEvent]);

  // ── Step 2: Filter rawData first ───────────────────────────────────────────
  const filteredRaw = useMemo(() =>
    rawData.filter((item) =>
      (!partNoFilter.length       || partNoFilter.includes(item.Part_No)) &&
      (!productspecFilter.length  || productspecFilter.includes(item.Product_Spec_No)) &&
      (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name))
    ),
    [rawData, partNoFilter, productspecFilter, customerNameFilter]
  );

  // ── Step 3: Pivot the filtered raw data ────────────────────────────────────
  const { rows: pivotedData, boxCodes } = useMemo(
    () => pivotPackageData(filteredRaw),
    [filteredRaw]
  );

  // ── Dynamic columnDefs: rebuild whenever boxCodes change ───────────────────
  const columnDefs = useMemo(() => [
    ...STATIC_COLS_BEFORE,
    ...boxCodes.map((code) => ({
      headerName: `${code}`,
      field: code,
      minWidth: 130,
      cellStyle: { backgroundColor: '#E8F4FD' },
    })),
    ...STATIC_COLS_AFTER,
  ], [boxCodes]);

  // ── Cascading filter options (from rawData, cross-filtered) ────────────────
  const partNoOptions = useMemo(() =>
    [...new Set(rawData
      .filter((item) =>
        (!productspecFilter.length  || productspecFilter.includes(item.Product_Spec_No)) &&
        (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name))
      )
      .map((i) => i.Part_No).filter(Boolean)
    )],
    [rawData, productspecFilter, customerNameFilter]
  );

  const productspecOptions = useMemo(() =>
    [...new Set(rawData
      .filter((item) =>
        (!partNoFilter.length       || partNoFilter.includes(item.Part_No)) &&
        (!customerNameFilter.length || customerNameFilter.includes(item.Customer_Name))
      )
      .map((i) => i.Product_Spec_No).filter(Boolean)
    )],
    [rawData, partNoFilter, customerNameFilter]
  );

  const customerOptions = useMemo(() =>
    [...new Set(rawData
      .filter((item) =>
        (!partNoFilter.length      || partNoFilter.includes(item.Part_No)) &&
        (!productspecFilter.length || productspecFilter.includes(item.Product_Spec_No))
      )
      .map((i) => i.Customer_Name).filter(Boolean)
    )],
    [rawData, partNoFilter, productspecFilter]
  );

  // ── Handlers ───────────────────────────────────────────────────────────────
  const clearFilters = () => {
    setPartNoFilter([]);
    setProductspecFilter([]);
    setCustomerNameFilter([]);
  };

  const onGridReady        = (params) => setGridApi(params.api);
  const onSelectionChanged = () => setSelectedRow(gridApi.getSelectedRows().length);
  const handleShowDetails  = (data) => { setSelectedData(data); setShowModal(true); };
  const handleCloseModal   = () => { setShowModal(false); setSelectedData(null); };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* ── Filter Panel ── */}
      <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
        <h3 style={{ marginBottom: '10px' }}>Filters</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>

          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by Part No.:</label>
            <Select
              mode="multiple"
              showSearch
              placeholder="Select Part No."
              style={{ width: '100%' }}
              value={partNoFilter}
              onChange={setPartNoFilter}
            >
              {partNoOptions.map((v) => <Option key={v} value={v}>{v}</Option>)}
            </Select>
          </div>

          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by รหัส Product Spec:</label>
            <Select
              mode="multiple"
              showSearch
              placeholder="Select Product Spec"
              style={{ width: '100%' }}
              value={productspecFilter}
              onChange={setProductspecFilter}
            >
              {productspecOptions.map((v) => <Option key={v} value={v}>{v}</Option>)}
            </Select>
          </div>

          <div style={{ flex: '1 1 30%' }}>
            <label>Filter by ชื่อลูกค้า:</label>
            <Select
              mode="multiple"
              showSearch
              placeholder="Select Customer Name"
              style={{ width: '100%' }}
              value={customerNameFilter}
              onChange={setCustomerNameFilter}
            >
              {customerOptions.map((v) => <Option key={v} value={v}>{v}</Option>)}
            </Select>
          </div>

        </div>
        <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
          Clear Filters
        </Button>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
          <Spin size="large" />
        </div>
      ) : error ? (
        <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
      ) : (
        <div style={{ marginBottom: '20px' }}>
          <ExcelExportButton
            gridApi={gridApi}
            columnDefs={columnDefs}
            sellectrow={sellectrow}
            Tablename="SD-Packaging"
          />
          <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
          <Tablecomponent
            columnDefs={columnDefs}
            rowData={pivotedData}
            onGridReady={onGridReady}
            onSelectionChanged={onSelectionChanged}
          />
          <DetailModal
            show={showModal}
            onHide={handleCloseModal}
            data={selectedData}
            Tablename="SD-Packaging"
          />
        </div>
      )}
    </div>
  );
};

export default Sdpackaging;