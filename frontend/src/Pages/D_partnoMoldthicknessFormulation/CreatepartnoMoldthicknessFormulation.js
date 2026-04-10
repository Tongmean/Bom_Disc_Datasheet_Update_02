import React, { useState, useEffect, useCallback } from 'react';
import { Form, Button, Select, InputNumber, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import {
    getSellected_partnoMoldthicknessFormulation,
    createDatasheet_partnoMoldthicknessformulation,
} from '../../Ultility/Datasheet_partno_mold_thickness_formulation';


// ✅ Deduplicate options array by value field
const dedup = (arr) => [...new Map(arr.map((o) => [o.value, o])).values()];


const CreatepartnoMoldthicknessFormulation = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [notification, setNotification] = useState(null);
    const [options, setOptions] = useState({
        partno_mold_thickness: [],
        formulation: [],          // shared source; used for both grade_f & grade_u
    });
    // ✅ Store metadata keyed by composite value so we can look up area/thickness/SG on change
    const [moldMeta, setMoldMeta]       = useState({});   // { value -> { area, thickness } }
    const [formulaMeta, setFormulaMeta] = useState({});   // { value -> { SG_Value } }

    const [loadingOptions, setLoadingOptions] = useState(true);
    const navigate = useNavigate();


    useEffect(() => {
        const loadOptions = async () => {
            try {
                const data = (await getSellected_partnoMoldthicknessFormulation()).data;

                // ── partno_mold_thickness dropdown ──────────────────────────────
                const moldOptions = dedup(
                    data.partno_mold_thickness.map((r) => ({
                        value: r.partno_mold_thickness,
                        label: r.partno_mold_thickness,
                    }))
                );
                // Build metadata map  { "D100-DCC-100-..." -> { area: 44.6, thickness: 14.8 } }
                const moldMetaMap = {};
                data.partno_mold_thickness.forEach((r) => {
                    moldMetaMap[r.partno_mold_thickness] = {
                        area:      parseFloat(r.area),
                        thickness: parseFloat(r.thickness),
                    };
                });

                // ── formulation dropdown ────────────────────────────────────────
                const formulaOptions = dedup(
                    data.formulation.map((r) => ({
                        value: r.Chem_Grade_Code,
                        label: r.Chem_Grade_Code,
                    }))
                );
                // Build metadata map  { "460" -> { SG_Value: 1.75 } }
                const formulaMetaMap = {};
                data.formulation.forEach((r) => {
                    formulaMetaMap[r.Chem_Grade_Code] = { SG_Value: parseFloat(r.SG_Value) };
                });

                setOptions({
                    partno_mold_thickness: moldOptions,
                    formulation:           formulaOptions,
                });
                setMoldMeta(moldMetaMap);
                setFormulaMeta(formulaMetaMap);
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
        setTimeout(() => setNotification(null), 6000);
    };


    const filterOption = (input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());


    // ✅ Recalculate weight_f & weight_u for a specific row index
    const recalcWeights = useCallback(
        (rowIndex) => {
            const rows = form.getFieldValue('rows') ?? [];
            const row  = rows[rowIndex] ?? {};

            const { area, thickness } = moldMeta[row.partno_mold_thickness]    ?? {};
            const { SG_Value: SG_F }  = formulaMeta[row.grade_f]              ?? {};
            const { SG_Value: SG_U }  = formulaMeta[row.grade_u]              ?? {};

            if (!area || !thickness || !SG_F) return;   // not enough data yet

            let weight_f, weight_u;

            if (row.grade_u) {
                // ── Has upper grade ──────────────────────────────────────────
                weight_f = Math.round(area * SG_F * ((thickness/10) - 0.2) * 1.1 );
                weight_u = Math.round(area * SG_U * 0.2              * 1.1 );
            } else {
                // ── Front only ───────────────────────────────────────────────
                weight_f = Math.round(area * SG_F * (thickness/10)         * 1.1 );
                weight_u = 0;
            }

            // Write calculated values back into the form
            const updatedRows = [...rows];
            updatedRows[rowIndex] = { ...row, weight_f, weight_u };
            form.setFieldsValue({ rows: updatedRows });
            console.log('area',area)
            console.log('SG_F',SG_F)
            console.log('SG_U',SG_U)
            console.log('thickness',thickness)
        },
        [form, moldMeta, formulaMeta]
    );


    const handleSubmit = async (values) => {
        setIsPending(true);

        // ✅ Submit payload — values are already stored as-is (no composite key splitting needed)
        const payload = {
            partno_mold_thickness_formulation: values.rows.map((row) => ({
                partno_mold_thickness: row.partno_mold_thickness,
                formulation:           row.formulation,
                grade_f:               row.grade_f,
                weight_f:              row.weight_f,
                grade_u:               row.grade_u  ?? null,
                weight_u:              row.weight_u ?? 0,
            })),
        };

        try {
            const result = await createDatasheet_partnoMoldthicknessformulation(payload);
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
                <h2>แบบฟอร์มบันทึก สูตร & แม่พิมพ์ & ความหนา</h2>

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
                                            background:   rowIndex % 2 === 0 ? '#FFF3CD' : '#f0f8ff',
                                            borderRadius: 8,
                                            border:       '1px solid #dee2e6',
                                        }}
                                    >
                                        {/* Row badge */}
                                        <div className="col-auto d-flex align-items-center pb-3">
                                            <span className="badge bg-secondary" style={{ fontSize: 13 }}>
                                                #{rowIndex + 1}
                                            </span>
                                        </div>

                                        {/* ── partno_mold_thickness ── */}
                                        <div className="col-xl-3 col-lg-3 col-md-4 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="แม่พิมพ์ & ความหนา"
                                                name={[name, 'partno_mold_thickness']}
                                                rules={[{ required: true, message: 'กรุณาเลือกแม่พิมพ์ & ความหนา' }]}
                                            >
                                                <Select
                                                    placeholder="เลือกแม่พิมพ์ & ความหนา"
                                                    allowClear
                                                    showSearch
                                                    options={options.partno_mold_thickness}
                                                    filterOption={filterOption}
                                                    style={{ width: '100%' }}
                                                    onChange={() => recalcWeights(rowIndex)}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* ── formulation (store value as-is) ── */}
                                        <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="สูตร"
                                                name={[name, 'formulation']}
                                                rules={[{ required: true, message: 'กรุณาเลือกสูตร' }]}
                                            >
                                                <Select
                                                    placeholder="เลือกสูตร"
                                                    allowClear
                                                    showSearch
                                                    options={options.formulation}
                                                    filterOption={filterOption}
                                                    style={{ width: '100%' }}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* ── grade_f (uses SG_F for calculation) ── */}
                                        <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="Grade F (หน้า)"
                                                name={[name, 'grade_f']}
                                                rules={[{ required: true, message: 'กรุณาเลือก Grade F' }]}
                                            >
                                                <Select
                                                    placeholder="เลือก Grade F"
                                                    allowClear
                                                    showSearch
                                                    options={options.formulation}
                                                    filterOption={filterOption}
                                                    style={{ width: '100%' }}
                                                    onChange={() => recalcWeights(rowIndex)}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* ── weight_f (auto-calculated, read-only) ── */}
                                        <div className="col-xl-1 col-lg-1 col-md-2 col-sm-4">
                                            <Form.Item
                                                {...restField}
                                                label="น้ำหนัก F (g)"
                                                name={[name, 'weight_f']}
                                            >
                                                <InputNumber
                                                    style={{ width: '100%' }}
                                                    readOnly
                                                    placeholder="Auto"
                                                    precision={1}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* ── grade_u (optional — uses SG_U for calculation) ── */}
                                        <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
                                            <Form.Item
                                                {...restField}
                                                label="Grade U (บน)"
                                                name={[name, 'grade_u']}
                                            >
                                                <Select
                                                    placeholder="เลือก Grade U (ถ้ามี)"
                                                    allowClear
                                                    showSearch
                                                    options={options.formulation}
                                                    filterOption={filterOption}
                                                    style={{ width: '100%' }}
                                                    onChange={() => recalcWeights(rowIndex)}
                                                />
                                            </Form.Item>
                                        </div>

                                        {/* ── weight_u (auto-calculated, read-only) ── */}
                                        <div className="col-xl-1 col-lg-1 col-md-2 col-sm-4">
                                            <Form.Item
                                                {...restField}
                                                label="น้ำหนัก U (g)"
                                                name={[name, 'weight_u']}
                                            >
                                                <InputNumber
                                                    style={{ width: '100%' }}
                                                    readOnly
                                                    placeholder="Auto"
                                                    precision={1}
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

export default CreatepartnoMoldthicknessFormulation;