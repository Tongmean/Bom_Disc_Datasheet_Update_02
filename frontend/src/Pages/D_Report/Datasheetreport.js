import React, { useEffect, useState } from "react";
import { fetchdatasheet_Display } from "../../Ultility/Datasheet_Display";
import { message } from "antd";
import { useNavigate, useParams } from 'react-router-dom';

// ── HELPERS ───────────────────────────────────────────────────────
function getToday() {
  return new Date().toLocaleDateString("th-TH", {
    day: "2-digit", month: "2-digit", year: "numeric",
  });
}

function Badge({ val, type }) {
  if (!val || val === "null" || val === "-")
    return <span style={{ color: "#a09c96" }}>—</span>;
  const styles = {
    wt:   { background: "#e8f3f4", color: "#0f5c62", border: "1px solid #99cdd1" },
    psi:  { background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" },
    temp: { background: "#dcfce7", color: "#166534", border: "1px solid #86efac" },
  };
  const s = styles[type] || styles.wt;
  const badgeStyle = {
    display: "inline-block",
    fontFamily: "'IBM Plex Mono', monospace",
    fontWeight: 700, fontSize: "9px",
    borderRadius: "2px", padding: "0 3px", lineHeight: "14px",
    ...s,
  };
  const parts = String(val).split(",");
  if (parts.length > 1) {
    return (
      <span>
        {parts.map((v, i) => (
          <React.Fragment key={i}>
            <span style={badgeStyle}>{v.trim()}</span>
            {i < parts.length - 1 && <br />}
          </React.Fragment>
        ))}
      </span>
    );
  }
  return <span style={badgeStyle}>{val}</span>;
}

function GradeChips({ grade }) {
  if (!grade) return <span style={{ color: "#a09c96" }}>—</span>;
  const chipStyle = {
    display: "inline-block",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: "8.5px", fontWeight: 700,
    border: "1px solid #c8c4bc", borderRadius: "2px",
    padding: "0 3px", lineHeight: "13px", margin: "1px", background: "#fff",
  };
  return (
    <span>
      {String(grade).split(",").map((g, i) => (
        <span key={i} style={chipStyle}>{g.trim()}</span>
      ))}
    </span>
  );
}

// ── SHARED STYLE TOKENS ───────────────────────────────────────────
const thStyle = {
  background: "#f0ede8", fontWeight: 700,
  border: "1px solid #1a1814",
  padding: "2px 4px", textAlign: "center",
  fontSize: "8.5px", whiteSpace: "nowrap",
};
const tdBase = {
  border: "1px solid #c8c4bc", padding: "2px 3px",
  textAlign: "center", verticalAlign: "middle", fontSize: "9px",
};
const tdLbl    = { ...tdBase, background: "#f5f3ef", fontWeight: 600, textAlign: "left" };
const tdAlt    = { ...tdBase, background: "#faf9f7" };
const tdLblAlt = { ...tdLbl,  background: "#faf9f7" };

function hdrLblTd(extra = {}) {
  return {
    border: "1px solid #1a1814", padding: "2px 5px", verticalAlign: "middle",
    background: "#f0ede8", fontWeight: 700, fontSize: "8px",
    textTransform: "uppercase", letterSpacing: "0.06em", color: "#4a4640",
    ...extra,
  };
}

// ── SHARED PAGE COMPONENTS ────────────────────────────────────────
function DocHeader({ page, total, data }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", border: "2px solid #1a1814", marginBottom: "5px" }}>
      <tbody>
        <tr>
          <td rowSpan={3} style={hdrLblTd({ width: "12%", textAlign: "center", fontSize: "10px" })}>
            DATA SHEET
          </td>
          <td style={hdrLblTd({ width: "18%" })}>COMPACT NO.</td>
          <td style={hdrLblTd({ width: "25%" })}>วันที่ออกเอกสาร</td>
          <td style={{ border: "1px solid #1a1814", padding: "2px 5px", verticalAlign: "middle", fontWeight: 500, width: "20%", fontSize: "10px" }}>
            {getToday()}
          </td>
        </tr>
        <tr>
          <td rowSpan={2} style={{ border: "1px solid #1a1814", padding: "2px 5px", verticalAlign: "middle", fontFamily: "'IBM Plex Mono', monospace", fontSize: "28px", fontWeight: 900, textAlign: "center", color: "#0f5c62", background: "#e8f3f4" }}>
            {data.info.partno}
          </td>
          <td style={hdrLblTd()}>วันที่แก้ไข</td>
          <td style={{ border: "1px solid #1a1814", padding: "2px 5px", verticalAlign: "middle", fontWeight: 500, fontSize: "10px" }}>
            REV. 000
          </td>
        </tr>
        <tr>
          <td style={hdrLblTd()}>หน้าที่</td>
          <td style={{ border: "1px solid #1a1814", padding: "2px 5px", verticalAlign: "middle", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, fontSize: "11px" }}>
            {page} / {total}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function DocFooter({ page, total, data }) {
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", borderTop: "1px solid #c8c4bc", paddingTop: "6px", marginTop: "8px" }}>
        {["ผู้จัดทำ", "ผู้ตรวจสอบ", "ผู้อนุมัติ"].map((s) => (
          <div key={s}>
            <span style={{ display: "block", fontWeight: 600, fontSize: "9px", color: "#4a4640", marginBottom: "8px" }}>{s}</span>
            <div style={{ borderBottom: "1px solid #c8c4bc", height: "32px" }} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "8px", color: "#a09c96", fontFamily: "'IBM Plex Mono', monospace", marginTop: "6px", paddingTop: "4px", borderTop: "1px solid #e0ddd8" }}>
        <span>CPI Manufacturing · Brake Friction Division</span>
        <span>PART NO. {data.info.partno} · {data.info.press_mold} / {data.info.hotpress_mold}</span>
        <span>Page {page} of {total}</span>
      </div>
    </>
  );
}

function SecBar({ children, style }) {
  return (
    <div style={{ background: "#0f5c62", color: "#fff", padding: "2px 6px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.03em", marginBottom: "3px", marginTop: "6px", ...style }}>
      {children}
    </div>
  );
}

function NoteBar({ children }) {
  return (
    <div style={{ background: "#fffbeb", borderLeft: "3px solid #f59e0b", padding: "2px 6px", fontSize: "9px", color: "#6b6762", marginBottom: "4px", fontStyle: "italic" }}>
      {children}
    </div>
  );
}

// ── PAGE CONTENT COMPONENTS ───────────────────────────────────────
function Page1Content({ data }) {
  const d = data;
  const spec1 = [
    ["ความหนา STD.", `${d.info.thickness} mm.`],
    ["ความหนาที่ต้องการ.", `${d.info.thicknessplus} mm.`],
    ["พื้นที่ชิ้นงาน", `${d.info.area} cm²`],
    ["จำนวนชิ้นงานพิมพ์เย็น/พิมพ์", `${d.info.press_active_cavity} ชิ้น`],
    ["แม่พิมพ์เย็น No.", d.info.press_mold],
  ];
  const spec2 = [
    ["จำนวนชิ้นงาน / พิมพ์ร้อน", `${d.info.hotpress_active_cavity} ชิ้น`],
    ["แม่พิมพ์ร้อน No.", d.info.hotpress_mold],
  ];
  const specTable = (rows) => (
    <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #c8c4bc", fontSize: "10px" }}>
      <tbody>
        {rows.map(([l, v]) => (
          <tr key={l}>
            <td style={{ padding: "2px 5px", borderBottom: "1px solid #c8c4bc", background: "#f5f3ef", fontWeight: 600, color: "#5a5652", width: "65%" }}>{l}</td>
            <td style={{ padding: "2px 5px", borderBottom: "1px solid #c8c4bc", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, color: "#0f5c62" }}>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  const cavities = d.info.press_active_cavity;
  return (
    <>
      <DocHeader page={1} total={2} data={data} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "5px" }}>
        {specTable(spec1)}{specTable(spec2)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "8px", alignItems: "start" }}>
        <div>
          <SecBar style={{ marginTop: 0 }}>ข้อกำหนดพิมพ์เย็น</SecBar>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "9px", marginBottom: "3px" }}>
            <thead><tr><th style={thStyle}>เกรด (CPI)</th><th style={thStyle}>น้ำหนัก/ชิ้น (g)</th></tr></thead>
            <tbody>
              {d.formulations.map((f, i) => (
                <tr key={f.formulation}>
                  <td style={i % 2 === 1 ? tdLblAlt : tdLbl}><GradeChips grade={f.grade} /></td>
                  <td style={i % 2 === 1 ? tdAlt : tdBase}><Badge val={f.weight} type="wt" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <SecBar style={{ marginTop: 0 }}>ข้อกำหนดพิมพ์ร้อน (อุณหภูมิ °C)</SecBar>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "9px", marginBottom: "3px" }}>
            <thead><tr><th style={thStyle}>เกรด (CPI)</th><th style={thStyle}>อุณหภูมิบน (°C)</th><th style={thStyle}>อุณหภูมิล่าง (°C)</th></tr></thead>
            <tbody>
              {d.temps.map((t, i) => (
                <tr key={t.formulation}>
                  <td style={i % 2 === 1 ? tdLblAlt : tdLbl}><GradeChips grade={t.grade} /></td>
                  <td style={i % 2 === 1 ? tdAlt : tdBase}><Badge val={t.temp_above} type="temp" /></td>
                  <td style={i % 2 === 1 ? tdAlt : tdBase}><Badge val={t.temp_bellow} type="temp" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <SecBar>ตารางแรงดัน (PSI) : พิมพ์เย็น</SecBar>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "9px", marginBottom: "3px" }}>
        <thead>
          <tr>
            <th style={thStyle}>เครื่องจักร</th>
            {Array.from({ length: cavities }, (_, i) => <th key={i} style={thStyle}>{i + 1} ชิ้น</th>)}
          </tr>
        </thead>
        <tbody>
          {d.machinePress.map((m, i) => (
            <tr key={m.machine}>
              <td style={i % 2 === 1 ? tdLblAlt : tdLbl}>{m.machine}</td>
              {Array.from({ length: cavities }, (_, j) => (
                <td key={j} style={i % 2 === 1 ? tdAlt : tdBase}>
                  {(j + 1) === m.cavities ? <Badge val={m.pressure} type="psi" /> : <span style={{ color: "#a09c96" }}>—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <NoteBar>
        <strong style={{ color: "#92400e", fontStyle: "normal" }}>หมายเหตุ :</strong> พิมพ์เย็นใช้แรงอัด/พื้นที่ชิ้นงาน <strong style={{ color: "#92400e", fontStyle: "normal" }}>120 kg/cm²</strong>
      </NoteBar>
      <DocFooter page={1} total={2} data={data} />
    </>
  );
}

function Page2Content({ data }) {
  const d = data;
  const pressureLevels = [...new Set(d.machineHot.map((m) => m.pressure))].sort((a, b) => b - a);
  return (
    <>
      <DocHeader page={2} total={2} data={data} />
      <SecBar style={{ marginTop: 0 }}>ตารางแรงดัน (PSI) : พิมพ์ร้อน</SecBar>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "9px", marginBottom: "3px" }}>
        <thead>
          <tr>
            <th style={thStyle}>เครื่องจักร</th>
            {pressureLevels.map((p) => (
              <th key={p} style={thStyle}>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "8.5px", fontWeight: 700 }}>{p} PSI</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.machineHot.map((m, i) => (
            <tr key={m.machine}>
              <td style={i % 2 === 1 ? tdLblAlt : tdLbl}>{m.machine}</td>
              {pressureLevels.map((p) => (
                <td key={p} style={i % 2 === 1 ? tdAlt : tdBase}>
                  {p === m.pressure ? <Badge val={m.cavities} type="psi" /> : <span style={{ color: "#a09c96" }}>—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <NoteBar>
        <strong style={{ color: "#92400e", fontStyle: "normal" }}>หมายเหตุ :</strong> พิมพ์ร้อนใช้แรงอัด/พื้นที่ชิ้นงาน <strong style={{ color: "#92400e", fontStyle: "normal" }}>300 kg/cm²</strong>
      </NoteBar>
      <DocFooter page={2} total={2} data={data} />
    </>
  );
}

// ── A4 SCREEN WRAPPER ─────────────────────────────────────────────
function A4Page({ children }) {
  return (
    <div style={{
      width: "210mm", minHeight: "297mm",
      background: "#fff", padding: "7mm 9mm 10mm",
      fontFamily: "'Sarabun', Arial, sans-serif",
      fontSize: "9pt", color: "#1a1814", lineHeight: 1.3,
      boxSizing: "border-box",
    }}>
      {children}
    </div>
  );
}

// ── LOADING SKELETON ──────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <div style={{
      width: "210mm", minHeight: "297mm",
      background: "#fff", padding: "7mm 9mm 10mm",
      boxSizing: "border-box",
    }}>
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          height: i === 0 ? "48px" : "24px",
          background: "linear-gradient(90deg, #f0ede8 25%, #e4e2de 50%, #f0ede8 75%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.4s infinite",
          borderRadius: "3px",
          marginBottom: "10px",
          width: i % 2 === 0 ? "100%" : "70%",
        }} />
      ))}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

// ── PRINT HANDLER ─────────────────────────────────────────────────
// รับ data เป็น argument แทนการอ่านจาก global DATA
function buildPrintHTML(data) {
  const today = new Date().toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit", year: "numeric" });

  function badgeHTML(val, type) {
    if (!val || val === "null" || val === "-") return `<span style="color:#a09c96">—</span>`;
    const styles = {
      wt:   "background:#e8f3f4;color:#0f5c62;border:1px solid #99cdd1",
      psi:  "background:#fef3c7;color:#92400e;border:1px solid #fcd34d",
      temp: "background:#dcfce7;color:#166534;border:1px solid #86efac",
    };
    const s = styles[type] || styles.wt;
    const bs = `display:inline-block;font-family:'IBM Plex Mono',monospace;font-weight:700;font-size:9px;border-radius:2px;padding:0 3px;line-height:14px;${s}`;
    const parts = String(val).split(",");
    if (parts.length > 1) return parts.map(v => `<span style="${bs}">${v.trim()}</span>`).join("<br/>");
    return `<span style="${bs}">${val}</span>`;
  }

  function gradeChipsHTML(grade) {
    if (!grade) return `<span style="color:#a09c96">—</span>`;
    const cs = "display:inline-block;font-family:'IBM Plex Mono',monospace;font-size:8.5px;font-weight:700;border:1px solid #c8c4bc;border-radius:2px;padding:0 3px;line-height:13px;margin:1px;background:#fff";
    return String(grade).split(",").map(g => `<span style="${cs}">${g.trim()}</span>`).join(" ");
  }

  const ths  = "background:#f0ede8;font-weight:700;border:1px solid #1a1814;padding:2px 4px;text-align:center;font-size:8.5px;white-space:nowrap";
  const tdb  = "border:1px solid #c8c4bc;padding:2px 3px;text-align:center;vertical-align:middle;font-size:9px";
  const tdl  = `${tdb};background:#f5f3ef;font-weight:600;text-align:left`;
  const tdba = `${tdb};background:#faf9f7`;
  const tdla = `${tdl};background:#faf9f7`;
  const rowTd = (i) => i % 2 === 1 ? [tdla, tdba] : [tdl, tdb];

  function headerHTML(page, total) {
    return `
    <table style="width:100%;border-collapse:collapse;border:2px solid #1a1814;margin-bottom:5px">
      <tbody>
        <tr>
          <td rowspan="3" style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;width:12%;text-align:center;background:#f0ede8;font-weight:700;font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#4a4640">DATA SHEET</td>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;width:18%;background:#f0ede8;font-weight:700;font-size:8px;text-transform:uppercase;letter-spacing:.06em;color:#4a4640">COMPACT NO.</td>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;width:25%;background:#f0ede8;font-weight:700;font-size:8px;text-transform:uppercase;letter-spacing:.06em;color:#4a4640">วันที่ออกเอกสาร</td>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;font-weight:500;width:20%;font-size:10px">${today}</td>
        </tr>
        <tr>
          <td rowspan="2" style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;font-family:'IBM Plex Mono',monospace;font-size:28px;font-weight:900;text-align:center;color:#0f5c62;background:#e8f3f4">${data.info.partno}</td>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;background:#f0ede8;font-weight:700;font-size:8px;text-transform:uppercase;letter-spacing:.06em;color:#4a4640">วันที่แก้ไข</td>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;font-weight:500;font-size:10px">REV. 000</td>
        </tr>
        <tr>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;background:#f0ede8;font-weight:700;font-size:8px;text-transform:uppercase;letter-spacing:.06em;color:#4a4640">หน้าที่</td>
          <td style="border:1px solid #1a1814;padding:2px 5px;vertical-align:middle;font-family:'IBM Plex Mono',monospace;font-weight:700;font-size:11px">${page} / ${total}</td>
        </tr>
      </tbody>
    </table>`;
  }

  function footerHTML(page, total) {
    return `
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;border-top:1px solid #c8c4bc;padding-top:6px;margin-top:8px">
      ${["ผู้จัดทำ","ผู้ตรวจสอบ","ผู้อนุมัติ"].map(s=>`
        <div>
          <span style="display:block;font-weight:600;font-size:9px;color:#4a4640;margin-bottom:8px">${s}</span>
          <div style="border-bottom:1px solid #c8c4bc;height:32px"></div>
        </div>`).join("")}
    </div>
    <div style="display:flex;justify-content:space-between;font-size:8px;color:#a09c96;font-family:'IBM Plex Mono',monospace;margin-top:6px;padding-top:4px;border-top:1px solid #e0ddd8">
      <span>CPI Manufacturing · Brake Friction Division</span>
      <span>PART NO. ${data.info.partno} · ${data.info.press_mold} / ${data.info.hotpress_mold}</span>
      <span>Page ${page} of ${total}</span>
    </div>`;
  }

  const secBar = (text, mt = "6px") =>
    `<div style="background:#0f5c62;color:#fff;padding:2px 6px;font-size:10px;font-weight:700;letter-spacing:.03em;margin-bottom:3px;margin-top:${mt}">${text}</div>`;

  const noteBar = (text) =>
    `<div style="background:#fffbeb;border-left:3px solid #f59e0b;padding:2px 6px;font-size:9px;color:#6b6762;margin-bottom:4px;font-style:italic">${text}</div>`;

  const specTableHTML = (rows) => `
    <table style="width:100%;border-collapse:collapse;border:1px solid #c8c4bc;font-size:10px">
      <tbody>${rows.map(([l,v])=>`<tr>
        <td style="padding:2px 5px;border-bottom:1px solid #c8c4bc;background:#f5f3ef;font-weight:600;color:#5a5652;width:65%">${l}</td>
        <td style="padding:2px 5px;border-bottom:1px solid #c8c4bc;font-family:'IBM Plex Mono',monospace;font-weight:700;color:#0f5c62">${v}</td>
      </tr>`).join("")}</tbody>
    </table>`;

  const cavities = data.info.press_active_cavity;

  const page1 = `
    ${headerHTML(1, 2)}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:5px">
      ${specTableHTML([
        ["ความหนา STD.", `${data.info.thickness} mm.`],
        ["พื้นที่ชิ้นงาน", `${data.info.area} cm²`],
        [`จำนวนชิ้นงานพิมพ์เย็น/พิมพ์`, `${data.info.press_active_cavity} ชิ้น`],
        ["แม่พิมพ์เย็น No.", data.info.press_mold],
      ])}
      ${specTableHTML([
        [`จำนวนชิ้นงาน / พิมพ์ร้อน`, `${data.info.hotpress_active_cavity} ชิ้น`],
        ["แม่พิมพ์ร้อน No.", data.info.hotpress_mold],
      ])}
    </div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;align-items:start">
      <div>
        ${secBar("ข้อกำหนดพิมพ์เย็น","0")}
        <table style="width:100%;border-collapse:collapse;font-size:9px;margin-bottom:3px">
          <thead><tr><th style="${ths}">เกรด (CPI)</th><th style="${ths}">น้ำหนัก/ชิ้น (g)</th></tr></thead>
          <tbody>${data.formulations.map((f,i)=>{
            const [tl,tb] = rowTd(i);
            return `<tr><td style="${tl}">${gradeChipsHTML(f.grade)}</td><td style="${tb}">${badgeHTML(f.weight,"wt")}</td></tr>`;
          }).join("")}</tbody>
        </table>
      </div>
      <div>
        ${secBar("ข้อกำหนดพิมพ์ร้อน (อุณหภูมิ °C)","0")}
        <table style="width:100%;border-collapse:collapse;font-size:9px;margin-bottom:3px">
          <thead><tr><th style="${ths}">เกรด (CPI)</th><th style="${ths}">อุณหภูมิบน (°C)</th><th style="${ths}">อุณหภูมิล่าง (°C)</th></tr></thead>
          <tbody>${data.temps.map((t,i)=>{
            const [tl,tb] = rowTd(i);
            return `<tr><td style="${tl}">${gradeChipsHTML(t.grade)}</td><td style="${tb}">${badgeHTML(t.temp_above,"temp")}</td><td style="${tb}">${badgeHTML(t.temp_bellow,"temp")}</td></tr>`;
          }).join("")}</tbody>
        </table>
      </div>
    </div>
    ${secBar("ตารางแรงดัน (PSI) : พิมพ์เย็น")}
    <table style="width:100%;border-collapse:collapse;font-size:9px;margin-bottom:3px">
      <thead><tr>
        <th style="${ths}">เครื่องจักร</th>
        ${Array.from({length:cavities},(_,i)=>`<th style="${ths}">${i+1} ชิ้น</th>`).join("")}
      </tr></thead>
      <tbody>${data.machinePress.map((m,i)=>{
        const [tl,tb] = rowTd(i);
        return `<tr><td style="${tl}">${m.machine}</td>${Array.from({length:cavities},(_,j)=>`<td style="${tb}">${(j+1)===m.cavities?badgeHTML(m.pressure,"psi"):'<span style="color:#a09c96">—</span>'}</td>`).join("")}</tr>`;
      }).join("")}</tbody>
    </table>
    ${noteBar('<strong style="color:#92400e;font-style:normal">หมายเหตุ :</strong> พิมพ์เย็นใช้แรงอัด/พื้นที่ชิ้นงาน <strong style="color:#92400e;font-style:normal">120 kg/cm²</strong>')}
    ${footerHTML(1, 2)}`;

  const pressureLevels = [...new Set(data.machineHot.map(m => m.pressure))].sort((a,b) => b-a);
  const page2 = `
    ${headerHTML(2, 2)}
    ${secBar("ตารางแรงดัน (PSI) : พิมพ์ร้อน","0")}
    <table style="width:100%;border-collapse:collapse;font-size:9px;margin-bottom:3px">
      <thead><tr>
        <th style="${ths}">เครื่องจักร</th>
        ${pressureLevels.map(p=>`<th style="${ths}"><span style="font-family:'IBM Plex Mono',monospace;font-size:8.5px;font-weight:700">${p} PSI</span></th>`).join("")}
      </tr></thead>
      <tbody>${data.machineHot.map((m,i)=>{
        const [tl,tb] = rowTd(i);
        return `<tr><td style="${tl}">${m.machine}</td>${pressureLevels.map(p=>`<td style="${tb}">${p===m.pressure?badgeHTML(m.cavities,"psi"):'<span style="color:#a09c96">—</span>'}</td>`).join("")}</tr>`;
      }).join("")}</tbody>
    </table>
    ${noteBar('<strong style="color:#92400e;font-style:normal">หมายเหตุ :</strong> พิมพ์ร้อนใช้แรงอัด/พื้นที่ชิ้นงาน <strong style="color:#92400e;font-style:normal">300 kg/cm²</strong>')}
    ${footerHTML(2, 2)}`;

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8"/>
  <title>Brake DataSheet — PART NO. ${data.info.partno}</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #fff; font-family: 'Sarabun', Arial, sans-serif; }
    @page { size: A4 portrait; margin: 0; }
    .page-wrap {
      width: 210mm; height: 297mm;
      padding: 7mm 9mm 10mm;
      font-size: 9pt; color: #1a1814; line-height: 1.3;
      background: #fff; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page-wrap:last-child { page-break-after: avoid; break-after: avoid; }
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  </style>
</head>
<body>
  <div class="page-wrap">${page1}</div>
  <div class="page-wrap">${page2}</div>
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() { window.print(); }, 800);
    });
  </script>
</body>
</html>`;
}

// ── MAP API RESPONSE → DATA STRUCTURE ────────────────────────────
function mapApiToData(apiData) {
  // apiData.info → array จาก resultGetpartnoMoldWeightThickness
  // ดึง row แรก (ข้อมูล part)
  const infoRow = Array.isArray(apiData.info) ? apiData.info[0] : apiData.info;

  return {
    info: {
      partno:                 infoRow.partno        ?? "",
      press_mold:             infoRow.press_mold    ?? "",
      hotpress_mold:          infoRow.hotpress_mold ?? "",
      area:                   infoRow.area          ?? "0",
      thickness:              infoRow.thickness     ?? "0",
      thicknessplus:              (parseFloat(infoRow.thickness) + 0.5)    ?? "0",
      press_active_cavity:    Number(infoRow.press_active_cavity)   || 0,
      hotpress_active_cavity: Number(infoRow.hotpress_active_cavity) || 0,
    },
    // ── formulations ──────────────────────────────────────────────
    // API: resultGetpartnoMoldWeightThicknessformulation
    // คาด field: formulation, grade, weight
    formulations: (apiData.formulations ?? []).map((f) => ({
      formulation: f.formulation ?? "",
      grade:       f.grade       ?? "",
      weight:      f.weight      ?? "-",
    })),
    // ── machinePress ──────────────────────────────────────────────
    // API: resultPartnomachinePress
    // คาด field: machine, pressure, cavities
    machinePress: (apiData.machinePress ?? []).map((m) => ({
      machine:  m.machine  ?? "",
      pressure: m.pressure_per_mold ?? "-",
      cavities: Number(m.Hole_Active_Quantity) || 0,
    })),
    // ── machineHot ────────────────────────────────────────────────
    // API: resultPartnomachineHotpress
    // คาด field: machine, pressure, cavities
    machineHot: (apiData.machineHot ?? []).map((m) => ({
      machine:  m.machine_code  ?? "",
      pressure: m.pressure_per_mold ?? "-",
      cavities: Number(m.Hole_Active_Quantity) || 0,
    })),
    // ── temps ─────────────────────────────────────────────────────
    // API: resultGetpartnoMoldWeightThicknessformulationTemp
    // คาด field: formulation, grade, temp_above, temp_bellow
    temps: (apiData.temps ?? []).map((t) => ({
      formulation: t.formulation ?? "",
      grade:       t.grade       ?? "",
      temp_above:  t.temp_above  ?? "-",
      temp_bellow: t.temp_bellow ?? "-",
    })),
  };
}

// ── ROOT COMPONENT ────────────────────────────────────────────────
export default function BrakeDataSheet() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const { partno, press_mold, hotpress_mold, thickness } = useParams();
  useEffect(() => {
    // inject Google Fonts
    const fontLink = document.createElement("link");
    fontLink.rel  = "stylesheet";
    fontLink.href = "https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap";
    document.head.appendChild(fontLink);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const res = await fetchdatasheet_Display({
          partno:        partno,
          press_mold:    decodeURIComponent(press_mold),
          hotpress_mold: decodeURIComponent(hotpress_mold),
          thickness:     thickness,
        });

        // res.data ตรงกับ structure ที่ API ส่งกลับมา
        const mapped = mapApiToData(res.data);
        setData(mapped);
      } catch (err) {
        console.error(err);
        message.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handlePrint = () => {
    if (!data) return;
    const fullHTML = buildPrintHTML(data);
    const win = window.open("", "_blank", "width=900,height=700");
    if (win) {
      win.document.write(fullHTML);
      win.document.close();
    }
  };

  return (
    <div style={{ background: "#eceae5", minHeight: "100vh", fontFamily: "'Sarabun', Arial, sans-serif" }}>

      {/* Toolbar */}
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 300,
        background: "#1a1814", color: "#e4e2de",
        padding: "8px 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between",
        fontFamily: "'IBM Plex Mono', monospace", height: "44px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="13" stroke="#4f98a3" strokeWidth="2"/>
            <circle cx="16" cy="16" r="4.5" stroke="#4f98a3" strokeWidth="2"/>
            <line x1="16" y1="3"  x2="16" y2="8"  stroke="#4f98a3" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="16" y1="24" x2="16" y2="29" stroke="#4f98a3" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="3"  y1="16" x2="8"  y2="16" stroke="#4f98a3" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="24" y1="16" x2="29" y2="16" stroke="#4f98a3" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          <span style={{ fontWeight: 700, color: "#fff", fontSize: "13px" }}>Brake DataSheet</span>
          <span style={{ color: "#6b9096", fontSize: "10px" }}>CPI · A4 Printable · 2 Pages</span>
        </div>
        <button
          onClick={handlePrint}
          disabled={loading || !data}
          style={{
            background: loading || !data ? "#2a4a4e" : "#0f5c62",
            color: loading || !data ? "#6b9096" : "#fff",
            border: "none", padding: "6px 14px", borderRadius: "3px",
            cursor: loading || !data ? "not-allowed" : "pointer",
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", fontWeight: 600,
            display: "flex", alignItems: "center", gap: "6px",
            transition: "background 0.2s",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 6 2 18 2 18 9"/>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
            <rect x="6" y="14" width="12" height="8"/>
          </svg>
          {loading ? "Loading..." : "Print / Save PDF"}
        </button>
      </div>

      {/* Screen preview */}
      <div style={{
        paddingTop: "60px", paddingBottom: "48px",
        paddingLeft: "20px", paddingRight: "20px",
        display: "flex", flexDirection: "column",
        alignItems: "center", gap: "24px",
      }}>
        {[
          ["PAGE 1 OF 2", loading || !data ? <LoadingSkeleton /> : <Page1Content data={data} />],
          ["PAGE 2 OF 2", loading || !data ? <LoadingSkeleton /> : <Page2Content data={data} />],
        ].map(([label, content]) => (
          <React.Fragment key={label}>
            <div style={{
              alignSelf: "flex-start", background: "#1a1814", color: "#e4e2de",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "10px",
              padding: "2px 8px", borderRadius: "2px", marginBottom: "-18px",
            }}>
              {label}
            </div>
            <div style={{ boxShadow: "0 4px 24px rgba(0,0,0,.12), 0 1px 4px rgba(0,0,0,.07)", borderRadius: "2px" }}>
              <A4Page>{content}</A4Page>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}