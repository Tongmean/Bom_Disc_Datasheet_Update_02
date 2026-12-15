import React, { useState, useRef } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { Timeline } from "antd";
import "antd/dist/reset.css";
import { convertToUTCPlus7 } from "../../Ultility/Moment-timezone";
import Spinner from "react-bootstrap/Spinner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const columnNameLabels = {
  partno_mold_thickness_fomulation: "Partno-Mold-Thickness-Formulation",
  partno_mold_thickness: "Partno-Mold-Thickness",
  partno: "เบอร์",
  press_mold: "แม่พิมพ์เย็น",
  hotpress_mold: "แม่พิมพ์ร้อน",
  thickness: "ความหนา",
  thickness_lining: "ความหนา Lining",
  area: "พื้นที่ (mm²)",
  formulation: "สูตร",
  grade_f: "เกรด F",
  weight_f: "น้ำหนัก F",
  grade_u: "เกรด U",
  weight_u: "น้ำหนัก U",
  created_by: "สร้างโดย",
  created_at: "วันที่สร้าง",
};

const DetailModal = ({ show, onHide, data, Tablename, historyLog }) => {
  const [showHistoryLog, setShowHistoryLog] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const printRef = useRef();
    // console.log("data",data)
  if (!data) return null;

  const formatFieldValue = (field, value) => {
    if (field === "created_at") {
      return convertToUTCPlus7(value) || "-";
    }
    // Treat null/undefined as "-", but keep 0, false, empty string visible
    return value !== null && value !== undefined ? String(value) : "-";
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
        let remainingHeight = pdfHeight;
        let yOffset = 0;
        let isFirstPage = true;

        while (remainingHeight > 0) {
          if (!isFirstPage) pdf.addPage();
          pdf.addImage(imgData, "PNG", 0, -yOffset, pdfWidth, pdfHeight);
          yOffset += pageHeight;
          remainingHeight -= pageHeight;
          isFirstPage = false;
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

      <Modal.Body ref={printRef} style={{ backgroundColor: "white" }}>
        {/* Detail Section */}
        <h5 className="text-primary">Detail Information</h5>
        <div className="row">
          {Object.entries(columnNameLabels).map(([field, label]) => (
            <div key={field} className="col-xl-3 col-lg-3 col-md-4 col-sm-6 mb-3">
              <div className="p-2 border border-primary rounded bg-light h-100">
                <h6 className="text-secondary mb-1">{label}</h6>
                <p className="m-0">{formatFieldValue(field, data[field])}</p>
              </div>
            </div>
          ))}
        </div>

        {/* History Log */}
        {showHistoryLog && (
          <div className="mt-4">
            <h5 className="text-primary">ประวัติการแก้ไข</h5>
            <div className="border p-3 bg-light">
              {historyLog && historyLog.length > 0 ? (
                <Timeline>
                  {historyLog.map((log, index) => (
                    <Timeline.Item key={index} color="blue">
                      <p className="m-0">
                        <strong>{index + 1}. </strong>
                        <span>
                          Column:{" "}
                          <strong>
                            {columnNameLabels[log.column_name] || log.column_name}
                          </strong>{" "}
                          |{" "}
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
                          Updated At:{" "}
                          <strong>{convertToUTCPlus7(log.action_at) || "-"}</strong>
                        </span>
                      </p>
                    </Timeline.Item>
                  ))}
                </Timeline>
              ) : (
                <p>ไม่มีประวัติการแก้ไข.</p>
              )}
            </div>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant={showHistoryLog ? "danger" : "primary"}
          onClick={() => setShowHistoryLog((prev) => !prev)}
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