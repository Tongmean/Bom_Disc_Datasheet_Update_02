const dbconnect = require('../middleware/Dbconnect');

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
    

    
    ///
    const mysql =`
        SELECT 
            partno AS "partNo",
            code,
            CONCAT(size, '*', quantity) AS size_qty
        FROM public.std_box_code
    `
    const resultPartnocode = await dbconnect.query(mysql);
    const resultPartnoweight = await dbconnect.query(`SELECT * FROM public.std_box`);
    // console.log('resultPartnoweight', resultPartnoweight.rows[0])
    // console.log('resultPartnocode', resultPartnocode.rows)
    const pivotedData = pivotByPartNo(resultPartnocode.rows);
    // console.log('pivotedData', pivotedData)
    // return result.rows
    // 1. Build a lookup map: partno -> weight (O(m))
    const weightMap = new Map(
        resultPartnoweight.rows.map((item) => [item.partno, item.weight, item.status])
    );
    // console.log('weightMap', weightMap)
    // 2. Left join onto the main array (O(n))
    const joined = pivotedData.map((item) => ({
        ...item,
        weight: weightMap.get(item.partNo) ?? null,
        // status: weightMap.get(item.status) ?? null
    }));
    console.log('joined', joined[0])
    const uniqueCodes = [...new Set((resultPartnocode.rows).map(item => item.code))];
    // console.log("joined", joined);
    return {
        joined,
        uniqueCodes
    };
}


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
        return {
                
                headerData: resultHeadermapping[0],
                componentListData: resultDetailmapping
        }
}


module.exports = {
    getStdboxBypartno,
    getStdbox
}