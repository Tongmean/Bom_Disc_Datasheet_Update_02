const Service = require('../services/stdBoxservice'); // Adjust path as needed
const dbconnect = require('../middleware/Dbconnect');
const { create_log } = require('../utility/updateLog'); // Adjust path if needed


const getAlllayoutCode = async (req, res) => {
    try {
        const result = await Service.getBoxlayoutCode()      

        res.status(200).json({
            success: true,
            msg: 'ดึงข้อมูลทั้งหมดได้สำเร็จ',
            data: result
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
        success: false,
        msg: 'มีปัญหาเกิดขึ้นระหว่างการดึงข้อมูล',
        error: error.message
        });
    }
};


const poststdboxController = async (req, res) => {
    // console.log("Received request body:", req.body); // Log the incoming request body for debugging
    // console.log("Received request body:", req.user); // Log the incoming request body for debugging
    const userEmail = req.user.email; // Authenticated user email
    const payload = req.body
    // console.log("received payload:", req.body); // Log the incoming request body for debugging
    // Supports req.body later; using your test array for now
    // const payload = [
    //     {
    //         header: {
    //             part_no: "IZ009",
    //             weight: "1.2",
    //             status: "active"
    //         },
    //         detail: [
    //             {
    //                 code: "EDR",
    //                 size: "L",
    //                 quantity: '10'
    //             }
    //         ]
    //     }
    // ];
    // const payload = Array.isArray(req.body) ? req.body : [req.body];

    try {
        await dbconnect.query('BEGIN');

        const insertedHeaders = [];
        const insertedDetails = [];

        for (const entry of payload) {
            const { header, detail } = entry;
            const partno = header.part_no; // Map part_no -> partno

            // 1. Insert Header (std_box)
            // Optional: check if header already exists first
            const headerExists = await Service.checkHeaderDuplicate(partno);
            let headerResult;

            if (headerExists.length === 0) {
                headerResult = await Service.postStdbox(
                    {
                        partno: partno,
                        weight: header.weight,
                        status: header.status
                    },
                    userEmail
                );
                insertedHeaders.push(headerResult[0]);
                // await create_log("std_box", headerResult[0].partno, userEmail);
            }

            // 2. Normalize detail to an array so it works for both single object and multiple items
            const detailsArray = Array.isArray(detail) ? detail : [detail];

            for (const item of detailsArray) {
                // Check duplicate for partno + code in std_box_code
                const duplicate = await Service.checkDuplicate(partno, item.code);
                if (duplicate.length > 0) {
                    await dbconnect.query('ROLLBACK');
                    return res.status(400).json({
                        success: false,
                        data: duplicate[0],
                        msg: `รหัส: ${partno} กับ Code: ${item.code} มีในฐานข้อมูลอยู่แล้ว!`
                    });
                }

                // Insert Detail (std_box_code)
                const detailResult = await Service.postStdboxcode(
                    {
                        partno: partno,
                        code: item.code,
                        size: item.size,
                        quantity: item.quantity
                    },
                    userEmail
                );

                insertedDetails.push(detailResult[0]);
                // await create_log("std_box_code", detailResult[0].id, userEmail);
            }
        }

        await dbconnect.query('COMMIT');

        res.status(200).json({
            success: true,
            msg: `Save record successful: ${insertedHeaders.map(h => h.partno).join(', ')}`,
            data: {
                headers: insertedHeaders,
                details: insertedDetails
            }
        });

    } catch (error) {
        await dbconnect.query('ROLLBACK');
        console.error(error);
        res.status(500).json({
            success: false,
            msg: 'มีปัญหาเกิดขึ้นระหว่างการบันทึกข้อมูล',
            error: error.message
        });
    }
};


// const updatestdboxController = async (req, res) => {
//     const userEmail = req.user.email;
//     const payload = Array.isArray(req.body) ? req.body : [req.body];
//     // const payload = [
//     //     {
//     //         header: {
//     //             part_no: "IZ009",
//     //             weight: "1.2",
//     //             status: "active"
//     //         },
//     //         detail: [
//     //             {
//     //                 id: 100
//     //                 code: "EDR",
//     //                 size: "L",
//     //                 quantity: '10'
//     //             }
//     //         ]
//     //     }
//     // ];
//     try {
//         await dbconnect.query('BEGIN');

