// import React, { useState, useEffect, useCallback } from 'react';
// import { Form, Button, Select, InputNumber, Spin } from 'antd';
// import { useNavigate, useParams } from 'react-router-dom';
// import { DeleteOutlined } from '@ant-design/icons';
// import 'bootstrap/dist/css/bootstrap.min.css';
// import Notification from '../../Components/Notification';
// import {
//     getSellected_partnoMoldthicknessFormulation,
//     getRecordby_partnoMoldthicknessFormulation,
//     Update_partnoMoldthicknessFormulation,
// } from '../../Ultility/Datasheet_partno_mold_thickness_formulation';

// const dedup = (arr) => [...new Map(arr.map((o) => [o.value, o])).values()];

// const UpdatepartnoMoldthicknessFormulation = () => {
//     const { partno_mold_thickness_fomulation } = useParams();

//     const [form] = Form.useForm();
//     const [isPending, setIsPending]       = useState(false);
//     const [notification, setNotification] = useState(null);
//     const [options, setOptions]           = useState({
//         partno_mold_thickness: [],
//         formulation: [],
//     });
//     const [moldMeta, setMoldMeta]       = useState({});
//     const [formulaMeta, setFormulaMeta] = useState({});
//     const [originalRows, setOriginalRows] = useState([]);
//     const [loadingOptions, setLoadingOptions] = useState(true);
//     const navigate = useNavigate();

//     useEffect(() => {
//         const loadAll = async () => {
//             try {
//                 const optData = (await getSellected_partnoMoldthicknessFormulation()).data;

//                 const moldOptions = dedup(
//                     optData.partno_mold_thickness.map((r) => ({
//                         value: r.partno_mold_thickness,
//                         label: r.partno_mold_thickness,
//                     }))
//                 );
//                 const moldMetaMap = {};
//                 optData.partno_mold_thickness.forEach((r) => {
//                     moldMetaMap[r.partno_mold_thickness] = {
//                         area:      parseFloat(r.area),
//                         thickness: parseFloat(r.thickness),
//                     };
//                 });

//                 const formulaOptions = dedup(
//                     optData.formulation.map((r) => ({
//                         value: r.Chem_Grade_Code,
//                         label: r.Chem_Grade_Code,
//                     }))
//                 );
//                 const formulaMetaMap = {};
//                 optData.formulation.forEach((r) => {
//                     formulaMetaMap[r.Chem_Grade_Code] = { SG_Value: parseFloat(r.SG_Value) };
//                 });

//                 setOptions({
//                     partno_mold_thickness: moldOptions,
//                     formulation:           formulaOptions,
//                 });
//                 setMoldMeta(moldMetaMap);
//                 setFormulaMeta(formulaMetaMap);

//                 const existing = (
//                     await getRecordby_partnoMoldthicknessFormulation({"partno_mold_thickness_formulation": partno_mold_thickness_fomulation})
//                 ).data;
//                 // console.log(existing, "existing")

//                 const rows = existing.map((r) => ({
//                     partno_mold_thickness: r.partno_mold_thickness,
//                     formulation:           r.formulation,
//                     grade_f:               r.grade_f,
//                     weight_f:              r.weight_f,
//                     grade_u:               r.grade_u  ?? undefined,
//                     weight_u:              r.weight_u ?? 0,
//                 }));
//                 // console.log(rows, "rows")

//                 form.setFieldsValue({ rows });
//                 setOriginalRows(rows);
//             } catch (err) {
//                 showNotification(err.message, 'warning');
//             } finally {
//                 setLoadingOptions(false);
//             }
//         };
//         loadAll();
//     }, [partno_mold_thickness_fomulation]); // eslint-disable-line react-hooks/exhaustive-deps

//     const showNotification = (message, type) => {
//         setNotification({ message, type });
//         setTimeout(() => setNotification(null), 6000);
//     };

//     const filterOption = (input, option) =>
//         (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

//     const recalcWeights = useCallback(
//         (rowIndex) => {
//             const rows = form.getFieldValue('rows') ?? [];
//             const row  = rows[rowIndex] ?? {};

//             const { area, thickness } = moldMeta[row.partno_mold_thickness] ?? {};
//             const { SG_Value: SG_F }  = formulaMeta[row.grade_f]           ?? {};
//             const { SG_Value: SG_U }  = formulaMeta[row.grade_u]           ?? {};

