const dbconnect = require('../middleware/Dbconnect');
const updateMultipleshimService = async (payload) => {
    const updateSql = `
        UPDATE "Shim" SET "Compact_No_Modify" = $1, "Part_No" = $2, "Name_SP1" = $3, "Erp_Id_SP1" = $4, "Id_SP1" = $5, "Quantity_SP1" = $6, "Name_SP2" = $7, "Erp_Id_SP2" = $8, "Id_SP2" = $9, "Quantity_SP2" = $10, "Name_SP3" = $11, "Erp_Id_SP3" = $12, "Id_SP3" = $13, "Quantity_SP3" = $14, "Status" = $15 WHERE "id" = $16 RETURNING *

        `;
    const values = [
        payload.Compact_No_Modify,
        payload.Part_No,
        payload.Name_SP1,
        payload.Erp_Id_SP1,
        payload.Id_SP1,
        payload.Quantity_SP1,
        payload.Name_SP2,
        payload.Erp_Id_SP2,
        payload.Id_SP2,
        payload.Quantity_SP2,
        payload.Name_SP3 || "-",
        payload.Erp_Id_SP3 || "-",
        payload.Id_SP3 || "-",
        payload.Quantity_SP3 || "-",
        // payload.CreateBy,
        payload.Status,
        payload.id
    ];
    const result = await dbconnect.query(updateSql, values);
    return result.rows;
};

module.exports = {
    updateMultipleshimService
}