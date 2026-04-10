import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import { baseURL } from '../../Ultility/ApiSetup/api';
import { convertToUTCPlus7 } from '../../Ultility/Moment-timezone';
import Tablecomponent from '../../Components/Tablecomponent';

// Adjust to match your backend server
const socket = io(`${baseURL}`, {
    transports: ['websocket']
});

const APIMonitor = () => {
    // const [logs, setLogs] = useState([]);
    const [rowData, setRowData] = useState([]);
    const columnDefs = [
        { headerName: 'endpoint', field: 'endpoint' , minWidth: 250},
        { headerName: 'ip', field: 'ip' },
        { headerName: 'email', field: 'email' },


        // { headerName: 'จำนวน User ที่ Acive (Token)', field: 'currentActiveUsers' },
        // { headerName: 'การเข้าใช้งาน ต่อ 1 User (E-mail)', field: 'allTokenUsage' },
        // {
        //     headerName: 'Endpoint Usage',
        //     field: 'allTokenUsage',
        //     valueGetter: (params) => {
        //       const user = params.data.email; // assuming each row has `email`
        //       const endpoints = params.data.allTokenUsage[user] || {};
              
        //       // Convert endpoints object into a string
        //       return Object.entries(endpoints)
        //         .map(([endpoint, count]) => `${endpoint}: ${count}`)
        //         .join(', ');
        //     }
        // },
        {
            headerName: 'จำนวน User ที่ Active (Token)',
            field: 'currentActiveUsers',
            valueGetter: (params) => {
                const users = params.data.currentActiveUsers || [];
                return users.length;
            }
        },
        
        {
            headerName: 'Total Tokens',
            field: 'allTokenUsage',
            minWidth: 200,
            valueGetter: (params) => {
                const usage = params.data.allTokenUsage || {};
                const summary = {};
        
                // Sum total tokens per email
                Object.entries(usage).forEach(([email, endpoints]) => {
                    summary[email] = Object.values(endpoints).reduce((a, b) => a + b, 0);
                });
        
                // Convert to string for display
                return Object.entries(summary)
                    .map(([email, total]) => `${email}: ${total} (Click)`)
                    .join(', ');
            }
        },
        
          

        { headerName: 'การใช้ Ram (MB)(Per Request)', field: 'requestResourceUsage.ramMB' },
        { headerName: 'การใช้ Cpu (User) (s)(Per Request)', field: 'requestResourceUsage.cpuUserS' },
        { headerName: 'การใช้ Cpu (System) (s)(Per Request)', field: 'requestResourceUsage.cpuSystemS' },
        { headerName: 'การใช้ Ram (MB)(Overall)', field: 'overallResourceUsage.ramMB' },
        { headerName: 'การใช้ Cpu (User) (s)(Overall)', field: 'overallResourceUsage.cpuUserS' },
        { headerName: 'การใช้ Cpu (System) (s)(Overall)', field: 'overallResourceUsage.cpuSystemS' },

        { headerName: 'เวลาในการ Response (s)', field: 'totalResponseTimeS' },
        {
            headerName: 'Timestamp',
            field: 'timestamp',
            valueGetter: (params) => convertToUTCPlus7(params.data.timestamp),
        },
    ];    
    useEffect(() => {
        socket.on('api_call', (data) => {
            setRowData(prevLogs => [data, ...prevLogs]);
            // console.log('data',data)
        });

        return () => {
            socket.off('api_call');
        };
    }, []);
    // console.log('logs',logs)
    return (
        <div>
            <h2 className="text-xl font-bold mb-4">API Call Monitor</h2>
            <Tablecomponent
                columnDefs={columnDefs}
                rowData={rowData}
                // onGridReady={onGridReady}
                // onSelectionChanged={onSelectionChanged}
            />
        </div>
    );
};

export default APIMonitor;