//             if (!area || !thickness || !SG_F) return;

//             let weight_f, weight_u;

//             if (row.grade_u) {
//                 weight_f = Math.round(area * SG_F * ((thickness / 10) - 0.2) * 1.1);
//                 weight_u = Math.round(area * SG_U * 0.2                      * 1.1);
//             } else {
//                 weight_f = Math.round(area * SG_F * (thickness / 10)         * 1.1);
//                 weight_u = 0;
//             }

//             const updatedRows = [...rows];
//             updatedRows[rowIndex] = { ...row, weight_f, weight_u };
//             form.setFieldsValue({ rows: updatedRows });
//         },
//         [form, moldMeta, formulaMeta]
//     );

//     const handleSubmit = async (values) => {
//         setIsPending(true);

//         const payloadRows = values.rows.map((newRow, idx) => {
//             const oldRow = originalRows[idx] ?? {};
//             return {
//                 new_value: {
//                     partno_mold_thickness: newRow.partno_mold_thickness,
//                     formulation:           newRow.formulation,
//                     grade_f:               newRow.grade_f,
//                     weight_f:              newRow.weight_f,
//                     grade_u:               newRow.grade_u  ?? '',
//                     weightformulation_u:   newRow.weight_u ?? '',
//                 },
//                 old_value: {
//                     partno_mold_thickness: oldRow.partno_mold_thickness ?? '',
//                     formulation:           oldRow.formulation           ?? '',
//                     grade_f:               oldRow.grade_f               ?? '',
//                     weight_f:              oldRow.weight_f              ?? '',
//                     grade_u:               oldRow.grade_u               ?? '',
//                     weightformulation_u:   oldRow.weight_u              ?? '',
//                 },
//             };
//         });

//         const payload = { partno_mold_thickness_formulation: payloadRows };

//         try {
//             const result = await Update_partnoMoldthicknessFormulation(payload);
//             showNotification(result.msg, 'success');
//             setOriginalRows(values.rows); // refresh snapshot after save
//         } catch (error) {
//             showNotification(error.message, 'warning');
//         } finally {
//             setIsPending(false);
//         }
//     };

//     const handleClearForm = () => {
//         form.resetFields();
//         showNotification('Form values cleared', 'success');
//     };

//     if (loadingOptions) {
//         return (
//             <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
//                 <Spin size="large" tip="กำลังโหลดข้อมูล..." />
//             </div>
//         );
//     }

//     return (
//         <>
//             <div className="container-fluid">
//                 <h2>แก้ไข สูตร & แม่พิมพ์ & ความหนา</h2>

//                 <Form
//                     form={form}
//                     layout="vertical"
//                     onFinish={handleSubmit}
//                     initialValues={{ rows: [{}] }}
//                 >
//                     <Form.List name="rows">
//                         {(fields, { remove }) => (
//                             <>
//                                 {fields.map(({ key, name, ...restField }, rowIndex) => (
//                                     <div
//                                         key={key}
//                                         className="row align-items-end mb-3 p-2"
//                                         style={{
//                                             background:   rowIndex % 2 === 0 ? '#FFF3CD' : '#f0f8ff',
//                                             borderRadius: 8,
//                                             border:       '1px solid #dee2e6',
//                                         }}
//                                     >
//                                         {/* Row badge */}
//                                         <div className="col-auto d-flex align-items-center pb-3">
//                                             <span className="badge bg-secondary" style={{ fontSize: 13 }}>
//                                                 #{rowIndex + 1}
//                                             </span>
//                                         </div>

//                                         {/* partno_mold_thickness */}
//                                         <div className="col-xl-3 col-lg-3 col-md-4 col-sm-6">
//                                             <Form.Item
//                                                 {...restField}
//                                                 label="แม่พิมพ์ & ความหนา"
//                                                 name={[name, 'partno_mold_thickness']}
//                                                 rules={[{ required: true, message: 'กรุณาเลือกแม่พิมพ์ & ความหนา' }]}
//                                             >
//                                                 <Select
//                                                     placeholder="เลือกแม่พิมพ์ & ความหนา"
//                                                     allowClear
//                                                     showSearch
//                                                     options={options.partno_mold_thickness}
//                                                     filterOption={filterOption}
//                                                     style={{ width: '100%' }}
//                                                     onChange={() => recalcWeights(rowIndex)}
//                                                 />
//                                             </Form.Item>
//                                         </div>

