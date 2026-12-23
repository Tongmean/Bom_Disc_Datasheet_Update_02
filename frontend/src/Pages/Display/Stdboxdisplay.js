import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
    Button,
    Space,
    Card,
    Typography,
    Tag,
    Result,
    Divider,
    Row,
    Col,
    Tooltip,
    Collapse,
    Badge,
} from 'antd';
import {
    FilePdfOutlined,
    InboxOutlined,
    FilterOutlined,
    ExportOutlined,
    ReloadOutlined,
    CheckCircleOutlined,
    UnorderedListOutlined,
    EyeOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Tablecomponent from '../../Components/Tablecomponent';
import ExcelExportButton from '../../Components/ExcelExportButton';
import FilterForm from '../../Components/FilterForm';
import LoadingSpin from '../../Components/LoadingSpin.js';
import useFetch from '../../Hook/useFetch';
import useGridHighlight from '../../Hook/useGridHighlight';
import useFakeLoading from '../../Ultility/useFakeLoading';
import { baseURL } from '../../Ultility/ApiSetup/api';
import {
    filterData,
    generateFilterOptions,
} from '../../Ultility/filterUtility';

const { Title, Text } = Typography;

const STDboxDisplay = () => {
    const [gridApi, setGridApi] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [filters, setFilters] = useState({});
    const navigate = useNavigate();

    const { data: data1, loading, error } = useFetch(
        `${baseURL}/api/display/stdbox`
    );
    const percent = useFakeLoading(loading);

    // 1. Safely destructure nested response under data1.data
    const {
        headerData: { fixedColumnOrder = [] } = {},
        detailRowsstatus: data = [],
    } = data1?.data || {};

    // Count how many filters are currently active
    const activeFilterCount = useMemo(() => {
        return Object.values(filters).filter(
            (val) =>
                val !== undefined &&
                val !== null &&
                val !== '' &&
                !(Array.isArray(val) && val.length === 0)
        ).length;
    }, [filters]);

    // 2. Dynamically build FilterForm fields from partNo + fixedColumnOrder
    const filterFields = useMemo(() => {
        const dynamicFields = fixedColumnOrder.map((colKey) => ({
            name: colKey,
            label: colKey === 'weight' ? 'Weight' : colKey,
        }));

        return [{ name: 'partNo', label: 'Part No' }, ...dynamicFields];
    }, [fixedColumnOrder]);

    // 3. Map string array fixedColumnOrder -> AG Grid columnDefs objects
    const finalColumnDefs = useMemo(() => {
        const dynamicCols = fixedColumnOrder.map((colKey) => ({
            headerName: colKey === 'weight' ? 'Weight' : colKey,
            field: colKey,
            ...(colKey === 'weight' && {
                valueFormatter: (params) =>
                    params.value !== null && params.value !== ''
                        ? Number(params.value).toFixed(2)
                        : '-',
            }),
        }));

        const handleOpenTemplate = (partNo) => {
            sessionStorage.setItem('highlightRowId', String(partNo));
            const url = `/stdbox/templete/${partNo}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        };

        return [
            {
                headerName: 'Part No',
                field: 'partNo',
                checkboxSelection: true,
                headerCheckboxSelection: true,
                pinned: 'left',
            },
            ...dynamicCols,
            {
                headerName: 'Actions',
                field: 'actions',
                pinned: 'right',
                width: 140,
                cellRenderer: (params) => (
                    <Space size="small">
                        <Tooltip title="เปิดหน้า Template ในแท็บใหม่">
                            <Button
                                size="small"
                                type="primary"
                                ghost
                                icon={<ExportOutlined />}
                                onClick={() => handleOpenTemplate(params.data.partNo)}
                                style={{
                                    borderRadius: 6,
                                    fontWeight: 500,
                                    fontSize: 12,
                                }}
                            >
                                D: {params.data.status}
                            </Button>
                        </Tooltip>
                    </Space>
                ),
            },
        ];
    }, [fixedColumnOrder]);

    const onGridReady = useCallback((params) => {
        setGridApi(params.api);
    }, []);

    // 4. Generate filter dropdown options from the dynamic filterFields
    const options = useMemo(() => {
        return generateFilterOptions(
            data,
            filterFields.map((item) => item.name)
        );
    }, [data, filterFields]);

    const filteredData = useMemo(() => {
        return filterData(data, filters);
    }, [data, filters]);

    useGridHighlight(gridApi);

    // Fallback: manually scroll & select the previously clicked row once both gridApi & data are ready
    useEffect(() => {
        if (!gridApi || !filteredData.length) return;

        const savedId = sessionStorage.getItem('highlightRowId');
        if (!savedId) return;

        const timer = setTimeout(() => {
            gridApi.forEachNode((node) => {
                if (String(node.data?.partNo) === String(savedId)) {
                    node.setSelected(true);
                    gridApi.ensureNodeVisible(node, 'middle');
                }
            });
            sessionStorage.removeItem('highlightRowId');
        }, 100);

        return () => clearTimeout(timer);
    }, [gridApi, filteredData]);

    const onSelectionChanged = useCallback(() => {
        const rows = gridApi?.getSelectedRows() || [];
        setSelectedRows(rows);
    }, [gridApi]);

    if (loading) {
        return (
            <div
                style={{
                    minHeight: '70vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#f4f6f9',
                }}
            >
                <LoadingSpin loading={loading} percent={percent} />
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: 24, backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
                <Card
                    variant="borderless"
                    style={{
                        maxWidth: 560,
                        margin: '48px auto',
                        borderRadius: 16,
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
                    }}
                >
                    <Result
                        status="error"
                        title="ไม่สามารถโหลดข้อมูลได้"
                        subTitle={String(error)}
                        extra={
                            <Button
                                type="primary"
                                icon={<ReloadOutlined />}
                                onClick={() => window.location.reload()}
                                style={{ borderRadius: 8 }}
                            >
                                ลองใหม่อีกครั้ง
                            </Button>
                        }
                    />
                </Card>
            </div>
        );
    }

    return (
        <div
            style={{
                padding: '20px',
                backgroundColor: '#f4f6f9',
                minHeight: '100vh',
            }}
        >
            {/* Header & KPI Section */}
            <Card
                variant="borderless"
                style={{
                    marginBottom: 16,
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
                    boxShadow: '0 6px 20px rgba(22, 119, 255, 0.18)',
                }}
                styles={{ body: { padding: '20px 24px' } }}
            >
                <Row gutter={[16, 16]} align="middle" justify="space-between">
                    <Col xs={24} md={12}>
                        <Space size={14} align="center">
                            <div
                                style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 12,
                                    backgroundColor: 'rgba(255, 255, 255, 0.18)',
                                    backdropFilter: 'blur(6px)',
                                    color: '#fff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 24,
                                }}
                            >
                                <InboxOutlined />
                            </div>
                            <div>
                                <Title level={4} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
                                    STD-Box Display
                                </Title>
                                <Text style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.85)' }}>
                                    จัดการและตรวจสอบข้อมูลมาตรฐานกล่องบรรจุสินค้า
                                </Text>
                            </div>
                        </Space>
                    </Col>

                    <Col xs={24} md={12}>
                        <Row gutter={[12, 12]} justify="end">
                            <Col xs={8} sm={8} md={7}>
                                <div
                                    style={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                        borderRadius: 12,
                                        padding: '10px 14px',
                                        color: '#fff',
                                        textAlign: 'center',
                                    }}
                                >
                                    <div style={{ fontSize: 12, opacity: 0.85 }}>
                                        <UnorderedListOutlined /> ทั้งหมด
                                    </div>
                                    <div style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                                        {data.length.toLocaleString()}
                                    </div>
                                </div>
                            </Col>
                            <Col xs={8} sm={8} md={7}>
                                <div
                                    style={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                        borderRadius: 12,
                                        padding: '10px 14px',
                                        color: '#fff',
                                        textAlign: 'center',
                                    }}
                                >
                                    <div style={{ fontSize: 12, opacity: 0.85 }}>
                                        <EyeOutlined /> แสดงผล
                                    </div>
                                    <div style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                                        {filteredData.length.toLocaleString()}
                                    </div>
                                </div>
                            </Col>
                            <Col xs={8} sm={8} md={7}>
                                <div
                                    style={{
                                        backgroundColor:
                                            selectedRows.length > 0
                                                ? 'rgba(82, 196, 26, 0.35)'
                                                : 'rgba(255, 255, 255, 0.15)',
                                        borderRadius: 12,
                                        padding: '10px 14px',
                                        color: '#fff',
                                        textAlign: 'center',
                                        transition: 'background-color 0.25s ease',
                                    }}
                                >
                                    <div style={{ fontSize: 12, opacity: 0.85 }}>
                                        <CheckCircleOutlined /> เลือกอยู่
                                    </div>
                                    <div style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                                        {selectedRows.length.toLocaleString()}
                                    </div>
                                </div>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Card>

            {/* Collapsible Filter Section */}
            <Card
                variant="borderless"
                style={{
                    marginBottom: 16,
                    borderRadius: 14,
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
                    overflow: 'hidden',
                }}
                styles={{ body: { padding: 0 } }}
            >
                <Collapse
                    defaultActiveKey={['filters']}
                    ghost
                    expandIconPosition="end"
                    items={[
                        {
                            key: 'filters',
                            label: (
                                <Space size={8} style={{ padding: '4px 0' }}>
                                    <div
                                        style={{
                                            width: 28,
                                            height: 28,
                                            borderRadius: 8,
                                            backgroundColor: '#e6f4ff',
                                            color: '#1677ff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <FilterOutlined />
                                    </div>
                                    <Text strong style={{ fontSize: 15 }}>
                                        ตัวกรองข้อมูล
                                    </Text>
                                    {activeFilterCount > 0 && (
                                        <Badge
                                            count={activeFilterCount}
                                            style={{ backgroundColor: '#1677ff' }}
                                        />
                                    )}
                                </Space>
                            ),
                            children: (
                                <div style={{ padding: '0 8px 8px 8px' }}>
                                    <FilterForm
                                        fields={filterFields}
                                        options={options}
                                        onChange={setFilters}
                                    />
                                </div>
                            ),
                        },
                    ]}
                />
            </Card>

            {/* Table Section */}
            <Card
                variant="borderless"
                style={{
                    borderRadius: 14,
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
                }}
                styles={{ body: { padding: '16px 20px' } }}
            >
                {/* Toolbar: Export on Left, Count on Right */}
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        marginBottom: 12,
                    }}
                >
                    {/* Left: Export & Refresh buttons */}
                    <Space wrap size={8}>
                        <Tooltip title="รีเฟรชข้อมูล">
                            <Button
                                icon={<ReloadOutlined />}
                                onClick={() => window.location.reload()}
                                style={{ borderRadius: 8 }}
                            />
                        </Tooltip>
                        <Button
                            icon={<FilePdfOutlined />}
                            style={{
                                backgroundColor: '#fffbe6',
                                borderColor: '#ffe58f',
                                color: '#d48806',
                                fontWeight: 500,
                                borderRadius: 8,
                            }}
                            onClick={() => navigate('/stdbox/templete/all')}
                        >
                            Export PDF (All)
                        </Button>
                        <ExcelExportButton
                            gridApi={gridApi}
                            columnDefs={finalColumnDefs}
                            selectedCount={selectedRows.length}
                            Tablename="STD-Box"
                        />
                    </Space>

                    {/* Right: Row count & filter tags */}
                    <Space size={8} wrap>
                        {activeFilterCount > 0 && (
                            <Tag color="cyan" style={{ borderRadius: 20, margin: 0 }}>
                                กรองอยู่ {activeFilterCount} เงื่อนไข
                            </Tag>
                        )}
                        <Tag
                            color={selectedRows.length > 0 ? 'processing' : 'default'}
                            style={{
                                padding: '4px 12px',
                                borderRadius: 20,
                                fontSize: 13,
                                margin: 0,
                            }}
                        >
                            {selectedRows.length > 0
                                ? `เลือกแล้ว ${selectedRows.length.toLocaleString()} จาก ${filteredData.length.toLocaleString()} รายการ`
                                : `แสดง ${filteredData.length.toLocaleString()} รายการ`}
                        </Tag>
                    </Space>
                </div>

                <Divider style={{ margin: '12px 0' }} />

                <Tablecomponent
                    columnDefs={finalColumnDefs}
                    rowData={filteredData}
                    onGridReady={onGridReady}
                    onSelectionChanged={onSelectionChanged}
                />
            </Card>
        </div>
    );
};

export default STDboxDisplay;