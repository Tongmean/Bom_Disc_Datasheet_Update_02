import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Notification from '../../Components/Notification';
import { updateMpoint, fetchMpoints } from '../../Ultility/M_pointapi'; // assume update and fetch API methods
import { fetchtypeMpoint, fetchcheckstatus } from '../../Ultility/ApiSetup/staticData';

const UpdateMpoint = () => {
  const [form] = Form.useForm();
  const [isPending, setIsPending] = useState(false);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { id } = useParams();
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

  // Fetch existing data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchMpoints(id);
        form.setFieldsValue(data.data[0]);
      } catch (error) {
        showNotification('Error fetching data: ' + error.message, 'warning');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, form]);

  const handleSubmit = async (values) => {
    setIsPending(true);
    const dataToSend = { ...values, UpdateBy: '-' }; // maybe add UpdateBy field

    try {
      const result = await updateMpoint(id, dataToSend);
      showNotification(result.msg || 'Update successful', 'success');
      // Optionally navigate back or elsewhere
      // navigate('/mpoint');
      setTimeout(() => navigate('/mpoint', { state: { highlightedId: id } }), 2000);
    } catch (error) {
      showNotification(error.message || 'Update failed', 'warning');
    } finally {
      setIsPending(false);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const renderFormItem = (field) => {
    if (field.type === 'select') {
      const options =
        field.field === 'Type2' ? fetchtypeMpoint
          : field.field === 'Check_Status' ? fetchcheckstatus
            : [];

      return (
        <Select>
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

//   if (loading) return <p>Loading data...</p>;
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }
  return (
    <div className="container-fluid">
      <h2>แบบฟอร์มอัทแดทข้อมูลจุดตรวจสอบ (Update M Point)</h2>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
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

        <hr />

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

        <div className="row">
          <div className="col-12">
            <Form.Item>
              <Button type="default" className="me-2" onClick={() => navigate('/mpoint', { state: { highlightedId: id } })}>
                Back
              </Button>
              <Button type="primary" htmlType="submit" disabled={isPending}>
                {isPending ? 'Updating...' : 'Update Data'}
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

export default UpdateMpoint;