//                                         {/* formulation */}
//                                         <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
//                                             <Form.Item
//                                                 {...restField}
//                                                 label="สูตร"
//                                                 name={[name, 'formulation']}
//                                                 rules={[{ required: true, message: 'กรุณาเลือกสูตร' }]}
//                                             >
//                                                 <Select
//                                                     placeholder="เลือกสูตร"
//                                                     allowClear
//                                                     showSearch
//                                                     options={options.formulation}
//                                                     filterOption={filterOption}
//                                                     style={{ width: '100%' }}
//                                                 />
//                                             </Form.Item>
//                                         </div>

//                                         {/* grade_f */}
//                                         <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
//                                             <Form.Item
//                                                 {...restField}
//                                                 label="Grade F (หน้า)"
//                                                 name={[name, 'grade_f']}
//                                                 rules={[{ required: true, message: 'กรุณาเลือก Grade F' }]}
//                                             >
//                                                 <Select
//                                                     placeholder="เลือก Grade F"
//                                                     allowClear
//                                                     showSearch
//                                                     options={options.formulation}
//                                                     filterOption={filterOption}
//                                                     style={{ width: '100%' }}
//                                                     onChange={() => recalcWeights(rowIndex)}
//                                                 />
//                                             </Form.Item>
//                                         </div>

//                                         {/* weight_f */}
//                                         <div className="col-xl-1 col-lg-1 col-md-2 col-sm-4">
//                                             <Form.Item
//                                                 {...restField}
//                                                 label="น้ำหนัก F (g)"
//                                                 name={[name, 'weight_f']}
//                                             >
//                                                 <InputNumber
//                                                     style={{ width: '100%' }}
//                                                     // readOnly
//                                                     placeholder="Auto"
//                                                     precision={1}
//                                                 />
//                                             </Form.Item>
//                                         </div>

//                                         {/* grade_u */}
//                                         <div className="col-xl-2 col-lg-2 col-md-3 col-sm-6">
//                                             <Form.Item
//                                                 {...restField}
//                                                 label="Grade U (บน)"
//                                                 name={[name, 'grade_u']}
//                                             >
//                                                 <Select
//                                                     placeholder="เลือก Grade U (ถ้ามี)"
//                                                     allowClear
//                                                     showSearch
//                                                     options={options.formulation}
//                                                     filterOption={filterOption}
//                                                     style={{ width: '100%' }}
//                                                     onChange={() => recalcWeights(rowIndex)}
//                                                 />
//                                             </Form.Item>
//                                         </div>

//                                         {/* weight_u */}
//                                         <div className="col-xl-1 col-lg-1 col-md-2 col-sm-4">
//                                             <Form.Item
//                                                 {...restField}
//                                                 label="น้ำหนัก U (g)"
//                                                 name={[name, 'weight_u']}
//                                             >
//                                                 <InputNumber
//                                                     style={{ width: '100%' }}
//                                                     // readOnly
//                                                     placeholder="Auto"
//                                                     precision={1}
//                                                 />
//                                             </Form.Item>
//                                         </div>

//                                         {/* Delete row */}
//                                         <div className="col-auto pb-3">
//                                             <Button
//                                                 danger
//                                                 icon={<DeleteOutlined />}
//                                                 onClick={() => remove(name)}
//                                                 disabled={fields.length === 1}
//                                             >
//                                                 ลบ
//                                             </Button>
//                                         </div>
//                                     </div>
//                                 ))}
//                             </>
//                         )}
//                     </Form.List>

//                     <div className="col-12">
//                         <Form.Item>
//                             <Button
//                                 type="default"
//                                 className="me-2"
//                                 onClick={() => navigate('/partnoMoldthicknessFormulation')}
//                             >
//                                 Back
//                             </Button>
//                             <Button type="primary" htmlType="submit" disabled={isPending}>
//                                 {isPending ? 'Saving...' : 'Update Data'}
//                             </Button>
//                             <Button type="default" onClick={handleClearForm} style={{ marginLeft: 10 }}>
//                                 Clear
//                             </Button>
//                         </Form.Item>
//                     </div>
//                 </Form>

