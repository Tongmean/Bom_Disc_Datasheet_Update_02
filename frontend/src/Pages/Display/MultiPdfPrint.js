import React, { useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "antd/dist/reset.css";

const MultiPdfPrint = ({ selectedData, columnDefs }) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  if (!selectedData || !selectedData.length) return null;

  // Function to build DOM nodes for a record
  const buildRecordElement = (record) => {
    const container = document.createElement("div");

    const title = document.createElement("h5");
    title.style.color = "#0d6efd";
    title.innerText = "Detail Information";
    container.appendChild(title);

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.flexWrap = "wrap";

    columnDefs.forEach((field) => {
      if (field.field === "actions") return;

      const col = document.createElement("div");
      col.style.flex = "0 0 25%";
      col.style.padding = "5px";
      col.style.boxSizing = "border-box";

      const card = document.createElement("div");
      card.style.padding = "8px";
      card.style.border = "1px solid #0d6efd";
      card.style.borderRadius = "5px";
      card.style.background = "#f8f9fa";

      const h6 = document.createElement("h6");
      h6.style.color = "#6c757d";
      h6.style.marginBottom = "4px";
      h6.innerText = field.headerName;

      const p = document.createElement("p");
      p.style.margin = 0;
      p.style.fontSize = "12px";
      p.innerText = record[field.field] || "-";

      card.appendChild(h6);
      card.appendChild(p);
      col.appendChild(card);
      row.appendChild(col);
    });

    container.appendChild(row);
    return container;
  };

  const generatePDF = async () => {
    setIsGeneratingPDF(true);

    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Single hidden container reused for all records
      const hiddenContainer = document.createElement("div");
      hiddenContainer.style.position = "absolute";
      hiddenContainer.style.left = "-9999px";
      hiddenContainer.style.width = "210mm"; // A4 width
      hiddenContainer.style.padding = "10px";
      document.body.appendChild(hiddenContainer);

      for (let i = 0; i < selectedData.length; i++) {
        const record = selectedData[i];

        // Clear previous content
        hiddenContainer.innerHTML = "";
        const recordElement = buildRecordElement(record);
        hiddenContainer.appendChild(recordElement);

        // Convert to canvas
        const canvas = await html2canvas(hiddenContainer, {
          scale: 1.5, // reduced from 3 → faster
          useCORS: true,
          backgroundColor: "#ffffff",
        });

        const imgData = canvas.toDataURL("image/png");

        if (i > 0) {
          pdf.addPage();
        }

        // Fit image into full A4
        pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight);

        // Small delay every few pages to prevent freezing
        if (i % 5 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
      }

      document.body.removeChild(hiddenContainer);

      // Save PDF safely
      pdf.save("records.pdf");
    } catch (error) {
      console.error("PDF generation error:", error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <>
      <button
        onClick={generatePDF}
        disabled={isGeneratingPDF}
        className="btn btn-success btn-sm" style={{ marginLeft: '10px', marginBottom: '10px' }}
      >
        {isGeneratingPDF ? "Generating PDF..." : "Download PDF"}
      </button>
    </>
  );
};

export default MultiPdfPrint;
