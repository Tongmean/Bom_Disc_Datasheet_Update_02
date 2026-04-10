// import React, { useState, useRef } from "react";
// import Modal from "react-bootstrap/Modal";
// import Button from "react-bootstrap/Button";
// import Spinner from "react-bootstrap/Spinner";
// import { Timeline } from "antd";
// import "antd/dist/reset.css";
// import { convertToUTCPlus7 } from "../../Ultility/Moment-timezone";
// import html2canvas from "html2canvas";
// import jsPDF from "jspdf";

// const DetailModal = ({ show, onHide, data, historyLog, Tablename }) => {
//   const [showHistoryLog, setShowHistoryLog] = useState(false);
//   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
//   const printRef = useRef();

//   if (!data) return null;

//   const columnNameLabels = {
//     Compact_No_Modify_Drawing: "Compact No (ปรับ)",
//     Part_No: "Part No.",
//     Erp_Id_BP1: "รหัส ERP BP1",
//     Name_BP1: "ชื่อ ERP BP1",
//     Id_BP1: "ID BP1",
//     Quantity_BP1: "จำนวน BP1",
//     Thickness_Pad1: "ความหนาผ้า 1",
//     Erp_Id_BP2: "รหัส ERP BP2",
//     Name_BP2: "ชื่อ ERP BP2",
//     Id_BP2: "ID BP2",
//     Quantity_BP2: "จำนวน BP2",
//     Thickness_Pad2: "ความหนาผ้า 2",
//     Erp_Id_BP3: "รหัส ERP BP3",
//     Name_BP3: "ชื่อ ERP BP3",
//     Id_BP3: "ID BP3",
//     Quantity_BP3: "จำนวน BP3",
//     Thickness_Pad3: "ความหนาผ้า 3",
//     Erp_Id_BP4: "รหัส ERP BP4",
//     Name_BP4: "ชื่อ ERP BP4",
//     Id_BP4: "ID BP4",
//     Quantity_BP4: "จำนวน BP4",
//     Thickness_Pad4: "ความหนาผ้า 4",
//     Erp_Id_WD1: "รหัส ERP WD1",
//     Name_WD1: "ชื่อ ERP WD1",
//     Id_WD1: "ID WD1",
//     Quantity_WD1: "จำนวน WD1",
//     Erp_Id_WD2: "รหัส ERP WD2",
//     Name_WD2: "ชื่อ ERP WD2",
//     Id_WD2: "ID WD2",
//     Quantity_WD2: "จำนวน WD2",
//     Erp_Id_WD3: "รหัส ERP WD3",
//     Name_WD3: "ชื่อ ERP WD3",
//     Id_WD3: "ID WD3",
//     Quantity_WD3: "จำนวน WD3",
//     Status: "Status",
//     CreateBy: "กรอกโดย",
//     CreateAt: "กรอกเมื่อ",
//     Check_Status: "Check Status",
//     Remark: "Remark",
//     Check_By: "ตรวจสอบโดย",
//     Check_At: "ตรวจสอบเมื่อ",
//   };

//   const handleDownloadPDF = async () => {
//     setIsGeneratingPDF(true);
//     try {
//       const element = printRef.current;
//       const canvas = await html2canvas(element, { scale: 2, useCORS: true });
//       const imgData = canvas.toDataURL("image/png");
//       const pdf = new jsPDF("p", "mm", "a4");
//       const pageWidth = pdf.internal.pageSize.getWidth();
//       const pageHeight = pdf.internal.pageSize.getHeight();

//       const imgProps = pdf.getImageProperties(imgData);
//       const pdfWidth = pageWidth;
//       const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

//       if (pdfHeight < pageHeight) {
//         pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
//       } else {
//         // If content is taller than one page, split across pages
//         let heightLeft = pdfHeight;
//         let position = 0;
//         let page = 0;

//         while (heightLeft > 0) {
//           if (page > 0) pdf.addPage();
//           pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
//           heightLeft -= pageHeight;
//           position -= pageHeight;
//           page++;
//         }
//       }

//       // Open in new tab
//       window.open(pdf.output("bloburl"), "_blank");
//     } catch (error) {
//       console.error("PDF generation error:", error);
//     } finally {
//       setIsGeneratingPDF(false);
//     }
//   };

//   return (
//     <Modal show={show} onHide={onHide} centered size="xl">
//       <Modal.Header closeButton>
//         <Modal.Title>รายละเอียด: {Tablename}</Modal.Title>
//       </Modal.Header>