//         const updatedHeaders = [];
//         const processedDetails = [];
//         const deletedDetails = [];

//         for (const entry of payload) {
//             const { header, detail } = entry;
//             const partno = header.part_no; // Map part_no -> partno

//             // 1. Check & Update Header (std_box)
//             const headerExists = await Service.checkHeaderDuplicate(partno);
//             if (headerExists.length === 0) {
//                 await dbconnect.query('ROLLBACK');
//                 return res.status(404).json({
//                     success: false,
//                     msg: `ไม่พบรหัสสินค้า (partno): ${partno} ในฐานข้อมูล!`
//                 });
//             }

//             const headerResult = await Service.putStdbox(
//                 {
//                     partno: partno,
//                     weight: header.weight,
//                     status: header.status
//                 },
//                 userEmail
//             );
//             updatedHeaders.push(headerResult[0]);

//             // Normalize detail to an array
//             const detailsArray = Array.isArray(detail) ? detail : [detail];

//             // 2. Get existing details by partno
//             // const existingDetailResult = (await Service.getSingle(partno).partno);
//             // 2. Get existing details by partno
//             const singleData = await Service.getSingle({ partno });
//             const existingDetailResult = singleData.partnocode;

//             // 3. Map existing IDs
//             const existingDetailIds = existingDetailResult.map(i => i.id);

//             // 4. Map incoming IDs (only ones that have a valid id)
//             const incomingDetailIds = detailsArray
//                 .filter(i => i.id && i.id !== "")
//                 .map(i => i.id);

//             // 5. Delete rows that exist in DB but are NOT in the incoming payload
//             const toDelete = existingDetailIds.filter(id => !incomingDetailIds.includes(id));

//             if (toDelete.length > 0) {
//                 for (const id of toDelete) {
//                     const deletedResult = await Service.deleteStdboxcode(id, userEmail);
//                     if (deletedResult[0]) {
//                         deletedDetails.push(deletedResult[0].id);
//                     }
//                 }
//             }

//             // 6. Loop to PUT (has id) or POST (no id)
//             for (const item of detailsArray) {
//                 const detailPayload = {
//                     id: item.id,
//                     partno: partno,
//                     code: item.code,
//                     size: item.size,
//                     quantity: item.quantity
//                 };

//                 // Check duplicate partno + code
//                 const duplicate = await Service.checkDuplicate(partno, item.code);

//                 if (item.id && item.id !== "") {
//                     // Updating existing row: ignore duplicate if it's the same row (same id)
//                     const isDuplicateOther = duplicate.some(row => row.id !== item.id);
//                     if (isDuplicateOther) {
//                         await dbconnect.query('ROLLBACK');
//                         return res.status(400).json({
//                             success: false,
//                             data: duplicate[0],
//                             msg: `รหัส: ${partno} กับ Code: ${item.code} มีในฐานข้อมูลอยู่แล้ว!`
//                         });
//                     }

//                     const putResult = await Service.putStdboxcode(detailPayload, userEmail);
//                     processedDetails.push(putResult[0]);
//                 } else {
//                     // Inserting new row: any existing match is a duplicate
//                     if (duplicate.length > 0) {
//                         await dbconnect.query('ROLLBACK');
//                         return res.status(400).json({
//                             success: false,
//                             data: duplicate[0],
//                             msg: `รหัส: ${partno} กับ Code: ${item.code} มีในฐานข้อมูลอยู่แล้ว!`
//                         });
//                     }

//                     const postResult = await Service.postStdboxcode(detailPayload, userEmail);
//                     processedDetails.push(postResult[0]);
//                 }
//             }
//         }

//         await dbconnect.query('COMMIT');

//         res.status(200).json({
//             success: true,
//             msg: `Update record successful: ${updatedHeaders.map(h => h.partno).join(', ')}`,
//             data: {
//                 headers: updatedHeaders,
//                 details: processedDetails,
//                 deleted_ids: deletedDetails
//             }
//         });

