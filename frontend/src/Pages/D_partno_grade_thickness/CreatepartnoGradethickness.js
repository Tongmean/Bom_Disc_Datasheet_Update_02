import React, { useState, useEffect } from 'react';
import { Form, Button, Select, InputNumber, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import {
    fetchDatasheetselleted_partnogradethickness,
    Datasheetcreate_partnogradethickness,
} from '../../Ultility/Datasheet_partnoGradethickness';


const dedup = (arr) => [...new Map(arr.map((o) => [o.value, o])).values()];

const PIECE_ORDER_OPTIONS = ['D-1', 'D-2', 'D-3', 'D-4'].map((v) => ({
    value: v,
    label: v,
}));


const CreatepartnoGradethickness = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [notification, setNotification] = useState(null);
    const [gradethicknessOptions, setGradethicknessOptions] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const navigate = useNavigate();


    useEffect(() => {
        const loadOptions = async () => {
            try {
                const res = await fetchDatasheetselleted_partnogradethickness();
                const data = res.data; // array of { partno_mold_thickness_fomulation, grade, weight }
                // console.log("data",data)

                setGradethicknessOptions(
                    dedup(
                        data.map((r) => ({
                            value: r.partno_mold_thickness_fomulation,
                            label: `${r.partno_mold_thickness_fomulation}  |  Grade: ${r.grade}  |  Weight: ${r.weight} g`,
                        }))
                    )
                );
            } catch (err) {
                showNotification(err.message, 'warning');
            } finally {
                setLoadingOptions(false);
            }
        };
        loadOptions();
    }, []);


    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };


    const filterOption = (input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());


    const handleSubmit = async (values) => {
        setIsPending(true);

        const payload = {
            partnogradethickness: values.rows.map((row) => ({
                piece_order:                  row.piece_order,
                partno_mold_thickness_grade:  row.partno_mold_thickness_grade,
                quantity:                     row.quantity,
            })),
        };

        try {
            const result = await Datasheetcreate_partnogradethickness(payload);
            showNotification(result.msg, 'success');
            form.resetFields();
        } catch (error) {
            showNotification(error.message, 'warning');
        } finally {
            setIsPending(false);
        }
    };


    const handleClearForm = () => {
        form.resetFields();
        showNotification('Form values cleared', 'success');
    };


    if (loadingOptions) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
                <Spin size="large" tip="กำลังโหลดข้อมูล..." />
            </div>
        );
    }


    return (
        <>
            <div className="container-fluid">
                <h2>แบบฟอร์มบันทึก เกรด & ความหนา (piece_order)</h2>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{
                        rows: [{ piece_order: 'D-1', quantity: 4 }],
                    }}
                >
                    <Form.List name="rows">
                        {(fields, { add, remove }) => (
                            <>
                                {fields.map(({ key, name, ...restField }, rowIndex) => (
                                    <div
                                        key={key}
                                        className="row align-items-end mb-3 p-2"
                                        style={{
                                            background: rowIndex % 2 === 0 ? '#FFF3CD' : '#f0f8ff',
                                            borderRadius: 8,
                                            border: '1px solid #dee2e6',
                                        }}
                                    >
                                        {/* Row badge */}
                                        <div className="col-auto d-flex align-items-center pb-3">
                                            <span className="badge bg-secondary" style={{ fontSize: 13 }}>
                                                #{rowIndex + 1}
                                            </span>
                                        </div>

                                        {/* Piece Order */}
                                        <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="Piece Order"
                                                name={[name, 'piece_order']}
                                                rules={[{ required: true, message: 'กรุณาเลือก Piece Order' }]}
                                            >
                                                <Select
                                                    placeholder="เลือก Piece Order"
                                                    allowClear
                                                    options={PIECE_ORDER_OPTIONS}
                                                    style={{ width: '100%' }}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* Partno / Mold / Thickness / Grade dropdown */}
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <Form.Item
                                                {...restField}
                                                label="Partno — Mold — Thickness — Grade — Weight"
                                                name={[name, 'partno_mold_thickness_grade']}
                                                rules={[{ required: true, message: 'กรุณาเลือกรายการ' }]}
                                            >
                                                <Select
                                                    placeholder="เลือก Partno / Grade / Weight"
                                                    allowClear
                                                    showSearch
                                                    options={gradethicknessOptions}
                                                    filterOption={filterOption}
                                                    style={{ width: '100%' }}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* Quantity */}
                                        <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="Quantity"
                                                name={[name, 'quantity']}
                                                rules={[{ required: true, message: 'กรุณาระบุจำนวน' }]}
                                            >
                                                <InputNumber
                                                    min={1}
                                                    style={{ width: '100%' }}
                                                    placeholder="จำนวน"
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* Delete row */}
                                        <div className="col-auto pb-3">
                                            <Button
                                                danger
                                                icon={<DeleteOutlined />}
                                                onClick={() => remove(name)}
                                                disabled={fields.length === 1}
                                            >
                                                ลบ
                                            </Button>
                                        </div>
                                    </div>
                                ))}

                                <Form.Item>
                                    <Button
                                        type="dashed"
                                        onClick={() => add({ piece_order: 'D-1', quantity: 4 })}
                                        icon={<PlusOutlined />}
                                        style={{ width: 200 }}
                                    >
                                        เพิ่มรายการ
                                    </Button>
                                </Form.Item>
                            </>
                        )}
                    </Form.List>

                    {/* Action buttons */}
                    <div className="col-12">
                        <Form.Item>
                            <Button type="default" className="me-2" onClick={() => navigate('/partnoGradethickness')}>
                                Back
                            </Button>
                            <Button type="primary" htmlType="submit" disabled={isPending}>
                                {isPending ? 'Saving...' : 'Save Data'}
                            </Button>
                            <Button type="default" onClick={handleClearForm} style={{ marginLeft: 10 }}>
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

export default CreatepartnoGradethickness;