//       <Modal.Body>
//         <div ref={printRef} className="p-3 bg-white">
//           <h5 className="text-primary">Detail Information</h5>
//           <div className="row">
//             {Object.entries(columnNameLabels).map(([key, label], index) => (
//               <div key={index} className="col-xl-3 col-lg-3 col-md-3 col-sm-6 mb-3">
//                 <div className="p-2 border border-primary rounded bg-light">
//                   <h6 className="text-secondary mb-1">{label}</h6>
//                   <p className="m-0">
//                     {["Check_At", "CreateAt"].includes(key)
//                       ? convertToUTCPlus7(data[key])
//                       : data[key] || "-"}
//                   </p>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* History Log Section */}
//           {showHistoryLog && (
//             <div className="mt-3">
//               <h5 className="text-primary">ประวิติการแก้ไข</h5>
//               <div className="border p-3 bg-light">
//                 {historyLog && historyLog.length > 0 ? (
//                   <Timeline>
//                     {historyLog.map((log, index) => (
//                       <Timeline.Item key={index} color="blue">
//                         <p style={{ margin: 0 }}>
//                           <strong>{index + 1}. </strong>
//                           <span>
//                             Column: <strong>{columnNameLabels[log.column_name] || log.column_name}</strong> |{" "}
//                           </span>
//                           <span>
//                             Old Value: <strong>{log.old_value || "-"}</strong> |{" "}
//                           </span>
//                           <span>
//                             New Value: <strong>{log.new_value || "-"}</strong> |{" "}
//                           </span>
//                           <span>
//                             Updated By: <strong>{log.action_by || "-"}</strong> |{" "}
//                           </span>
//                           <span>
//                             Updated At: <strong>{convertToUTCPlus7(log.action_at) || "-"}</strong>
//                           </span>
//                         </p>
//                       </Timeline.Item>
//                     ))}
//                   </Timeline>
//                 ) : (
//                   <p>ไม่มี ประวิติการแก้ไข.</p>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       </Modal.Body>

//       <Modal.Footer>
//         <Button
//           variant={showHistoryLog ? "danger" : "primary"}
//           onClick={() => setShowHistoryLog(!showHistoryLog)}
//         >
//           {showHistoryLog ? "Hide History Log" : "Show History Log"}
//         </Button>

//         <Button
//           variant="success"
//           onClick={handleDownloadPDF}
//           disabled={isGeneratingPDF}
//         >
//           {isGeneratingPDF ? (
//             <>
//               <Spinner
//                 as="span"
//                 animation="border"
//                 size="sm"
//                 role="status"
//                 aria-hidden="true"
//               />{" "}
//               Generating...
//             </>
//           ) : (
//             "Open PDF"
//           )}
//         </Button>

//         <Button variant="secondary" onClick={onHide}>
//           Close
//         </Button>
//       </Modal.Footer>
//     </Modal>
//   );
// };

