import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Button, Space } from 'antd';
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

const STDbox = () => {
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
    // console.log('fixedColumnOrder', fixedColumnOrder);
    // console.log('data', data1);
    // 2. Dynamically build FilterForm fields from partNo + fixedColumnOrder
    const filterFields = useMemo(() => {
        const dynamicFields = fixedColumnOrder.map((colKey) => ({
            name: colKey,
            label: colKey === 'weight' ? 'Weight' : colKey,
        }));

        return [
            { name: 'partNo', label: 'Part No' },
            ...dynamicFields,
        ];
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
            // Save the selected row ID before navigating away
            sessionStorage.setItem('highlightRowId', String(partNo));
            // navigate(`/stdbox/templete/${partNo}`);
            const url = `/stdbox/templete/${partNo}`; // Replace with your actual route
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
                cellRenderer: (params) => (
                    <Space>
                        <Button
                            size="small"
                            type="primary"
                            onClick={() => handleOpenTemplate(params.data.partNo)}
                        >
                            D: {params.data.status}
                        </Button>
                        {/* <Button
                            size="small"
                            type="primary"
                            style={{
                                backgroundColor: '#fcb830',
                                borderColor: '#efbb54',
                            }}
                            onClick={() => handleOpenTemplate(params.data.partNo)}
                        >
                            Edit
                        </Button> */}
                    </Space>
                ),
            },
        ];
    }, [fixedColumnOrder, navigate]);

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

    // Call highlight hook (pass gridApi; if your hook accepts rowData/key, adjust here)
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
            <div>
                <LoadingSpin loading={loading} percent={percent} />
            </div>
        );
    }

    if (error) {
        return <p>Error: {error}</p>;
    }

    return (
        <div>
            <FilterForm
                fields={filterFields}
                options={options}
                onChange={setFilters}
            />
            <Space>
                <Button
                    size="small"
                    type="primary"
                    style={{
                        backgroundColor: '#fcb830',
                        borderColor: '#efbb54',
                    }}
                    onClick={() =>
                        navigate('/stdbox/create')
                    }
                >
                    เพิ่มรายการ
                </Button>
                <Button
                    size="small"
                    type="primary"
                    style={{
                        backgroundColor: '#fcb830',
                        borderColor: '#efbb54',
                    }}
                    onClick={() =>
                        navigate('/stdbox/createArray')
                    }
                >
                    เพิ่มรายการ Array
                </Button>
                <Button
                    type="primary"
                    size="small"

                    onClick={() => {
                        const ids = selectedRows.map(row => row.partNo);
                        navigate(
                            `/stdbox/updateArray?ids=${ids.join(",")}`
                        );
                    }}
                    disabled={!selectedRows.length}
                >
                    Update
                </Button>
                <Button
                    size="small"
                    type="secondary"
                    style={{
                        backgroundColor: '#fcb830',
                        borderColor: '#efbb54',
                    }}
                    onClick={() => navigate('/stdbox/templete/all')}
                >
                    PDF
                </Button>
            </Space>
            <ExcelExportButton
                gridApi={gridApi}
                columnDefs={finalColumnDefs}
                selectedCount={selectedRows.length}
                Tablename="STD-Box"
            />
            <Tablecomponent
                columnDefs={finalColumnDefs}
                rowData={filteredData}
                onGridReady={onGridReady}
                onSelectionChanged={onSelectionChanged}
            />
        </div>
    );
};

export default STDbox;