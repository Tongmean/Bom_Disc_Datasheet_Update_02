import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { fetchstdbox } from "../../Ultility/Displayapi";
import { postStdbox } from "../../Ultility/Stdboxapi";

const normalize = (val) => String(val ?? "").trim().toUpperCase();

export default function StdBoxExcelImport() {
  const navigate = useNavigate();
  const nextIdRef = useRef(1);
  const makeId = (prefix) => `${prefix}-${Date.now()}-${nextIdRef.current++}`;

  const [existingRows, setExistingRows] = useState([]);
  const [loadingCodes, setLoadingCodes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [fileName, setFileName] = useState("");
  const [boxRows, setBoxRows] = useState([]);
  const [boxCodeRows, setBoxCodeRows] = useState([]);
  const [showJson, setShowJson] = useState(false);
  const [alert, setAlert] = useState(null);

  // 1. Fetch existing partNo / code from backend
  const loadExistingData = async () => {
    setLoadingCodes(true);
    setAlert(null);
    try {
      const res = await fetchstdbox();
      console.log("Fetched stdbox data:", res);
      const list =
        res?.resultPartnocode ||
        res?.data?.resultPartnocode ||
        [];
      setExistingRows(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch stdbox:", err);
      setAlert({
        type: "danger",
        text: "Failed to load existing Part No / Code list from backend.",
      });
    } finally {
      setLoadingCodes(false);
    }
  };

  useEffect(() => {
    loadExistingData();
  }, []);

  // Build fast lookup Sets from backend response (supports objects or "partNo - code" strings)
  const { existingPartNos, existingPartNoCodes } = useMemo(() => {
    const partSet = new Set();
    const pairSet = new Set();

    existingRows.forEach((item) => {
      if (typeof item === "string") {
        const sepIdx = item.lastIndexOf(" - ");
        if (sepIdx !== -1) {
          const p = normalize(item.slice(0, sepIdx));
          const c = normalize(item.slice(sepIdx + 3));
          if (p) partSet.add(p);
          if (p && c) pairSet.add(`${p} - ${c}`);
        } else {
          const p = normalize(item);
          if (p) partSet.add(p);
        }
      } else if (item && typeof item === "object") {
        const p = normalize(item.partNo ?? item.partno ?? item.part_no);
        const c = normalize(item.code);
        if (p) partSet.add(p);
        if (p && c) pairSet.add(`${p} - ${c}`);
      }
    });

    return { existingPartNos: partSet, existingPartNoCodes: pairSet };
  }, [existingRows]);

  // 2. Download Excel Template (2 sheets: box, box_code)
  const handleDownloadTemplate = () => {
    const wb = XLSX.utils.book_new();

    const wsBox = XLSX.utils.json_to_sheet([
      { partno: "IZ009", weight: "1.2", status: "Wait" },
    ]);
    const wsBoxCode = XLSX.utils.json_to_sheet([
      { partno: "IZ009", code: "EDR", size: "L", quantity: "10" },
    ]);

    XLSX.utils.book_append_sheet(wb, wsBox, "box");
    XLSX.utils.book_append_sheet(wb, wsBoxCode, "box_code");
    XLSX.writeFile(wb, "box-template-input.xlsx");
  };

  // 3. Parse Uploaded Excel File
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setAlert(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        const boxSheet = workbook.Sheets["box"];
        const boxCodeSheet = workbook.Sheets["box_code"];

        if (!boxSheet || !boxCodeSheet) {
          setBoxRows([]);
          setBoxCodeRows([]);
          setAlert({
            type: "danger",
            text: 'Excel file must contain both sheets named "box" and "box_code".',
          });
          return;
        }

        const rawBox = XLSX.utils.sheet_to_json(boxSheet, { defval: "" });
        const rawBoxCode = XLSX.utils.sheet_to_json(boxCodeSheet, { defval: "" });

        setBoxRows(
          rawBox.map((r, idx) => ({
            _id: makeId("box"),
            _row: idx + 2,
            partno: String(r.partno ?? r.partNo ?? r.part_no ?? "").trim(),
            weight: String(r.weight ?? "").trim(),
            status: String(r.status ?? "Wait").trim(),
          }))
        );

        setBoxCodeRows(
          rawBoxCode.map((r, idx) => ({
            _id: makeId("code"),
            _row: idx + 2,
            partno: String(r.partno ?? r.partNo ?? r.part_no ?? "").trim(),
            code: String(r.code ?? "").trim(),
            size: String(r.size ?? "").trim(),
            quantity: String(r.quantity ?? r.qunatity ?? "").trim(),
          }))
        );
      } catch (err) {
        console.error("Excel parse error:", err);
        setAlert({
          type: "danger",
          text: "Could not read the Excel file. Please check the format.",
        });
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  // --- Inline Edit / Add / Delete Handlers for `box` ---
  const handleBoxChange = (id, field, value) => {
    setBoxRows((prev) =>
      prev.map((row) => (row._id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleAddBoxRow = () => {
    setBoxRows((prev) => [
      ...prev,
      {
        _id: makeId("box"),
        _row: prev.length + 2,
        partno: "",
        weight: "",
        status: "Wait",
      },
    ]);
  };

  const handleDeleteBoxRow = (id) => {
    setBoxRows((prev) => prev.filter((row) => row._id !== id));
  };

  // --- Inline Edit / Add / Delete Handlers for `box_code` ---
  const handleBoxCodeChange = (id, field, value) => {
    setBoxCodeRows((prev) =>
      prev.map((row) => (row._id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleAddBoxCodeRow = () => {
    setBoxCodeRows((prev) => [
      ...prev,
      {
        _id: makeId("code"),
        _row: prev.length + 2,
        partno: "",
        code: "",
        size: "",
        quantity: "",
      },
    ]);
  };

  const handleDeleteBoxCodeRow = (id) => {
    setBoxCodeRows((prev) => prev.filter((row) => row._id !== id));
  };

  // 4. Validate `box` sheet (check partno; flags ALL rows involved in an in-file duplicate)
  const validatedBox = useMemo(() => {
    const counts = new Map();
    boxRows.forEach((row) => {
      const key = normalize(row.partno);
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    });

    return boxRows.map((row, idx) => {
      const key = normalize(row.partno);
      const isMissing = !key;
      const isDbDup = !isMissing && existingPartNos.has(key);
      const isFileDup = !isMissing && counts.get(key) > 1;

      let statusLabel = "OK";
      if (isMissing) statusLabel = "Missing partno";
      else if (isDbDup) statusLabel = "Duplicate (DB)";
      else if (isFileDup) statusLabel = "Duplicate (Excel)";

      return {
        ...row,
        displayRow: idx + 1,
        isDuplicate: isDbDup || isFileDup,
        isInvalid: isMissing || isDbDup || isFileDup,
        statusLabel,
      };
    });
  }, [boxRows, existingPartNos]);

  // Valid `box` keys for orphan check in `box_code`
  const boxPartNoSet = useMemo(() => {
    const set = new Set();
    boxRows.forEach((row) => {
      const key = normalize(row.partno);
      if (key) set.add(key);
    });
    return set;
  }, [boxRows]);

  // 5. Validate `box_code` sheet (check concat partno - code + orphan box check)
  const validatedBoxCode = useMemo(() => {
    const counts = new Map();
    boxCodeRows.forEach((row) => {
      const p = normalize(row.partno);
      const c = normalize(row.code);
      if (p && c) {
        const key = `${p} - ${c}`;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });

    return boxCodeRows.map((row, idx) => {
      const p = normalize(row.partno);
      const c = normalize(row.code);
      const concatKey = p && c ? `${p} - ${c}` : "";
      const isMissing = !p || !c;
      const isDbDup = !isMissing && existingPartNoCodes.has(concatKey);
      const isFileDup = !isMissing && counts.get(concatKey) > 1;
      const isOrphan = !isMissing && !boxPartNoSet.has(p);

      let statusLabel = "OK";
      if (isMissing) statusLabel = "Missing partno/code";
      else if (isDbDup) statusLabel = "Duplicate (DB)";
      else if (isFileDup) statusLabel = "Duplicate (Excel)";
      else if (isOrphan) statusLabel = "No matching box";

      return {
        ...row,
        displayRow: idx + 1,
        concatKey: concatKey || "-",
        isDuplicate: isDbDup || isFileDup,
        isOrphan,
        isInvalid: isMissing || isDbDup || isFileDup || isOrphan,
        statusLabel,
      };
    });
  }, [boxCodeRows, existingPartNoCodes, boxPartNoSet]);

  // 6. Build clean backend payload (EXCLUDING any duplicate/invalid/orphan rows)
  const payload = useMemo(() => {
    const validHeaders = validatedBox.filter((r) => !r.isInvalid);
    const validDetails = validatedBoxCode.filter((r) => !r.isInvalid);

    return validHeaders.map((h) => {
      const hKey = normalize(h.partno);
      const details = validDetails
        .filter((d) => normalize(d.partno) === hKey)
        .map((d) => ({
          code: d.code.trim(),
          size: d.size.trim(),
          quantity: d.quantity.trim(),
        }));

      return {
        header: {
          part_no: h.partno.trim(),
          weight: h.weight.trim(),
          status: h.status.trim() || "active",
        },
        detail: details,
      };
    });
  }, [validatedBox, validatedBoxCode]);

  const boxDupCount = validatedBox.filter((r) => r.isDuplicate).length;
  const codeDupCount = validatedBoxCode.filter((r) => r.isDuplicate).length;
  const boxInvalidCount = validatedBox.filter((r) => r.isInvalid).length;
  const codeInvalidCount = validatedBoxCode.filter((r) => r.isInvalid).length;
  const hasBlockingErrors = boxInvalidCount > 0 || codeInvalidCount > 0;

  // 7. Submit handler wired to postStdbox
  const handleSubmit = async () => {
    if (hasBlockingErrors) {
      setAlert({
        type: "warning",
        text: `Cannot send to backend: found ${boxInvalidCount} invalid/duplicate row(s) in "box" and ${codeInvalidCount} invalid/duplicate/unmatched row(s) in "box_code". Please fix or delete the highlighted rows first.`,
      });
      return;
    }

    if (payload.length === 0) {
      setAlert({
        type: "warning",
        text: "No valid records to submit.",
      });
      return;
    }

    setSubmitting(true);
    setAlert(null);

    try {
      await postStdbox(payload);

      setBoxRows([]);
      setBoxCodeRows([]);
      setFileName("");
      await loadExistingData();

      setAlert({
        type: "success",
        text: `Successfully submitted ${payload.length} record(s).`,
      });
    } catch (err) {
      console.error("postStdbox error:", err);
      setAlert({
        type: "danger",
        text:
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to submit payload.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid py-4 bg-light min-vh-100">
      <div className="container" style={{ maxWidth: 1200 }}>
        {/* Header Card */}
        <div className="card shadow-sm border-0 rounded-3 mb-3">
          <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => navigate(-1)}
              >
                ← Back
              </button>
              <div
                className="bg-primary text-white rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: 42, height: 42, fontSize: 20 }}
              >
                📦
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Standard Box Excel Import</h5>
                <small className="text-muted">
                  Upload 2-sheet Excel (<code>box</code> &{" "}
                  <code>box_code</code>), edit inline if needed, and verify duplicates.
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={loadExistingData}
                disabled={loadingCodes}
              >
                {loadingCodes ? "Refreshing..." : "Refresh Codes"}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setShowJson((s) => !s)}
              >
                {showJson ? "Hide JSON" : "</> Show JSON"}
              </button>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={handleDownloadTemplate}
              >
                Download Template
              </button>
            </div>
          </div>
        </div>

        {/* Alert */}
        {alert && (
          <div className={`alert alert-${alert.type} py-2 mb-3`} role="alert">
            {alert.text}
          </div>
        )}

        {/* File Upload Card */}
        <div className="card shadow-sm border-0 rounded-3 mb-3">
          <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <label htmlFor="excelUpload" className="form-label fw-semibold mb-1">
                Upload Excel File (.xlsx / .xls)
              </label>
              <input
                id="excelUpload"
                type="file"
                accept=".xlsx,.xls"
                className="form-control form-control-sm"
                style={{ maxWidth: 380 }}
                onChange={handleFileUpload}
              />
              {fileName && (
                <small className="text-muted d-block mt-1">
                  Loaded: <strong>{fileName}</strong>
                </small>
              )}
            </div>

            <div className="d-flex flex-wrap gap-2">
              <span className="badge text-bg-secondary">
                DB Records: {existingRows.length}
              </span>
              <span
                className={`badge ${
                  boxDupCount > 0 ? "text-bg-danger" : "text-bg-success"
                }`}
              >
                box Duplicates: {boxDupCount}
              </span>
              <span
                className={`badge ${
                  codeDupCount > 0 ? "text-bg-danger" : "text-bg-success"
                }`}
              >
                box_code Duplicates: {codeDupCount}
              </span>
              {boxInvalidCount + codeInvalidCount - (boxDupCount + codeDupCount) > 0 && (
                <span className="badge text-bg-warning">
                  Missing / Unmatched:{" "}
                  {boxInvalidCount + codeInvalidCount - (boxDupCount + codeDupCount)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Live JSON Preview */}
        {showJson && (
          <div className="card shadow-sm border-0 rounded-3 mb-3">
            <div className="card-header bg-white fw-semibold small text-muted">
              PAYLOAD PREVIEW (Invalid / duplicate rows excluded)
            </div>
            <div className="card-body bg-dark text-light rounded-bottom">
              <pre className="mb-0 small" style={{ maxHeight: 280, overflow: "auto" }}>
                {JSON.stringify(payload, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Table 1: Editable `box` sheet */}
        <div className="card shadow-sm border-0 rounded-3 mb-3">
          <div className="card-header bg-white d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              1. Sheet: <code>box</code>{" "}
              <small className="text-muted">(Check: partno)</small>
            </span>
            <div className="d-flex align-items-center gap-2">
              <span className="badge text-bg-light border">
                {validatedBox.length} row(s)
              </span>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={handleAddBoxRow}
              >
                + Add Row
              </button>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-hover table-bordered table-sm mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 55 }} className="text-center">#</th>
                  <th>partno</th>
                  <th>weight</th>
                  <th style={{ width: 150 }}>status</th>
                  <th style={{ width: 155 }}>Check Result</th>
                  <th style={{ width: 70 }} className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {validatedBox.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-3">
                      Upload an Excel file or click <strong>+ Add Row</strong> to begin.
                    </td>
                  </tr>
                ) : (
                  validatedBox.map((r) => (
                    <tr
                      key={r._id}
                      className={r.isInvalid ? "table-danger" : ""}
                    >
                      <td className="text-center text-muted">{r.displayRow}</td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={r.partno}
                          onChange={(e) =>
                            handleBoxChange(r._id, "partno", e.target.value)
                          }
                          placeholder="e.g. IZ009"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={r.weight}
                          onChange={(e) =>
                            handleBoxChange(r._id, "weight", e.target.value)
                          }
                          placeholder="e.g. 1.2"
                        />
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={r.status}
                          onChange={(e) =>
                            handleBoxChange(r._id, "status", e.target.value)
                          }
                        >
                          <option value="Wait">Wait</option>
                          <option value="Approve">Approve</option>
                          <option value="active">active</option>
                        </select>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            r.isInvalid ? "text-bg-danger" : "text-bg-success"
                          }`}
                        >
                          {r.statusLabel}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm py-0 px-2"
                          title="Delete row"
                          onClick={() => handleDeleteBoxRow(r._id)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Editable `box_code` sheet */}
        <div className="card shadow-sm border-0 rounded-3 mb-4">
          <div className="card-header bg-white d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              2. Sheet: <code>box_code</code>{" "}
              <small className="text-muted">(Check: partno - code)</small>
            </span>
            <div className="d-flex align-items-center gap-2">
              <span className="badge text-bg-light border">
                {validatedBoxCode.length} row(s)
              </span>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={handleAddBoxCodeRow}
              >
                + Add Row
              </button>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-hover table-bordered table-sm mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 55 }} className="text-center">#</th>
                  <th>partno</th>
                  <th>code</th>
                  <th>Check Key (partno - code)</th>
                  <th>size</th>
                  <th style={{ width: 110 }}>quantity</th>
                  <th style={{ width: 155 }}>Check Result</th>
                  <th style={{ width: 70 }} className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {validatedBoxCode.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-3">
                      Upload an Excel file or click <strong>+ Add Row</strong> to begin.
                    </td>
                  </tr>
                ) : (
                  validatedBoxCode.map((r) => (
                    <tr
                      key={r._id}
                      className={
                        r.isDuplicate
                          ? "table-danger"
                          : r.isInvalid
                          ? "table-warning"
                          : ""
                      }
                    >
                      <td className="text-center text-muted">{r.displayRow}</td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={r.partno}
                          onChange={(e) =>
                            handleBoxCodeChange(r._id, "partno", e.target.value)
                          }
                          placeholder="e.g. IZ009"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={r.code}
                          onChange={(e) =>
                            handleBoxCodeChange(r._id, "code", e.target.value)
                          }
                          placeholder="e.g. EDR"
                        />
                      </td>
                      <td>
                        <code>{r.concatKey}</code>
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={r.size}
                          onChange={(e) =>
                            handleBoxCodeChange(r._id, "size", e.target.value)
                          }
                          placeholder="e.g. L"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={r.quantity}
                          onChange={(e) =>
                            handleBoxCodeChange(r._id, "quantity", e.target.value)
                          }
                          placeholder="e.g. 10"
                        />
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            r.isDuplicate
                              ? "text-bg-danger"
                              : r.isInvalid
                              ? "text-bg-warning"
                              : "text-bg-success"
                          }`}
                        >
                          {r.statusLabel}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm py-0 px-2"
                          title="Delete row"
                          onClick={() => handleDeleteBoxCodeRow(r._id)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="d-flex flex-wrap justify-content-between align-items-center">
          <div className="text-muted small">
            Total Valid Records: <strong>{payload.length}</strong> box(es)
            {hasBlockingErrors && (
              <span className="text-danger ms-2 fw-semibold">
                (Submission blocked until errors are fixed or deleted)
              </span>
            )}
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => navigate(-1)}
            >
              ← Back
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm px-3"
              onClick={handleSubmit}
              disabled={hasBlockingErrors || payload.length === 0 || submitting}
            >
              {submitting ? "Submitting..." : "Submit Payload"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}