// export default DetailModal;
import React, { useState, useRef } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";
import { Timeline } from "antd";
import "antd/dist/reset.css";
import { convertToUTCPlus7 } from "../../Ultility/Moment-timezone";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const DetailModal = ({ show, onHide, data, historyLog, Tablename }) => {
  const [showHistoryLog, setShowHistoryLog] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const printRef = useRef();

  if (!data) return null;

  const columnNameLabels = {
    Compact_No_Modify_Drawing: "Compact No (ปรับ)",
    Part_No: "Part No.",
    // BP Fields
    Erp_Id_BP1: "รหัส ERP BP1",
    Name_BP1: "ชื่อ ERP BP1",
    Id_BP1: "ID BP1",
    Quantity_BP1: "จำนวน BP1",
    Thickness_Pad1: "ความหนาผ้า 1",
    Erp_Id_BP2: "รหัส ERP BP2",
    Name_BP2: "ชื่อ ERP BP2",
    Id_BP2: "ID BP2",
    Quantity_BP2: "จำนวน BP2",
    Thickness_Pad2: "ความหนาผ้า 2",
    Erp_Id_BP3: "รหัส ERP BP3",
    Name_BP3: "ชื่อ ERP BP3",
    Id_BP3: "ID BP3",
    Quantity_BP3: "จำนวน BP3",
    Thickness_Pad3: "ความหนาผ้า 3",
    Erp_Id_BP4: "รหัส ERP BP4",
    Name_BP4: "ชื่อ ERP BP4",
    Id_BP4: "ID BP4",
    Quantity_BP4: "จำนวน BP4",
    Thickness_Pad4: "ความหนาผ้า 4",
    // WD Fields
    Erp_Id_WD1: "รหัส ERP WD1",
    Name_WD1: "ชื่อ ERP WD1",
    Id_WD1: "ID WD1",
    Quantity_WD1: "จำนวน WD1",
    Erp_Id_WD2: "รหัส ERP WD2",
    Name_WD2: "ชื่อ ERP WD2",
    Id_WD2: "ID WD2",
    Quantity_WD2: "จำนวน WD2",
    Erp_Id_WD3: "รหัส ERP WD3",
    Name_WD3: "ชื่อ ERP WD3",
    Id_WD3: "ID WD3",
    Quantity_WD3: "จำนวน WD3",
    // General info
    Status: "Status",
    CreateBy: "กรอกโดย",
    CreateAt: "กรอกเมื่อ",
    Check_Status: "Check Status",
    Remark: "Remark",
    Check_By: "ตรวจสอบโดย",
    Check_At: "ตรวจสอบเมื่อ",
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

      <Modal.Body>
        <div ref={printRef} className="p-3 bg-white">
          {/* 🔹 Header Section */}
          <h5 className="text-primary mb-3">Detail Information</h5>

          {/* 🔹 General Information */}
          <div className="row mb-4">
            {["Compact_No_Modify_Drawing", "Part_No", "Status", "Remark"].map((key) => (
              <div key={key} className="col-md-3 mb-3">
                <div className="border p-2 rounded bg-light">
                  <h6 className="text-secondary mb-1">{columnNameLabels[key]}</h6>
                  <p className="m-0">{data[key] || "-"}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 🔹 BP Section */}
          <h5 className="text-primary">BP (Brake Pad) Details</h5>
          {[1, 2, 3, 4].map((num) => (
            <div className="row mb-3" key={`BP-${num}`}>
              {["Erp_Id_BP", "Name_BP", "Id_BP", "Quantity_BP", "Thickness_Pad"].map((prefix) => {
                const key = `${prefix}${num}`;
                const colClass =
                  key.includes("Erp_Id_BP") || key.includes("Name_BP") ? "col-md-3" : "col-md-2";
                return (
                  <div className={colClass} key={key}>
                    <div className="border p-2 rounded bg-light">
                      <h6 className="text-secondary mb-1">{columnNameLabels[key]}</h6>
                      <p className="m-0">{data[key] || "-"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {/* 🔹 WD Section */}
          <h5 className="text-primary mt-4">WD (WEAR SENSOR) Details</h5>
          {[1, 2, 3].map((num) => (
            <div className="row mb-3" key={`WD-${num}`}>
              {["Erp_Id_WD", "Name_WD", "Id_WD", "Quantity_WD"].map((prefix) => {
                const key = `${prefix}${num}`;
                return (
                  <div className="col-md-3" key={key}>
                    <div className="border p-2 rounded bg-light">
                      <h6 className="text-secondary mb-1">{columnNameLabels[key]}</h6>
                      <p className="m-0">{data[key] || "-"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {/* 🔹 Footer Information */}
          <h5 className="text-primary mt-4">Audit Information</h5>
          <div className="row">
            {["CreateBy", "CreateAt", "Check_By", "Check_At", "Check_Status"].map((key) => (
              <div className="col-md-3 mb-3" key={key}>
                <div className="border p-2 rounded bg-light">
                  <h6 className="text-secondary mb-1">{columnNameLabels[key]}</h6>
                  <p className="m-0">
                    {["CreateAt", "Check_At"].includes(key)
                      ? convertToUTCPlus7(data[key])
                      : data[key] || "-"}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 🔹 History Log */}
          {showHistoryLog && (
            <div className="mt-4">
              <h5 className="text-primary">ประวัติการแก้ไข</h5>
              <div className="border p-3 bg-light rounded">
                {historyLog && historyLog.length > 0 ? (
                  <Timeline>
                    {historyLog.map((log, index) => (
                      <Timeline.Item key={index} color="blue">
                        <p style={{ margin: 0 }}>
                          <strong>{index + 1}. </strong>
                          Column:{" "}
                          <strong>
                            {columnNameLabels[log.column_name] || log.column_name}
                          </strong>{" "}
                          | Old: <strong>{log.old_value || "-"}</strong> | New:{" "}
                          <strong>{log.new_value || "-"}</strong> | By:{" "}
                          <strong>{log.action_by || "-"}</strong> | At:{" "}
                          <strong>{convertToUTCPlus7(log.action_at)}</strong>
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
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant={showHistoryLog ? "danger" : "primary"}
          onClick={() => setShowHistoryLog(!showHistoryLog)}
        >
          {showHistoryLog ? "Hide History Log" : "Show History Log"}
        </Button>

        <Button variant="success" onClick={handleDownloadPDF} disabled={isGeneratingPDF}>
          {isGeneratingPDF ? (
            <>
              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />{" "}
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
