const dbconnect = require('../middleware/Dbconnect');

const getStdboxBypartno = async (id) => {
    function pivotByPartNo(data) {
        const grouped = new Map();
      
        for (let i = 0; i < data.length; i++) {
          const { patNo, code, size_qty } = data[i];
      
          let row = grouped.get(patNo);
          if (!row) {
            row = { patNo };
            grouped.set(patNo, row);
          }
      
          row[code] = size_qty;
        }
      
        return Array.from(grouped.values());
    }
    

    
    ///
    const mysql =`
        SELECT 
            partno AS "patNo",
            code,
            CONCAT(size, '*', quantity) AS size_qty
        FROM public.std_box_code
    `
    const resultPartnocode = await dbconnect.query(mysql);
    const resultPartnoweight = await dbconnect.query(`SELECT * FROM public.std_box`);
    // console.log('resultPartnoweight', resultPartnoweight.rows)
    console.log('resultPartnocode', resultPartnocode.rows)
    const pivotedData = pivotByPartNo(resultPartnocode.rows);
    // console.log('pivotedData', pivotedData)
    // return result.rows
    // 1. Build a lookup map: partno -> weight (O(m))
    const weightMap = new Map(
        resultPartnoweight.rows.map((item) => [item.partno, item.weight])
    );
    
    // 2. Left join onto the main array (O(n))
    const joined = pivotedData.map((item) => ({
        ...item,
        weight: weightMap.get(item.patNo) ?? null,
    }));
    const uniqueCodes = [...new Set((resultPartnocode.rows).map(item => item.code))];
    // console.log("joined", joined);
    return {
        joined,
        uniqueCodes
    };
}

module.exports = {
    getStdboxBypartno
}