import React, { useState } from 'react';
import { Popconfirm, Button, List, Typography, message } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';
import {deleteMultiplematerial} from '../../Ultility/Materialapi';

const { Text } = Typography;

const DeleteMultipleConfirm = ({
    selectedRows = [],
    onSuccess
}) => {

    const [loading, setLoading] = useState(false);

    const handleDeleteMultiple = async () => {

        if (!selectedRows.length) {
            message.warning('Please select data');
            return;
        }

        try {

            setLoading(true);

            // req.body
            const payload = selectedRows.map((item) => ({
                id: item.id
            }));

            console.log('Delete Payload:', payload);

            const response = await deleteMultiplematerial(payload)

            message.success(
                response?.msg || 'Delete success'
            );

            if (onSuccess) {
                onSuccess();
            }

        } catch (error) {

            console.error(error);

            message.error(
                error?.response?.data?.msg || 'Delete failed'
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <Popconfirm
            title={`Delete ${selectedRows.length} records`}
            description={
                <div
                    style={{
                        maxHeight: '250px',
                        overflowY: 'auto',
                        minWidth: '350px'
                    }}
                >
                    <List
                        size="small"
                        bordered
                        dataSource={selectedRows}
                        renderItem={(item, index) => (
                            <List.Item>
                                <div style={{ width: '100%' }}>
                                    <Text strong>
                                         {item.id}
                                    </Text>

                                    <br />

                                    <Text type="secondary">
                                        {item.Compact_No_Modify}
                                    </Text>

                                    <br />

                                    <Text type="secondary">
                                        {item.Type3}
                                    </Text>
                                </div>
                            </List.Item>
                        )}
                    />
                </div>
            }
            onConfirm={handleDeleteMultiple}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{
                danger: true,
                loading
            }}
        >

            <Button
                style={{
                    marginLeft: '10px',
                    marginBottom: '10px'
                }}
                danger
                icon={<DeleteOutlined />}
                disabled={!selectedRows.length}
            >
                Delete Selected ({selectedRows.length})
            </Button>
        </Popconfirm>
    );
};

export default DeleteMultipleConfirm;