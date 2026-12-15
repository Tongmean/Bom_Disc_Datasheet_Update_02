import React from 'react';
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
        minWidth: 120,
        filter: "agSetColumnFilter",
    },
    onGridReady,
    onSelectionChanged,
    getRowHeight,
    getRowClass,
    getRowId,
    ...restProps
}) => {
    // 🔍 Helper: find duplicate values in the "Code_Fg" field
    const getDuplicateChecker = (field, data) => {
        const valueCount = {};
        data.forEach(row => {
        const val = row[field];
        if (val !== undefined && val !== null) {
            valueCount[val] = (valueCount[val] || 0) + 1;
        }
        });
        return value => valueCount[value] > 1;
    };

  
      // ✅ Update columnDefs (apply custom logic)
    const updatedColumnDefs = columnDefs.map(col => {
        if (col.headerName === 'Actions') {
            return { ...col, minWidth: 130 };
        }

        if (col.headerName === 'No') {
            return { ...col, cellDataType: 'number' };
        }

        if (col.field === 'Production_Code') {
        const isDuplicate = getDuplicateChecker(col.field, rowData);
            return {
                ...col,
                cellStyle: params =>
                isDuplicate(params.value)
                    ? { backgroundColor: '#ffcccc' } // 🔴 highlight duplicates red
                    : { backgroundColor: '#FFF3CD' }, // 🟡 non-duplicate → yellow,
            };
        }
        if (col.field === 'Status') {
            return {
            ...col,
            cellStyle: params =>
                params.value === 'Obsolete'
                ? { backgroundColor: '#ffcccc' } // 🔴 obsolete
                : { backgroundColor: null }, // 🟡 other statuses
            };
        }
        // if (col.field === 'Code_Fg') {
        // const isDuplicate = getDuplicateChecker(col.field, rowData);
        // return {
        //     ...col,
        //     cellStyle: params =>
        //     isDuplicate(params.value)
        //         ? { backgroundColor: '#ffcccc' } // 🔴 duplicate → red
        //         : { backgroundColor: '#FFF3CD' }, // 🟡 non-duplicate → yellow
        // };

        // ✅ Return unchanged for other columns
        return col;
    });

    return (
        <div className="ag-theme-alpine" style={{ height: 'calc(100vh - 100px)', width: '100%' }}>
            <AgGridReact
                columnDefs={updatedColumnDefs}
                rowData={rowData}
                rowSelection={rowSelection}
                defaultColDef={defaultColDef}
                onSelectionChanged={onSelectionChanged}
                onGridReady={onGridReady}
                getRowClass={getRowClass}
                getRowId={getRowId}
                {...restProps}
            />
        </div>
    );
};

export default Tablecomponent;
