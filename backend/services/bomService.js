const dbconnect = require('../middleware/Dbconnect');


const updateMultiplebom = async (payload) => {
    const updateSql = `
        UPDATE "bom" 
        SET "Code_Fg" = $1, "Num" = $2, "Part_No" = $3, "Sale_Code_Bom" = $4, "Type_Customer" = $5, 
            "Customer_Name" = $6, "Start_Sale_Date" = $7, "Status" = $8, "Drawing_No" = $9, 
            "Shim_Attach" = $10, "Shim_No" = $11, "Product_Spec_No" = $12, "Data_Sheet_No" = $13, 
            "Display_Box_Id" = $14, "Quantity_Display_Box" = $15, "Outer_Package" = $16, "Outer_Id" = $17,
            "Pcs_Per_Set" = $18, "Additional_Package_Id" = $19,
            "Customer_Code" = $20, "Ref_Code" = $21, "Emark_Id" = $22, "End_Sale_Date" = $23, "Weight" = $24, 
            "Kit_Id" = $25, "Check_Status" = $26, "Remark" = $27, "Check_By" = $28, "Production_Code" = $29
        WHERE "id" = $30
        RETURNING *;
    `;
    const values = [
        payload.Code_Fg,           // $1  ← now in SET
        payload.Num,
        payload.Part_No,
        payload.Sale_Code_Bom,
        payload.Type_Customer,
        payload.Customer_Name,
        payload.Start_Sale_Date,
        payload.Status,
        payload.Drawing_No,
        payload.Shim_Attach,
        payload.Shim_No,
        payload.Product_Spec_No,
        payload.Data_Sheet_No,
        payload.Display_Box_Id,
        payload.Quantity_Display_Box,
        payload.Outer_Package,
        payload.Outer_Id,
        payload.Pcs_Per_Set,
        payload.Additional_Package_Id,
        payload.Customer_Code,
        payload.Ref_Code,
        payload.Emark_Id,
        payload.End_Sale_Date,
        payload.Weight,
        payload.Kit_Id,
        payload.Check_Status,
        payload.Remark,
        payload.userEmail || null,  // $28 Check_By
        payload.Production_Code,
        payload.id                  // $29 ← WHERE id
    ];

    const result = await dbconnect.query(updateSql, values);
    return result.rows;
};

module.exports = {
    updateMultiplebom
}