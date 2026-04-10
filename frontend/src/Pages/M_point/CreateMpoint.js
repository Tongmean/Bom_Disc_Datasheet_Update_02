import React, { useState } from 'react';
import { Form, Input, Button, Select } from 'antd';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import { createMpoint } from '../../Ultility/M_pointapi';
import { fetchtypeMpoint, fetchcheckstatus } from '../../Ultility/ApiSetup/staticData';

const CreateMpoint = () => {
  const [form] = Form.useForm();
  const [isPending, setIsPending] = useState(false);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  // baseFields + extraFields
  const baseFields = [
    { headerName: 'Drawing No', field: 'Drawing_No' },
    { headerName: 'Part No', field: 'Part_No' },
    { headerName: 'Type', field: 'Type2', type: 'select' },
  ];

  const extraFields = [
    { headerName: 'Edition', field: 'Edition' },
    { headerName: 'Remark', field: 'Remark' },
    { headerName: 'Check Status', field: 'Check_Status', type: 'select' },
  ];

  // measurementFields M01-M21
  const measurementFields = [];
  for (let i = 1; i <= 21; i++) {
    const index = i.toString().padStart(2, '0');
    measurementFields.push(
      { headerName: `Std m${index}`, field: `Std_m${index}` },
      { headerName: `Plus m${index}`, field: `Plus_m${index}` },
      { headerName: `Minus m${index}`, field: `Minus_m${index}` },
      { headerName: `Sc m${index}`, field: `Sc_m${index}` }
    );
  }

  // All fields for initialValues
  const allFields = [...baseFields, ...extraFields, ...measurementFields];

  // Initial form values with Check_Status = "Waiting"
  const initialValues = Object.fromEntries(
    allFields.map(f => [f.field, f.field === 'Check_Status' ? 'Wait' : ''])
  );

  // Handle form submission
  const handleSubmit = async (values) => {
    setIsPending(true);
    const dataToSend = { ...values, CreateBy: '-' };
    try {
      const result = await createMpoint(dataToSend);
      showNotification(result.msg, 'success');
      form.resetFields();
    } catch (error) {
      showNotification(error.message, 'warning');
    } finally {
      setIsPending(false);
    }
  };

  // Show notification
  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Render input or select based on field.type
  // Disable Check_Status select input
  const renderFormItem = (field) => {
    if (field.type === 'select') {
      const options =
        field.field === 'Type2' ? fetchtypeMpoint
          : field.field === 'Check_Status' ? fetchcheckstatus
            : [];

      return (
        <Select disabled={field.field === 'Check_Status'}>
          {options.map(opt => (
            <Select.Option key={opt.value} value={opt.value}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      );
    }
    return <Input />;
  };

  return (
    <div className="container-fluid">
      <h2>แบบฟอร์มบันทึกข้อมูลจุดตรวจสอบ (M Point)</h2>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={initialValues}
      >
        {/* baseFields + extraFields */}
        <div className="row">
          {[...baseFields, ...extraFields].map(field => (
            <div className="col-xl-3 col-lg-4 col-md-6 mb-3" key={field.field}>
              <Form.Item
                label={field.headerName}
                name={field.field}
                rules={[{ required: true, message: `กรุณากรอก ${field.headerName}` }]}
              >
                {renderFormItem(field)}
              </Form.Item>
            </div>
          ))}
        </div>

        {/* Separator */}
        <hr />

        {/* measurementFields */}
        <div className="row">
          {measurementFields.map(field => (
            <div className="col-xl-3 col-lg-4 col-md-6 mb-3" key={field.field}>
              <Form.Item
                label={field.headerName}
                name={field.field}
                rules={[{ required: false, message: `กรุณากรอก ${field.headerName}` }]}
              >
                {renderFormItem(field)}
              </Form.Item>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="row">
          <div className="col-12">
            <Form.Item>
              <Button type="default" className="me-2" onClick={() => navigate('/mpoint')}>
                Back
              </Button>
              <Button type="primary" htmlType="submit" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Data'}
              </Button>
            </Form.Item>
          </div>
        </div>
      </Form>

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default CreateMpoint;
