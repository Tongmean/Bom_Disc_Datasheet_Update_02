//call database connection
const dbconnect = require('../middleware/Dbconnect');
const { logUpdate } = require('../utility/updateLog');
const {updateMultiplebom} = require('../services/bomService')
const nodemailer = require('nodemailer');
// Set up Nodemailer with Outlook SMTP
const transporter = nodemailer.createTransport({
    service: 'Outlook',
    auth: {
      user: 'TEANG_T@su.ac.th',
      pass: 'King0965358947', // Use App password if 2FA is enabled
    },
});

//Get All record
const getBoms = async (req, res) => {
    const mysql = `
        SELECT DISTINCT 
            "bom".*,
            "Drawing"."Part_No" AS "Number"
        FROM 
            "bom"
        LEFT JOIN
            "Drawing" 
        ON 
            "bom"."Drawing_No" = "Drawing"."Compact_No_Modify_Drawing"
        ORDER BY "bom"."id" DESC
    `
        
    try {
        dbconnect.query(mysql, (err, result) => {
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
const getBom = async (req,res) =>{
    const id = req.params.id
    try {
        dbconnect.query('SELECT * FROM "bom" WHERE id = $1' , [id],(err, result) =>{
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

//createbom
const postBom = async (req, res) => {
    const userEmail = req.user.email; // This email comes from requireAuth
    const {
        Code_Fg, Num, Part_No, Sale_Code_Bom, Type_Customer, Customer_Name,
        Start_Sale_Date, Status, Drawing_No, Shim_Attach, Shim_No, Product_Spec_No,
        Data_Sheet_No, Display_Box_Id, Quantity_Display_Box, Outer_Package, Outer_Id,
        Pcs_Per_Set, Additional_Package_Id, Customer_Code, Ref_Code, Emark_Id, End_Sale_Date, Weight, Kit_Id, Check_Status, Production_Code
    } = req.body;

    try {
        // Check for duplicate Code_Fg
        const sqlCheck = `SELECT * FROM "bom" WHERE "Production_Code" = $1`;
        const checkResult = await dbconnect.query(sqlCheck, [Production_Code]);
        // const sqlCheck = `SELECT * FROM "bom" WHERE "Code_Fg" = $1`;
        // const checkResult = await dbconnect.query(sqlCheck, [Code_Fg]);

        if (checkResult.rows.length > 0) {
            return res.status(400).json({
                success: false,
                data: checkResult.rows,
                msg: `รหัสสินค้าสำเร็จรูป: ${Production_Code} มีในฐานข้อมูลอยู่แล้ว กรุณาลองรหัสใหม่!`
            });
        }

        // Insert new BOM entry
        const sqlCommand = `
            INSERT INTO "bom" (
                "Code_Fg", "Num", "Part_No", "Sale_Code_Bom", "Type_Customer", "Customer_Name",
                "Start_Sale_Date", "Status", "Drawing_No", "Shim_Attach", "Shim_No", 
                "Product_Spec_No", "Data_Sheet_No", "Display_Box_Id", "Quantity_Display_Box",
                "Outer_Package","Outer_Id", "Pcs_Per_Set", "Additional_Package_Id", "CreateBy", 
                "Customer_Code", "Ref_Code", "Emark_Id", "End_Sale_Date", "Weight", "Kit_Id", "Check_Status", "Production_Code"
            ) 
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
            ) RETURNING *`;

        const values = [
            Code_Fg, Num, Part_No, Sale_Code_Bom, Type_Customer, Customer_Name,
            Start_Sale_Date, Status, Drawing_No, Shim_Attach, Shim_No, Product_Spec_No,
            Data_Sheet_No, Display_Box_Id, Quantity_Display_Box, Outer_Package, Outer_Id,
            Pcs_Per_Set, Additional_Package_Id, userEmail, Customer_Code, Ref_Code, Emark_Id, End_Sale_Date, Weight, Kit_Id, Check_Status,
            Production_Code
        ];

        const insertResult = await dbconnect.query(sqlCommand, values);
        // Send email notification on success
        // const mailOptions = {
        //     from: 'TEANG_T@su.ac.th',
        //     to: 'tongmeanfc@gmail.com',
        //     subject: 'Notification from Express.js',
        //     text: `This is a success notification from your Express.js application. ${values}`,
        // };

        // transporter.sendMail(mailOptions, (error, info) => {
        //     if (error) {
        //     console.log(error);
        //     return res.status(500).send('Error sending notification.');
        //     }
        //     console.log('Email sent: ' + info.response);
        //     res.status(200).send('Notification sent via Outlook!');
        // });

        return res.status(200).json({
            success: true,
            data: insertResult.rows[0],
            msg: `รหัสสินค้าสำเร็จรูป: ${Code_Fg} บันทึกได้สำเร็จ ครับ`
        });
    } catch (error) {
        console.log('bom error',error )
        return res.status(500).json({
            success: false,
            data: error,
            msg: "มีข้อผิดพลาดเกิดขึ้นระหว่างการบันทึกข้อมูล กรุณาลองอีกครั้ง"
        });
    }
};

//update bom
const updateBom = async (req, res) => {
    const id = req.params.id;
    const userEmail = req.user.email; // Authenticated user email
    const {
        Code_Fg, Num, Part_No, Sale_Code_Bom, Type_Customer, Customer_Name,
        Start_Sale_Date, Status, Drawing_No, Shim_Attach, Shim_No, Product_Spec_No,
        Data_Sheet_No, Display_Box_Id, Quantity_Display_Box, Outer_Package, Outer_Id,
        Pcs_Per_Set, Additional_Package_Id, CreateBy, 
        Customer_Code, Ref_Code, Emark_Id, End_Sale_Date, Weight, Kit_Id, Check_Status, Remark, Production_Code
    } = req.body;
    console.log('Check_Status', Check_Status)
    console.log('Remark', Remark)
    try {
        // Retrieve current record before update
        const currentValueSql = `SELECT * FROM "bom" WHERE id = $1`;
        const currentValueResult = await dbconnect.query(currentValueSql, [id]);
        const currentValue = currentValueResult.rows[0];
        const currentValueCreateBy = currentValueResult.rows[0].CreateBy;
        if (!currentValue) {
            return res.status(404).json({
                success: false,
                msg: `ไม่พบข้อมูลที่มีรหัส: ${Code_Fg}`,
            });
        }

        // Update record
        const updateSql = `
            UPDATE "bom" 
            SET "Code_Fg" = $1, "Num" = $2, "Part_No" = $3, "Sale_Code_Bom" = $4, "Type_Customer" = $5, 
                "Customer_Name" = $6, "Start_Sale_Date" = $7, "Status" = $8, "Drawing_No" = $9, 
                "Shim_Attach" = $10, "Shim_No" = $11, "Product_Spec_No" = $12, "Data_Sheet_No" = $13, 
                "Display_Box_Id" = $14, "Quantity_Display_Box" = $15, "Outer_Package" = $16, "Outer_Id" = $17,
                "Pcs_Per_Set" = $18, "Additional_Package_Id" = $19, "CreateBy" = $20,
                "Customer_Code" = $21, "Ref_Code" = $22, "Emark_Id" = $23, "End_Sale_Date" = $24, "Weight" = $25 , 
                "Kit_Id" = $26, "Check_Status" = $27, "Remark" = $28, "Check_By" = $29 , "Production_Code" = $30
            WHERE "id" = $31 RETURNING *`;

        const values = [
            Code_Fg, Num, Part_No, Sale_Code_Bom, Type_Customer, Customer_Name,
            Start_Sale_Date, Status, Drawing_No, Shim_Attach, Shim_No, Product_Spec_No,
            Data_Sheet_No, Display_Box_Id, Quantity_Display_Box, Outer_Package, Outer_Id,
            Pcs_Per_Set, Additional_Package_Id, currentValueCreateBy,Customer_Code, Ref_Code, Emark_Id, End_Sale_Date, Weight, Kit_Id, Check_Status, Remark,userEmail,Production_Code , id
        ];

        const updateResult = await dbconnect.query(updateSql, values);
        const updatedRecord = updateResult.rows[0];

        // Log changes
        const columns = [
            "Code_Fg", "Num", "Part_No", "Sale_Code_Bom", "Type_Customer", "Customer_Name",
            "Start_Sale_Date", "Status", "Drawing_No", "Shim_Attach", "Shim_No", 
            "Product_Spec_No", "Data_Sheet_No", "Display_Box_Id", "Quantity_Display_Box",
            "Outer_Package","Outer_Id", "Pcs_Per_Set", "Additional_Package_Id", "CreateBy", 
            "Customer_Code", "Ref_Code", "Emark_Id", "End_Sale_Date", "Weight", "Kit_Id", "Check_Status", "Remark" ,"Production_Code"
        ];

        // const action = updated;
        for (const column of columns) {
            const oldValue = currentValue[column];
            const newValue = updatedRecord[column];
            if (oldValue !== newValue) {
                await logUpdate("bom", column, id, oldValue, newValue, "updated" , userEmail);
            }
        }

        // Response
        res.status(200).json({
            success: true,
            data: updatedRecord,
            msg: `อัปเดตข้อมูล: ${Code_Fg} สำเร็จ`,
        });

    } catch (error) {
        console.error("Error updating :", error);
        res.status(500).json({
            success: false,
            msg: `เกิดข้อผิดพลาดขณะอัปเดตข้อมูล: ${Code_Fg} กรุณาลองอีกครั้ง.`,
            data: error.message,
        });
    }
};

const postMultipleBom = async (req, res) => {
    const userEmail = req.user?.email || 'unknown'; // Fallback in case email is missing
    const entries = req.body;

    if (!Array.isArray(entries)) {
        return res.status(400).json({ msg: 'Invalid input format', success: false });
    }

    console.log('Received BOM entries:', entries);

    try {
        // 1. Extract unique keys to check duplicates (e.g., Code_Fg)
        const codesToCheck = entries.map(e => e.Code_Fg);

        // 2. Query existing entries
        const { rows: existingRows } = await dbconnect.query(
            `SELECT "Code_Fg" FROM "bom" WHERE "Code_Fg" = ANY($1)`,
            [codesToCheck]
        );
        const existingCodes = existingRows.map(r => r.Code_Fg);

        // 3. Filter new entries
        const newEntries = entries.filter(e => !existingCodes.includes(e.Code_Fg));

        // 4. Insert new entries
        if (newEntries.length > 0) {
            const insertPromises = newEntries.map(e => {
                return dbconnect.query(
                    `INSERT INTO "bom" (
                        "Code_Fg", "Num", "Part_No", "Sale_Code_Bom", "Customer_Code", "Type_Customer", 
                        "Customer_Name", "Start_Sale_Date", "End_Sale_Date", "Status", "Drawing_No", 
                        "Kit_Id", "Shim_Attach", "Shim_No", "Product_Spec_No", "Data_Sheet_No", 
                        "Display_Box_Id", "Quantity_Display_Box", "Outer_Package", "Outer_Id", 
                        "Pcs_Per_Set", "Additional_Package_Id", "Ref_Code", "Emark_Id", "Weight", "CreateBy", "Check_Status", "Production_Code"
                    ) VALUES (
                        $1, $2, $3, $4, $5, $6,
                        $7, $8, $9, $10, $11,
                        $12, $13, $14, $15, $16,
                        $17, $18, $19, $20,
                        $21, $22, $23, $24, $25, $26, $27, $28
                    ) RETURNING *`,
                    [
                        e.Code_Fg, e.Num, e.Part_No, e.Sale_Code_Bom, e.Customer_Code, e.Type_Customer,
                        e.Customer_Name, e.Start_Sale_Date, e.End_Sale_Date, e.Status, e.Drawing_No,
                        e.Kit_Id, e.Shim_Attach, e.Shim_No, e.Product_Spec_No, e.Data_Sheet_No,
                        e.Display_Box_Id, e.Quantity_Display_Box, e.Outer_Package, e.Outer_Id,
                        e.Pcs_Per_Set, e.Additional_Package_Id, e.Ref_Code, e.Emark_Id, e.Weight, userEmail, "Wait", e.Production_Code
                    ]
                );
            });

            await Promise.all(insertPromises);
        }

        // 5. Return summary
        if(newEntries.length === 0){
            return res.status(400).json({
                msg: `บันทึกรายการไม่สำเร็จเนื่องจากรายการมีในฐานข้อมูลอยู่แล้วและข้อมูลซ้ำ ${existingCodes} รายการ ครับ`,
                success: false,
                inserted: newEntries.map(e => e.Code_Fg),
                duplicates: existingCodes,
                data: `list ข้อมูลบันทึกไปแล้ว ${newEntries.map(e => e.Code_Fg)} และข้อมูลซ้ำ ${existingCodes} รายการ ครับบบ`
            });
        }else{
            return res.status(200).json({
                msg: `✅ บันทึกสำเร็จ ${newEntries.length} รายการ และซ้ำ ${existingCodes.length} รายการ ครับ`,
                success: true,
                inserted: newEntries.map(e => e.Code_Fg),
                duplicates: existingCodes,
                data: `list ข้อมูลบันทึกไปแล้ว ${newEntries.map(e => e.Code_Fg)} และข้อมูลซ้ำ ${existingCodes} รายการ ครับบบ`
            });
        }

    } catch (err) {
        console.error('Error saving BOM entries:', err);
        return res.status(500).json({ 
            msg: '❌ Server error',
            success: false,
            error: err.message 
        });
    }
};

const deleteBom = async (req, res) =>{
    const id = req.params.id
    console.log('id',id)
    try {
        const result = await dbconnect.query(`DELETE FROM "bom" WHERE id = $1`, [id]);
        res.status(200).json({
            date: result.rows[0],
            success: true,
            msg: `No ${id} ถูกลบออกจากฐานข้อมูลแล้ว` 
        }); 
    } catch (error) {
        res.status(400).json({
            success: false,
            msg: `There Problem Accur while Delete Bom ${id}`,
            data: error
        })
    }
   
};


const updateMultiplebomController = async (req, res) => {
    const userEmail = req.user?.email || 'unknown';
    const entries = req.body;

    if (!Array.isArray(entries)) {
        return res.status(400).json({ msg: 'Invalid input format', success: false });
    }

    const client = await dbconnect.connect();

    try {
        await client.query('BEGIN');

        // 1. Extract Code_Fg
        const codesToCheck = entries.map(e => e.id);

        // 2. Fetch ALL existing rows at once
        const { rows: existingRows } = await client.query(
            `SELECT * FROM "bom" WHERE "id" = ANY($1)`,
            [codesToCheck]
        );

        // Map for fast lookup O(1)
        const existingMap = new Map(
            existingRows.map(row => [row.id, row])
        );

        // 3. Split data
        const existEntries = [];
        const newEntries = [];

        for (const e of entries) {
            if (existingMap.has(e.id)) {
                existEntries.push(e);
            } else {
                newEntries.push(e);
            }
        }

        const updatedCodes = [];

        const columns = [
            "Code_Fg", "Num", "Part_No", "Sale_Code_Bom", "Type_Customer", "Customer_Name",
            "Start_Sale_Date", "Status", "Drawing_No", "Shim_Attach", "Shim_No",
            "Product_Spec_No", "Data_Sheet_No", "Display_Box_Id", "Quantity_Display_Box",
            "Outer_Package", "Outer_Id", "Pcs_Per_Set", "Additional_Package_Id", "CreateBy",
            "Customer_Code", "Ref_Code", "Emark_Id", "End_Sale_Date", "Weight", "Kit_Id",
            "Check_Status", "Remark", "Production_Code"
        ];

        // 4. Update existing
        for (const item of existEntries) {
            const currentValue = existingMap.get(item.id);

            if (!currentValue) continue; // safety guard

            const updatePayload = {
                ...item,
                Check_By: userEmail
            };
            // console.log("updatePayload", updatePayload)
            const updated = await updateMultiplebom(updatePayload, client);

            if (!updated || !updated[0]) continue;

            const updatedRow = updated[0];

            updatedCodes.push(item.Code_Fg);

            // Log only changed fields
            for (const column of columns) {
                const oldValue = currentValue[column];
                const newValue = updatedRow[column];

                if (oldValue !== newValue) {
                    await logUpdate(
                        "bom",
                        column,
                        updatedRow.id,
                        oldValue,
                        newValue,
                        "updated",
                        userEmail,
                        client
                    );
                }
            }
        }

        await client.query('COMMIT');

        return res.status(200).json({
            success: true,
            msg: `อัพเดทสำเร็จ ${updatedCodes.join(', ')} || ไม่พบข้อมูล ${newEntries.map(e => e.Code_Fg).join(', ')}`,
            updated_count: updatedCodes.length,
            skipped_count: newEntries.length,
            updated_code_fg: updatedCodes,
            skipped_code_fg: newEntries.map(e => e.Code_Fg)
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error(error);

        return res.status(500).json({
            success: false,
            msg: 'Error while updating BOM',
            error: error.message
        });
    } finally {
        client.release();
    }
};

const updateCheckStatusController = async (req, res) => {
    const userEmail = req.user?.email || 'unknown';
    const payload = req.body
    const entries = payload.items;

    if (!Array.isArray(entries)) {
        return res.status(400).json({ msg: 'Invalid input format', success: false });
    }

    const client = await dbconnect.connect();

    try {
        await client.query('BEGIN');

        // 1. Extract Code_Fg
        const codesToCheck = entries.map(e => e.Code_Fg);

        // 2. Get current values
        const { rows: existingRows } = await client.query(
            `SELECT "id", "Code_Fg", "Check_Status" 
             FROM "bom" 
             WHERE "Code_Fg" = ANY($1)`,
            [codesToCheck]
        );

        // Map for fast lookup
        const existingMap = new Map(
            existingRows.map(row => [row.Code_Fg, row])
        );

        const updatedCodes = [];
        const skippedCodes = [];

        // 3. Loop and update ONLY Check_Status
        for (const item of entries) {
            const current = existingMap.get(item.Code_Fg);

            if (!current) {
                skippedCodes.push(item.Code_Fg);
                continue;
            }

            const oldValue = current.Check_Status;
            const newValue = payload.Check_Status;

            // Skip if no change
            if (oldValue === newValue) continue;

            const result = await client.query(
                `UPDATE "bom"
                 SET "Check_Status" = $1,
                     "Check_By" = $2
                 WHERE "Code_Fg" = $3
                 RETURNING *`,
                [newValue, userEmail, item.Code_Fg]
            );

            if (result.rows.length === 0) continue;

            const updatedRow = result.rows[0];

            updatedCodes.push(item.Code_Fg);

            // Log change
            await logUpdate(
                "bom",
                "Check_Status",
                updatedRow.id,
                oldValue,
                newValue,
                "updated",
                userEmail,
                client
            );
        }

        await client.query('COMMIT');

        return res.status(200).json({
            success: true,
            msg: `อัพเดทสำเร็จ ${updatedCodes.join(', ')} || ไม่พบข้อมูล ${skippedCodes.join(', ')}`,
            updated_count: updatedCodes.length,
            skipped_count: skippedCodes.length,
            updated_code_fg: updatedCodes,
            skipped_code_fg: skippedCodes
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);

        return res.status(500).json({
            success: false,
            msg: 'Error while updating Check_Status',
            error: error.message
        });
    } 
};

module.exports ={
    getBoms,
    getBom,
    postBom,
    updateBom,
    postMultipleBom,
    deleteBom,
    updateMultiplebomController,
    updateCheckStatusController
  
}