//     } catch (error) {
//         await dbconnect.query('ROLLBACK');
//         console.error(error);
//         res.status(500).json({
//             success: false,
//             msg: 'มีปัญหาเกิดขึ้นระหว่างการอัปเดตข้อมูล',
//             error: error.message
//         });
//     }
// };


// const updatestdboxController = async (req, res) => {
//     const userEmail = req.user.email;
//     const payload = Array.isArray(req.body) ? req.body : [req.body];
//     console.log("received payload:", req.body); // Log the incoming request body for debugging

//       // const payload = [
//     //     {
//     //         header: {
//     //             part_no: "IZ009",
//     //             weight: "1.2",
//     //             status: "active"
//     //         },
//     //         detail: [
//     //             {
//     //                    id : "100",
//     //                 code: "EDR",
//     //                 size: "L",
//     //                 quantity: '10'
//     //             }
//     //         ]
//     //     }
//     // ];
//     try {
//         await dbconnect.query('BEGIN');

//         const updatedHeaders = [];
//         const processedDetails = [];
//         const deletedDetails = [];

//         for (const entry of payload) {
//             const { header, detail } = entry;
//             const partno = header.part_no; // Map part_no -> partno

//             // 1. Check & Update Header (std_box)
//             const headerExists = await Service.checkHeaderDuplicate(partno);
//             if (headerExists.length === 0) {
//                 await dbconnect.query('ROLLBACK');
//                 return res.status(404).json({
//                     success: false,
//                     msg: `ไม่พบรหัสสินค้า (partno): ${partno} ในฐานข้อมูล!`
//                 });
//             }

//             const headerResult = await Service.putStdbox(
//                 {
//                     partno: partno,
//                     weight: header.weight,
//                     status: header.status
//                 },
//                 userEmail
//             );
//             updatedHeaders.push(headerResult[0]);

//             // Normalize detail to an array
//             const detailsArray = Array.isArray(detail) ? detail : [detail];

//             // 2. Get existing details by partno
//             const singleData = await Service.getSingle({ partno });
//             const existingDetailResult = singleData.partnocode;

//             // 3. Map existing IDs
//             const existingDetailIds = existingDetailResult.map(i => i.id);

//             // 4. Map incoming IDs (only ones that have a valid id)
//             const incomingDetailIds = detailsArray
//                 .filter(i => i.id && i.id !== "")
//                 .map(i => i.id);

//             // 5. Delete rows that exist in DB but are NOT in the incoming payload
//             const toDelete = existingDetailIds.filter(id => !incomingDetailIds.includes(id));

//             if (toDelete.length > 0) {
//                 for (const id of toDelete) {
//                     const deletedResult = await Service.deleteStdboxcode(id, userEmail);
//                     if (deletedResult[0]) {
//                         deletedDetails.push(deletedResult[0].id);
//                     }
//                 }
//             }

//             // 6. Loop to PUT (has id) or POST (no id)
//             for (const item of detailsArray) {
//                 const detailPayload = {
//                     id: item.id,
//                     partno: partno,
//                     code: item.code,
//                     size: item.size,
//                     quantity: item.quantity
//                 };

//                 // Check duplicate partno + code
//                 const duplicate = await Service.checkDuplicate(partno, item.code);

//                 if (item.id && item.id !== "") {
//                     // Updating existing row: ignore duplicate if it's the same row (same id)
//                     const isDuplicateOther = duplicate.some(row => row.id !== item.id);
//                     if (isDuplicateOther) {
//                         await dbconnect.query('ROLLBACK');
//                         return res.status(400).json({
//                             success: false,
//                             data: duplicate[0],
//                             msg: `รหัส: ${partno} กับ Code: ${item.code} มีในฐานข้อมูลอยู่แล้ว!`
//                         });
//                     }

