import React, { useState, useEffect, useRef, useContext  } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { useNavigate , useLocation } from 'react-router-dom';
import {Button, Select , Spin , message, Modal} from 'antd';
import { SocketContext } from '../../Context/SocketContext';
import '../../Styles/global.css'
import { fetchdatasheet_Display_weight } from "../../Ultility/Datasheet_Display";

const { Option } = Select;

const DataSheetreportList = () =>{
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState([]);
    const navigate = useNavigate();


    const columnDefs = [

        { headerName: 'เบอร์', field: 'partno' , pinned: 'left' , minWidth: 110, cellStyle: { backgroundColor: "#FFF3CD" }},
        { headerName: 'พื่นที่', field: 'area' },
        { headerName: 'ความหนา', field: 'thickness'},
        {
            headerName: "แม่พิมพ์เย็น",
            field: "press_mold",
            width: 130,
        },
        {
            headerName: "แม่พิมพ์ร้อน",
            field: "hotpress_mold",
            width: 150,
        },
        {
            headerName: 'Actions',
            field: 'actions',
            pinned: 'right',
            cellRenderer: (params) => (
                <div>
                   


                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                            navigate(`/datasheetdisplay/${params.data.partno}/${encodeURIComponent(params.data.press_mold)}/${encodeURIComponent(params.data.hotpress_mold)}/${params.data.thickness}`)
                        }}
                        style={{ marginRight: '5px' }}
                    >
                        Print
                    </button>
                   

                </div>
            ),
        }
    ];
    

    // const handlePrint = (data) => {
    //     navigate(`/datasheetdisplay/${data.No}/${}`);
    // };
    //Fetch bom function
    const load = async () => {
        try {
            const packageData = (await fetchdatasheet_Display_weight()).data;  
            const mappedData = packageData
                .map(i => ({
                    partno: i.partno,
                    press_mold: i.press_mold,
                    hotpress_mold: i.hotpress_mold,
                    thickness: i.thickness,
                    area: i.area
                }))
                .filter((item, index, self) =>
                    index === self.findIndex(t =>
                    t.partno === item.partno &&
                    t.press_mold === item.press_mold &&
                    t.hotpress_mold === item.hotpress_mold &&
                    t.thickness === item.thickness &&
                    t.area === item.area
                    )
                );
          // console.log('Mapped Data', mappedData)
          // console.log('Bom Data', packageData)
          setRowData(mappedData); // Set the users from the API response
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
    };
    //Initial Fetch first open
    useEffect(() => {
        load();
    }, []);
    

    return (
        <>
            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                    <Spin size="large" />
                </div>
            ) : error ? (
                <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
            ) : (
                <Tablecomponent
                    columnDefs={columnDefs}
                    rowData={rowData}
                    // onGridReady={onGridReady}
                    // onSelectionChanged={onSelectionChanged}
                    // getRowClass={getRowClass}
                    // getRowId={(params) => params.data.No.toString()} // 👈 important
                />
            )}

        </>
    )
}

export default DataSheetreportList;