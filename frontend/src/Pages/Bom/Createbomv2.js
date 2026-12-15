import React, { useState, useEffect, useContext } from 'react';
import { Form, Input, Button, Select, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import { createBom , getDropdown_v2, getValuebyPartno_v2} from '../../Ultility/Bomapi';
import {fetchDrawingspecificfilesvycompactno } from '../../Ultility/Drawingspecificfileapi'; // Adjust API import as needed
import { fetchStatusproduct, fetchOuterproduct, fetchtypecustomerproduct, fetchcheckstatus } from '../../Ultility/ApiSetup/staticData';
import {fetchAdditionalpackages, fetchPackages , fetchOuters, fetchDatasheetweights, fetchProductspecs, fetchShims, fetchDrawings, fetchEmarks} from '../../Ultility/Sellectedbom';


import { SocketContext } from '../../Context/SocketContext';

const { Option } = Select;

const Createbomv2 = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);
    const [packageOptions, setPackageoptions] = useState([]);
    const [outerOptions, setOuteroptions] = useState([]);
    const [datasheetOptions, setDatasheetoptions] = useState([]);
    const [productspecOptions, setProductspecoptions] = useState([]);
    const [shimOptions, setShimoptions] = useState([]);
    const [additionalpackgeOptions, setAdditionalpackgeoptions] = useState([]);
    const [drawingOptions, setDrawingoptions] = useState([]);
    const [emarkOptions, setEmarkoptions] = useState([]);
    const [partnoOptions, setPartnooptions] = useState([]);
    //Code-fg
    const [partnoWithm, setPartnoWithm]  = useState('')
    const [partnoWithmnot0, setPartnoWithmnot0]  = useState('')
    const [code, setCode] = useState('')
    const [customername, setCustomername] = useState('')
    const [drawingno, setDrawingno] = useState('')
    const [status, setStatus] = useState('')
    const navigate = useNavigate();
    //Filter
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [codeFgFilter, setCodeFgFilter] = useState([]);
    const [partNoFilter, setPartNoFilter] = useState([]);
    const [statusFilter, setStatusFilter] = useState([]);
    const [customerNameFilter, setCustomerNameFilter] = useState([]);
    const [shim, setShim] = useState('')
    const [kitOptions, setKitoption] = useState([]);
    const { lastEvent } = useContext(SocketContext);

    // Fetch display box data on component mount
    const columnNameLabels = {
        Customer_Name: "ชื่อลูกค้า",
        Customer_Code: "รหัสลูกค้า",
        Type_Customer: "ประเภทลูกค้า",
        Sale_Code_Bom: "Code การขาย",
        Num: "เบอร์ (MASTER)",
        Part_No: "Part No.",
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
        // Kit_Id: "Kit_Id",
        

    };
    //fetch dropdown
    const load = async () => {
        setLoading(true);
        try {
            // const packageData = await fetchPackages(); 
            // setPackageoptions(packageData.data); 

            // const outerData = await fetchOuters(); 
            // setOuteroptions(outerData.data); 

            // const datasheetData = await fetchDatasheetweights(); 
            // setDatasheetoptions(datasheetData.data); 

            // const productspecData = await fetchProductspecs(); 
            // setProductspecoptions(productspecData.data); 
            // // console.log('productspecData', productspecData)
            // const shimData = await fetchShims(); 
            // setShimoptions(shimData.data); 

            // const drawingData = await fetchDrawings(); 
            // setDrawingoptions(drawingData.data); 

            // const emarkData = await fetchEmarks(); 
            // setEmarkoptions(emarkData.data); 

            // const additionalpackageData = await fetchAdditionalpackages(); 
            // setAdditionalpackgeoptions(additionalpackageData.data); 

            // const kitpackageData = await fetchDrawingspecificfilesvycompactno(); 
            // setKitoption(kitpackageData.data); 

            const partnoData = await getDropdown_v2(); 
            // console.log('partnoData', partnoData.data)
            // setKitoption(partnoData.data); 
            setPartnooptions(partnoData.data.partno)
            setProductspecoptions(partnoData.data.prospec); 

            // const Data = (await fetchBomfilter()).data;
            // setPartnooptions()
            // console.log('FilterData', Data)
            // setRowData(Data);
            // setFilteredData(Data);
            // console.log('shimOptions', shimOptions)

        } catch (error) {
            showNotification('Failed to fetch data', 'warning');
        } finally {
            setLoading(false);
        }
    };
    //Dropdown Value
    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        if (partnoWithm && code && partnoWithmnot0 && customername ) {
            // console.log("partnoWithm", partnoWithm)
            // console.log("partnoWithmnot0", partnoWithmnot0)
            if(customername === "Unity (UNT)"){
                const partno = `${drawingno?.trim()}${shim}`
                const codeFg = `${code}-${partnoWithmnot0?.trim()}`; // หรือ code + partnoWithm
                    form.setFieldsValue({
                    Code_Fg: codeFg,
                    Part_No: partno?.trim(),
                    Customer_Name: customername,

                });
            }else{
                const codeFg = `${code}${partnoWithm?.trim()}${shim}${status}`; // หรือ code + partnoWithm
                const partno = `${drawingno?.trim()}${shim}`
                    form.setFieldsValue({
                    Code_Fg: codeFg,
                    Part_No: partno?.trim(),
                    Customer_Name: customername,

            });
            }
            
        }
    }, [partnoWithm, code, partnoWithmnot0, customername, shim, status]); 


    const handleSubmit = async (values) => {
        setIsPending(true);
        const bomData = { ...values, CreateBy: '-' }; // Add CreateBy field

        try {
            const result = await createBom(bomData);
            showNotification(result.msg, 'success');
            form.resetFields(); // Clear form fields after success
            console.log('BOM Data:', bomData);
            console.log('API Result:', result);

            // Optionally navigate after a delay
            // setTimeout(() => navigate('/bom'), 2000);
        } catch (error) {
            showNotification(error.message, 'warning');
        } finally {
            setIsPending(false);
        }
    };


    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };



    const handleClearForm = () => {
        form.resetFields(); // Clears all the form fields
        showNotification('Form values cleared', 'success');
    };
    // Loading spinner while fetching data
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spin size="large" />
            </div>
        ); // Show a spinner until the data is loaded
    }
    const handleNumChange = async (value) => {
        try {
            // setLoading(true);

            // console.log('Selected Num:', value);

            const result = await getValuebyPartno_v2({
                partno: value?.trim() || ''
            });

            // console.log('PartNo Data:', result);

            // Example: populate form fields from API response
            // if (result?.data) {
            //     form.setFieldsValue({
            //         Part_No: result.data.Part_No,
            //         Customer_Name: result.data.Customer_Name,
            //         Customer_Code: result.data.Customer_Code,
            //         Type_Customer: result.data.Type_Customer,
            //         Sale_Code_Bom: result.data.Sale_Code_Bom,
            //     });
            // }
            if(result?.data){
                setPackageoptions(result.data.innerbox); 

                setOuteroptions(result.data.outer); 

                setDatasheetoptions(result.data.datasheet); 

                // console.log('productspecData', productspecData)
                setShimoptions(result.data.shimno); 

                setDrawingoptions(result.data.drawingno); 

                setEmarkoptions(result.data.emark); 

                setAdditionalpackgeoptions(result.data.foam); 

                setKitoption(result.data.drawingspecificno); 
            }

        } catch (error) {
            console.error(error);
            showNotification('Failed to load data', 'warning');
        } finally {
            setLoading(false);
        }
    };
    const formatPartNo = (value) => {
        const numberPart = (value.match(/\d+/)?.[0] || '').padStart(4, '0');
        const textPart = value.replace(/\d+/g, '');

        return `${numberPart}${textPart}`;
    };
    const handleDrawingChange = async (value) => {
        try {
            // setLoading(true);

            console.log('Selected Num drawing:', value.trim());
            setDrawingno(value)
            const secondTerm = value.split('-')[1];   // 0100;
            setPartnoWithmnot0(secondTerm)
            const second_term_add_0 = formatPartNo(secondTerm?.trim())
            // console.log("secondTerm", secondTerm)
            
            setPartnoWithm(second_term_add_0?.trim())
            // console.log("secondTerm", secondTerm)
            // console.log("second_term_add_0", second_term_add_0)
            // console.log('PartNo Data:', result);

            // Example: populate form fields from API response
            if (value) {
                form.setFieldsValue({
                    partno: value?.trim() || ''
                });
            }
  

        } catch (error) {
            console.error(error);
            showNotification('Failed to load data', 'warning');
        } finally {
            setLoading(false);
        }
    };
    const handleSpecChange = async (value) => {
        try {
            // setLoading(true);

            // console.log('Selected spec:', value);
            const secondTerm = value.split('-')[1];
            // setPartnoWithm(secondTerm)
            // console.log('pro', productspecOptions)
            const result = productspecOptions.filter(
                item => item.Product_Spec_Id === value
            );
            // console.log('result', result)
            // if(result[0].Customer_Name_Product_Spec == "Unity (UNT)"){

            // }
            const parts = result[0].Product_Spec_Id.replace(/^\uFEFF/, '').split('-');

            const Code =
            result[0].Customer_Name_Product_Spec === "Unity (UNT)"
                ? parts[2]
                :`${parts[0]}-${parts[1] ?? ''}`.trim();

            console.log("Code", Code);

            setCode(Code)
            setCustomername(result[0].Customer_Name_Product_Spec)
            form.setFieldsValue({
                Sale_Code_Bom: result[0].Sale_Code,
                    
            });

        } catch (error) {
            console.error(error);
            showNotification('Failed to load data', 'warning');
        } finally {
            setLoading(false);
        }
    };
    const handleShimChange = async (value) => {
        try {
            // setLoading(true);

            console.log('Selected shim:', value);
            if(value==="Yes"){
                setShim("S")
            }else{
                setShim("")
            }
            
            // if (value) {
            //     form.setFieldsValue({
            //         Part_No: value
            //     });
            // }


        } catch (error) {
            console.error(error);
            showNotification('Failed to load data', 'warning');
        } finally {
            setLoading(false);
        }
    };
    const handleStatuChange = async (value) => {
        try {
            // setLoading(true);

            console.log('Selected shim:', value);
            if(value==="ประเมินราคา"){
                setStatus("[E]")
            }
            else if(value==="Sample"){
                setStatus("[S]")
            }else{
                setStatus("")
            }
            

        } catch (error) {
            console.error(error);
            showNotification('Failed to load data', 'warning');
        } finally {
            setLoading(false);
        }
    };

    const labelStyle = {
        backgroundColor: 'yellow',
        padding: '2px 6px',
        borderRadius: '4px'
    };
    return (
        <>

            <div className="container-fluid">
            <h2>แบบฟอร์มลงทะเบียนผลิตภัณฑ์ (Product Register)</h2>
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{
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
                    Weight: "-",
                    // Kit_Id: ""
                    Check_Status: "Wait"

                }}
            >
                <div className="row">
                    {Object.entries(columnNameLabels).map(([key, label], index) => (
                        <div className={`col-xl-3 col-lg-3 col-md-4 col-sm-6`} key={index}>
                            {key === "Status" ? (
                                <Form.Item
                                    
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    loading={loading}
                                    allowClear
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select placeholder={`เลือก ${label}`}
                                        onChange={handleStatuChange}
                                        // loading={isFetchingPartno}
                                        showSearch                        // ← enable search input
                                        optionFilterProp="children"       // ← filter by option text
                                        filterOption={(input, option) =>  // ← case-insensitive match
                                            String(option?.children ?? '')
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                    >
                                    {fetchStatusproduct.map((status) => (
                                        <Option key={status.value} value={status.value}>
                                            {status.label}
                                        </Option>
                                    ))}
                        
                                    </Select>
                                </Form.Item>
                            )
                            :
                            
                            key === "Num" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    allowClear
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select
                                        placeholder={`เลือก ${label}`}
                                        onChange={handleNumChange}
                                        // loading={isFetchingPartno}
                                        showSearch                        // ← enable search input
                                        optionFilterProp="children"       // ← filter by option text
                                        filterOption={(input, option) =>  // ← case-insensitive match
                                            String(option?.children ?? '')
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                        // suffixIcon={isFetchingPartno ? <Spin size="small" /> : undefined}
                                    >
                                        <Option value="-">-</Option>
                                        {partnoOptions.map((i) => (
                                            <Option key={i.partno} value={i.partno}>
                                                {i.partno}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            
                            key === "Check_Status" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    loading={loading}
                                    allowClear
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    
                                >
                                    <Select placeholder={`เลือก ${label}`} disabled>
                                    <Option value="-">-</Option>
                                    {fetchcheckstatus.map((status) => (
                                        <Option key={status.value} value={status.value}>
                                            {status.label}
                                        </Option>
                                    ))}
                        
                                </Select>
                                </Form.Item>
                            )
                            :
                            key === "Additional_Package_Id" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                    <Select
                                        placeholder={`เลือก ${label}`}
                                        showSearch
                                        allowClear
                                        loading={loading}
                                        optionFilterProp="children" // search by text inside <Option>
                                    >
                                        <Option value="-">-</Option>
                                        {additionalpackgeOptions.map((status) => (
                                        <Option
                                            key={status.Additional_Package_Id}
                                            value={status.Additional_Package_Id}
                                        >
                                            {status.Additional_Package_Id}
                                        </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Type_Customer" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    loading={loading}
                                    allowClear
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select placeholder={`เลือก ${label}`}>
                                    <Option value="-">-</Option>
                                    {fetchtypecustomerproduct.map((status) => (
                                        <Option key={status.value} value={status.value}>
                                            {status.label}
                                        </Option>
                                    ))}
                        
                                </Select>
                                </Form.Item>
                            )
                            :
                            key === "Outer_Package" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    loading={loading}
                                    allowClear
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select placeholder={`เลือก ${label}`}>
                                    {fetchOuterproduct.map((status) => (
                                        <Option key={status.value} value={status.value}>
                                            {status.label}
                                        </Option>
                                    ))}
                        
                                </Select>
                                </Form.Item>
                            )
                            :
                            key === "Shim_Attach" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    loading={loading}
                                    allowClear
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select placeholder={`เลือก ${label}`}
                                        onChange={handleShimChange}
                                        // loading={isFetchingPartno}
                                        showSearch                        // ← enable search input
                                        optionFilterProp="children"       // ← filter by option text
                                        filterOption={(input, option) =>  // ← case-insensitive match
                                            String(option?.children ?? '')
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                    >
                                        
                                    {fetchOuterproduct.map((status) => (
                                        <Option key={status.value} value={status.value}>
                                            {status.label}
                                        </Option>
                                    ))}
                        
                                </Select>
                                </Form.Item>
                            )
                            :
                            key === "Drawing_No" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                        onChange={handleDrawingChange}
                                        // loading={isFetchingPartno}
                                        // showSearch                        // ← enable search input
                                        optionFilterProp="children"       // ← filter by option text
                                        filterOption={(input, option) =>  // ← case-insensitive match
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
                            )
                            :
                            key === "Kit_Id" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        // placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                    >
                                        <Option value="-">-</Option>
                                        {kitOptions.map((i) => (
                                            <Option key={i.Compact_No_Modify_Drawing} value={i.Compact_No_Modify_Drawing}>
                                                {i.Compact_No_Modify_Drawing} :: ({i.Type_Drawing})
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Shim_No" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                    >
                                        <Option value="-">-</Option>
                                        {shimOptions.map((i) => (
                                            <Option key={i.Compact_No_Modify} value={i.Compact_No_Modify}>
                                                {i.Compact_No_Modify}: ({i.Status})
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Product_Spec_No" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                        onChange={handleSpecChange}
                                        optionFilterProp="children"       // ← filter by option text
                                        filterOption={(input, option) =>  // ← case-insensitive match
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
                            )
                            :
                            key === "Data_Sheet_No" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                    >
                                        <Option value="-">-</Option>
                                        {datasheetOptions.map((i) => (
                                            <Option key={i.Data_Sheet_No} value={i.Data_Sheet_No}>
                                                {i.Data_Sheet_No} : {i.Weight_F} (g)
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Display_Box_Id" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                    >
                                        <Option value="-">-</Option>
                                        {packageOptions.map((i) => (
                                            <Option key={i.Rm_Pk_Id} value={i.Rm_Pk_Id}>
                                                {i.Rm_Pk_Id}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Outer_Id" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                    >
                                        <Option value="-">-</Option>
                                        {outerOptions.map((i) => (
                                            <Option key={i.Outer_Id} value={i.Outer_Id}>
                                                {i.Outer_Id}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Emark_Id" ? (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                >
                                    <Select 
                                        placeholder={`เลือก ${label}`} 
                                        loading={loading}
                                        allowClear
                                        showSearch
                                    >
                                        <Option value="-">-</Option>
                                        {emarkOptions.map((i) => (
                                            <Option key={i.Emark_Id} value={i.Emark_Id}>
                                                {i.Emark_Id}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )
                            :
                            key === "Start_Sale_Date" ?
                            (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณากรอก ${label}` }]}
                                >
                                    <Input placeholder="DD/MM/YYYY" />
                                </Form.Item>
                            )
                            :
                            key === "End_Sale_Date" ?
                            (
                                <Form.Item
                                    label={<span style={labelStyle}>{label}</span>}
                                    name={key}
                                    rules={[{ required: true, message: `กรุณากรอก ${label}` }]}
                                >
                                    <Input placeholder="DD/MM/YYYY" />
                                </Form.Item>
                            )
                            :
                            (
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