//                     const putResult = await Service.putStdboxcode(detailPayload, userEmail);
//                     processedDetails.push(putResult[0]);
//                 } else {
//                     // Inserting new row: any existing match is a duplicate
//                     if (duplicate.length > 0) {
//                         await dbconnect.query('ROLLBACK');
//                         return res.status(400).json({
//                             success: false,
//                             data: duplicate[0],
//                             msg: `รหัส: ${partno} กับ Code: ${item.code} มีในฐานข้อมูลอยู่แล้ว!`
//                         });
//                     }

//                     const postResult = await Service.postStdboxcode(detailPayload, userEmail);
//                     processedDetails.push(postResult[0]);
//                 }
//             }
//         }

//         await dbconnect.query('COMMIT');

//         res.status(200).json({
//             success: true,
//             msg: `Update record successful: ${updatedHeaders.map(h => h.partno).join(', ')}`,
//             data: {
//                 headers: updatedHeaders,
//                 details: processedDetails,
//                 deleted_ids: deletedDetails
//             }
//         });

//     } catch (error) {
//         await dbconnect.query('ROLLBACK');
//         console.error(error);
//         res.status(500).json({
//             success: false,
//             msg: 'มีปัญหาเกิดขึ้นระหว่างการอัปเดตข้อมูล',
//             error: error.message
//         });
//     }
// };


// const getAllcodebyidController = async (req, res) => {
//     console.log("req.body", req.body)
//     try {
//         const payload = req.body?.payload;

//         if (!Array.isArray(payload)) {
//             return res.status(400).json({
//                 success: false,
//                 msg: "payload must be an array"
//             });
//         }

//         const results = [];

//         for (let i = 0; i < payload.length; i++) {
//             const id = payload[i];

//             const result = await Service.getSingle({id});

//             if (result?.length > 0) {
//                 results.push(result[0]);
//             }
//         // console.log("result", result)

