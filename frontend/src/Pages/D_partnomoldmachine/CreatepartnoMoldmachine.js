import React, { useState, useEffect, useCallback } from 'react';
import { Form, Button, Select, InputNumber, Spin, Tag } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, DeleteOutlined, FireOutlined, CompressOutlined } from '@ant-design/icons';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import {
    getSellected_partnoMoldmachine,
    createDatasheet_partnoMoldmachine,
} from '../../Ultility/Datasheet_partno_mold_machine';

// ✅ Deduplicate options array by value field
const dedup = (arr) => [...new Map(arr.map((o) => [o.value, o])).values()];

// ✅ Round up to nearest 100
const roundUp100 = (val) => Math.ceil(val / 100) * 100;

const CreatepartnoMoldmachine = () => {
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [notification, setNotification] = useState(null);
    const [options, setOptions] = useState({
        partno_mold: [],
        machine: [],
    });
    // Metadata maps for calculation
    const [moldMeta, setMoldMeta] = useState({});     // { partno_mold -> { area, press_mold, press_active_cavity, hotpress_mold, hotpress_active_cavity } }
    const [machineMeta, setMachineMeta] = useState({}); // { machine_group_code -> { machine_diameter, Type_Machine } }
    const [loadingOptions, setLoadingOptions] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const loadOptions = async () => {
            try {
                const data = (await getSellected_partnoMoldmachine()).data;

                // ── partno_mold dropdown ────────────────────────────────────────
                const moldOptions = dedup(
                    data.dataPartno_mold.map((r) => ({
                        value: r.partno_mold,
                        label: r.partno_mold,
                    }))
                );
                const moldMetaMap = {};
                data.dataPartno_mold.forEach((r) => {
                    moldMetaMap[r.partno_mold] = {
                        area:                    parseFloat(r.area),
                        press_mold:              r.press_mold,
                        press_active_cavity:     r.press_actice_cavity != null ? parseFloat(r.press_actice_cavity) : null,
                        hotpress_mold:           r.hotpress_mold,
                        hotpress_active_cavity:  r.hotpress_actice_cavity != null ? parseFloat(r.hotpress_actice_cavity) : null,
                    };
                });

                // ── machine dropdown ────────────────────────────────────────────
                const machineOptions = dedup(
                    data.dataMachinecode.map((r) => ({
                        value: r.machine_group_code,
                        label: (
                            <span>
                                {r.machine_group_code}{' '}
                                <Tag color={r.Type_Machine.includes('ร้อน') ? 'volcano' : 'blue'} style={{ fontSize: 10 }}>
                                    {r.Type_Machine.includes('ร้อน') ? 'Hotpress' : 'Press'}
                                </Tag>
                            </span>
                        ),
                        // Keep plain text for filterOption
                        labelText: r.machine_group_code,
                        type: r.Type_Machine,
                    }))
                );
                const machineMetaMap = {};
                data.dataMachinecode.forEach((r) => {
                    machineMetaMap[r.machine_group_code] = {
                        machine_diameter: r.machine_diameter === 'Auto' ? null : parseFloat(r.machine_diameter),
                        Type_Machine:     r.Type_Machine,
                    };
                });

                setOptions({ partno_mold: moldOptions, machine: machineOptions });
                setMoldMeta(moldMetaMap);
                setMachineMeta(machineMetaMap);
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
        (option?.labelText ?? option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    // ✅ Calculate pressure based on machine type
    // Hotpress: P = (300 × 14.22 × area × hotpress_active_cavity) / ((π × (diameter × 2.54)²) / 4)
    // Press:    P = (120 × 14.22 × area × press_active_cavity)    / ((π × (diameter × 2.54)²) / 4)
    const calcPressure = useCallback(
        (partno_mold, machine_group_code) => {
            const mold    = moldMeta[partno_mold];
            const machine = machineMeta[machine_group_code];
            if (!mold || !machine || !machine.machine_diameter) return null;

            const { area, press_active_cavity, hotpress_active_cavity } = mold;
            const { machine_diameter, Type_Machine } = machine;

            const pistonArea = (Math.PI * Math.pow(machine_diameter * 2.54, 2)) / 4;
            const isHot      = Type_Machine.includes('ร้อน');

            if (isHot) {
                if (!hotpress_active_cavity) return null;
                return roundUp100((300 * 14.22 * area * hotpress_active_cavity) / pistonArea);
            } else {
                if (!press_active_cavity) return null;
                return roundUp100((120 * 14.22 * area * press_active_cavity) / pistonArea);
            }
        },
        [moldMeta, machineMeta]
    );

    // ✅ Recalculate pressure_per_mold for a specific row
    const recalcPressure = useCallback(
        (rowIndex) => {
            const rows = form.getFieldValue('rows') ?? [];
            const row  = rows[rowIndex] ?? {};
            const calculated = calcPressure(row.partno_mold, row.machine);
            if (calculated === null) return;

            const updatedRows = [...rows];
            updatedRows[rowIndex] = { ...row, pressure_per_mold: calculated };
            form.setFieldsValue({ rows: updatedRows });
        },
        [form, calcPressure]
    );

    const handleSubmit = async (values) => {
        setIsPending(true);
        const payload = {
            partno_mold_machine: values.rows.map((row) => ({
                partno_mold:       row.partno_mold,
                machine:           row.machine,
                pressure_per_mold: row.pressure_per_mold,
            })),
        };
        try {
            const result = await createDatasheet_partnoMoldmachine(payload);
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
                <h2>แบบฟอร์มบันทึก แม่พิมพ์ & เครื่องจักร</h2>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ rows: [{}] }}
                >
                    <Form.List name="rows">
                        {(fields, { add, remove }) => (
                            <>
                                {fields.map(({ key, name, ...restField }, rowIndex) => {
                                    // Determine machine type for badge color
                                    const currentMachine = form.getFieldValue(['rows', name, 'machine']);
                                    const machineType    = machineMeta[currentMachine]?.Type_Machine ?? '';
                                    const isHotpress     = machineType.includes('ร้อน');

                                    return (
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

                                            {/* ── partno_mold ── */}
                                            <div className="col-xl-4 col-lg-4 col-md-5 col-sm-12">
                                                <Form.Item
                                                    {...restField}
                                                    label="แม่พิมพ์ (Part No. + Mold)"
                                                    name={[name, 'partno_mold']}
                                                    rules={[{ required: true, message: 'กรุณาเลือกแม่พิมพ์' }]}
                                                >
                                                    <Select
                                                        placeholder="เลือกแม่พิมพ์"
                                                        allowClear
                                                        showSearch
                                                        options={options.partno_mold}
                                                        filterOption={filterOption}
                                                        style={{ width: '100%' }}
                                                        onChange={() => recalcPressure(rowIndex)}
                                                    />
                                                </Form.Item>
                                            </div>

                                            {/* ── machine ── */}
                                            <div className="col-xl-3 col-lg-3 col-md-4 col-sm-12">
                                                <Form.Item
                                                    {...restField}
                                                    label={
                                                        <span>
                                                            เครื่องจักร (พื่นที่กระบอกสูบ){''}
                                                            {currentMachine && (
                                                                <Tag
                                                                    color={isHotpress ? 'volcano' : 'blue'}
                                                                    icon={isHotpress ? <FireOutlined /> : <CompressOutlined />}
                                                                    style={{ fontSize: 11 }}
                                                                >
                                                                    {isHotpress ? 'Hot Press' : 'Cold Press'}
                                                                </Tag>
                                                            )}
                                                        </span>
                                                    }
                                                    name={[name, 'machine']}
                                                    rules={[{ required: true, message: 'กรุณาเลือกเครื่องจักร' }]}
                                                >
                                                    <Select
                                                        placeholder="เลือกเครื่องจักร"
                                                        allowClear
                                                        showSearch
                                                        options={options.machine}
                                                        filterOption={filterOption}
                                                        style={{ width: '100%' }}
                                                        onChange={() => recalcPressure(rowIndex)}
                                                    />
                                                </Form.Item>
                                            </div>

                                            {/* ── pressure_per_mold (auto-calc, editable) ── */}
                                            <div className="col-xl-2 col-lg-2 col-md-3 col-sm-8">
                                                <Form.Item
                                                    {...restField}
                                                    label="แรงดันต่อแม่พิมพ์ (PSI)"
                                                    name={[name, 'pressure_per_mold']}
                                                    rules={[{ required: true, message: 'กรุณาระบุแรงดัน' }]}
                                                    tooltip={
                                                        isHotpress
                                                            ? 'คำนวณจาก: (300 × 14.22 × area × cavity) / piston area'
                                                            : 'คำนวณจาก: (120 × 14.22 × area × cavity) / piston area'
                                                    }
                                                >
                                                    <InputNumber
                                                        style={{ width: '100%' }}
                                                        placeholder="Auto / แก้ไขได้"
                                                        precision={0}
                                                        min={0}
                                                        step={100}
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
                                    );
                                })}

                                {/* ── Add row buttons ── */}
                                <Form.Item>
                                    <Button
                                        type="dashed"
                                        onClick={() => add({ pressure_per_mold: undefined })}
                                        icon={<FireOutlined style={{ color: '#cf1322' }} />}
                                        style={{ width: 220, marginRight: 12 }}
                                    >
                                        เพิ่ม Hot Press
                                    </Button>
                                    <Button
                                        type="dashed"
                                        onClick={() => add({ pressure_per_mold: undefined })}
                                        icon={<CompressOutlined style={{ color: '#1677ff' }} />}
                                        style={{ width: 220 }}
                                    >
                                        เพิ่ม Cold Press
                                    </Button>
                                </Form.Item>
                            </>
                        )}
                    </Form.List>

                    {/* Action buttons */}
                    <div className="col-12">
                        <Form.Item>
                            <Button type="default" className="me-2" onClick={() => navigate('/partnoMoldMachine')}>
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

export default CreatepartnoMoldmachine;