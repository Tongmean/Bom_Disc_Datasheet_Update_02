// import React, { useState, useEffect } from "react";
// import Modal from "react-bootstrap/Modal";
// import Button from "react-bootstrap/Button";
// import 'antd/dist/reset.css';
// import Tablecomponent from '../../Components/Tablecomponent';
// import { convertToUTCPlus7 } from '../../Ultility/Moment-timezone';
// import ExcelExportButton from '../../Components/ExcelExportButton';
// import ClipboardButton from '../../Components/ClipboardButton';
// const DetailModal = ({ show, onHide, data, Tablename, historyLog }) => {
//     const [rowData, setRowData] = useState([]);
//     const [gridApi, setGridApi] = useState(null);
//     const [showHistoryLog, setShowHistoryLog] = useState(false); // ✅ this line must be here

//     useEffect(() => {
//         if (historyLog?.data) {
//             setRowData(historyLog.data);
//         }
//     }, [historyLog]);
//     // console.log('historyLog', historyLog)

//     const columnNameLabels = {
//         id: 'No.',
//         Compact_No: 'Part No.',
//         sum_max_thick: 'ขนาด STD.',
//         sum_max_thick_plus_0_5: 'ขนาดต้องการ.',
//         max_area_f_div_100: 'พื่นที่',

//         Mold_Code_Cold: 'รหัสแม่พิมพ์เย็น.',
//         // Pcs_Per_Mold_Cold: 'ชิ้นต่อพิมพ์เย็น.',
//         // Machine_Code_Cold: 'รหัสเครื่องพิมพ์เย็น.',
//         // Diameter_Machine_Code_Cold: 'ขนาดกระบอกสูบเครื่องพิมพ์เย็น.',
//         // Pressure_Cold_Per_pcs: 'แรงดันต่อชิ้นงานพิมพ์เย็น.',
//         // Presure_Cold: 'แรงดันต่อแม่พิมพ์เย็น.',

//         Mold_Code_Hot: 'รหัสแม่พิมพ์ร้อน.',
//         // Pcs_Per_Mold_Hot: 'ชิ้นต่อพิมพ์ร้อน.',
//         // Machine_Code_Hot: 'รหัสเครื่องพิมพ์ร้อน.',
//         // Diameter_Machine_Code_Hot: 'ขนาดกระบอกสูบเครื่องพิมพ์เย็น.',
//         // pressure_hot_per_pcs: 'แรงดันต่อชิ้นงานพิมพ์ร้อน.',
//         // Presure_Hot: 'แรงดันต่อพิมพ์แม่พิมพ์ร้อน.',

//         Formulation: 'สูตรเคมี.',
//         Chem_Grade: 'เกรดเคมี.',
//         Weight_F: 'น้ำหนัก F.',
//         Weight_U: 'น้ำหนัก U.',
//         Program_No: 'Program_No.',
//         Compact_No_Modify: 'Drawing No..',
//         Temp_Above: 'อุณหภูมิบน',
//         Temp_Bellow:'อุณหภูมิล่าง',

//         CreateBy: 'กรอกโดย',
//         CreateAt: 'กรอกเมื่อ',
    
//     };
    
//     const columnDefs = [
//         { headerName: 'รหัส.', field: 'Data_Sheet_No_Pressure', checkboxSelection: true, headerCheckboxSelection: true, pinned: 'left' },
//         { headerName: 'เครื่องจักร (ขนาดกระบอกสูบ) พิมพ์เย็น', field: 'Diameter_Machine_Code_Cold' },
//         { headerName: 'ชิ้นต่อพิมพ์เย็น', field: 'Pcs_Per_Mold_Cold' },
//         { headerName: 'แรงดันพิมพ์เย็น', field: 'Presure_Cold' },
//         // { headerName: 'ชิ้นต่อพิมพ์เย็น', field: 'Pcs_Per_Mold_Cold' },
        
