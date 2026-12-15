import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import { createOuterapi, fetchOuters } from '../../Ultility/Outerapi';
import { fetchrmpk } from '../../Ultility/Sellectedbom';

const { Option } = Select;

const CreateOuter = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);
    const [outerOptions, setOuteroptions] = useState([]);
    const [innerOptions, setInneroptions] = useState([]);
    const [outeropfilter, setOuterfilter] = useState([]);
    const [outer_IdFilter, setOuter_IdFilter] = useState([]);
    const [CornerOptions, setCornerOptions] = useState([])
    const [PlywoodOptions, setPlywoodOptions] = useState([])
    const [PaleteOptions, setPaleteOptions] = useState([])
    const navigate = useNavigate();

    const columnNameLabels = {
        Outer_Id: "แบบการบรรจุ",
        Erp_Id_Outer: "รหัส Erp (Outer)",
        Name_Erp_Outer: "ชื่อ Erp (Outer)",
        Num_Outer: "เบอร์กล่อง (Outer)",
        Erp_Id_Inner: "รหัส ERP (Inner)",
        Name_Erp_Inner: "ชื่อ Erp (Inner)",
        Die_Cut: "Die Cut",
        Set_Per_Outer: "จำนวน Set/ Outer",
        Outer_Per_pallet: "จำนวน Outer/ พาเลท",
        Set_Per_Pallet: "จำนวน Set/ พาเลท",
        Corner_Paper_Erp_Id_1: 'รหัส ERP กระดาษฉากครอบมุมพาเลท',
        Corner_Paper_Erp_Name_1: 'ชื่อ ERP กระดาษฉากครอบมุมพาเลท',
        Corner_Num_1: 'จำนวนกระดาษฉากครอบมุมพาเลท',
        Corner_Paper_Erp_Id_2: 'รหัส ERP กระดาษฉากครอบรองสายรัด',
        Corner_Paper_Erp_Name_2: 'ชื่อ ERP กระดาษฉากครอบรองสายรัด',
        Corner_Num_2: 'จำนวนกระดาษฉากครอบรองสายรัด',
        Weight: 'น้ำหนัก',
        Plywood_Erp_Id: 'รหัส ERP ไม้อัด',
        Plywood_Erp_Name: 'ชื่อ ERP ไม้อัด',
        Plywood_Num: 'จำนวนไม้อัด',
        Palete_Erp_Id: 'รหัส ERP พาเลท',
        Palete_Erp_Name: 'ชื่อ ERP พาเลท',
        Palete_Num: 'จำนวนพาเลท',
        Corrugate_paper_Erp_Id: 'รหัส ERP กระดาษ ลูกฟูก',
        Corrugate_paper_Erp_Name: 'ชื่อ ERP กระดาษ ลูกฟูก',
        Corrugate_paper_Num: 'จำนวนกระดาษ ลูกฟูก'
    };
    const load = async () => {
        setLoading(true);
        try {
            const Data = (await fetchrmpk()).data;
            const Datafilter = (await fetchOuters()).data;
            setOuterfilter(Datafilter)
            // console.log('Datafilter', Datafilter)
            // const outerdata = Data.filter(item => item.Group === "Outer_Box");
            const outerdata = Data.filter(
                item => item.Group === "Outer_Box" || item.Group === "ลังไม้" || item.Group === "Slip-Sheet" || item.Group === "Plywood" || item.Group === "Palete"
            );
              
            setOuteroptions(outerdata);
            const innerdata = Data.filter(item => item.Group === "Inner_Box");
            setInneroptions(innerdata);
            const corner = Data.filter(item => item.Group === "กระดาษฉาก" )
            setCornerOptions(corner)
            const PaleteData = Data.filter(item => item.Group === "Palete" || item.Group === "ลังไม้" || item.Group === "Slip-Sheet")
            setPaleteOptions(PaleteData)
            const PlywoodData = Data.filter(item => item.Group === "Plywood" )
            setPlywoodOptions(PlywoodData)
            // console.log('Data', Data);
            // console.log('outerdata',outerdata)
            // console.log('innerdata',innerdata)
        } catch (error) {
            showNotification('Failed to fetch data', 'warning');
        } finally {
            setLoading(false);
        }
    };
    //Initial Fetch
    useEffect(() => {
        load();
    }, []);

    const handleSelectChange = (value, key) => {
        if (key === 'Erp_Id_Outer') {
            const selected = outerOptions.find(item => item.Erp_Id === value);
            console.log('Selected Outer:', selected);  // Add this line to debug
            form.setFieldsValue({
                Name_Erp_Outer: selected ? selected.Name_Erp : '-',
                Num_Outer: selected ? selected.Dimension : '-'
            });
        } else if (key === 'Erp_Id_Inner') {
            const selected = innerOptions.find(item => item.Erp_Id === value);
            form.setFieldsValue({
                Name_Erp_Inner: selected ? selected.Name_Erp : '-',
            });            
        } else if (key === 'Corner_Paper_Erp_Id_1') {
            const selected = CornerOptions.find(item => item.Erp_Id === value);
            form.setFieldsValue({
                Corner_Paper_Erp_Name_1: selected ? selected.Name_Erp : '-',
            });            
        } else if (key === 'Corner_Paper_Erp_Id_2') {
            const selected = CornerOptions.find(item => item.Erp_Id === value);
            form.setFieldsValue({
                Corner_Paper_Erp_Name_2: selected ? selected.Name_Erp : '-',
            });            
        }
         else if (key === 'Plywood_Erp_Id') {
            const selected = PlywoodOptions.find(item => item.Erp_Id === value);
            form.setFieldsValue({
                Plywood_Erp_Name: selected ? selected.Name_Erp : '-',
            })
        }            
        else if (key === 'Palete_Erp_Id') {
            const selected = PaleteOptions.find(item => item.Erp_Id === value);
            form.setFieldsValue({
                Palete_Erp_Name: selected ? selected.Name_Erp : '-',
            })
        }
        else if (key === 'Corrugate_paper_Erp_Id') {
            const selected = CornerOptions.find(item => item.Erp_Id === value);
            form.setFieldsValue({
                Corrugate_paper_Erp_Name: selected ? selected.Name_Erp : '-',
            })
        }
    };

    const HandleFilter = async () => {

        setIsPending(true);
        // const filter = { Code_Fg: `${outer_IdFilter}` }; // Filter payload
        // console.log('Code_Fg', Code_Fg);
    
        try {
            
            const result = outeropfilter.filter(item => item.Outer_Id === `${outer_IdFilter}`);
            // console.log('outeropfilter', result);
            // console.log('outer_IdFilter', outer_IdFilter);
            if (result && result.length > 0) {
                const initialValues = result[0]; // Assuming you use the first result
                // console.log('initialValues', initialValues);
    
                // Update form fields with fetched data
                form.setFieldsValue({
                    ...initialValues, // Populate all matched keys
                });
    
                showNotification('Data loaded into the form successfully', 'success');
            } else {
                showNotification('No data found for the selected filter', 'warning');
            }
        } catch (error) {
            showNotification(`Failed to fetch data: ${error.message}`, 'warning');
        } finally {
            setIsPending(false);
        }
    };

    const handleSubmit = async (values) => {
        setIsPending(true);
        const outerData = { ...values, CreateBy: '-' }; // Add CreateBy field

        try {
            const result = await createOuterapi(outerData);
            showNotification(result.msg, 'success');
            form.resetFields(); // Clear form fields after success
            // console.log('Outer Data:', outerData);
            // console.log('API Result:', result);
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
    const clearFilters = () => {
        setOuter_IdFilter([]);
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }
    return (
        <>
            <div style={{ marginBottom: '20px', background: '#f7f7f7', padding: '15px', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px' }}>Filters</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>

                <div style={{ flex: '1 1 30%' }}>
                    <label>Filter by รูปแบบการบรรจุ Outer.:</label>
                    <Select
                    // mode='multiple'
                    showSearch
                    // placeholder="Select เบอร์."
                    style={{ width: '100%' }}
                    value={outer_IdFilter}
                    onChange={(value) => setOuter_IdFilter(value)}
                    >
                    {[...new Set(
                        outeropfilter
                        .map((item) => item.Outer_Id))].map((Outer_Id) => (
                        <Option key={Outer_Id} value={Outer_Id}>
                            {Outer_Id}
                        </Option>
                    ))}
                    </Select>
                </div>
                </div>
                <Button type="default" style={{ marginTop: '10px',  marginRight: '10px',backgroundColor: 'blue',color: 'white',}} onClick={HandleFilter}>
                    Filter
                </Button>
                <Button type="default" style={{ marginTop: '10px' }} onClick={clearFilters}>
                Clear Filters
                </Button>
            </div>

            <div className="container-fluid">
                <h2>แบบฟอร์มลงทะเบียนการบรรจุ Outer / Palete</h2>
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{
                        Outer_Id: '',
                        Erp_Id_Outer: '',
                        Name_Erp_Outer: '',
                        Num_Outer: '',
                        Erp_Id_Inner: '',
                        Name_Erp_Inner: '',
                        Die_Cut: '',
                        Set_Per_Outer: '',
                        Outer_Per_pallet: '',
                        Set_Per_Pallet: '',
                        Corner_Paper_Erp_Id_1: '-',
                        Corner_Paper_Erp_Name_1: '-',
                        Corner_Num_1: '-',
                        Corner_Paper_Erp_Id_2: '-',
                        Corner_Paper_Erp_Name_2: '-',
                        Corner_Num_2: '-',
                        Weight: '-',
                        Plywood_Erp_Id: '-',
                        Plywood_Erp_Name: '-',
                        Plywood_Num: '-',  
                        Palete_Erp_Id: '-',
                        Palete_Erp_Name: '-',
                        Palete_Num: '-',
                        Corrugate_paper_Erp_Id: '-',
                        Corrugate_paper_Erp_Name: '-',
                        Corrugate_paper_Num: '-'
                    }}
                >
                    <div className="row">
                        {Object.entries(columnNameLabels).map(([key, label], index) => (
                            <div className={`col-xl-3 col-lg-3 col-md-4 col-sm-6`} key={index}>
                                {key === "Erp_Id_Outer" || key === "Erp_Id_Inner" ? (
                                    <Form.Item
                                        label={label}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder={`เลือก ${label}`}
                                            onChange={(value) => handleSelectChange(value, key)}
                                        >
                                            <Option value="-">-</Option>
                                            {(key === "Erp_Id_Outer" ? outerOptions : innerOptions).map((item) => (
                                                <Option key={item.Rm_Pk_Id} value={item.Erp_Id}>
                                                    {item.Erp_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                ) 
                                : key === "Corner_Paper_Erp_Id_1" || key === "Corner_Paper_Erp_Id_2" ? (
                                    <Form.Item
                                        label={label}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder={`เลือก ${label}`}
                                            onChange={(value) => handleSelectChange(value, key)}
                                        >
                                            <Option value="-">-</Option>
                                            {(key === "Corner_Paper_Erp_Id_1" ? CornerOptions : CornerOptions).map((item) => (
                                                <Option key={item.Rm_Pk_Id} value={item.Erp_Id}>
                                                    {item.Erp_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                )
                                : key === "Plywood_Erp_Id" ? (
                                    <Form.Item
                                        label={label}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder={`เลือก ${label}`}
                                            onChange={(value) => handleSelectChange(value, key)}
                                        >
                                            <Option value="-">-</Option>
                                            {(key === "Plywood_Erp_Id" ? PlywoodOptions : PlywoodOptions).map((item) => (
                                                <Option key={item.Rm_Pk_Id} value={item.Erp_Id}>
                                                    {item.Erp_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                )
                                : key === "Palete_Erp_Id" ? (
                                    <Form.Item
                                        label={label}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder={`เลือก ${label}`}
                                            onChange={(value) => handleSelectChange(value, key)}
                                        >
                                            <Option value="-">-</Option>
                                            {(key === "Palete_Erp_Id" ? PaleteOptions : PaleteOptions).map((item) => (
                                                <Option key={item.Rm_Pk_Id} value={item.Erp_Id}>
                                                    {item.Erp_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                )
                                : key === "Corrugate_paper_Erp_Id" ? (
                                    <Form.Item
                                        label={label}
                                        name={key}
                                        rules={[{ required: true, message: `กรุณาเลือก ${label}` }]}
                                    >
                                        <Select
                                            showSearch
                                            placeholder={`เลือก ${label}`}
                                            onChange={(value) => handleSelectChange(value, key)}
                                        >
                                            <Option value="-">-</Option>
                                            {(key === "Corrugate_paper_Erp_Id" ? CornerOptions : CornerOptions).map((item) => (
                                                <Option key={item.Rm_Pk_Id} value={item.Erp_Id}>
                                                    {item.Erp_Id}
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                )
                                : key === "Name_Erp_Outer" || key === "Name_Erp_Inner" || key === "Num_Outer" || key === "Corner_Paper_Erp_Name_1" || key === "Corner_Num_1" || key === "Corner_Paper_Erp_Name_2" || key === "Corner_Num_2" || key === "Plywood_Erp_Name" || key === "Plywood_Num" || key === "Palete_Erp_Name" || key === "Palete_Num" || key === "Corrugate_paper_Num" ? (
                                    <Form.Item
                                        label={label}
                                        name={key}
                                    >
                                        <Input />
                                    </Form.Item>
                                ) : (
                                    <Form.Item
                                        label={label}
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
                            <Button type="default" className="me-2" onClick={() => navigate('/outer')}>
                                Back
                            </Button>
                            <Button type="primary" htmlType="submit" disabled={isPending}>
                                {isPending ? 'Saving...' : 'Save Data'}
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

export default CreateOuter;
