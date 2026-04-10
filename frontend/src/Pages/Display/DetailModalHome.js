import React, { useState, useRef } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import 'antd/dist/reset.css';
import { convertToUTCPlus7 } from '../../Ultility/Moment-timezone';

const DetailModal = ({ show, onHide, data, Tablename, columnDefs }) => {
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const printRef = useRef();

    if (!data) return null;


    const handleDownloadPDF = async () => {
        setIsGeneratingPDF(true);
        try {
            const element = printRef.current;
    
            const canvas = await html2canvas(element, {
                // scale: 1.5, // higher resolution
                scale: 1.5, // higher resolution
                useCORS: true
            });
            const imgData = canvas.toDataURL("image/png");
    
            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
    
            const imgProps = pdf.getImageProperties(imgData);
            const imgWidth = pageWidth;
            const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
    
            // Scale down to fit one page
            const finalHeight = imgHeight > pageHeight ? pageHeight : imgHeight;
    
            // pdf.addImage(imgData, "PNG", 0, 0, imgWidth, finalHeight);
            // pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, finalHeight);
            pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, finalHeight, 'FAST');
            window.open(pdf.output("bloburl"), "_blank");
            // const filename = `${convertToUTCPlus7(new Date())} :: ${data.Code_Fg || convertToUTCPlus7(new Date())}.pdf`;
            // pdf.save(filename);

        } catch (error) {
            console.error("PDF generation error:", error);
        } finally {
            setIsGeneratingPDF(false);
        }
    };
    

    return (
        <Modal show={show} onHide={onHide} centered size="xl">
            <Modal.Header className="d-flex justify-content-between align-items-center">
                <Modal.Title>รายละเอียด: {Tablename}</Modal.Title>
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
            </Modal.Header>
            <Modal.Body>
                {/* Main Detail Section */}
                <div ref={printRef}>
                    <h5 className="text-primary">Detail Information</h5>
                    <div className="row">
                        {columnDefs
                            .filter(field => field.field !== "actions")
                            .map((field, index) => (
                                <div
                                    key={index}
                                    className="col-xl-3 col-lg-3 col-md-3 col-sm-6 mb-3"
                                >
                                    <div className="p-2 border border-primary rounded bg-light">
                                        <h6 className="text-secondary mb-1">{field.headerName}</h6>
                                        <p className="m-0">{data[field.field] || "-"}</p>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </Modal.Body>
            <Modal.Footer>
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