//         { headerName: 'เครื่องจักร (ขนาดกระบอกสูบ) พิมพ์ร้อน', field: 'Diameter_Machine_Code_Hot' },
//         { headerName: 'ชิ้นต่อพิมพ์ร้อน', field: 'Pcs_Per_Mold_Hot' },
//         { headerName: 'แรงดันพิมพ์ร้อน', field: 'Presure_Hot' },
//         // { headerName: 'ชิ้นต่อพิมพ์ร้อน', field: 'Pcs_Per_Mold_Hot' },

       
//       ];
//     if (!data) return null;
//     const onGridReady = (params) => {
//         setGridApi(params.api);
//     };
//     return (
//         <Modal show={show} onHide={onHide} centered size="xl">
//             <Modal.Header closeButton>
//                 <Modal.Title>รายละเอียด: {Tablename}</Modal.Title>
//             </Modal.Header>
//             <Modal.Body>
//                 {/* Main Detail Section */}
//                 <h5 className="text-primary">Detail Information</h5>
//                 <div className="row">
//                     {Object.entries(columnNameLabels).map(([field, label], index) => (
//                         <div key={index} className="col-xl-3 col-lg-3 col-md-4 col-sm-6 mb-3">
//                             <div className="p-2 border border-primary rounded bg-light h-100">
//                                 <h6 className="text-secondary mb-1">{label}</h6>
//                                 <p className="m-0">
//                                     {field === "CreateAt"
//                                         ? convertToUTCPlus7(data[field]) || "-"
//                                         : data[field] ?? "-"
//                                     }
//                                 </p>
//                             </div>
//                         </div>
//                     ))}
//                 </div>

//                 {showHistoryLog && (
//                     <div className="mt-4">
//                         <h5 className="text-primary">รายละเอียดการใช้เครื่องจักร</h5>
//                         <div className="border p-3 bg-light">
//                             {Array.isArray(historyLog)
//                                 ? historyLog.length > 0
//                                     ? (
//                                         <div>
//                                             <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename="Datasheet-Machine" />
//                                             <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
//                                             <Tablecomponent
//                                                 columnDefs={columnDefs}
//                                                 rowData={rowData}
//                                                 onGridReady={onGridReady}
//                                                 // onSelectionChanged={onSelectionChanged}
//                                             />
//                                         </div>
//                                     )
//                                     : <p>ไม่มีรายละเอียดการใช้เครื่องจักร.</p>
//                                 : historyLog?.data?.length > 0
//                                     ? (
//                                         <div>
//                                             <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename="Datasheet-Machine" />
//                                             <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
//                                             <Tablecomponent
//                                                 columnDefs={columnDefs}
//                                                 rowData={rowData}
//                                                 onGridReady={onGridReady}
//                                                 // onSelectionChanged={onSelectionChanged}
//                                             />
//                                         </div>
//                                     )
//                                     : <p>ไม่มีรายละเอียดการใช้เครื่องจักร.</p>
//                             }
//                         </div>
//                     </div>
//                 )}

//             </Modal.Body>
//             <Modal.Footer>
//                 <Button
//                     variant={showHistoryLog ? "danger" : "primary"}
//                     onClick={() => setShowHistoryLog(!showHistoryLog)}
//                 >
//                     {showHistoryLog ? "Hide Detail" : "Show Machine Usage detail"}
//                 </Button>
//                 <Button variant="secondary" onClick={onHide}>
//                     Close
//                 </Button>
//             </Modal.Footer>
//         </Modal>
//     );
// };

// export default DetailModal;


import React, { useState, useEffect, useRef } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";
import 'antd/dist/reset.css';
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import Tablecomponent from '../../Components/TableAutoheight';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { convertToUTCPlus7 } from '../../Ultility/Moment-timezone';

