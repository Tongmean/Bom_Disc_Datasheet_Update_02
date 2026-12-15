
//call database connection
const dbconnect = require('../middleware/Dbconnect');
const { logUpdate } = require('../utility/updateLog');

//Get all record
const getOuters = async (req, res) => {
    try {
        dbconnect.query(`SELECT * FROM "Outer" ORDER BY -id ASC`, (err, result) => {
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
};

//Get Single record by id
const getOuter = async (req,res) =>{
    const id = req.params.id
    try {
        dbconnect.query('SELECT * FROM "Outer" WHERE id = $1' , [id],(err, result) =>{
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

//post outer
const postOuter = async (req, res) =>{
    const userEmail = req.user.email; // This email comes from requireAuth
    const { Outer_Id, Erp_Id_Outer, Name_Erp_Outer, Num_Outer, Erp_Id_Inner, Name_Erp_Inner, Die_Cut, Set_Per_Outer, Outer_Per_pallet, Set_Per_Pallet, CreateBy, Corner_Paper_Erp_Id_1, Corner_Paper_Erp_Name_1, Corner_Num_1, Corner_Paper_Erp_Id_2, Corner_Paper_Erp_Name_2, Corner_Num_2, Weight,
        Plywood_Erp_Id, Plywood_Erp_Name, Plywood_Num, Palete_Erp_Id, Palete_Erp_Name, Palete_Num, Corrugate_paper_Erp_Id, Corrugate_paper_Erp_Name, Corrugate_paper_Num
     } = req.body;
    try {
        // Check for duplicate Outer_Id
        const sqlCheck = `SELECT * FROM "Outer" WHERE "Outer_Id" = $1`;
        const checkResult = await dbconnect.query(sqlCheck, [Outer_Id]);

        if (checkResult.rows.length > 0) {
            return res.status(400).json({
                success: false,
                data: checkResult.rows,
                msg: `รหัสสินค้าสำเร็จรูป: ${Outer_Id} มีในฐานข้อมูลอยู่แล้ว กรุณาลองรหัสใหม่!`
            });
        }
        //Insert New Record
        const sqlCommand = `INSERT INTO "Outer" ("Outer_Id", "Erp_Id_Outer", "Name_Erp_Outer", "Num_Outer", "Erp_Id_Inner", "Name_Erp_Inner", "Die_Cut", "Set_Per_Outer", "Outer_Per_pallet", "Set_Per_Pallet", "CreateBy", "Corner_Paper_Erp_Id_1", "Corner_Paper_Erp_Name_1", "Corner_Num_1", "Corner_Paper_Erp_Id_2", "Corner_Paper_Erp_Name_2", "Corner_Num_2", "Weight", "Plywood_Erp_Id", "Plywood_Erp_Name", "Plywood_Num", "Palete_Erp_Id", "Palete_Erp_Name", "Palete_Num", "Corrugate_paper_Erp_Id", "Corrugate_paper_Erp_Name", "Corrugate_paper_Num")
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27) RETURNING *
        `;
        const values = [Outer_Id, Erp_Id_Outer, Name_Erp_Outer, Num_Outer, Erp_Id_Inner, Name_Erp_Inner, Die_Cut ,Set_Per_Outer, Outer_Per_pallet, Set_Per_Pallet, userEmail, Corner_Paper_Erp_Id_1, Corner_Paper_Erp_Name_1, Corner_Num_1, Corner_Paper_Erp_Id_2, Corner_Paper_Erp_Name_2, Corner_Num_2, Weight, Plywood_Erp_Id, Plywood_Erp_Name, Plywood_Num, Palete_Erp_Id, Palete_Erp_Name, Palete_Num, Corrugate_paper_Erp_Id, Corrugate_paper_Erp_Name, Corrugate_paper_Num];

        const insertResult = await dbconnect.query(sqlCommand, values);

        return res.status(200).json({
            success: true,
            data: insertResult.rows,
            msg: `รหัสกล่อง: ${Outer_Id} บันทึกได้สำเร็จ ครับ`
        });
    } catch (error) {
        console.log('Outer post', error)
        return res.status(500).json({
            success: false,
            data: error,
            msg: "มีข้อผิดพลาดเกิดขึ้นระหว่างการบันทึกข้อมูล กรุณาลองอีกครั้ง"
        });
    }

}

//update outer
const updateOuter = async (req, res) =>{
    const id = req.params.id;
    const userEmail = req.user.email; // Authenticated user email
    const { Outer_Id, Erp_Id_Outer, Name_Erp_Outer, Num_Outer, Erp_Id_Inner, Name_Erp_Inner, Die_Cut, Set_Per_Outer, Outer_Per_pallet, Set_Per_Pallet, CreateBy, Corner_Paper_Erp_Id_1, Corner_Paper_Erp_Name_1, Corner_Num_1, Corner_Paper_Erp_Id_2, Corner_Paper_Erp_Name_2, Corner_Num_2, Weight,Plywood_Erp_Id, Plywood_Erp_Name, Plywood_Num, Palete_Erp_Id, Palete_Erp_Name, Palete_Num, Corrugate_paper_Erp_Id, Corrugate_paper_Erp_Name, Corrugate_paper_Num } = req.body;
    try {
        // Retrieve current record before update
        const currentValueSql = `SELECT * FROM "Outer" WHERE id = $1`;
        const currentValueResult = await dbconnect.query(currentValueSql, [id]);
        const currentValue = currentValueResult.rows[0];
        //Check if currentValue Exist
        if (!currentValue) {
            return res.status(404).json({
                success: false,
                msg: `ไม่พบข้อมูลที่มีรหัส: ${Outer_Id}`,
            });
        }
        //Update Query
        // const updateSql = `UPDATE "Outer" SET "Outer_Id" = $1, "Erp_Id_Outer" = $2, "Name_Erp_Outer" = $3, "Num_Outer" = $4, "Erp_Id_Inner" = $5, "Name_Erp_Inner" = $6, "Die_Cut" = $7, "Set_Per_Outer" = $8, "Outer_Per_pallet" = $9, "Set_Per_Pallet" = $10, "CreateBy" = $11 WHERE "id" = $12 RETURNING *`;
        // const values = [Outer_Id, Erp_Id_Outer, Name_Erp_Outer, Num_Outer, Erp_Id_Inner, Name_Erp_Inner, Die_Cut, Set_Per_Outer, Outer_Per_pallet, Set_Per_Pallet, CreateBy, id];
        const updateSql = `
            UPDATE "Outer" 
            SET "Outer_Id" = $1, 
                "Erp_Id_Outer" = $2, 
                "Name_Erp_Outer" = $3, 
                "Num_Outer" = $4, 
                "Erp_Id_Inner" = $5, 
                "Name_Erp_Inner" = $6, 
                "Die_Cut" = $7, 
                "Set_Per_Outer" = $8, 
                "Outer_Per_pallet" = $9, 
                "Set_Per_Pallet" = $10, 
                "CreateBy" = $11,
                "Corner_Paper_Erp_Id_1" = $12,
                "Corner_Paper_Erp_Name_1" = $13,
                "Corner_Num_1" = $14,
                "Corner_Paper_Erp_Id_2" = $15,
                "Corner_Paper_Erp_Name_2" = $16,
                "Corner_Num_2" = $17,
                "Weight" = $18,
                "Plywood_Erp_Id" = $19,
                "Plywood_Erp_Name" = $20,
                "Plywood_Num" = $21,
                "Palete_Erp_Id" = $22,
                "Palete_Erp_Name" = $23,
                "Palete_Num" = $24,
                "Corrugate_paper_Erp_Id" = $25,
                "Corrugate_paper_Erp_Name" = $26,
                "Corrugate_paper_Num" = $27
            WHERE "id" = $28
            RETURNING *
        `;

        const values = [
        Outer_Id, Erp_Id_Outer, Name_Erp_Outer, Num_Outer,
        Erp_Id_Inner, Name_Erp_Inner, Die_Cut, Set_Per_Outer,
        Outer_Per_pallet, Set_Per_Pallet, CreateBy,
        Corner_Paper_Erp_Id_1, Corner_Paper_Erp_Name_1, Corner_Num_1,
        Corner_Paper_Erp_Id_2, Corner_Paper_Erp_Name_2, Corner_Num_2,
        Weight, Plywood_Erp_Id, Plywood_Erp_Name, Plywood_Num, Palete_Erp_Id, Palete_Erp_Name, Palete_Num,
        Corrugate_paper_Erp_Id, Corrugate_paper_Erp_Name, Corrugate_paper_Num, id
        ];
        const updateResult = await dbconnect.query(updateSql, values);
        const updatedRecord = updateResult.rows[0];

        const columns = [
            "Outer_Id", "Erp_Id_Outer", "Name_Erp_Outer", "Num_Outer", "Erp_Id_Inner", "Name_Erp_Inner", "Die_Cut", "Set_Per_Outer", "Outer_Per_pallet", "Set_Per_Pallet", "CreateBy", "Corner_Paper_Erp_Id_1", "Corner_Paper_Erp_Name_1", "Corner_Num_1", "Corner_Paper_Erp_Id_2", "Corner_Paper_Erp_Name_2", "Corner_Num_2", "Weight", "Plywood_Erp_Id", "Plywood_Erp_Name", "Plywood_Num", "Palete_Erp_Id", "Palete_Erp_Name", "Palete_Num", "Corrugate_paper_Erp_Id", "Corrugate_paper_Erp_Name", "Corrugate_paper_Num"
        ];
        for (const column of columns) {
            const oldValue = currentValue[column];
            const newValue = req.body[column];
            if (oldValue !== newValue) {
                await logUpdate("Outer", column, id, oldValue, newValue, "updated" , userEmail);
            }
        }

        // Response
        res.status(200).json({
            success: true,
            data: updatedRecord,
            msg: `อัปเดตข้อมูล: ${Outer_Id} สำเร็จ`,
        });        

    } catch (error) {
        console.error("Error updating BOM:", error);
        res.status(500).json({
            success: false,
            msg: `เกิดข้อผิดพลาดขณะอัปเดตข้อมูล: ${Outer_Id} กรุณาลองอีกครั้ง.`,
            data: error.message,
        });
    }

}



const deleteOuter = async (req, res) =>{
    const id = req.params.id
    console.log('id',id)
    try {
        const result = await dbconnect.query(`DELETE FROM "Outer" WHERE id = $1`, [id]);
        res.status(200).json({
            data: result.rows[0],
            success: true,
            msg: `No ${id} ถูกลบออกจากฐานข้อมูลแล้ว` 
        }); 
    } catch (error) {
        res.status(400).json({
            success: false,
            msg: `There Problem Accur while Delete Material ${id}`,
            data: error
        })
    }
   
};


module.exports = {
    getOuters,
    getOuter,
    postOuter,
    updateOuter,
    deleteOuter

}