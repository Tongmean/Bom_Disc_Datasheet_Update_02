import React, { useState, useEffect, useContext } from 'react';
import Tablecomponent from '../../Components/Tablecomponent';
import {fetchusers} from '../../Ultility/Usersapi';
import ExcelExportButton from '../../Components/ExcelExportButton';
import ClipboardButton from '../../Components/ClipboardButton';
import { useNavigate } from 'react-router-dom';
import { SocketContext } from '../../Context/SocketContext';

const Usermanagement = () =>{
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState('');
    const [rowData, setRowData] = useState();
    const [gridApi, setGridApi] = useState(null)
    const { lastEvent } = useContext(SocketContext);

    const navigate = useNavigate();

    const columnDefs = [
        { headerName: 'No', field: 'id', checkboxSelection: true, headerCheckboxSelection: true },
        { headerName: 'Email', field: 'email' },
        { headerName: 'Password', field: '' },
        { headerName: 'Role', field: 'role' },
        { headerName: 'permission 1', field: 'permission1' },
        { headerName: 'permission 2', field: 'permission2' },
        { headerName: 'permission 3', field: 'permission3' },
        { headerName: 'permission 4', field: 'permission4' },

        // { headerName: 'กรอกโดย', field: 'CreateBy' },
        // { headerName: 'กรอกเมื่อ', field: 'create_at' },
        {
            headerName: 'Actions',
            field: 'actions',
            cellRenderer: (params) => (
                <div>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleShowEdit(params.data)}
                        style={{ marginRight: '5px' }}
                    >
                        Edit
                    </button>
                </div>
            ),
        }
    ];


    const load = async () => {
        try {
          const Data = (await fetchusers()).data;
          setRowData(Data); // Set the users from the API response
        } catch (err) {
          setError(err.message); // Set the error message if something goes wrong
        } finally {
          setLoading(false); // Turn off the loading state once the operation is complete
        }
    };
    useEffect(() => {
        load();
    }, []);


    //Re-fresh Component if update or create
    useEffect(() => {
        if (!lastEvent) return;
    
        // Example: only update when route matches
        if (lastEvent.route === 'user') {
        //   console.log('Socket event received:', lastEvent);
          load(); // re-fetch data from API
        }
    }, [lastEvent]);

    const onGridReady = params => {
        setGridApi(params.api);
    };
    const onSelectionChanged = () => {
        const selectedRows = gridApi.getSelectedRows();
        console.log('Selected rows:', selectedRows);
    };

    const handleOnClick = () => {
        navigate('/createuser');
    };
    const handleShowEdit = (data) => {
        navigate(`/user/${data.id}`);
    };
    return (
        <>
            <div>
                <button className='btn btn-success btn-sm' style={{ marginBottom: '10px' }} onClick={handleOnClick}>เพิ่มรายการ</button>
                <ExcelExportButton gridApi={gridApi} columnDefs={columnDefs} Tablename = "Users"/>
                <ClipboardButton gridApi={gridApi} columnDefs={columnDefs} />
            </div>
            {loading ? (
                <div>Loading...</div>
            ) : error ? (
                <div style={{ color: 'red' }}>{`Error: ${error}`}</div>
            ) : (
                <Tablecomponent
                    columnDefs={columnDefs}
                    rowData={rowData}
                    onGridReady={onGridReady}
                    onSelectionChanged={onSelectionChanged}
                />
            )}
            
        </>
    )
}

export default Usermanagement;