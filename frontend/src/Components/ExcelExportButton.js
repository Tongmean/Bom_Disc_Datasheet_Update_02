// // export default ExcelExportButton;
// import React, { useState } from 'react';
// import * as XLSX from 'xlsx';
// import { saveAs } from 'file-saver';
// import Notification from './Notification';

// const ExcelExportButton = ({ gridApi, columnDefs, Tablename, sellectrow }) => {
//     const [notification, setNotification] = useState(null);
//     // const [sellectrow, setSelectedRow] = useState(0);
//     const exportToCSV = () => {
//         try {
//             if (!gridApi) throw new Error('Grid API is not available.');

//             const selectedRows = gridApi.getSelectedRows();
//             if (selectedRows.length === 0) {
//                 showNotification('แจ้งเตือน: ยังไม่มีการเลือกแถว เพื่อนำออก ครับ.', 'warning');
//                 return;
//             }


//             const excludeFields = ['actions'];

//             const headers = columnDefs
//                 .filter(col => !excludeFields.includes(col.field))
//                 .map(col => ({ field: col.field, headerName: col.headerName }));

//             const mappedData = selectedRows.map(row =>
//                 headers.reduce((acc, { field, headerName }) => {
//                     acc[headerName] = row[field] ?? ''; // Fill missing data with empty string
//                     return acc;
//                 }, {})
//             );

//             const worksheet = XLSX.utils.json_to_sheet(mappedData);
//             const csvOutput = XLSX.utils.sheet_to_csv(worksheet);

//             const currentDate = new Date().toISOString().split('T')[0];
//             const fileName = `${currentDate}_Selected_${Tablename}.csv`;

//             // Add UTF-8 BOM to support Thai characters in Excel
//             const utf8Bom = '\uFEFF';
//             const blob = new Blob([utf8Bom + csvOutput], { type: 'text/csv;charset=utf-8;' });

//             saveAs(blob, fileName);
//             showNotification('Export CSV สำเร็จ!', 'success');
//         } catch (error) {
//             console.error('Export Error:', error);
//             showNotification('เกิดข้อผิดพลาดในการส่งออก CSV', 'fail');
//         }
//     };

//     const showNotification = (message, type) => {
//         setNotification({ message, type });
//         setTimeout(() => setNotification(null), 3000);
//     };

//     return (
//         <>
//             {notification && (
//                 <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />
//             )}
//             <button onClick={exportToCSV} className="btn btn-primary btn-sm" style={{ marginLeft: '10px', marginBottom: '10px' }}>
//                 Export CSV : {sellectrow || ''}
//             </button>
//         </>
//     );
// };

// export default ExcelExportButton;
import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Notification from './Notification';

const ExcelExportButton = ({ gridApi, columnDefs, Tablename, sellectrow }) => {
    const [notification, setNotification] = useState(null);

    const exportToCSV = () => {
        try {
            if (!gridApi) throw new Error('Grid API is not available.');

            const selectedRows = gridApi.getSelectedRows();
            if (selectedRows.length === 0) {
                showNotification('แจ้งเตือน: ยังไม่มีการเลือกแถว เพื่อนำออก ครับ.', 'warning');
                return;
            }

            const excludeFields = ['actions'];

            // ✅ ใช้ columnDefs ตามลำดับที่ได้รับมา (order จาก createColumns)
            const headers = columnDefs
                .filter(col => col.field && !excludeFields.includes(col.field))
                .map(col => ({
                    field: col.field,
                    headerName: col.headerName ?? col.field,
                }));

            // ✅ map data ตาม headers order → ลำดับ column ตรงกับ columnDefs
            const mappedData = selectedRows.map(row =>
                headers.reduce((acc, { field, headerName }) => {
                    acc[headerName] = row[field] ?? '';
                    return acc;
                }, {})
            );

            // ✅ กำหนด header order ให้ XLSX ด้วย explicit header array
            const headerNames = headers.map(h => h.headerName);

            const worksheet = XLSX.utils.json_to_sheet(mappedData, {
                header: headerNames,   // ✅ บังคับ column order
            });

            const csvOutput = XLSX.utils.sheet_to_csv(worksheet);

            const currentDate = new Date().toISOString().split('T')[0];
            const fileName = `${currentDate}_Selected_${Tablename}.csv`;

            const utf8Bom = '\uFEFF';
            const blob = new Blob([utf8Bom + csvOutput], {
                type: 'text/csv;charset=utf-8;',
            });

            saveAs(blob, fileName);
            showNotification('Export CSV สำเร็จ!', 'success');
        } catch (error) {
            console.error('Export Error:', error);
            showNotification('เกิดข้อผิดพลาดในการส่งออก CSV', 'fail');
        }
    };

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    return (
        <>
            {notification && (
                <Notification
                    message={notification.message}
                    type={notification.type}
                    onClose={() => setNotification(null)}
                />
            )}
            <button
                onClick={exportToCSV}
                className="btn btn-primary btn-sm"
                style={{ marginLeft: '10px', marginBottom: '10px' }}
            >
                Export CSV : {sellectrow || ''}
            </button>
        </>
    );
};

export default ExcelExportButton;