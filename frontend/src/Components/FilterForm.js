// // import React from "react";
// // import {
// //     Form,
// //     Select,
// //     Button,
// //     Row,
// //     Col,
// //     Space
// // } from "antd";

// // const FilterForm = ({
// //     fields = [],
// //     options = {},
// //     onChange
// // }) => {

// //     const [form] = Form.useForm();

// //     const handleValuesChange = (_, allValues) => {
// //         onChange(allValues);
// //     };

// //     const handleClear = () => {
// //         form.resetFields();
// //         onChange({});
// //     };

// //     return (
// //         <div style={{ marginBottom: 10 }}>

// //             <Form
// //                 form={form}
// //                 layout="vertical"
// //                 onValuesChange={handleValuesChange}
// //             >

// //                 <Row gutter={[12, 0]}>

// //                     {fields.map((field) => (

// //                         <Col
// //                             span={6}
// //                             key={field.name}
// //                         >
// //                             <Form.Item
// //                                 label={field.label}
// //                                 name={field.name}
// //                             >

// //                                 <Select
// //                                     mode="multiple"
// //                                     allowClear
// //                                     showSearch
// //                                     placeholder={`Select ${field.label}`}
// //                                     options={
// //                                         options[field.name] || []
// //                                     }
// //                                 />

// //                             </Form.Item>
// //                         </Col>

// //                     ))}

// //                 </Row>

// //                 <Space>
// //                     <Button
// //                         danger
// //                         onClick={handleClear}
// //                         size= 'small'
// //                     >
// //                         Clear Filter
// //                     </Button>
// //                 </Space>

// //             </Form>

// //         </div>
// //     );
// // };

// // export default FilterForm;

// import React, { useMemo } from "react";
// import {
//     Form,
//     Select,
//     Button,
//     Card,
//     Space,
//     Typography
// } from "antd";
// import { FilterOutlined, ClearOutlined } from "@ant-design/icons";

// const { Text } = Typography;

// const FilterForm = ({
//     fields = [],
//     options = {},
//     onChange
// }) => {
//     const [form] = Form.useForm();
//     const values = Form.useWatch([], form);

//     // Check if any filter currently has a selected value
//     const hasActiveFilters = useMemo(() => {
//         if (!values) return false;
//         return Object.values(values).some((val) =>
//             Array.isArray(val) ? val.length > 0 : Boolean(val)
//         );
//     }, [values]);

//     const handleValuesChange = (_, allValues) => {
//         onChange?.(allValues);
//     };

//     const handleClear = () => {
//         form.resetFields();
//         onChange?.({});
//     };

//     return (
//         <Card
//             size="small"
//             bordered={false}
//             style={{
//                 marginBottom: 16,
//                 backgroundColor: "#fafafa",
//                 borderRadius: 8
//             }}
//             title={
//                 <Space size={6}>
//                     <FilterOutlined style={{ color: "#595959" }} />
//                     <Text strong style={{ fontSize: 13 }}>
//                         Filters
//                     </Text>
//                 </Space>
//             }
//         >
//             <Form
//                 form={form}
//                 layout="vertical"
//                 onValuesChange={handleValuesChange}
//                 size="middle"
//             >
//                 <div
//                     style={{
//                         display: "grid",
//                         gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
//                         gap: "0 16px"
//                     }}
//                 >
//                     {fields.map((field) => (
//                         <Form.Item
//                             key={field.name}
//                             label={
//                                 <Text style={{ fontSize: 12, color: "#595959" }}>
//                                     {field.label}
//                                 </Text>
//                             }
//                             name={field.name}
//                             style={{ marginBottom: 12 }}
//                         >
//                             <Select
//                                 mode="multiple"
//                                 allowClear
//                                 showSearch
//                                 maxTagCount="responsive"
//                                 optionFilterProp="label"
//                                 placeholder={`Select ${field.label}`}
//                                 options={options[field.name] || []}
//                                 style={{ width: "100%" }}
//                             />
//                         </Form.Item>
//                     ))}
//                 </div>

//                 <Space>
//                     <Button
//                         danger
//                         size="small"
//                         icon={<ClearOutlined />}
//                         onClick={handleClear}
//                         disabled={!hasActiveFilters}
//                     >
//                         Clear Filter
//                     </Button>
//                 </Space>
//             </Form>
//         </Card>
//     );
// };

// export default FilterForm;
import React, { useEffect, useMemo } from "react";
import {
    Form,
    Select,
    Button,
    Card,
    Space,
    Typography
} from "antd";
import { FilterOutlined, ClearOutlined } from "@ant-design/icons";

const { Text } = Typography;

const FilterForm = ({
    fields = [],
    options = {},
    onChange,
    storageKey = "filter_form_values"
}) => {
    const [form] = Form.useForm();
    const values = Form.useWatch([], form);

    // Load saved filters from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed && typeof parsed === "object") {
                    form.setFieldsValue(parsed);
                    onChange?.(parsed);
                }
            }
        } catch (error) {
            console.error("Failed to load filters from localStorage:", error);
        }
    }, [storageKey]);

    // Check if any filter currently has a selected value
    const hasActiveFilters = useMemo(() => {
        if (!values) return false;
        return Object.values(values).some((val) =>
            Array.isArray(val) ? val.length > 0 : Boolean(val)
        );
    }, [values]);

    const handleValuesChange = (_, allValues) => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(allValues));
        } catch (error) {
            console.error("Failed to save filters to localStorage:", error);
        }
        onChange?.(allValues);
    };

    const handleClear = () => {
        form.resetFields();
        try {
            localStorage.removeItem(storageKey);
        } catch (error) {
            console.error("Failed to clear filters from localStorage:", error);
        }
        onChange?.({});
    };

    return (
        <Card
            size="small"
            bordered={false}
            style={{
                marginBottom: 16,
                backgroundColor: "#fafafa",
                borderRadius: 8
            }}
            title={
                <Space size={6}>
                    <FilterOutlined style={{ color: "#595959" }} />
                    <Text strong style={{ fontSize: 13 }}>
                        Filters
                    </Text>
                </Space>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onValuesChange={handleValuesChange}
                size="middle"
            >
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                        gap: "0 16px"
                    }}
                >
                    {fields.map((field) => (
                        <Form.Item
                            key={field.name}
                            label={
                                <Text style={{ fontSize: 12, color: "#595959" }}>
                                    {field.label}
                                </Text>
                            }
                            name={field.name}
                            style={{ marginBottom: 12 }}
                        >
                            <Select
                                mode="multiple"
                                allowClear
                                showSearch
                                maxTagCount="responsive"
                                optionFilterProp="label"
                                placeholder={`Select ${field.label}`}
                                options={options[field.name] || []}
                                style={{ width: "100%" }}
                            />
                        </Form.Item>
                    ))}
                </div>

                <Space>
                    <Button
                        danger
                        size="small"
                        icon={<ClearOutlined />}
                        onClick={handleClear}
                        disabled={!hasActiveFilters}
                    >
                        Clear Filter
                    </Button>
                </Space>
            </Form>
        </Card>
    );
};

export default FilterForm;