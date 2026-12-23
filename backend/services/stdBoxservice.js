const dbconnect = require('../middleware/Dbconnect');
const { logUpdate } = require('../utility/updateLog');

// Fixed: Separate parameters for partno ($1) and code ($2)
const checkDuplicate = async (partno, code) => {
    const sql = `
        SELECT * FROM public.std_box_code
        WHERE partno = $1
        AND code = $2
    `;
    const result = await dbconnect.query(sql, [partno, code]);
    return result.rows;
};

// Optional: Check if header partno already exists in std_box
const checkHeaderDuplicate = async (partno) => {
    const sql = `SELECT * FROM public.std_box WHERE partno = $1`;
    const result = await dbconnect.query(sql, [partno]);
    return result.rows;
};

const postStdbox = async (payload, userEmail) => {
    const { partno, weight, status } = payload;

    const sql = `
        INSERT INTO public.std_box (partno, weight, status, create_by)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `;

    const values = [partno, weight, status, userEmail];
    const result = await dbconnect.query(sql, values);
    return result.rows;
};

const putStdbox = async (payload, userEmail) => {
    const { partno, weight, status } = payload;

    // 1. Retrieve current record before update
    const currentValueSql = `SELECT * FROM public.std_box WHERE partno = $1`;
    const currentValueResult = await dbconnect.query(currentValueSql, [partno]);
    const currentValue = currentValueResult.rows[0];

    if (!currentValue) {
        throw new Error(`Record with partno ${partno} not found`);
    }

    // 2. Update record
    const updateSql = `
        UPDATE public.std_box
        SET weight = $2,
            status = $3
        WHERE partno = $1
        RETURNING *
    `;
    const values = [partno, weight, status];
    const result = await dbconnect.query(updateSql, values);
    const updatedRecord = result.rows[0];

    // 3. Log changes
    const columns = ["partno", "weight", "status"];

    for (const column of columns) {
        const oldValue = currentValue[column];
        const newValue = updatedRecord[column];

        if (oldValue !== newValue) {
            await logUpdate("std_box", column, partno, oldValue, newValue, "updated", userEmail);
        }
    }

    return result.rows;
};

//----------------------------------

const postStdboxcode = async (payload, userEmail) => {
    const { partno, code, size, quantity } = payload;

    const sql = `
        INSERT INTO public.std_box_code (partno, code, size, quantity, create_by)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `;

    const values = [partno, code, size, quantity, userEmail];
    const result = await dbconnect.query(sql, values);
    const createdRecord = result.rows[0];

    if (!createdRecord) {
        return [];
    }

    // 2. Log created values
    const columns = ["partno", "code", "size", "quantity"];

    for (const column of columns) {
        const newValue = createdRecord[column];
        await logUpdate(
            "std_box_code",
            column,
            createdRecord.id, // Fixed: use id from the returned row
            null,             // oldValue is null on INSERT
            newValue,         // newValue is the newly inserted value
            "created",
            userEmail
        );
    }

    return result.rows;
};

const deleteStdboxcode = async (id, userEmail) => {
    // 1. Delete record and return the deleted row
    const sql = `
        DELETE FROM public.std_box_code
        WHERE id = $1
        RETURNING *
    `;
    const result = await dbconnect.query(sql, [id]);
    const deletedRecord = result.rows[0];

    if (!deletedRecord) {
        return [];
    }

    // 2. Log deleted values
    const columns = ["partno", "code", "size", "quantity"];

    for (const column of columns) {
        const oldValue = deletedRecord[column];
        await logUpdate("std_box_code", column, id, oldValue, null, "deleted", userEmail);
    }

    return result.rows;
};

const putStdboxcode = async (payload, userEmail) => {
    const { id, partno, code, size, quantity } = payload;

    // 1. Retrieve current record before update
    const currentValueSql = `SELECT * FROM public.std_box_code WHERE id = $1`;
    const currentValueResult = await dbconnect.query(currentValueSql, [id]);
    const currentValue = currentValueResult.rows[0];

    if (!currentValue) {
        throw new Error(`Record with id ${id} not found`);
    }

    // 2. Update record
    const updateSql = `
        UPDATE public.std_box_code
        SET partno = $2,
            code = $3,
            size = $4,
            quantity = $5
        WHERE id = $1
        RETURNING *
    `;
    const values = [id, partno, code, size, quantity];
    const result = await dbconnect.query(updateSql, values);
    const updatedRecord = result.rows[0];

    // 3. Log changes
    const columns = ["partno", "code", "size", "quantity"];

    for (const column of columns) {
        const oldValue = currentValue[column];
        const newValue = updatedRecord[column];

        if (oldValue !== newValue) {
            await logUpdate("std_box_code", column, id, oldValue, newValue, "updated", userEmail);
        }
    }

    return result.rows;
};

//----------------------------------

const getBoxlayoutCode = async () => {
    const sql = `
        SELECT * FROM public.std_box_code_layout
    `;
    const result = await dbconnect.query(sql);
    // const result1 = await dbconnect.query(`SELECT * FROM public.std_box_code ORDER BY id ASC `);

    return result.rows
            
};
//----------------
const getSingle = async (payload) => {

    const resultPartno = await dbconnect.query(`SELECT * FROM public.std_box WHERE partno = $1`, [payload]);
    const resultPartnocode = await dbconnect.query(`SELECT * FROM public.std_box_code WHERE partno = $1`, [payload]);
    return {
        header: resultPartno.rows,
        detail: resultPartnocode.rows
    }
};

module.exports = {
    checkDuplicate,
    checkHeaderDuplicate,
    postStdbox,
    putStdbox,
    postStdboxcode,
    putStdboxcode,
    getBoxlayoutCode,
    deleteStdboxcode,
    getSingle,
    putStdboxcode
};