//         }
//         // console.log("results", results)
//         return res.status(200).json({
//             success: true,
//             msg: 'ดึงข้อมูลทั้งหมดได้สำเร็จ',
//             data: results
//         });

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({
//             success: false,
//             msg: 'มีปัญหาเกิดขึ้นระหว่างการดึงข้อมูล',
//             error: error.message
//         });
//     }
// };

const getAllcodebyidController = async (req, res) => {
    // console.log("req.body", req.body);
    // {
    //     "payload":[
    //         "100", "102"
    //         ]
    // }
        
    try {
        const payload = req.body?.payload;

        if (!Array.isArray(payload)) {
            return res.status(400).json({
                success: false,
                msg: "payload must be an array"
            });
        }

        const fetched = await Promise.all(
            payload.map(async (id) => {
                const result = await Service.getSingle(id);
                return { id, ...result };
            })
        );

        // Keep only items that have data in header or detail
        const results = fetched.filter(
            (item) => item.header?.length > 0 || item.detail?.length > 0
        );

        return res.status(200).json({
            success: true,
            msg: 'ดึงข้อมูลทั้งหมดได้สำเร็จ',
            data: results
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            msg: 'มีปัญหาเกิดขึ้นระหว่างการดึงข้อมูล',
            error: error.message
        });
    }
};


const updatestdboxController = async (req, res) => {
    const userEmail = req.user.email;
    const payload = Array.isArray(req.body) ? req.body : [req.body];
    console.log("received payload:", JSON.stringify(req.body, null, 2));

    try {
        await dbconnect.query('BEGIN');

        const updatedHeaders = [];
        const processedDetails = [];
        const deletedDetails = [];

        for (const entry of payload) {
            const { header, detail } = entry;
            const partno = header.part_no;

            // 1. Check & Update Header (std_box)
            const headerExists = await Service.checkHeaderDuplicate(partno);
            if (headerExists.length === 0) {
                await dbconnect.query('ROLLBACK');
                return res.status(404).json({
                    success: false,
                    msg: `ไม่พบรหัสสินค้า (partno): ${partno} ในฐานข้อมูล!`
                });
            }

            const headerResult = await Service.putStdbox(
                {
                    partno: partno,
                    weight: header.weight,
                    status: header.status
                },
                userEmail
            );
            updatedHeaders.push(headerResult[0]);

            // Normalize detail to an array safely
            const detailsArray = Array.isArray(detail) ? detail : (detail ? [detail] : []);

            // 2. Check duplicate `code` within the incoming payload itself
            const seenCodes = new Set();
            for (const item of detailsArray) {
                const normalizedCode = String(item.code || "").trim().toUpperCase();
                if (seenCodes.has(normalizedCode)) {
                    await dbconnect.query('ROLLBACK');
                    return res.status(400).json({
                        success: false,
                        data: item,
                        msg: `พบ Code: ${item.code} ซ้ำกันในรายการที่ส่งมาสำหรับรหัส: ${partno}!`
                    });
                }
                seenCodes.add(normalizedCode);
            }

            // 3. Get existing details by partno
            // const singleData = await Service.getSingle({ partno });
            // const existingDetailResult = (singleData.partnocode || []).data || [];
            // 3. Get existing details by partno
            const singleData = await Service.getSingle(partno);
            const existingDetailResult = singleData.detail || [];
            // 4. Map existing IDs as Strings
            const existingDetailIds = existingDetailResult.map(i => String(i.id));

            // 5. Map incoming IDs as Strings (only ones that have a valid id)
            const incomingDetailIds = detailsArray
                .filter(i => i.id !== undefined && i.id !== null && String(i.id).trim() !== "")
                .map(i => String(i.id));

            // 6. Delete rows that exist in DB but are NOT in the incoming payload
            const toDelete = existingDetailIds.filter(id => !incomingDetailIds.includes(id));

            for (const id of toDelete) {
                const deletedResult = await Service.deleteStdboxcode(id, userEmail);
                if (deletedResult && deletedResult[0]) {
                    deletedDetails.push(deletedResult[0].id);
                }
            }

            // 7. Loop to PUT (has id) or POST (no id)
            for (const item of detailsArray) {
                const hasId = item.id !== undefined && item.id !== null && String(item.id).trim() !== "";
                const currentId = hasId ? String(item.id).trim() : null;

                const detailPayload = {
                    id: currentId,
                    partno: partno,
                    code: String(item.code || "").trim(),
                    size: item.size,
                    quantity: item.quantity
                };

                // Check duplicate partno + code in DB
                const duplicate = await Service.checkDuplicate(partno, detailPayload.code);

                // Find if any DB row conflicts (for PUT: different ID; for POST: any row)
                const conflictRow = hasId
                    ? duplicate.find(row => String(row.id) !== currentId)
                    : duplicate[0];

                if (conflictRow) {
                    await dbconnect.query('ROLLBACK');
                    return res.status(400).json({
                        success: false,
                        data: conflictRow,
                        msg: `รหัส: ${partno} กับ Code: ${detailPayload.code} มีในฐานข้อมูลอยู่แล้ว!`
                    });
                }

                if (hasId) {
                    const putResult = await Service.putStdboxcode(detailPayload, userEmail);
                    if (putResult && putResult[0]) {
                        processedDetails.push(putResult[0]);
                    }
                } else {
                    const postResult = await Service.postStdboxcode(detailPayload, userEmail);
                    if (postResult && postResult[0]) {
                        processedDetails.push(postResult[0]);
                    }
                }
            }
        }

        await dbconnect.query('COMMIT');
        console.log("headers", updatedHeaders);
        console.log("details", processedDetails);
        console.log("deleted_ids", deletedDetails);

        res.status(200).json({
            success: true,
            msg: `Update record successful: ${updatedHeaders.map(h => h.partno).join(', ')}`,
            data: {
                headers: updatedHeaders,
                details: processedDetails,
                deleted_ids: deletedDetails
            }
        });

    } catch (error) {
        await dbconnect.query('ROLLBACK');
        console.error(error);
        res.status(500).json({
            success: false,
            msg: 'มีปัญหาเกิดขึ้นระหว่างการอัปเดตข้อมูล',
            error: error.message
        });
    }
};

module.exports = {
    poststdboxController,
    getAlllayoutCode,
    updatestdboxController,
    getAllcodebyidController,
    updatestdboxController
};

// getSingle