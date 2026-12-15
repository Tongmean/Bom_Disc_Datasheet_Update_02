import React, { useState, useEffect } from 'react';
import { Form, Button, Select, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import {
    getAllDatasheet_partnoMoldthicknessArea,
    createDatasheet_partnoMoldthickness,
} from '../../Ultility/Datasheet_partnoMoldthickness';

// ✅ Deduplicate options array by value field
const dedup = (arr) => [...new Map(arr.map((o) => [o.value, o])).values()];

const CreatepartnoMoldthickness = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [notification, setNotification] = useState(null);
    const [options, setOptions] = useState({
        partno: [],
        press_mold: [],
        hotpress_mold: [],
        area: [],
        thickness: [],
        thicknesslining: [],
    });
    const [loadingOptions, setLoadingOptions] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const loadOptions = async () => {
            try {
                const data = (await getAllDatasheet_partnoMoldthicknessArea()).data;

                setOptions({
                    partno: dedup(data.dataPartno.map((r) => ({
                        value: r.partno,
                        label: r.partno,
                    }))),
                    press_mold: dedup(data.dataPress_mold.map((r) => ({
                        value: r.press_mold_code,
                        label: r.press_mold_code,
                    }))),
                    hotpress_mold: dedup(
                        data.dataHorpress_mold
                            .map((r) => ({
                                value: r.hotpress_mold_code,
                                label: r.hotpress_mold_code,
                            }))
                    ),
                    // ✅ Composite key prevents duplicate value collisions
                    area: dedup(data.dataArea
                        .filter((r) => r.max_area_f !== null)
                        .map((r) => ({
                            value: `${r.partno}_${r.max_area_f}`,
                            label: `${r.partno} — ${r.max_area_f} cm²`,
                        }))
                    ),
                    thickness: dedup(data.dataThickness
                        .filter((r) => r.max_thick_bp_f !== null)
                        .map((r) => ({
                            value: `${r.partno}_${r.max_thick_bp_f}`,
                            label: `${r.partno} — ${r.max_thick_bp_f} cm`,
                        }))
                    ),
                    thicknesslining: dedup(data.dataThicknesslining
                        .filter((r) => r.max_thick_f !== null)
                        .map((r) => ({
                            value: `${r.partno}_${r.max_thick_f}`,
                            label: `${r.partno} — ${r.max_thick_f} cm`,
                        }))
                    ),
                });
            } catch (err) {
                showNotification(err.message, 'warning');
            } finally {
                setLoadingOptions(false);
            }
        };
        loadOptions();
    }, []);

    const columnFields = [
        { headerName: 'เบอร์',         field: 'partno',        optionKey: 'partno' },
        { headerName: 'แม่พิมพ์เย็น',  field: 'press_mold',    optionKey: 'press_mold' },
        { headerName: 'แม่พิมพ์ร้อน',  field: 'hotpress_mold', optionKey: 'hotpress_mold' },
        { headerName: 'พื้นที่ (cm²)',  field: 'area',          optionKey: 'area' },
        { headerName: 'ความหนารวม (mm)',   field: 'thickness',     optionKey: 'thickness' },
        { headerName: 'ความหนาผ้า (mm)',   field: 'thicknesslining',     optionKey: 'thicknesslining' },
    ];

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    // ✅ Filter by label so searching "728" finds "728 — 19 cm" or "DCH-728"
    const filterOption = (input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    const handleSubmit = async (values) => {
        setIsPending(true);

        // ✅ Parse composite keys back to numeric values for area & thickness
        const rows = values.rows.map((row) => ({
            ...row,
            area:      row.area      ? parseFloat(row.area.split('_')[1])      : null,
            thickness: row.thickness ? parseFloat(row.thickness.split('_')[1]) : null,
            thicknesslining: row.thicknesslining ? parseFloat(row.thicknesslining.split('_')[1]) : null,
        }));

        const payload = { partno_mold_thickness: rows };

        try {
            const result = await createDatasheet_partnoMoldthickness(payload);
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
                <h2>แบบฟอร์มบันทึก แม่พิมพ์ & ความหนา</h2>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ rows: [{}] }}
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

                                        {/* Dynamic dropdowns */}
                                        {columnFields.map(({ headerName, field, optionKey }) => (
                                            <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6" key={field}>
                                                <Form.Item
                                                    {...restField}
                                                    label={headerName}
                                                    name={[name, field]}
                                                    rules={[{ required: true, message: `กรุณาเลือก ${headerName}` }]}
                                                >
                                                    <Select
                                                        placeholder={`เลือก ${headerName}`}
                                                        allowClear
                                                        showSearch
                                                        options={options[optionKey]}
                                                        filterOption={filterOption}
                                                        style={{ width: '100%' }}
                                                    />
                                                </Form.Item>
                                            </div>
                                        ))}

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
                                        onClick={() => add()}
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
                            <Button type="default" className="me-2" onClick={() => navigate('/partnoMoldthickness')}>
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

export default CreatepartnoMoldthickness;