//                 {notification && (
//                     <Notification
//                         message={notification.message}
//                         type={notification.type}
//                         onClose={() => setNotification(null)}
//                     />
//                 )}
//             </div>
//         </>
//     );
// };

// export default UpdatepartnoMoldthicknessFormulation;

import React, { useState, useEffect, useCallback } from 'react';
import { Form, Button, Select, InputNumber, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { DeleteOutlined } from '@ant-design/icons';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import {
    getSellected_partnoMoldthicknessFormulation,
    getRecordby_partnoMoldthicknessFormulation,
    Update_partnoMoldthicknessFormulation,
} from '../../Ultility/Datasheet_partno_mold_thickness_formulation';

const dedup = (arr) => [...new Map(arr.map((o) => [o.value, o])).values()];

const UpdatepartnoMoldthicknessFormulation = () => {
    const { partno_mold_thickness_fomulation } = useParams();
    console.log("partno_mold_thickness_fomulation",partno_mold_thickness_fomulation)
    const [form] = Form.useForm();
    const [isPending, setIsPending] = useState(false);
    const [notification, setNotification] = useState(null);
    const [options, setOptions] = useState({
        partno_mold_thickness: [],
        formulation: [],
    });
    const [moldMeta, setMoldMeta] = useState({});
    const [formulaMeta, setFormulaMeta] = useState({});
    const [originalRows, setOriginalRows] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const navigate = useNavigate();

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 6000);
    };

    const filterOption = (input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    // Pure function for calculating weights
    const calcWeights = useCallback((row, moldMetaMap, formulaMetaMap) => {
        const { area, thickness } = moldMetaMap[row.partno_mold_thickness] ?? {};
        const { SG_Value: SG_F } = formulaMetaMap[row.grade_f] ?? {};
        const { SG_Value: SG_U } = formulaMetaMap[row.grade_u] ?? {};

        if (!area || !thickness || !SG_F) return {};

        if (row.grade_u) {
            return {
                weight_f: Math.round(area * SG_F * ((thickness / 10) - 0.2) * 1.1),
                weight_u: Math.round(area * SG_U * 0.2 * 1.1),
            };
        }

        return {
            weight_f: Math.round(area * SG_F * (thickness / 10) * 1.1),
            weight_u: 0,
        };
    }, []);

    useEffect(() => {
        const loadAll = async () => {
            try {
                const optData = (await getSellected_partnoMoldthicknessFormulation()).data;

                const moldOptions = dedup(
                    optData.partno_mold_thickness.map((r) => ({
                        value: r.partno_mold_thickness,
                        label: r.partno_mold_thickness,
                    }))
                );

                const moldMetaMap = {};
                optData.partno_mold_thickness.forEach((r) => {
                    moldMetaMap[r.partno_mold_thickness] = {
                        area: parseFloat(r.area),
                        thickness: parseFloat(r.thickness),
                    };
                });

                const formulaOptions = dedup(
                    optData.formulation.map((r) => ({
                        value: r.Chem_Grade_Code,
                        label: r.Chem_Grade_Code,
                    }))
                );

                const formulaMetaMap = {};
                optData.formulation.forEach((r) => {
                    formulaMetaMap[r.Chem_Grade_Code] = {
                        SG_Value: parseFloat(r.SG_Value),
                    };
                });

                setOptions({
                    partno_mold_thickness: moldOptions,
                    formulation: formulaOptions,
                });
                setMoldMeta(moldMetaMap);
                setFormulaMeta(formulaMetaMap);

                const existing = (
                    await getRecordby_partnoMoldthicknessFormulation({
                        partno_mold_thickness_formulation: partno_mold_thickness_fomulation,
                    })
                ).data;

                // Use calculated weights as default instead of DB values
                const rows = existing.map((r) => {
                    const baseRow = {
                        partno_mold_thickness: r.partno_mold_thickness,
                        formulation: r.formulation,
                        grade_f: r.grade_f,
                        grade_u: r.grade_u ?? undefined,
                    };

                    const calculated = calcWeights(baseRow, moldMetaMap, formulaMetaMap);

                    return {
                        ...baseRow,
                        weight_f: calculated.weight_f ?? r.weight_f ?? 0,
                        weight_u: calculated.weight_u ?? r.weight_u ?? 0,
                    };
                });

                form.setFieldsValue({ rows });
                setOriginalRows(rows);
            } catch (err) {
                showNotification(err.message, 'warning');
            } finally {
                setLoadingOptions(false);
            }
        };

        loadAll();
    }, [partno_mold_thickness_fomulation, form, calcWeights]);

    const recalcWeights = useCallback(
        (rowIndex) => {
            const rows = form.getFieldValue('rows') ?? [];
            const row = rows[rowIndex] ?? {};

            const calculated = calcWeights(row, moldMeta, formulaMeta);
            if (calculated.weight_f === undefined) return;

            const updatedRows = [...rows];
            updatedRows[rowIndex] = {
                ...row,
                weight_f: calculated.weight_f,
                weight_u: calculated.weight_u,
            };

            form.setFieldsValue({ rows: updatedRows });
        },
        [form, moldMeta, formulaMeta, calcWeights]
    );

    const handleSubmit = async (values) => {
        setIsPending(true);

        const payloadRows = values.rows.map((newRow, idx) => {
            const oldRow = originalRows[idx] ?? {};

            return {
                new_value: {
                    partno_mold_thickness: newRow.partno_mold_thickness,
                    formulation: newRow.formulation,
                    grade_f: newRow.grade_f,
                    weight_f: newRow.weight_f,
                    grade_u: newRow.grade_u ?? '',
                    weightformulation_u: newRow.weight_u ?? '',
                },
                old_value: {
                    partno_mold_thickness: oldRow.partno_mold_thickness ?? '',
                    formulation: oldRow.formulation ?? '',
                    grade_f: oldRow.grade_f ?? '',
                    weight_f: oldRow.weight_f ?? '',
                    grade_u: oldRow.grade_u ?? '',
                    weightformulation_u: oldRow.weight_u ?? '',
                },
            };
        });

        const payload = {
            partno_mold_thickness_formulation: payloadRows,
        };

        try {
            const result = await Update_partnoMoldthicknessFormulation(payload);
            showNotification(result.msg, 'success');
            setOriginalRows(values.rows);
         
            // setTimeout(() =>
            //     navigate('/partnoMoldthicknessFormulation', {
            //         state: { highlight: partno_mold_thickness_fomulation },
            //     }),
            
            // 2000);
            setTimeout(() =>
                navigate('/partnoMoldthicknessFormulation', {
                    state: { highlight: String(partno_mold_thickness_fomulation) },
                }),
            2000);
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
                <h2>แก้ไข สูตร & แม่พิมพ์ & ความหนา</h2>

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
                                            background: rowIndex % 2 === 0 ? '#FFF3CD' : '#f0f8ff',
                                            borderRadius: 8,
                                            border: '1px solid #dee2e6',
                                        }}
                                    >
                                        <div className="col-auto d-flex align-items-center pb-3">
                                            <span className="badge bg-secondary" style={{ fontSize: 13 }}>
                                                #{rowIndex + 1}
                                            </span>
                                        </div>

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

                                        <div className="col-xl-1 col-lg-1 col-md-2 col-sm-4">
                                            <Form.Item
                                                {...restField}
                                                label="น้ำหนัก F (g)"
                                                name={[name, 'weight_f']}
                                                tooltip="คำนวณอัตโนมัติ แต่แก้ไขได้"
                                            >
                                                <InputNumber
                                                    style={{ width: '100%' }}
                                                    placeholder="Auto"
                                                    precision={0}
                                                    min={0}
                                                />
                                            </Form.Item>
                                        </div>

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

                                        <div className="col-xl-1 col-lg-1 col-md-2 col-sm-4">
                                            <Form.Item
                                                {...restField}
                                                label="น้ำหนัก U (g)"
                                                name={[name, 'weight_u']}
                                                tooltip="คำนวณอัตโนมัติ แต่แก้ไขได้"
                                            >
                                                <InputNumber
                                                    style={{ width: '100%' }}
                                                    placeholder="Auto"
                                                    precision={0}
                                                    min={0}
                                                />
                                            </Form.Item>
                                        </div>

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
                                     navigate('/partnoMoldthicknessFormulation', {
                                        state: { highlight: String(partno_mold_thickness_fomulation) },
                                    })
                                }
                            >
                                Back
                            </Button>
                            <Button type="primary" htmlType="submit" disabled={isPending}>
                                {isPending ? 'Saving...' : 'Update Data'}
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

export default UpdatepartnoMoldthicknessFormulation;