const DetailModal = ({ show, onHide, data, Tablename, historyLog }) => {
    const [rowData, setRowData] = useState([]);
    const [gridApi, setGridApi] = useState(null);
    const [showHistoryLog, setShowHistoryLog] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const printRef = useRef(null);

    useEffect(() => {
        if (historyLog?.data) {
            setRowData(historyLog.data);
        }
    }, [historyLog]);

    const columnNameLabels = {
        id: 'No.',
        Data_Sheet_No: 'รหัส.',
        Compact_No: 'Part No.',
        sum_max_thick: 'ขนาด STD.',
        sum_max_thick_plus_0_5: 'ขนาดต้องการ.',
        max_area_f_div_100: 'พื่นที่',
        Mold_Code_Cold: 'รหัสแม่พิมพ์เย็น.',
        Mold_Code_Hot: 'รหัสแม่พิมพ์ร้อน.',
        Formulation: 'สูตรเคมี.',
        Chem_Grade: 'เกรดเคมี.',
        Weight_F: 'น้ำหนัก F.',
        Weight_U: 'น้ำหนัก U.',
        Program_No: 'Program_No.',
        Compact_No_Modify: 'Drawing No..',
        Temp_Above: 'อุณหภูมิบน',
        Temp_Bellow: 'อุณหภูมิล่าง',
        CreateBy: 'กรอกโดย',
        CreateAt: 'กรอกเมื่อ',
    };

    const columnDefs = [
        { headerName: 'รหัส.', field: 'Data_Sheet_No_Pressure', checkboxSelection: true, headerCheckboxSelection: true, pinned: 'left' },
        { headerName: 'เครื่องจักร (ขนาดกระบอกสูบ) พิมพ์เย็น', field: 'Diameter_Machine_Code_Cold' },
        { headerName: 'ชิ้นต่อพิมพ์เย็น', field: 'Pcs_Per_Mold_Cold' },
        { headerName: 'แรงดันพิมพ์เย็น', field: 'Presure_Cold' },
        { headerName: 'เครื่องจักร (ขนาดกระบอกสูบ) พิมพ์ร้อน', field: 'Diameter_Machine_Code_Hot' },
        { headerName: 'ชิ้นต่อพิมพ์ร้อน', field: 'Pcs_Per_Mold_Hot' },
        { headerName: 'แรงดันพิมพ์ร้อน', field: 'Presure_Hot' },
    ];

    const onGridReady = (params) => {
        setGridApi(params.api);
    };

    const handleDownloadPDF = async () => {
        setIsGeneratingPDF(true);
        try {
            const element = printRef.current;
            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pageWidth;
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            if (pdfHeight <= pageHeight) {
                pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            } else {
                let heightLeft = pdfHeight;
                let position = 0;
                let page = 0;

                while (heightLeft > 0) {
                    if (page > 0) pdf.addPage();
                    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
                    heightLeft -= pageHeight;
                    position -= pageHeight;
                    page++;
                }
            }

            // window.open(pdf.output("bloburl"), "_blank");

            const filename = `${convertToUTCPlus7(new Date())} :: ${data.Data_Sheet_No || convertToUTCPlus7(new Date())}.pdf`;
            pdf.save(filename);
        } catch (error) {
            console.error("PDF generation error:", error);
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    if (!data) return null;

    return (
        <Modal show={show} onHide={onHide} centered size="xl">
            <Modal.Header closeButton>
                <Modal.Title>รายละเอียด: {Tablename}</Modal.Title>
            </Modal.Header>
            <Modal.Body ref={printRef} style={{ backgroundColor: 'white', paddingBottom: 0, height: 'auto' }}>
                <h5 className="text-primary">Detail Information</h5>
                <div className="row">
                    {Object.entries(columnNameLabels).map(([field, label], index) => (
                        <div key={index} className="col-xl-3 col-lg-3 col-md-4 col-sm-6 mb-3">
                            <div className="p-2 border border-primary rounded bg-light h-100">
                                <h6 className="text-secondary mb-1">{label}</h6>
                                <p className="m-0">
                                    {field === "CreateAt"
                                        ? convertToUTCPlus7(data[field]) || "-"
                                        : data[field] ?? "-"
                                    }
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {showHistoryLog && (
                    <div className="mt-4">
                        <h5 className="text-primary">รายละเอียดการใช้เครื่องจักร</h5>
                        <div className="border p-3 bg-light" >
                            {rowData.length > 0 ? (
                                <>
                                    <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename="Datasheet-Machine" />
                                    <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
                                    <Tablecomponent
                                        columnDefs={columnDefs}
                                        rowData={rowData}
                                        onGridReady={onGridReady}
                                        gridOptions={{
                                            domLayout: 'autoHeight',
                                        }}
                                    />
                                </>
                            ) : (
                                <p>ไม่มีรายละเอียดการใช้เครื่องจักร.</p>
                            )}
                        </div>
                    </div>
                )}
            </Modal.Body>

            <Modal.Footer>
                <Button
                    variant={showHistoryLog ? "danger" : "primary"}
                    onClick={() => setShowHistoryLog(!showHistoryLog)}
                >
                    {showHistoryLog ? "Hide Detail" : "Show Machine Usage detail"}
                </Button>
                <Button
                    variant="success"
                    onClick={handleDownloadPDF}
                    disabled={isGeneratingPDF}
                >
                    {isGeneratingPDF ? (
                        <>
                            <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                            />{" "}
                            Generating...
                        </>
                    ) : (
                        "Open PDF"
                    )}
                </Button>
                <Button variant="secondary" onClick={onHide}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default DetailModal;
