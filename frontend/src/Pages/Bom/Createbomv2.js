import React, { useState, useEffect, useContext } from 'react';
import { Form, Input, Button, Select, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import { createBom, getDropdown_v2, getValuebyPartno_v2 } from '../../Ultility/Bomapi';
import { fetchStatusproduct, fetchOuterproduct, fetchtypecustomerproduct, fetchcheckstatus } from '../../Ultility/ApiSetup/staticData';
import { fetchBomfilter, fetchBomfilterbycodefg } from '../../Ultility/Bomfilterapi';
import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const Createbomv2 = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isFiltering, setIsFiltering] = useState(false);
    const [notification, setNotification] = useState(null);

    // Dropdown Options
    const [packageOptions, setPackageoptions] = useState([]);
    const [outerOptions, setOuteroptions] = useState([]);
    const [datasheetOptions, setDatasheetoptions] = useState([]);
    const [productspecOptions, setProductspecoptions] = useState([]);
    const [shimOptions, setShimoptions] = useState([]);
    const [additionalpackgeOptions, setAdditionalpackgeoptions] = useState([]);
    const [drawingOptions, setDrawingoptions] = useState([]);
    const [emarkOptions, setEmarkoptions] = useState([]);
    const [partnoOptions, setPartnooptions] = useState([]);
    const [kitOptions, setKitoption] = useState([]);
    const [weightOptions, setWeightoption] = useState([]);

    // Code_Fg Auto-calculation States
    const [partnoWithm, setPartnoWithm] = useState('');
    const [partnoWithmnot0, setPartnoWithmnot0] = useState('');
    const [code, setCode] = useState('');
    const [customername, setCustomername] = useState('');
    const [drawingno, setDrawingno] = useState('');
    const [status, setStatus] = useState('');
    const [shim, setShim] = useState('');

    // Filter States
    const [rowData, setRowData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [codeFgFilter, setCodeFgFilter] = useState(undefined);
    const [partNoFilter, setPartNoFilter] = useState(undefined);
    const [statusFilter, setStatusFilter] = useState(undefined);
    const [customerNameFilter, setCustomerNameFilter] = useState(undefined);

    const navigate = useNavigate();
    const { lastEvent } = useContext(SocketContext);

    const columnNameLabels = {
        Customer_Name: "ชื่อลูกค้า",
        Customer_Code: "รหัสลูกค้า",
        Type_Customer: "ประเภทลูกค้า",
        Sale_Code_Bom: "Code การขาย",
        Num: "เบอร์ (MASTER)",
        Part_No: "Part No.",
        Production_Code: "Production_Code",
        Code_Fg: "รหัส ERP (Code_Fg)",
        Drawing_No: "Drawing No.",
        Kit_Id: "Drawing No (Specific Requirement).",
        Shim_Attach: "การติด Shim (MASTER)",
        Shim_No: "Shim No",
        Product_Spec_No: "Product Spec No. (MASTER)",
        Data_Sheet_No: "Data Sheet No.",
        Pcs_Per_Set: "จำนวนชิ้น/ชุด",
        Display_Box_Id: "เบอร์กล่อง",
        Quantity_Display_Box: "จำนวนกล่อง",
        Outer_Package: "ใส่ Outer",
        Outer_Id: "รหัส Outer",
        Additional_Package_Id: "รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มเติมมา",
        Status: "Status (MASTER)",
        Start_Sale_Date: "วันเริ่มขาย",
        End_Sale_Date: "วันยกเลิกขาย",
        Emark_Id: "Emark Id",
        Ref_Code: "Ref Code_Fg",
        Weight: "น้ำหนัก",
        Check_Status: "Check Status",
    };

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    // Initial Fetch: Dropdowns + Old BOM Filter List
    const load = async () => {
        setLoading(true);
        try {
            const [partnoData, filterRes] = await Promise.all([
                getDropdown_v2(),
                fetchBomfilter()
            ]);

            if (partnoData?.data) {
                setPartnooptions(partnoData.data.partno || []);
                setProductspecoptions(partnoData.data.prospec || []);
            }

            if (filterRes?.data) {
                setRowData(filterRes.data);
                setFilteredData(filterRes.data);
            }
        } catch (error) {
            console.error(error);
            showNotification('Failed to fetch initial data', 'warning');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    // Filter cascading options
    useEffect(() => {
        const filtered = rowData.filter((item) =>
            (!codeFgFilter || item.Code_Fg === codeFgFilter) &&
            (!partNoFilter || item.Part_No === partNoFilter) &&
            (!statusFilter || item.Status === statusFilter) &&
            (!customerNameFilter || item.Customer_Name === customerNameFilter)
        );
        setFilteredData(filtered);
    }, [codeFgFilter, partNoFilter, statusFilter, customerNameFilter, rowData]);

    const clearFilters = () => {
        setCodeFgFilter(undefined);
        setPartNoFilter(undefined);
        setStatusFilter(undefined);
        setCustomerNameFilter(undefined);
    };

    // Auto-calculate Code_Fg and Part_No when user changes relevant master dropdowns
    useEffect(() => {
        if (partnoWithm && code && partnoWithmnot0 && customername) {
            if (customername === "Unity (UNT)") {
                const partno = `${drawingno?.trim() || ''}${shim}`;
                const codeFg = `${code}-${partnoWithmnot0?.trim()}`;
                form.setFieldsValue({
                    Code_Fg: codeFg,
                    Part_No: partno.trim(),
                    Customer_Name: customername,
                });
            } else {
                const codeFg = `${code}${partnoWithm?.trim()}${shim}${status}`;
                const partno = `${drawingno?.trim() || ''}${shim}`;
                form.setFieldsValue({
                    Code_Fg: codeFg,
                    Part_No: partno.trim(),
                    Customer_Name: customername,
                });
            }
        }
    }, [partnoWithm, code, partnoWithmnot0, customername, shim, status, drawingno, form]);

    const formatPartNo = (value) => {
        if (!value) return '';
        const numberPart = (value.match(/\d+/)?.[0] || '').padStart(4, '0');
        const textPart = value.replace(/\d+/g, '');
        return `${numberPart}${textPart}`;
    };

    // Load dependent dropdown options based on Num
    const handleNumChange = async (value) => {
        try {
            if (!value || value === '-') return;
            const result = await getValuebyPartno_v2({
                partno: value?.trim() || ''
            });

            if (result?.data) {
                setPackageoptions(result.data.innerbox || []);
                setOuteroptions(result.data.outer || []);
                setDatasheetoptions(result.data.datasheet || []);
                setShimoptions(result.data.shimno || []);
                setDrawingoptions(result.data.drawingno || []);
                setEmarkoptions(result.data.emark || []);
                setAdditionalpackgeoptions(result.data.foam || []);
                setKitoption(result.data.drawingspecificno || []);
                setWeightoption(result.data.weight || []);
            }
        } catch (error) {
            console.error(error);
            showNotification('Failed to load part number details', 'warning');
        }
    };

    const handleDrawingChange = (value) => {
        try {
            if (!value) {
                setDrawingno('');
                setPartnoWithmnot0('');
                setPartnoWithm('');
                return;
            }
            setDrawingno(value);
            const secondTerm = value.split('-')[1] || '';
            setPartnoWithmnot0(secondTerm);
            const second_term_add_0 = formatPartNo(secondTerm.trim());
            setPartnoWithm(second_term_add_0.trim());

            form.setFieldsValue({
                partno: value.trim()
            });
        } catch (error) {
            console.error(error);
            showNotification('Failed to parse drawing number', 'warning');
        }
    };

    const handleSpecChange = (value) => {
        try {
            if (!value || value === '-') {
                setCode('');
                setCustomername('');
                return;
            }
            const result = productspecOptions.filter(
                (item) => item.Product_Spec_Id === value || item.Data_Sheet_Id === value
            );
            if (!result.length) return;

            const specItem = result[0];
            const parts = (specItem.Product_Spec_Id || '').replace(/^\uFEFF/, '').split('-');
            const extractedCode =
                specItem.Customer_Name_Product_Spec === "Unity (UNT)"
                    ? parts[2]
                    : `${parts[0]}-${parts[1] ?? ''}`.trim();

            setCode(extractedCode || '');
            setCustomername(specItem.Customer_Name_Product_Spec || '');
            form.setFieldsValue({
                Sale_Code_Bom: specItem.Sale_Code,
            });
        } catch (error) {
            console.error(error);
            showNotification('Failed to load product spec details', 'warning');
        }
    };

    const handleShimChange = (value) => {
        if (value === "Yes") {
            setShim("S");
        } else {
            setShim("");
        }
    };

    const handleStatuChange = (value) => {
        if (value === "ประเมินราคา") {
            setStatus("[E]");
        } else if (value === "Sample") {
            setStatus("[S]");
        } else {
            setStatus("");
        }
    };

    // Fetch Old BOM Data by Code_Fg and fill form
    const HandleFilter = async () => {
        if (!codeFgFilter) {
            showNotification('Please select a Code_Fg to filter', 'warning');
            return;
        }

        setIsFiltering(true);
        const payload = { Code_Fg: `${codeFgFilter}` };

        try {
            const result = await fetchBomfilterbycodefg(payload);

            if (result?.data && result.data.length > 0) {
                const initialValues = result.data[0];

                // 1. Load dependent dropdowns for the old Num first so options exist
                if (initialValues.Num && initialValues.Num !== '-') {
                    await handleNumChange(initialValues.Num);
                }

                // 2. Sync internal helper states to prevent useEffect from wiping/altering loaded Code_Fg
                setShim(initialValues.Shim_Attach === 'Yes' ? 'S' : '');
                setStatus(
                    initialValues.Status === 'ประเมินราคา'
                        ? '[E]'
                        : initialValues.Status === 'Sample'
                        ? '[S]'
                        : ''
                );
                setDrawingno(initialValues.Drawing_No || '');
                setCustomername(initialValues.Customer_Name || '');

                // Reset auto-calc triggers so exact loaded Code_Fg / Part_No stay intact until user edits
                setCode('');
                setPartnoWithm('');
                setPartnoWithmnot0('');

                // 3. Populate all form fields and force Check_Status to "Wait"
                form.setFieldsValue({
                    ...initialValues,
                    Check_Status: "Wait"
                });

                showNotification('Data loaded into the form successfully', 'success');
            } else {
                showNotification('No data found for the selected filter', 'warning');
            }
        } catch (error) {
            showNotification(`Failed to fetch data: ${error.message}`, 'warning');
        } finally {
            setIsFiltering(false);
        }
    };

    const handleSubmit = async (values) => {
        setIsPending(true);
        const bomData = { ...values, CreateBy: '-' };

        try {
            const result = await createBom(bomData);
            showNotification(result.msg, 'success');
            handleResetAll();
        } catch (error) {
            showNotification(error.message, 'warning');
        } finally {
            setIsPending(false);
        }
    };

    const handleResetAll = () => {
        form.resetFields();
        setPartnoWithm('');
        setPartnoWithmnot0('');
        setCode('');
        setCustomername('');
        setDrawingno('');
        setStatus('');
        setShim('');
        setWeightoption([]);
    };

    const handleClearForm = () => {
        handleResetAll();
        showNotification('Form values cleared', 'success');
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    const labelStyle = {
        backgroundColor: 'yellow',
        padding: '2px 6px',
        borderRadius: '4px'
    };

    return (
        <>
            {/* Filter Section (Load Old Values) */}
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters (โหลดข้อมูลเดิม)</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ flex: '1 1 45%' }}>
                        <label>Filter by รหัส Status:</label>
                        <Select
                            showSearch
                            allowClear
                            placeholder="Select Status"
                            style={{ width: '100%' }}
                            value={statusFilter}
                            onChange={(value) => setStatusFilter(value)}
                        >
                            {[...new Set(filteredData.map((item) => item.Status))].map((s) => (
                                <Option key={s} value={s}>
                                    {s}
                                </Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 45%' }}>
                        <label>Filter by Part No.:</label>
                        <Select
                            showSearch
                            allowClear
                            placeholder="Select Part No."
                            style={{ width: '100%' }}
                            value={partNoFilter}
                            onChange={(value) => setPartNoFilter(value)}
                        >
                            {[...new Set(filteredData.map((item) => item.Part_No))].map((partNo) => (
                                <Option key={partNo} value={partNo}>
                                    {partNo}
                                </Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 45%' }}>
                        <label>Filter by ชื่อลูกค้า:</label>
                        <Select
                            showSearch
                            allowClear
                            placeholder="Select Customer Name."
                            style={{ width: '100%' }}
                            value={customerNameFilter}
                            onChange={(value) => setCustomerNameFilter(value)}
                        >
                            {[...new Set(filteredData.map((item) => item.Customer_Name))].map((name) => (
                                <Option key={name} value={name}>
                                    {name}
                                </Option>
                            ))}
                        </Select>
                    </div>

                    <div style={{ flex: '1 1 45%' }}>
                        <label>Filter by Code_Fg (ERP):</label>
                        <Select
                            showSearch
                            allowClear
                            placeholder="Select Code_Fg"
                            style={{ width: '100%' }}
                            value={codeFgFilter}
                            onChange={(value) => setCodeFgFilter(value)}
                        >
                            {[...new Set(filteredData.map((item) => item.Code_Fg))].map((fg) => (
                                <Option key={fg} value={fg}>
                                    {fg}
                                </Option>
                            ))}
                        </Select>
                    </div>
                </div>

                <Button
                    type="primary"
                    loading={isFiltering}
                    style={{ marginTop: '10px', marginRight: '10px' }}
                    onClick={HandleFilter}
                >
                    Filter
                </Button>
                <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
                    Clear Filters
                </Button>
            </div>

            {/* Main Form */}
            <div className="container-fluid">
                <h2>แบบฟอร์มลงทะเบียนผลิตภัณฑ์ (Product Register)</h2>
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{
                        Production_Code: '',
                        Code_Fg: '',
                        Num: '-',
                        Part_No: '',
                        Sale_Code_Bom: '',
                        Type_Customer: '',
                        Customer_Name: '',
                        Start_Sale_Date: '-',
                        End_Sale_Date: '-',
                        Status: '',
                        Drawing_No: '',
                        Shim_Attach: '',
                        Shim_No: '',
                        Product_Spec_No: '',
                        Data_Sheet_No: '',
                        Display_Box_Id: '',
                        Quantity_Display_Box: '1',
                        Outer_Package: '',
                        Outer_Id: '',
                        Pcs_Per_Set: '4',
                        Additional_Package_Id: '',
                        Customer_Code: '',
                        Ref_Code: '-',
                        Emark_Id: '-',
                        Weight: '-',
                        Check_Status: 'Wait',
                    }}
                >
                    <div className="row">
                        {Object.entries(columnNameLabels).map(([key, label], index) => (
                            <div className="col-xl-3 col-lg-3 col-md-4 col-sm-6" key={index}>
                                {key === "Status" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            onChange={handleStatuChange}
                                            allowClear
                                            showSearch
                                            optionFilterProp="children"
                                            filterOption={(input, option) =>
                                                String(option?.children ?? '')
                                                    .toLowerCase()
                                                    .includes(input.toLowerCase())
                                            }
                                        >
                                            {fetchStatusproduct.map((s) => (
                                                <Option key={s.value} value={s.value}>
                                                    {s.label}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Num" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            onChange={handleNumChange}
                                            allowClear
                                            showSearch
                                            optionFilterProp="children"
                                            filterOption={(input, option) =>
                                                String(option?.children ?? '')
                                                    .toLowerCase()
                                                    .includes(input.toLowerCase())
                                            }
                                        >
                                            <Option value="-">-</Option>
                                            {partnoOptions.map((i) => (
                                                <Option key={i.partno} value={i.partno}>
                                                    {i.partno}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Check_Status" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} disabled>
                                            <Option value="-">-</Option>
                                            {fetchcheckstatus.map((s) => (
                                                <Option key={s.value} value={s.value}>
                                                    {s.label}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Additional_Package_Id" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            showSearch
                                            allowClear
                                            optionFilterProp="children"
                                        >
                                            <Option value="-">-</Option>
                                            {additionalpackgeOptions.map((s) => (
                                                <Option key={s.Additional_Package_Id} value={s.Additional_Package_Id}>
                                                    {s.Additional_Package_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Type_Customer" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear>
                                            <Option value="-">-</Option>
                                            {fetchtypecustomerproduct.map((s) => (
                                                <Option key={s.value} value={s.value}>
                                                    {s.label}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Outer_Package" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear>
                                            {fetchOuterproduct.map((s) => (
                                                <Option key={s.value} value={s.value}>
                                                    {s.label}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Shim_Attach" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            onChange={handleShimChange}
                                            allowClear
                                            showSearch
                                            optionFilterProp="children"
                                            filterOption={(input, option) =>
                                                String(option?.children ?? '')
                                                    .toLowerCase()
                                                    .includes(input.toLowerCase())
                                            }
                                        >
                                            {fetchOuterproduct.map((s) => (
                                                <Option key={s.value} value={s.value}>
                                                    {s.label}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Drawing_No" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            allowClear
                                            showSearch
                                            onChange={handleDrawingChange}
                                            optionFilterProp="children"
                                            filterOption={(input, option) =>
                                                String(option?.children ?? '')
                                                    .toLowerCase()
                                                    .includes(input.toLowerCase())
                                            }
                                        >
                                            <Option value="-">-</Option>
                                            {drawingOptions.map((i) => (
                                                <Option key={i.Compact_No_Modify_Drawing} value={i.Compact_No_Modify_Drawing}>
                                                    {i.Compact_No_Modify_Drawing} : ({i.Status}) : ({i.Check_Status})
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Kit_Id" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear showSearch>
                                            <Option value="-">-</Option>
                                            {kitOptions.map((i) => (
                                                <Option key={i.Compact_No_Modify_Drawing} value={i.Compact_No_Modify_Drawing}>
                                                    {i.Compact_No_Modify_Drawing} :: ({i.Type_Drawing})
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Shim_No" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear showSearch>
                                            <Option value="-">-</Option>
                                            {shimOptions.map((i) => (
                                                <Option key={i.Compact_No_Modify} value={i.Compact_No_Modify}>
                                                    {i.Compact_No_Modify}: ({i.Status})
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Product_Spec_No" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            allowClear
                                            showSearch
                                            onChange={handleSpecChange}
                                            optionFilterProp="children"
                                            filterOption={(input, option) =>
                                                String(option?.children ?? '')
                                                    .toLowerCase()
                                                    .includes(input.toLowerCase())
                                            }
                                        >
                                            <Option value="-">-</Option>
                                            {productspecOptions.map((i) => (
                                                <Option key={i.Product_Spec_Id} value={i.Data_Sheet_Id}>
                                                    {i.Product_Spec_Id} : ({i.Status}) : ({i.Check_Status})
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Data_Sheet_No" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear showSearch>
                                            <Option value="-">-</Option>
                                            {datasheetOptions.map((i) => (
                                                <Option key={i.Data_Sheet_No} value={i.Data_Sheet_No}>
                                                    {i.Data_Sheet_No} : {i.Weight_F} (g)
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Display_Box_Id" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear showSearch>
                                            <Option value="-">-</Option>
                                            {packageOptions.map((i) => (
                                                <Option key={i.Rm_Pk_Id} value={i.Rm_Pk_Id}>
                                                    {i.Rm_Pk_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Outer_Id" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear showSearch>
                                            <Option value="-">-</Option>
                                            {outerOptions.map((i) => (
                                                <Option key={i.Outer_Id} value={i.Outer_Id}>
                                                    {i.Outer_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Emark_Id" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select placeholder={`เลือก ${label}`} allowClear showSearch>
                                            <Option value="-">-</Option>
                                            {emarkOptions.map((i) => (
                                                <Option key={i.Emark_Id} value={i.Emark_Id}>
                                                    {i.Emark_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Weight" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            placeholder={`เลือก ${label}`}
                                            allowClear
                                            showSearch
                                            optionFilterProp="children"
                                            filterOption={(input, option) =>
                                                String(option?.children ?? '')
                                                    .toLowerCase()
                                                    .includes(input.toLowerCase())
                                            }
                                        >
                                            <Option value="-">-</Option>
                                            {(Array.isArray(weightOptions) ? weightOptions : []).map((i, idx) => {
                                                const val =
                                                    typeof i === 'object' && i !== null
                                                        ? i.Weight ?? i.weight ?? i.value ?? i.id
                                                        : i;
                                                return (
                                                    <Option key={`${val}-${idx}`} value={val}>
                                                        {val}
                                                    </Option>
                                                );
                                            })}
                                        </Select>
                                    </Form.Item>
                                ) : key === "Start_Sale_Date" || key === "End_Sale_Date" ? (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณากรอก ${label}` }]}
                                    >
                                        <Input placeholder="DD/MM/YYYY" />
                                    </Form.Item>
                                ) : (
                                    <Form.Item
                                        label={<span style={labelStyle}>{label}</span>}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณากรอก ${label}` }]}
                                    >
                                        <Input />
                                    </Form.Item>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="col-12">
                        <Form.Item>
                            <Button type="default" className="me-2" onClick={() => navigate('/productregister')}>
                                Back
                            </Button>
                            <Button type="primary" htmlType="submit" disabled={isPending}>
                                {isPending ? 'Saving...' : 'Save Data'}
                            </Button>
                            <Button type="default" onClick={handleClearForm} style={{ marginLeft: '10px' }}>
                                Clear
                            </Button>
                        </Form.Item>
                    </div>
                </Form>

                {notification && (
                    <Notification
                        message={notification.message}
                        type={notification.type}
                        onClose={() => setNotification(null)}
                    />
                )}
            </div>
        </>
    );
};

export default Createbomv2;