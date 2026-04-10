// GlobalUpdateAlert.jsx
import React, { useContext, useEffect, useState } from 'react';
import { SocketContext } from '../Context/SocketContext';
import { Button, notification, Space } from 'antd';
import { useAuthContext } from '../Hook/useAuthContext';
import { convertToUTCPlus7 } from '../Ultility/Moment-timezone';
import {
    InfoCircleOutlined,
    CheckCircleOutlined,
    EditOutlined,
    ExclamationCircleOutlined,
    ReloadOutlined,
} from '@ant-design/icons';

const GlobalUpdateAlert = () => {
    const { lastEvent } = useContext(SocketContext);
    const [seen, setSeen] = useState(null);
    const [api, contextHolder] = notification.useNotification();
    const { user } = useAuthContext();
    const [notificationCount, setNotificationCount] = useState(1);

    // mapping route names
    const routeLabels = {
        bom: 'Product Register',
        material: 'Component Part',
        package: 'RM & PK',
        outer: 'รูปแบบ Outer',
        additionaltool: 'โฟมสำเร็จรูปอุปกรณ์เสริม',
        emark: 'E-mark',
        Weight: 'Datasheet (น้ำหนัก)'
    };

    // icons by event type
    const icons = {
        post: <CheckCircleOutlined style={{ color: '#52c41a' }} />, // green
        put: <EditOutlined style={{ color: '#1890ff' }} />, // blue
        delete: <ExclamationCircleOutlined style={{ color: '#fa8c16' }} />, // orange
        default: <InfoCircleOutlined style={{ color: '#1677ff' }} />,
    };

    useEffect(() => {
        if (lastEvent && lastEvent !== seen) {
            const { type, route, userEmail, time } = lastEvent;
            const rawData = lastEvent.data; 
            const normalizedData =
                type === "post" && Array.isArray(rawData) ? rawData[0] : rawData;

            const data = normalizedData; // ✅ always one object now
            // console.log('lastEvent',lastEvent, "normalizedData", data)

            const action =
                type === 'post'
                    ? 'สร้างใหม่'
                    : type === 'put'
                    ? 'อัปเดต'
                    : 'เปลี่ยนแปลง';

            // ✅ define identifier outside condition
            let identifier = '[ไม่ทราบ ID]';
            if (route === 'bom') {
                identifier = `${data?.id} && รหัส ERP : ${data?.Code_Fg}` || '[]';
            } else if (route === 'productspec') {
                identifier = `${data?.id} && รหัส Product Spec : ${data?.Product_Spec_Id || data?.productspec_no}` || '[]';
            } 
            else if (route === 'drawing') {
                identifier = `${data?.id} && รหัส Drawing : ${data?.Compact_No_Modify_Drawing || data?.drawing_no}` || '[]';
            }
            else if (route === 'shim') {
                identifier = `${data?.id} && รหัส Shim : ${data?.Compact_No_Modify || data?.shim_no}` || '[]';
            }
            else if (route === 'outer') {
                identifier = `${data?.id} && รหัสรูปแบบการบรรจุ outer : ${data?.Outer_Id}` || '[]';
            }
            else if (route === 'additionaltool') {
                identifier = `${data?.id} && รหัสการบรรจุที่ใส่อุปกรณ์เสริมเพิ่มมา :${data?.Additional_Package_Id}` || '[]';
            }
            else if (route === 'Weight') {
                identifier = `${data?.id} && รหัส Datasheet (น้ำหนัก) : ${data?.Data_Sheet_No}` || '[]';
            }
            else if (route === 'package') {
                identifier = `${data?.id} && รหัสเรียก : ${data?.Rm_Pk_Id}` || '[]';
            }
            else if (route === 'emark') {
                identifier = `${data?.id} && รหัส E-mark : ${data?.Emark_Id}` || '[]';
            }
            else if (route === 'material') {
                identifier = `${data?.id} && รหัส Compact No (ปรับ) : ${data?.Compact_No_Modify}` || '[]';
            }
             else {
                identifier = data?.id || '[ไม่ทราบ ID]';
            }
            // const identifier = data?.id || '[ไม่ทราบ ID]';
            const routeName = routeLabels[route] || route;
            const key = `open${Date.now()}`;
            if(user?.data?.email && user.data.email !== userEmail){
                api.open({
                    message: (
                        <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {icons[type] || icons.default} มีการ{action} ข้อมูล{' '}
                            <span style={{ color: '#1677ff' }}>({routeName})</span>
                        </span>
                    ),
                    description: (
                        <div style={{ fontSize: 14, lineHeight: 1.6 }}>
                            <p>
                                (No):{' '}
                                <b style={{ color: '#d4380d' ,marginLeft: 4}}>{identifier}</b>
                            </p>
                            <p style={{ marginTop: 4, color: '#595959' }}>
                                ได้ทำการอัพแดท/สร้างใหม่โดย:
                                <b style={{ color: '#d4380d' }}>: {userEmail || ""}</b>
                            </p>
                            <p style={{ marginTop: 4, color: '#595959' }}>
                                สถานะการตรวจสอบ:
                                <b style={{ color: '#d4380d' }}>: {data?.Check_Status ?? ""}</b>
                            </p>
                            <p style={{ marginTop: 4, color: '#595959' }}>
                                Remark:
                                <b style={{ color: '#1677ff' }}>: {data?.Remark ?? ""}</b>
                            </p>
                            <p style={{ marginTop: 4, color: '#595959' }}>
                                เมื่อ
                                <b style={{ color: '#1677ff' }}>: {convertToUTCPlus7(time)}</b>
                            </p>
                            <p style={{ marginTop: 4, color: '#595959' }}>
                                กรุณา <b>Refresh</b> เพื่อให้ได้ข้อมูลล่าสุด
                            </p>
                        </div>
                    ),
                    btn: (
                        <Space>
                            <Button
                                type="default"
                                size="middle"
                                icon={<ReloadOutlined />}
                                style={{
                                    backgroundColor: '#faad14',
                                    color: '#fff',
                                    borderRadius: 6,
                                    fontWeight: 500,
                                }}
                                onClick={() => window.location.reload()}
                            >
                                Refresh
                            </Button>
                            <Button
                                type="primary"
                                size="middle"
                                style={{ borderRadius: 6, fontWeight: 500 }}
                                onClick={() => {
                                    api.destroy(key);                  // close this notification
                                    setNotificationCount((prev) => 
                                        prev > 0 ? prev - 1 : 0        // decrease count (but not below 0)
                                    );
                                }}
                            >
                                รับทราบ 👍
                            </Button>
                            🔔 Notifications: {notificationCount}
                        </Space>
                    ),
                    key,
                    duration: 0, // stays until acknowledged
                    style: {
                        borderRadius: 10,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        padding: '12px 16px',
                    },
                });
    
                setSeen(lastEvent); // prevent repeat alerts
                setNotificationCount((prev) => prev + 1); // ✅ increase count

            }

        }
    }, [lastEvent]);

    // return <>{contextHolder}</>;
    return (
        <>
            {/* {contextHolder} */}
            {/* <div style={{ position: 'fixed', overflow: 'visible' , top: 10, center: 10, background: '#fff', padding: 8, borderRadius: 6 , marginTop: 30}}>
                🔔 Notifications: {notificationCount}
            </div> */}
        </>
    );
};

export default GlobalUpdateAlert;
