import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchlayoutboxcode, postStdbox } from '../../Ultility/Stdboxapi';
import {
  Plus,
  Minus,
  Trash2,
  Package,
  Layers,
  Send,
  Copy,
  Check,
  Code2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';

export const fetchcheckstatus = [
  { label: 'Approve', value: 'Approve' },
  { label: 'Review', value: 'Review' },
  { label: 'Reject', value: 'Reject' },
  { label: 'Wait', value: 'Wait' },
];

// Factory helpers for clean empty state initialization
const createEmptyDetail = () => ({
  code: '',
  size: '',
  quantity: '',
});

const createEmptyBox = () => ({
  header: {
    part_no: '',
    weight: '',
    status: 'Wait',
  },
  detail: [createEmptyDetail()],
});

export default function PostStdbox({ onSubmit, onBack }) {
  const navigate = useNavigate();

  // Initial state with no default values (except read-only status: 'Wait')
  const [boxes, setBoxes] = useState([createEmptyBox()]);

  // Backend dropdown options state
  const [codeOptions, setCodeOptions] = useState([]);
  const [isLoadingCodes, setIsLoadingCodes] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // UI & submission state (JSON preview hidden by default)
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitAlert, setSubmitAlert] = useState(null); // { type: 'success' | 'danger', message: string }
  const [submittedPayload, setSubmittedPayload] = useState(null);

  // Reset form back to a single empty box
  const resetForm = () => {
    setBoxes([createEmptyBox()]);
    setValidationErrors([]);
  };

  // Back button handler
  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack();
    } else {
      navigate(-1);
    }
  };

  // Fetch & map `code` options from backend response:
  // { success: true, msg: "...", data: [{ partno: "MCK", layout: "แนวนอน" }] }
  const loadCodeOptions = async () => {
    setIsLoadingCodes(true);
    setFetchError(null);
    try {
      const response = await fetchlayoutboxcode();
      const rows = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];

      const mappedOptions = rows.map((item) => ({
        value: item.partno,
        label: item.layout ? `${item.partno} - ${item.layout}` : item.partno,
      }));

      setCodeOptions(mappedOptions);
    } catch (err) {
      setFetchError('Failed to load code options from backend.');
    } finally {
      setIsLoadingCodes(false);
    }
  };

  useEffect(() => {
    loadCodeOptions();
  }, []);

  // --- Box-level Handlers ---
  const handleAddBox = () => {
    setBoxes((prev) => [...prev, createEmptyBox()]);
    setSubmittedPayload(null);
    setSubmitAlert(null);
  };

  const handleRemoveBox = (boxIndex) => {
    if (boxes.length === 1) return;
    setBoxes((prev) => prev.filter((_, idx) => idx !== boxIndex));
    setSubmittedPayload(null);
    setSubmitAlert(null);
  };

  // --- Header Field Handler ---
  const handleHeaderChange = (boxIndex, field, value) => {
    if (field === 'status') return; // Status is read-only ('Wait')
    setBoxes((prev) =>
      prev.map((box, idx) =>
        idx === boxIndex
          ? {
              ...box,
              header: {
                ...box.header,
                [field]: value,
              },
            }
          : box
      )
    );
    setSubmittedPayload(null);
    setSubmitAlert(null);
  };

  // --- Detail Row Handlers ---
  const handleAddDetail = (boxIndex) => {
    setBoxes((prev) =>
      prev.map((box, idx) =>
        idx === boxIndex
          ? {
              ...box,
              detail: [...box.detail, createEmptyDetail()],
            }
          : box
      )
    );
    setSubmittedPayload(null);
    setSubmitAlert(null);
  };

  const handleRemoveDetail = (boxIndex, detailIndex) => {
    setBoxes((prev) =>
      prev.map((box, idx) => {
        if (idx !== boxIndex || box.detail.length === 1) return box;
        return {
          ...box,
          detail: box.detail.filter((_, dIdx) => dIdx !== detailIndex),
        };
      })
    );
    setSubmittedPayload(null);
    setSubmitAlert(null);
  };

  const handleDetailChange = (boxIndex, detailIndex, field, value) => {
    setBoxes((prev) =>
      prev.map((box, idx) => {
        if (idx !== boxIndex) return box;
        return {
          ...box,
          detail: box.detail.map((row, dIdx) =>
            dIdx === detailIndex ? { ...row, [field]: value } : row
          ),
        };
      })
    );
    setSubmittedPayload(null);
    setSubmitAlert(null);
  };

  // --- Validation & Submit ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = [];

    boxes.forEach((box, bIdx) => {
      const boxLabel = `Box #${bIdx + 1}`;
      if (!box.header.part_no.trim()) {
        errors.push(`${boxLabel}: Part No is required.`);
      }
      if (!box.header.weight.trim()) {
        errors.push(`${boxLabel}: Weight is required.`);
      }
      if (!box.header.status.trim()) {
        errors.push(`${boxLabel}: Status is required.`);
      }

      box.detail.forEach((row, dIdx) => {
        const rowLabel = `${boxLabel}, Detail #${dIdx + 1}`;
        if (!row.code.trim()) {
          errors.push(`${rowLabel}: Code must be selected.`);
        }
        if (!row.size.trim()) {
          errors.push(`${rowLabel}: Size is required.`);
        }
        if (!row.quantity.trim()) {
          errors.push(`${rowLabel}: Quantity is required.`);
        }
      });
    });

    setValidationErrors(errors);
    setSubmitAlert(null);

    if (errors.length === 0) {
      const payload = boxes.map((box) => ({
        header: {
          part_no: box.header.part_no.trim(),
          weight: box.header.weight.trim(),
          status: 'Wait',
        },
        detail: box.detail.map((row) => ({
          code: row.code,
          size: row.size.trim(),
          quantity: row.quantity.trim(),
        })),
      }));

      setIsSubmitting(true);
      try {
        console.log('postSt--payload:', payload);
        const result = await postStdbox(payload);
        console.log('postStdbox result:', result);

        if (result?.success === false) {
          setSubmitAlert({
            type: 'danger',
            message: result?.msg || result?.message || 'Failed to save Standard Box data.',
          });
          setSubmittedPayload(null);
        } else {
          setSubmitAlert({
            type: 'success',
            message: result?.msg || result?.message || 'Standard Box data saved successfully!',
          });
          setSubmittedPayload(payload);

          // Reset form fields after successful submit
          resetForm();

          if (typeof onSubmit === 'function') {
            await onSubmit(payload, result);
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        const errorMsg =
          err?.response?.data?.msg ||
          err?.response?.data?.message ||
          err?.message ||
          'An error occurred while submitting data to the backend.';
        setSubmitAlert({
          type: 'danger',
          message: errorMsg,
        });
        setSubmittedPayload(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setSubmittedPayload(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Copy JSON to clipboard safely
  const handleCopyJson = async () => {
    const jsonString = `req.body = ${JSON.stringify(boxes, null, 2)};`;
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = jsonString;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid px-3 px-md-4" style={{ maxWidth: '1400px' }}>
        {/* Top Bar */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                title="Go back"
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <div className="bg-primary text-white rounded-3 p-2 d-flex align-items-center justify-content-center">
                <Package size={24} />
              </div>
              <div>
                <h1 className="h4 mb-0 fw-bold">Standard Box Input Form</h1>
                <small className="text-muted">
                  Dynamically build <code>req.body</code> payloads with backend-fetched codes.
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadCodeOptions}
                disabled={isLoadingCodes}
                className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
                title="Re-fetch code dropdown options"
              >
                <RefreshCw
                  size={16}
                  className={isLoadingCodes ? 'spinner-border spinner-border-sm border-0' : ''}
                />
                Refresh Codes
              </button>
              <button
                type="button"
                onClick={() => setShowPreview((prev) => !prev)}
                className={`btn d-inline-flex align-items-center gap-2 ${
                  showPreview ? 'btn-outline-primary active' : 'btn-outline-secondary'
                }`}
              >
                <Code2 size={16} />
                {showPreview ? 'Hide JSON' : 'Show JSON'}
              </button>
              <button
                type="button"
                onClick={handleAddBox}
                className="btn btn-dark d-inline-flex align-items-center gap-2"
              >
                <Plus size={16} />
                Add Box
              </button>
            </div>
          </div>
        </div>

        {/* Backend Status Banner */}
        {fetchError && (
          <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
            <AlertCircle size={18} />
            <span>{fetchError}</span>
          </div>
        )}

        {/* Submit Alert Banner */}
        {submitAlert && (
          <div
            className={`alert alert-${submitAlert.type} alert-dismissible fade show d-flex align-items-center gap-2`}
            role="alert"
          >
            {submitAlert.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
            <span>{submitAlert.message}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setSubmitAlert(null)}
            />
          </div>
        )}

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="alert alert-warning" role="alert">
            <div className="d-flex align-items-center gap-2 fw-semibold mb-1">
              <AlertCircle size={18} />
              Please fix the following before submitting:
            </div>
            <ul className="mb-0 ps-4 small">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="row g-4 align-items-start">
          {/* Form Column */}
          <form onSubmit={handleSubmit} className={showPreview ? 'col-xl-7' : 'col-12'}>
            {boxes.map((box, boxIndex) => (
              <div key={boxIndex} className="card border-0 shadow-sm mb-4">
                {/* Box Card Header */}
                <div className="card-header bg-white d-flex align-items-center justify-content-between py-3">
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge rounded-pill text-bg-primary">
                      {boxIndex + 1}
                    </span>
                    <h2 className="h6 mb-0 fw-semibold">
                      Std Box Record #{boxIndex + 1}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveBox(boxIndex)}
                    disabled={boxes.length === 1 || isSubmitting}
                    className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                    title={
                      boxes.length === 1
                        ? 'At least one box record is required'
                        : 'Remove this box record'
                    }
                  >
                    <Trash2 size={14} />
                    Remove Box
                  </button>
                </div>

                <div className="card-body">
                  {/* Header Section Inputs */}
                  <div className="mb-4">
                    <h3
                      className="text-uppercase text-muted fw-semibold mb-3"
                      style={{ fontSize: '0.75rem' }}
                    >
                      Header Information
                    </h3>
                    <div className="row g-3">
                      <div className="col-sm-4">
                        <label className="form-label small fw-medium">
                          Part No <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          value={box.header.part_no}
                          onChange={(e) =>
                            handleHeaderChange(boxIndex, 'part_no', e.target.value)
                          }
                          placeholder="e.g. IZ009"
                          className="form-control"
                        />
                      </div>
                      <div className="col-sm-4">
                        <label className="form-label small fw-medium">
                          Weight <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          value={box.header.weight}
                          onChange={(e) =>
                            handleHeaderChange(boxIndex, 'weight', e.target.value)
                          }
                          placeholder="e.g. 1.2"
                          className="form-control"
                        />
                      </div>
                      <div className="col-sm-4">
                        <label className="form-label small fw-medium">
                          Status <span className="text-danger">*</span>
                        </label>
                        <select
                          value={box.header.status}
                          disabled
                          className="form-select bg-light"
                        >
                          {fetchcheckstatus.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Detail Section Rows */}
                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <h3
                        className="text-uppercase text-muted fw-semibold mb-0 d-inline-flex align-items-center gap-1"
                        style={{ fontSize: '0.75rem' }}
                      >
                        <Layers size={14} />
                        Detail Rows ({box.detail.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleAddDetail(boxIndex)}
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                      >
                        <Plus size={14} />
                        Add Row
                      </button>
                    </div>

                    <div className="d-flex flex-column gap-3">
                      {box.detail.map((row, detailIndex) => (
                        <div
                          key={detailIndex}
                          className="row g-2 align-items-end p-3 rounded border bg-light"
                        >
                          {/* Code Dropdown */}
                          <div className="col-sm-4">
                            <label className="form-label small text-muted fw-medium mb-1">
                              Code <span className="text-danger">*</span>
                            </label>
                            <div className="input-group">
                              <select
                                value={row.code}
                                onChange={(e) =>
                                  handleDetailChange(
                                    boxIndex,
                                    detailIndex,
                                    'code',
                                    e.target.value
                                  )
                                }
                                disabled={isLoadingCodes}
                                className="form-select"
                              >
                                {isLoadingCodes ? (
                                  <option value="">Loading codes...</option>
                                ) : (
                                  <>
                                    <option value="">Select code...</option>
                                    {codeOptions.map((opt) => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </>
                                )}
                              </select>
                              {isLoadingCodes && (
                                <span className="input-group-text">
                                  <Loader2 size={14} />
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Size Input */}
                          <div className="col-sm-3">
                            <label className="form-label small text-muted fw-medium mb-1">
                              Size <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              value={row.size}
                              onChange={(e) =>
                                handleDetailChange(
                                  boxIndex,
                                  detailIndex,
                                  'size',
                                  e.target.value
                                )
                              }
                              placeholder="e.g. L"
                              className="form-control"
                            />
                          </div>

                          {/* Quantity Input */}
                          <div className="col-sm-3">
                            <label className="form-label small text-muted fw-medium mb-1">
                              Quantity <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              value={row.quantity}
                              onChange={(e) =>
                                handleDetailChange(
                                  boxIndex,
                                  detailIndex,
                                  'quantity',
                                  e.target.value
                                )
                              }
                              placeholder="e.g. 10"
                              className="form-control"
                            />
                          </div>

                          {/* +/- Controls */}
                          <div className="col-sm-2 d-flex justify-content-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleAddDetail(boxIndex)}
                              className="btn btn-success btn-sm p-2"
                              title="Add detail row"
                              aria-label="Add detail row"
                            >
                              <Plus size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveDetail(boxIndex, detailIndex)
                              }
                              disabled={box.detail.length === 1}
                              className="btn btn-danger btn-sm p-2"
                              title={
                                box.detail.length === 1
                                  ? 'Cannot remove the last detail row'
                                  : 'Remove detail row'
                              }
                              aria-label="Remove detail row"
                            >
                              <Minus size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Submit Bar */}
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
              <span className="small text-muted">
                Total Records: <strong className="text-dark">{boxes.length}</strong> box(es)
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isSubmitting}
                  className="btn btn-outline-secondary px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
                >
                  {isSubmitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Submit Payload
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Submission Success Payload */}
            {submittedPayload && (
              <div className="alert alert-success">
                <div className="d-flex align-items-center gap-2 fw-semibold small mb-2">
                  <Check size={16} />
                  Submitted Payload:
                </div>
                <pre className="bg-white border rounded p-3 mb-0 small overflow-auto">
                  {`req.body = ${JSON.stringify(submittedPayload, null, 2)};`}
                </pre>
              </div>
            )}
          </form>

          {/* Live JSON Payload Preview Panel */}
          {showPreview && (
            <aside className="col-xl-5 position-xl-sticky" style={{ top: '1.5rem' }}>
              <div className="card bg-dark text-light border-0 shadow-sm">
                <div className="card-header border-secondary d-flex align-items-center justify-content-between py-2">
                  <span className="font-monospace small text-light">
                    Live req.body Preview
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="text-success" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre
                  className="card-body mb-0 font-monospace small text-info overflow-auto"
                  style={{ maxHeight: '75vh' }}
                >
                  {`req.body = ${JSON.stringify(boxes, null, 2)};`}
                </pre>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}