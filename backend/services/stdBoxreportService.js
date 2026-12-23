const dbconnect = require('../middleware/Dbconnect');

// const getStdbox = async (id) => {
//     function pivotByPartNo(data) {
//         const grouped = new Map();
      
//         for (let i = 0; i < data.length; i++) {
//           const { partNo, code, size_qty } = data[i];
      
//           let row = grouped.get(partNo);
//           if (!row) {
//             row = { partNo };
//             grouped.set(partNo, row);
//           }
      
//           row[code] = size_qty;
//         }
      
//         return Array.from(grouped.values());
//     }
    

    
//     ///
//     const mysql =`
//         SELECT 
//             partno AS "partNo",
//             code,
//             CONCAT(size, '*', quantity) AS size_qty
//         FROM public.std_box_code
//     `
//     const resultPartnocode = await dbconnect.query(mysql);
//     const resultPartnoweight = await dbconnect.query(`SELECT * FROM public.std_box`);
//     // console.log('resultPartnoweight', resultPartnoweight.rows[0])
//     // console.log('resultPartnocode', resultPartnocode.rows)
//     const pivotedData = pivotByPartNo(resultPartnocode.rows);
//     // console.log('pivotedData', pivotedData)
//     // return result.rows
//     // 1. Build a lookup map: partno -> weight (O(m))
//     const weightMap = new Map(
//         resultPartnoweight.rows.map((item) => [item.partno, item.weight, item.status])
//     );
//     const weightStatus = new Map(
//         resultPartnoweight.rows.map((item) => [item.partno, item.status])
//     );
//     // console.log('weightMap', weightMap)
//     console.log('weightStatus', weightStatus)
//     // 2. Left join onto the main array (O(n))
//     const joined = pivotedData.map((item) => ({
//         ...item,
//         weight: weightMap.get(item.partNo) ?? null,
//         // status: weightMap.get(item.status) ?? null
//     }));
//     const joinedStatus = pivotedData.map((item) => ({
//         ...item,
//         status: weightStatus.get(item.status) ?? null
//     }));
//     // console.log('joined', joined[0])
//     // console.log('joinedStatus', joinedStatus)

//     const uniqueCodes = [...new Set((resultPartnocode.rows).map(item => item.code))];
//     // console.log("joined", joined);
//     return {
//         joined,
//         uniqueCodes,
//         joinedStatus
//     };
// }


const getStdbox = async (id) => {
    function pivotByPartNo(data) {
        const grouped = new Map();

        for (let i = 0; i < data.length; i++) {
            const { partNo, code, size_qty } = data[i];

            let row = grouped.get(partNo);
            if (!row) {
                row = { partNo };
                grouped.set(partNo, row);
            }

            row[code] = size_qty;
        }

        return Array.from(grouped.values());
    }

    const mysql = `
        SELECT 
            partno AS "partNo",
            code,
            CONCAT(size, '*', quantity) AS size_qty
        FROM public.std_box_code
    `;
    const resultPartnocode = await dbconnect.query(mysql);
    const resultPartnoweight = await dbconnect.query(`SELECT * FROM public.std_box`);

    const pivotedData = pivotByPartNo(resultPartnocode.rows);

    // 1. Build lookup maps: partno -> weight, partno -> status (O(m))
    const weightMap = new Map(
        resultPartnoweight.rows.map((item) => [item.partno, item.weight])
    );
    const weightStatus = new Map(
        resultPartnoweight.rows.map((item) => [item.partno, item.status])
    );

    // 2. Left join onto the main array (O(n))
    const joined = pivotedData.map((item) => ({
        ...item,
        weight: weightMap.get(item.partNo) ?? null
    }));

    const joinedStatus = pivotedData.map((item) => ({
        ...item,
        status: weightStatus.get(item.partNo) ?? null
    }));

    const uniqueCodes = [...new Set(resultPartnocode.rows.map(item => item.code))];
    //
    const resultHeaderhistory = await dbconnect.query(
        `
        SELECT * FROM public.update_log
        WHERE table_name = 'std_box'
        ORDER BY action_at DESC
    `);
    const resultDetailhistory = await dbconnect.query(
    `
        SELECT *
        FROM public.update_log
        WHERE table_name = 'std_box_code'
        AND record_id IN (
            SELECT id::text
            FROM public.std_box_code
        )
        ORDER BY action_at DESC;
    `);
    // console.log('resultDetailhistory', resultDetailhistory.rows)
    const resultHistory = [...resultHeaderhistory.rows, ...resultDetailhistory.rows].sort((a, b) => new Date(b.action_at) - new Date(a.action_at));
    const resultHistoryMapping = resultHistory.map(row => ({
        fieldChanged: `Table:${row.table_name} -Column:${row.column_name}`,
        previousValue: row.old_value,
        newValue: row.new_value,
        updatedBy: `${row.action} BY: ${row.action_by}`,
        timestamp: row.action_at
    }))
    return {
        joined,
        uniqueCodes,
        joinedStatus,
        resultHistoryMapping,
        resultPartnocode: resultPartnocode.rows,
    };
};

const getStdboxBypartno = async (id) => {

    const resultHeader = await dbconnect.query(
        `
        SELECT * FROM public.std_box
        WHERE partno = $1
    `, [id]);
    const resultDetail = await dbconnect.query(
    `
        SELECT * FROM public.std_box_code
        WHERE partno = $1
    `, [id]);
    console.log('resultHeader', resultHeader.rows)
    const resultHeadermapping = (resultHeader.rows).map(row => ({
        docNo: `#${row.partno}`,
        partNo: row.partno,
        unitWeight: row.weight,
        productLine: "Disc Brake",
        approvalStatus:row.status,
        createdDate: row.create_at,
        createdBy: row.create_by,
        logoUrl: "https://www.compact-brake.com/images/LOGO_COMPACT-03%207.png"
    }));
    const resultDetailmapping = (resultDetail.rows).map(row => ({
        codeBox: row.code,
        size: row.size,
        qty: row.quantity,
        remarks: `-`
    }))
        // console.log('resultHeader', resultHeader.rows)
        // console.log('resultDetail', resultDetail.rows)  
        const resultHeaderhistory = await dbconnect.query(
            `
            SELECT * FROM public.update_log
            WHERE table_name = 'std_box' AND record_id = $1
            ORDER BY action_at DESC
        `, [id]);
        const resultDetailhistory = await dbconnect.query(
        `
            SELECT *
            FROM public.update_log
            WHERE table_name = 'std_box_code'
            AND record_id IN (
                SELECT id::text
                FROM public.std_box_code
                WHERE partno = $1
            )
            ORDER BY action_at DESC;
        `, [id]);
        // console.log('resultDetailhistory', resultDetailhistory.rows)
        const resultHistory = [...resultHeaderhistory.rows, ...resultDetailhistory.rows].sort((a, b) => new Date(b.action_at) - new Date(a.action_at));
        const resultHistoryMapping = resultHistory.map(row => ({
            fieldChanged: row.column_name,
            previousValue: row.old_value,
            newValue: row.new_value,
            updatedBy: `${row.action} BY: ${row.action_by}`,
            timestamp: row.action_at
        }))
        return {
                
                headerData: resultHeadermapping[0],
                componentListData: resultDetailmapping,
                resultHistoryMapping:resultHistoryMapping
        }
}


module.exports = {
    getStdboxBypartno,
    getStdbox
}