import React, { useState, useRef } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { Timeline } from "antd";
import "antd/dist/reset.css";
import { convertToUTCPlus7 } from "../../Ultility/Moment-timezone";
import Spinner from "react-bootstrap/Spinner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
const DetailModal = ({ show, onHide, data, historyLog, Tablename }) => {
    const [showHistoryLog, setShowHistoryLog] = useState(false); // State for toggling history log visibility
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const printRef = useRef();
    if (!data) return null;

    // Mapping column_name to labels based on headerName
    const columnNameLabels = {
        id : "No",
        Outer_Id: "รหัสรูปแบบการบรรจุ",
        Erp_Id_Outer: "รหัส Erp (Outer)",
        Name_Erp_Outer: "ชื่อ Erp (Outer)",
        Num_Outer: "เบอร์กล่อง (Outer)",
        Erp_Id_Inner: "รหัส ERP (Inner)",
        Name_Erp_Inner: "ชื่อ Erp (Inner)",
        Die_Cut: "Die Cut",
        Set_Per_Outer: "จำนวน Set/ Outer",
        Outer_Per_pallet: "จำนวน Outer/ พาเลท",
        Set_Per_Pallet: "จำนวน Set/ พาเลท",
        Corner_Paper_Erp_Id_1: 'รหัส ERP กระดาษฉากครอบมุมพาเลท',
        Corner_Paper_Erp_Name_1: 'ชื่อ ERP กระดาษฉากครอบมุมพาเลท',
        Corner_Num_1: 'จำนวนกระดาษฉากครอบมุมพาเลท',
        Corner_Paper_Erp_Id_2: 'รหัส ERP กระดาษฉากครอบรองสายรัด',
        Corner_Paper_Erp_Name_2: 'ชื่อ ERP กระดาษฉากครอบรองสายรัด',
        Corner_Num_2: 'จำนวนกระดาษฉากครอบรองสายรัด',
        Weight: 'น้ำหนัก',
        Plywood_Erp_Id: 'รหัส ERP ไม้อัด',
        Plywood_Erp_Name: 'ชื่อ ERP ไม้อัด',
        Plywood_Num: 'จำนวนไม้อัด',
        Palete_Erp_Id: 'รหัส ERP พาเลท',
        Palete_Erp_Name: 'ชื่อ ERP พาเลท',
        Palete_Num: 'จำนวนพาเลท'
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

            if (pdfHeight < pageHeight) {
                pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            } else {
                // If taller than one page, paginate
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

            window.open(pdf.output("bloburl"), "_blank");
        } catch (error) {
            console.error("PDF generation error:", error);
        } finally {
            setIsGeneratingPDF(false);
        }
    };
    return (
        <Modal show={show} onHide={onHide} centered size="xl">
            <Modal.Header closeButton>
                <Modal.Title>รายละเอียด: {Tablename}</Modal.Title>
            </Modal.Header>
            <Modal.Body ref={printRef} style={{ backgroundColor: 'white' }}>
                {/* Main Detail Section */}
                <h5 className="text-primary">Detail Information</h5>
                <div className="row">
                    {Object.keys(columnNameLabels).map((key, index) => (
                        <div key={index} className="col-md-4 mb-3"> {/* Updated to 4 columns per row */}
                            <div className="p-2 border border-primary rounded bg-light">
                                <h6 className="text-secondary mb-1">
                                    {columnNameLabels[key]}:
                                </h6>
                                <p className="m-0">{data[key]}</p>
                            </div>
                        </div>
                    ))}
                    <div className="col-md-4 mb-3">
                        <div className="p-2 border border-primary rounded bg-light">
                            <h6 className="text-secondary mb-1">กรอกโดย:</h6>
                            <p className="m-0">{data.CreateBy || "-"}</p>
                        </div>
                    </div>
                    <div className="col-md-4 mb-3">
                        <div className="p-2 border border-primary rounded bg-light">
                            <h6 className="text-secondary mb-1">กรอกเมื่อ:</h6>
                            <p className="m-0">{convertToUTCPlus7(data.CreateAt) || "-"}</p>
                        </div>
                    </div>
                </div>

                {/* History Log Section */}
                {showHistoryLog && (
                    <div className="mt-3">
                        <h5 className="text-primary">ประวิติการแก้ไข</h5>
                        <div className="border p-3 bg-light">
                            {historyLog && historyLog.length > 0 ? (
                                <Timeline>
                                    {historyLog.map((log, index) => (
                                        <Timeline.Item key={index} color="blue">
                                            <p style={{ margin: 0 }}>
                                                <strong>{index + 1}. </strong>
                                                <span>
                                                    Column: <strong>{columnNameLabels[log.column_name] || log.column_name}</strong> |{" "}
                                                </span>
                                                <span>
                                                    Old Value: <strong>{log.old_value || "-"}</strong> |{" "}
                                                </span>
                                                <span>
                                                    New Value: <strong>{log.new_value || "-"}</strong> |{" "}
                                                </span>
                                                <span>
                                                    Updated By: <strong>{log.action_by || "-"}</strong> |{" "}
                                                </span>
                                                <span>
                                                    Updated At: <strong>{convertToUTCPlus7(log.action_at) || "-"}</strong>
                                                </span>
                                            </p>
                                        </Timeline.Item>
                                    ))}
                                </Timeline>
                            ) : (
                                <p>ไม่มี ประวิติการแก้ไข.</p>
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
                    {showHistoryLog ? "Hide History Log" : "Show History Log"}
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
