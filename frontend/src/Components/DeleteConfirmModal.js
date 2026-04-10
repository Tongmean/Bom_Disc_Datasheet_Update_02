// ✅ src/Components/DeleteConfirmModal.jsx
import React from 'react';
import { Modal } from 'antd';

const DeleteConfirmModal = ({
  open,
  record,
  loading,
  onConfirm,
  onCancel
}) => {
  return (
    <Modal
      title="Confirm Delete"
      open={open}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Yes"
      okType="danger"
      cancelText="No"
      confirmLoading={loading}
    >
      {record ? (
        <p>
          Are you sure you want to delete <b>{record.id}</b>?
        </p>
      ) : (
        <p>No record selected for deletion.</p>
      )}
    </Modal>
  );
};

export default DeleteConfirmModal;
