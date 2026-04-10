import React, { useState, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

const Tablecomponent = ({
    columnDefs,
    rowData,
    rowSelection = 'multiple',
    defaultColDef = {
        resizable: true,
        sortable: true,
        filter: true,
        editable: true,
        flex: 1,
        minWidth: 100,
        filter: "agSetColumnFilter",
    },
    onGridReady,
    onSelectionChanged,
    getRowHeight,
    getRowClass,
    getRowId,
    ...restProps
}) => {
    const [tableHeight, setTableHeight] = useState(200);

    const defaultRowHeight = 25; // default AG Grid row height
    const headerHeight = 35; // default header height
    const borderHeight = 4; // extra padding for borders/margins

    // Calculate rowHeight correctly
    let rowHeightCalc = defaultRowHeight;
    if (typeof getRowHeight === 'number') {
        rowHeightCalc = getRowHeight;
    } else if (typeof getRowHeight === 'function') {
        if (rowData && rowData.length > 0) {
            rowHeightCalc = Math.max(
                ...rowData.map((row, index) =>
                    getRowHeight({ data: row, node: { rowIndex: index }, api: null, columnApi: null, context: null })
                )
            );
        }
    }

    useEffect(() => {
        const rowsCount = rowData ? rowData.length : 0;
        const height = headerHeight + rowsCount * (rowHeightCalc * 2) + borderHeight;
        console.log('headerHeight', headerHeight)
        console.log('rowsCount', rowsCount)
        console.log('rowHeightCalc', rowHeightCalc)
        setTableHeight(height);
    }, [rowData, rowHeightCalc]);
    console.log('tableHeight', tableHeight)

    return (
        <div
            className="ag-theme-alpine"
            style={{
                height: `${tableHeight}px`,
                width: '100%',
               
            }}
        >
            <AgGridReact
                columnDefs={columnDefs}
                rowData={rowData}
                rowSelection={rowSelection}
                defaultColDef={defaultColDef}
                onSelectionChanged={onSelectionChanged}
                onGridReady={onGridReady}
                getRowClass={getRowClass}
                getRowId={getRowId}
                getRowHeight={getRowHeight}
                suppressVerticalScroll={true}
                {...restProps}
            />
        </div>
    );
};

export default Tablecomponent;
