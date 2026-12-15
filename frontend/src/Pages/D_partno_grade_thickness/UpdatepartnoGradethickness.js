import React, { useState, useEffect } from 'react';
import { Form, Button, Select, InputNumber, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { DeleteOutlined } from '@ant-design/icons';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import {
    Datasheetupdate_partnogradethickness,
    Datasheetgetpartnogradethicknessbypartnogradethickness,
    DatasheetgetAll_partnogradethickness,
} from '../../Ultility/Datasheet_partnoGradethickness';


const parseParam = (raw) => {
    if (!raw) return { partno: '', formulation: '', thickness: '' };
    const thicknessMatch   = raw.match(/\(([^)]+)\)$/);
    const thickness        = thicknessMatch ? thicknessMatch[1] : '';
    const withoutThickness = raw.replace(/-?\([^)]+\)$/, '');
    const parts            = withoutThickness.split('-');
    const rawPartno        = parts[0] ?? '';
    const partno           = rawPartno.replace(/^[A-Za-z]+/, ''); // "D100" → "100"
    const formulation      = parts[1] ?? '';
    return { partno, formulation, thickness };
};

const UpdatepartnoGradethickness = () => {
    const { partno_formulation_thickness } = useParams();

    const [form]                              = Form.useForm();
    const [isPending, setIsPending]           = useState(false);
    const [notification, setNotification]     = useState(null);
    const [gradeOptions, setGradeOptions]     = useState([]);
    const [originalRows, setOriginalRows]     = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const navigate = useNavigate();

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 6000);
    };

    const filterOption = (input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    /* ── Load options + existing record ─────────────────────────────── */
    useEffect(() => {
        const loadAll = async () => {
            try {
                // 1. Dropdown options for partno_mold_thickness_grade
                const optData = (await DatasheetgetAll_partnogradethickness()).data;
                // console.log('optData →', optData); // remove after confirming shape

                const options = [
                    ...new Map(
                        (optData?.partno_mold_thickness_grade ?? []).map((r) => [
                            r.partno_mold_thickness_grade,
                            {
                                value: r.partno_mold_thickness_grade,
                                label: r.partno_mold_thickness_grade,
                            },
                        ])
                    ).values(),
                ];
                setGradeOptions(options);

                // 2. Parse URL param → split into 3 parts
                const { partno, formulation, thickness } = parseParam(partno_formulation_thickness);
                // console.log('parsed →', { partno, formulation, thickness }); // remove after confirming

                // 3. Fetch existing rows using split values
                const existing = (
                    await Datasheetgetpartnogradethicknessbypartnogradethickness({
                        partno:      partno,
                        formulation: formulation,
                        thickness:   parseFloat(thickness),
                    })
                ).data;
                // console.log('existing →', existing); // remove after confirming

                const rows = (existing ?? []).map((r) => ({
                    piece_order:                r.piece_order,
                    partno_mold_thickness_grade: r.partno_mold_thickness_grade,
                    quantity:                   r.quantity,
                }));

                form.setFieldsValue({ rows });
                setOriginalRows(rows);
            } catch (err) {
                showNotification(err.message, 'warning');
            } finally {
                setLoadingOptions(false);
            }
        };

        loadAll();
    }, [partno_formulation_thickness, form]);

    /* ── Submit ──────────────────────────────────────────────────────── */
    const handleSubmit = async (values) => {
        setIsPending(true);

        /*
         * Payload shape:
         * {
         *   partno_formulation_thickness: [
         *     [ { old_value: { piece_order, partno_mold_thickness_grade, quantity },
         *         new_value: { piece_order, partno_mold_thickness_grade, quantity } } ],
         *     [ { old_value: {...}, new_value: {...} } ],
         *     ...
         *   ]
         * }
         */
        const payloadRows = values.rows.map((newRow, idx) => {
            const oldRow = originalRows[idx] ?? {};
            return [
                {
                    old_value: {
                        piece_order:                oldRow.piece_order                ?? '',
                        partno_mold_thickness_grade: oldRow.partno_mold_thickness_grade ?? '',
                        quantity:                   oldRow.quantity                   ?? '',
                    },
                    new_value: {
                        piece_order:                newRow.piece_order,
                        partno_mold_thickness_grade: newRow.partno_mold_thickness_grade,
                        quantity:                   newRow.quantity,
                    },
                },
            ];
        });

        const payload = { partno_formulation_thickness: payloadRows };

        try {
            const result = await Datasheetupdate_partnogradethickness(payload);
            showNotification(result.msg, 'success');
            setOriginalRows(values.rows);

            setTimeout(
                () =>
                    navigate('/partnogradethickness', {
                        state: { highlight: String(partno_formulation_thickness) },
                    }),
                2000
            );
        } catch (error) {
            showNotification(error.message, 'warning');
        } finally {
            setIsPending(false);
        }
    };

    /* ── Clear form ──────────────────────────────────────────────────── */
    const handleClearForm = () => {
        form.resetFields();
        showNotification('Form values cleared', 'success');
    };

    /* ── Loading spinner ─────────────────────────────────────────────── */
    if (loadingOptions) {
        return (
            <div
                className="d-flex justify-content-center align-items-center"
                style={{ height: '60vh' }}
            >
                <Spin size="large" tip="กำลังโหลดข้อมูล..." />
            </div>
        );
    }

    /* ── Render ──────────────────────────────────────────────────────── */
    return (
        <>
            <div className="container-fluid">
                <h2>อัพแดท Grade & ความหนา (Weight Order)</h2>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ rows: [{}] }}
                >
                    <Form.List name="rows">
                        {(fields, { remove }) => (
                            <>
                                {fields.map(({ key, name, ...restField }, rowIndex) => (
                                    <div
                                        key={key}
                                        className="row align-items-end mb-3 p-2"
                                        style={{
                                            background:   rowIndex % 2 === 0 ? '#FFF3CD' : '#f0f8ff',
                                            borderRadius: 8,
                                            border:       '1px solid #dee2e6',
                                        }}
                                    >
                                        {/* Row badge */}
                                        <div className="col-auto d-flex align-items-center pb-3">
                                            <span
                                                className="badge bg-secondary"
                                                style={{ fontSize: 13 }}
                                            >
                                                #{rowIndex + 1}
                                            </span>
                                        </div>

                                        {/* piece_order */}
                                        <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="Piece Order"
                                                name={[name, 'piece_order']}
                                                rules={[
                                                    {
                                                        required: true,
                                                        message: 'กรุณาเลือก Piece Order',
                                                    },
                                                ]}
                                            >
                                                <Select
                                                    placeholder="เช่น D-1, D-2"
                                                    allowClear
                                                    showSearch
                                                    style={{ width: '100%' }}
                                                    options={[
                                                        { value: 'D-1', label: 'D-1' },
                                                        { value: 'D-2', label: 'D-2' },
                                                        { value: 'D-3', label: 'D-3' },
                                                        { value: 'D-4', label: 'D-4' },
                                                        { value: 'D-5', label: 'D-5' },
                                                        { value: 'D-6', label: 'D-6' },
                                                    ]}
                                                    filterOption={filterOption}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* partno_mold_thickness_grade */}
                                        <div className="col-xl-6 col-lg-5 col-md-5 col-sm-12">
                                            <Form.Item
                                                {...restField}
                                                label="Mold Thickness Grade"
                                                name={[name, 'partno_mold_thickness_grade']}
                                                rules={[
                                                    {
                                                        required: true,
                                                        message: 'กรุณาเลือก Mold Thickness Grade',
                                                    },
                                                ]}
                                            >
                                                <Select
                                                    placeholder="เลือก Mold Thickness Grade"
                                                    allowClear
                                                    showSearch
                                                    options={gradeOptions}
                                                    filterOption={filterOption}
                                                    style={{ width: '100%' }}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* quantity */}
                                        <div className="col-xl-2 col-lg-2 col-md-2 col-sm-4">
                                            <Form.Item
                                                {...restField}
                                                label="จำนวน (ชิ้น)"
                                                name={[name, 'quantity']}
                                                rules={[
                                                    {
                                                        required: true,
                                                        message: 'กรุณากรอกจำนวน',
                                                    },
                                                ]}
                                            >
                                                <InputNumber
                                                    style={{ width: '100%' }}
                                                    min={1}
                                                    precision={0}
                                                    placeholder="qty"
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
                            </>
                        )}
                    </Form.List>

                    <div className="col-12">
                        <Form.Item>
                            <Button
                                type="default"
                                className="me-2"
                                onClick={() => 

                                    navigate('/partnogradethickness', {
                                        state: { highlight: String(partno_formulation_thickness) },
                                    })
                                }
                            >
                                Back
                            </Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                disabled={isPending}
                            >
                                {isPending ? 'Saving...' : 'Update Data'}
                            </Button>
                            <Button
                                type="default"
                                onClick={handleClearForm}
                                style={{ marginLeft: 10 }}
                            >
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

export default UpdatepartnoGradethickness;