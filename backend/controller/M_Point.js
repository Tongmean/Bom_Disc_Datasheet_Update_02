const dbconnect = require('../middleware/Dbconnect');
const { logUpdate } = require('../utility/updateLog');

//Get all record
const getMpoints = (req, res) =>{
    try {
        dbconnect.query(`SELECT * FROM "M_Point_Inspection" ORDER BY -id ASC `, (err, result) => {
            if (err) {
                res.status(500).json({
                    success: false,
                    msg: "ดึงข้อมูลไม่สำเร็จ",
                    data: err // 'result' would be undefined in case of error
                });
            } else {
                res.status(200).json({
                    success: true,
                    msg: "ดึงข้อมูลทั้งหมดได้สำเร็จ",
                    data: result.rows // PostgreSQL returns data in 'rows'
                });
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
}
//Get Single record by id
const getMpoint = async (req,res) =>{
    const id = req.params.id
    try {
        dbconnect.query('SELECT * FROM "M_Point_Inspection" WHERE id = $1' , [id],(err, result) =>{
            if(err){
                console.log(err);
                res.status(500).json({
                    success: true,
                    msg: `ดึงข้อมูลไม่สำเร็จ`,
                    data: err
                })
            }else{
                res.status(200).json({
                    success: true,
                    msg: `ดึงข้อมูลทั้งหมดได้สำเร็จ`,
                    data: result.rows
                });
            }
        });
    } catch (error) {
        res.status(500).json({
            success: true,
            msg: `มีปัญาเกิดขึ้นระว่างการดึงข้อมูล`,
            data: error
        })
    }

}
// Post Method
const postMpoint = async (req, res) => {
    const {
        Drawing_No, Part_No, Type2,
    
        Std_m01, Plus_m01, Minus_m01, Sc_m01,
        Std_m02, Plus_m02, Minus_m02, Sc_m02,
        Std_m03, Plus_m03, Minus_m03, Sc_m03,
        Std_m04, Plus_m04, Minus_m04, Sc_m04,
        Std_m05, Plus_m05, Minus_m05, Sc_m05,
        Std_m06, Plus_m06, Minus_m06, Sc_m06,
        Std_m07, Plus_m07, Minus_m07, Sc_m07,
        Std_m08, Plus_m08, Minus_m08, Sc_m08,
        Std_m09, Plus_m09, Minus_m09, Sc_m09,
        Std_m10, Plus_m10, Minus_m10, Sc_m10,
        Std_m11, Plus_m11, Minus_m11, Sc_m11,
        Std_m12, Plus_m12, Minus_m12, Sc_m12,
        Std_m13, Plus_m13, Minus_m13, Sc_m13,
        Std_m14, Plus_m14, Minus_m14, Sc_m14,
        Std_m15, Plus_m15, Minus_m15, Sc_m15,
        Std_m16, Plus_m16, Minus_m16, Sc_m16,
        Std_m17, Plus_m17, Minus_m17, Sc_m17,
        Std_m18, Plus_m18, Minus_m18, Sc_m18,
        Std_m19, Plus_m19, Minus_m19, Sc_m19,
        Std_m20, Plus_m20, Minus_m20, Sc_m20,
        Std_m21, Plus_m21, Minus_m21, Sc_m21,
    
        Edition, Remark, Check_Status, CreateBy, CheckBy, CheckAt
    } = req.body;
    const userEmail = req.user.email;
    const sqlCommand = `
        INSERT INTO "M_Point_Inspection" (
        "Drawing_No", "Part_No", "Type2",

        "Std_m01", "Plus_m01", "Minus_m01", "Sc_m01",
        "Std_m02", "Plus_m02", "Minus_m02", "Sc_m02",
        "Std_m03", "Plus_m03", "Minus_m03", "Sc_m03",
        "Std_m04", "Plus_m04", "Minus_m04", "Sc_m04",
        "Std_m05", "Plus_m05", "Minus_m05", "Sc_m05",
        "Std_m06", "Plus_m06", "Minus_m06", "Sc_m06",
        "Std_m07", "Plus_m07", "Minus_m07", "Sc_m07",
        "Std_m08", "Plus_m08", "Minus_m08", "Sc_m08",
        "Std_m09", "Plus_m09", "Minus_m09", "Sc_m09",
        "Std_m10", "Plus_m10", "Minus_m10", "Sc_m10",
        "Std_m11", "Plus_m11", "Minus_m11", "Sc_m11",
        "Std_m12", "Plus_m12", "Minus_m12", "Sc_m12",
        "Std_m13", "Plus_m13", "Minus_m13", "Sc_m13",
        "Std_m14", "Plus_m14", "Minus_m14", "Sc_m14",
        "Std_m15", "Plus_m15", "Minus_m15", "Sc_m15",
        "Std_m16", "Plus_m16", "Minus_m16", "Sc_m16",
        "Std_m17", "Plus_m17", "Minus_m17", "Sc_m17",
        "Std_m18", "Plus_m18", "Minus_m18", "Sc_m18",
        "Std_m19", "Plus_m19", "Minus_m19", "Sc_m19",
        "Std_m20", "Plus_m20", "Minus_m20", "Sc_m20",
        "Std_m21", "Plus_m21", "Minus_m21", "Sc_m21",

        "Edition", "Remark", "Check_Status", "CreateBy"
        ) VALUES (
        $1, $2, $3,

        $4, $5, $6, $7,
        $8, $9, $10, $11,
        $12, $13, $14, $15,
        $16, $17, $18, $19,
        $20, $21, $22, $23,
        $24, $25, $26, $27,
        $28, $29, $30, $31,
        $32, $33, $34, $35,
        $36, $37, $38, $39,
        $40, $41, $42, $43,
        $44, $45, $46, $47,
        $48, $49, $50, $51,
        $52, $53, $54, $55,
        $56, $57, $58, $59,
        $60, $61, $62, $63,
        $64, $65, $66, $67,
        $68, $69, $70, $71,
        $72, $73, $74, $75,
        $76, $77, $78, $79,
        $80, $81, $82, $83,
        $84, $85, $86, $87,

        $88, $89, $90, $91
        ) RETURNING *;
    `;
    const values = [
        Drawing_No, Part_No, Type2,
    
        Std_m01, Plus_m01, Minus_m01, Sc_m01,
        Std_m02, Plus_m02, Minus_m02, Sc_m02,
        Std_m03, Plus_m03, Minus_m03, Sc_m03,
        Std_m04, Plus_m04, Minus_m04, Sc_m04,
        Std_m05, Plus_m05, Minus_m05, Sc_m05,
        Std_m06, Plus_m06, Minus_m06, Sc_m06,
        Std_m07, Plus_m07, Minus_m07, Sc_m07,
        Std_m08, Plus_m08, Minus_m08, Sc_m08,
        Std_m09, Plus_m09, Minus_m09, Sc_m09,
        Std_m10, Plus_m10, Minus_m10, Sc_m10,
        Std_m11, Plus_m11, Minus_m11, Sc_m11,
        Std_m12, Plus_m12, Minus_m12, Sc_m12,
        Std_m13, Plus_m13, Minus_m13, Sc_m13,
        Std_m14, Plus_m14, Minus_m14, Sc_m14,
        Std_m15, Plus_m15, Minus_m15, Sc_m15,
        Std_m16, Plus_m16, Minus_m16, Sc_m16,
        Std_m17, Plus_m17, Minus_m17, Sc_m17,
        Std_m18, Plus_m18, Minus_m18, Sc_m18,
        Std_m19, Plus_m19, Minus_m19, Sc_m19,
        Std_m20, Plus_m20, Minus_m20, Sc_m20,
        Std_m21, Plus_m21, Minus_m21, Sc_m21,
    
        Edition, Remark, Check_Status, userEmail
    ];
    try {
        const result = await dbconnect.query(sqlCommand, values);
    
        res.status(200).json({
          success: true,
          msg: 'Data inserted successfully',
          data: result.rows[0],
        });
    } catch (error) {
        console.error('Insert error:', error);
        res.status(500).json({
          success: false,
          msg: 'Insert failed',
          data: error.message,
        });
    }
}

//put Method

const updateMpoint = async (req, res) => {
    const id = req.params.id;
    const userEmail = req.user.email;
    const {
        Drawing_No, Part_No, Type2,
    
        Std_m01, Plus_m01, Minus_m01, Sc_m01,
        Std_m02, Plus_m02, Minus_m02, Sc_m02,
        Std_m03, Plus_m03, Minus_m03, Sc_m03,
        Std_m04, Plus_m04, Minus_m04, Sc_m04,
        Std_m05, Plus_m05, Minus_m05, Sc_m05,
        Std_m06, Plus_m06, Minus_m06, Sc_m06,
        Std_m07, Plus_m07, Minus_m07, Sc_m07,
        Std_m08, Plus_m08, Minus_m08, Sc_m08,
        Std_m09, Plus_m09, Minus_m09, Sc_m09,
        Std_m10, Plus_m10, Minus_m10, Sc_m10,
        Std_m11, Plus_m11, Minus_m11, Sc_m11,
        Std_m12, Plus_m12, Minus_m12, Sc_m12,
        Std_m13, Plus_m13, Minus_m13, Sc_m13,
        Std_m14, Plus_m14, Minus_m14, Sc_m14,
        Std_m15, Plus_m15, Minus_m15, Sc_m15,
        Std_m16, Plus_m16, Minus_m16, Sc_m16,
        Std_m17, Plus_m17, Minus_m17, Sc_m17,
        Std_m18, Plus_m18, Minus_m18, Sc_m18,
        Std_m19, Plus_m19, Minus_m19, Sc_m19,
        Std_m20, Plus_m20, Minus_m20, Sc_m20,
        Std_m21, Plus_m21, Minus_m21, Sc_m21,
    
        Edition, Remark, Check_Status, CreateBy, CheckBy
    } = req.body;
    try {
        // Retrieve current record before update
        const currentValueSql = `SELECT * FROM "M_Point_Inspection" WHERE id = $1`;
        const currentValueResult = await dbconnect.query(currentValueSql, [id]);
        const currentValue = currentValueResult.rows[0];
        const currentValueCreateBy = currentValueResult.rows[0].CreateBy;
        if (!currentValue) {
            return res.status(404).json({
                success: false,
                msg: `ไม่พบข้อมูลที่มีรหัส: ${Part_No}`,
            });
        }
        const sqlCommand = `
            UPDATE "M_Point_Inspection" SET
                "Drawing_No" = $1, "Part_No" = $2, "Type2" = $3,

                "Std_m01" = $4, "Plus_m01" = $5, "Minus_m01" = $6, "Sc_m01" = $7,
                "Std_m02" = $8, "Plus_m02" = $9, "Minus_m02" = $10, "Sc_m02" = $11,
                "Std_m03" = $12, "Plus_m03" = $13, "Minus_m03" = $14, "Sc_m03" = $15,
                "Std_m04" = $16, "Plus_m04" = $17, "Minus_m04" = $18, "Sc_m04" = $19,
                "Std_m05" = $20, "Plus_m05" = $21, "Minus_m05" = $22, "Sc_m05" = $23,
                "Std_m06" = $24, "Plus_m06" = $25, "Minus_m06" = $26, "Sc_m06" = $27,
                "Std_m07" = $28, "Plus_m07" = $29, "Minus_m07" = $30, "Sc_m07" = $31,
                "Std_m08" = $32, "Plus_m08" = $33, "Minus_m08" = $34, "Sc_m08" = $35,
                "Std_m09" = $36, "Plus_m09" = $37, "Minus_m09" = $38, "Sc_m09" = $39,
                "Std_m10" = $40, "Plus_m10" = $41, "Minus_m10" = $42, "Sc_m10" = $43,
                "Std_m11" = $44, "Plus_m11" = $45, "Minus_m11" = $46, "Sc_m11" = $47,
                "Std_m12" = $48, "Plus_m12" = $49, "Minus_m12" = $50, "Sc_m12" = $51,
                "Std_m13" = $52, "Plus_m13" = $53, "Minus_m13" = $54, "Sc_m13" = $55,
                "Std_m14" = $56, "Plus_m14" = $57, "Minus_m14" = $58, "Sc_m14" = $59,
                "Std_m15" = $60, "Plus_m15" = $61, "Minus_m15" = $62, "Sc_m15" = $63,
                "Std_m16" = $64, "Plus_m16" = $65, "Minus_m16" = $66, "Sc_m16" = $67,
                "Std_m17" = $68, "Plus_m17" = $69, "Minus_m17" = $70, "Sc_m17" = $71,
                "Std_m18" = $72, "Plus_m18" = $73, "Minus_m18" = $74, "Sc_m18" = $75,
                "Std_m19" = $76, "Plus_m19" = $77, "Minus_m19" = $78, "Sc_m19" = $79,
                "Std_m20" = $80, "Plus_m20" = $81, "Minus_m20" = $82, "Sc_m20" = $83,
                "Std_m21" = $84, "Plus_m21" = $85, "Minus_m21" = $86, "Sc_m21" = $87,

                "Edition" = $88, "Remark" = $89, "Check_Status" = $90,
                "CreateBy" = $91, "CheckBy" = $92

            WHERE "id" = $93
            RETURNING *;
        `;
        const values = [
            Drawing_No, Part_No, Type2,
        
            Std_m01, Plus_m01, Minus_m01, Sc_m01,
            Std_m02, Plus_m02, Minus_m02, Sc_m02,
            Std_m03, Plus_m03, Minus_m03, Sc_m03,
            Std_m04, Plus_m04, Minus_m04, Sc_m04,
            Std_m05, Plus_m05, Minus_m05, Sc_m05,
            Std_m06, Plus_m06, Minus_m06, Sc_m06,
            Std_m07, Plus_m07, Minus_m07, Sc_m07,
            Std_m08, Plus_m08, Minus_m08, Sc_m08,
            Std_m09, Plus_m09, Minus_m09, Sc_m09,
            Std_m10, Plus_m10, Minus_m10, Sc_m10,
            Std_m11, Plus_m11, Minus_m11, Sc_m11,
            Std_m12, Plus_m12, Minus_m12, Sc_m12,
            Std_m13, Plus_m13, Minus_m13, Sc_m13,
            Std_m14, Plus_m14, Minus_m14, Sc_m14,
            Std_m15, Plus_m15, Minus_m15, Sc_m15,
            Std_m16, Plus_m16, Minus_m16, Sc_m16,
            Std_m17, Plus_m17, Minus_m17, Sc_m17,
            Std_m18, Plus_m18, Minus_m18, Sc_m18,
            Std_m19, Plus_m19, Minus_m19, Sc_m19,
            Std_m20, Plus_m20, Minus_m20, Sc_m20,
            Std_m21, Plus_m21, Minus_m21, Sc_m21,
        
            Edition, Remark, Check_Status,
            currentValueCreateBy, userEmail,
        
            id // ← for WHERE clause
        ];
        //Insert Script
        const updateResult = await dbconnect.query(sqlCommand, values);
        const updatedRecord = updateResult.rows[0];
        res.status(200).json({
          success: true,
          msg: 'Data inserted successfully',
          data: updateResult.rows[0],
        });
        // Log changes
        const columns = [
            "Drawing_No", "Part_No", "Type2",

            "Std_m01", "Plus_m01", "Minus_m01", "Sc_m01",
            "Std_m02", "Plus_m02", "Minus_m02", "Sc_m02",
            "Std_m03", "Plus_m03", "Minus_m03", "Sc_m03",
            "Std_m04", "Plus_m04", "Minus_m04", "Sc_m04",
            "Std_m05", "Plus_m05", "Minus_m05", "Sc_m05",
            "Std_m06", "Plus_m06", "Minus_m06", "Sc_m06",
            "Std_m07", "Plus_m07", "Minus_m07", "Sc_m07",
            "Std_m08", "Plus_m08", "Minus_m08", "Sc_m08",
            "Std_m09", "Plus_m09", "Minus_m09", "Sc_m09",
            "Std_m10", "Plus_m10", "Minus_m10", "Sc_m10",
            "Std_m11", "Plus_m11", "Minus_m11", "Sc_m11",
            "Std_m12", "Plus_m12", "Minus_m12", "Sc_m12",
            "Std_m13", "Plus_m13", "Minus_m13", "Sc_m13",
            "Std_m14", "Plus_m14", "Minus_m14", "Sc_m14",
            "Std_m15", "Plus_m15", "Minus_m15", "Sc_m15",
            "Std_m16", "Plus_m16", "Minus_m16", "Sc_m16",
            "Std_m17", "Plus_m17", "Minus_m17", "Sc_m17",
            "Std_m18", "Plus_m18", "Minus_m18", "Sc_m18",
            "Std_m19", "Plus_m19", "Minus_m19", "Sc_m19",
            "Std_m20", "Plus_m20", "Minus_m20", "Sc_m20",
            "Std_m21", "Plus_m21", "Minus_m21", "Sc_m21",
      
            "Edition", "Remark", "Check_Status", "CreateBy", "CheckBy", "CheckAt"
        ];
        // const action = updated;
        for (const column of columns) {
            const oldValue = currentValue[column];
            const newValue = updatedRecord[column];
            if (oldValue !== newValue) {
                await logUpdate("M_Point_Inspection", column, id, oldValue, newValue, "updated" , userEmail);
            }
        }
    } catch (error) {
        console.error('Insert error:', error);
        res.status(500).json({
          success: false,
          msg: 'Insert failed',
          data: error.message,
        });
    }

}
module.exports = {
    getMpoints,
    getMpoint,
    postMpoint,
    updateMpoint

};
