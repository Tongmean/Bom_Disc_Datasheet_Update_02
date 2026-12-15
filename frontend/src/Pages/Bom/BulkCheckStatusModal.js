import React, { useState } from 'react';
import { Button, Modal, Select, Table, message } from 'antd';
import {fetchcheckstatus } from '../../Ultility/ApiSetup/staticData';
import { updatemultipleBomcheckstatus } from '../../Ultility/Bomapi';

const { Option } = Select;



const BulkCheckStatusModal = ({ gridApi, onSuccess }) => {
    const [open, setOpen]               = useState(false);
    const [checkStatus, setCheckStatus] = useState(null);
    const [loading, setLoading]         = useState(false);
    const [selectedRows, setSelectedRows] = useState([]);

    // ── Open: snapshot selected rows from AG Grid ──────────────────────
    const handleOpen = () => {
        if (!gridApi) return;
        const rows = gridApi.getSelectedRows();
        if (!rows.length) {
            message.warning('Please select at least one row.');
            return;
        }
        setSelectedRows(rows);
        setCheckStatus(null);
        setOpen(true);
    };

    // ── Confirm: build payload & send ──────────────────────────────────
    const handleConfirm = async () => {
        if (!checkStatus) {
            message.warning('Please select a Check Status.');
            return;
        }

        const payload = {
            items: selectedRows.map((row) => ({ Code_Fg: row.Code_Fg })),
            Check_Status: checkStatus,
        };

        // 🔴 Replace this with your actual API call, e.g.:
        // await updateBulkCheckStatus(payload);
        console.log('Payload sent:', payload);

        setLoading(true);
        try {
            // --- example fetch ---
            // const res = await fetch('/api/bom/bulk-check-status', {
            //     method: 'PUT',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(payload),
            // });
            // if (!res.ok) throw new Error('Update failed');
            const result = await updatemultipleBomcheckstatus(payload)
            message.success(`Updated ${selectedRows.length} record(s) to "${checkStatus}" || ${result.msg}`);
            setOpen(false);
            if (onSuccess) onSuccess(); // trigger parent reload (load())
        } catch (err) {
            message.error('Failed to update: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    // ── Preview table columns ──────────────────────────────────────────
    const previewCols = [
        { title: 'No',          dataIndex: 'No',            key: 'No',  width: 70  },
        { title: 'Code_Fg',     dataIndex: 'Code_Fg',       key: 'cfg', width: 220 },
        { title: 'Part No.',    dataIndex: 'Part_No',       key: 'pno', width: 130 },
        { title: 'Customer',    dataIndex: 'Customer_Name', key: 'cn'              },
        { title: 'Check Status',dataIndex: 'Check_Status',  key: 'cs',  width: 110 },
    ];

    return (
        <>
            {/* ── Trigger button ── */}
            <Button
                type="primary"
                size="small"
                style={{ marginBottom: 10, marginLeft: 10 }}
                onClick={handleOpen}
            >
                Bulk Update Check Status
            </Button>

            {/* ── Modal ── */}
            <Modal
            
                title={`Update Check Status (${selectedRows.length} row${selectedRows.length !== 1 ? 's' : ''} selected)`}
                open={open}
                onOk={handleConfirm}
                onCancel={() => setOpen(false)}
                confirmLoading={loading}
                okText="Update"
                okButtonProps={{ disabled: !checkStatus }}
                width={800}
            >
                {/* Select new status */}
                <div style={{ marginBottom: 16 }}>
                    <label style={{ fontWeight: 600, marginRight: 10 }}>
                        New Check Status:
                    </label>
                    <Select
                        placeholder="Select status"
                        style={{ width: 200 }}
                        value={checkStatus}
                        onChange={setCheckStatus}
                    >
                        {fetchcheckstatus.map((opt) => (
                            <Option key={opt.value} value={opt.value}>
                                {opt.label}
                            </Option>
                        ))}
                    </Select>
                </div>

                {/* Preview rows that will be affected */}
                <Table
                    dataSource={selectedRows}
                    columns={previewCols}
                    rowKey="No"
                    size="small"
                    pagination={{ pageSize: 5 }}
                    scroll={{ x: true }}
                />
            </Modal>
        </>
    );
};

export default BulkCheckStatusModal;