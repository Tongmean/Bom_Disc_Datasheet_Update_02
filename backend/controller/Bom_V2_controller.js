
const dbconnect = require('../middleware/Dbconnect');

const getDropdownBom = async (req, res) =>{
    const partnosql =`
        SELECT DISTINCT "Num" AS partno
        FROM public."Material"
        WHERE "Num" NOT LIKE '%/%'
        ORDER BY "Num" ASC;
        `
    const prospecsql =`
                SELECT "Product_Spec_Id" AS "Product_Spec_Id" , "Sale_Code", "Customer_Name_Product_Spec", "Status", "Check_Status" FROM public."Product_Spec"
            ORDER BY id ASC 
        `
    const outersql =`
                SELECT * FROM public."Outer"
            ORDER BY id ASC 
        `
    
    try {
        const partnoResult = await dbconnect.query(partnosql);
        const prospecResult = await dbconnect.query(prospecsql);
        const outerResult = await dbconnect.query(outersql);
        res.status(200).json({
            data: {
                partno: partnoResult.rows,
                prospec: prospecResult.rows,
                outert:outerResult.rows

            },
            success: true,
            msg: `No ถูกลบออกจากฐานข้อมูลแล้ว` 
        }); 
    } catch (error) {
        res.status(400).json({
            success: false,
            msg: `There Problem Accur while Delete Bom`,
            data: error
        })
    }
   
};
const getValuebypartno = async (req, res) =>{
    const payload = req.body.partno;
    // console.log("payload", payload)
    //payload = 728
    
    try {
         const drawingsql = `
            SELECT "Compact_No_Modify_Drawing", "Status", "Check_Status"
            FROM public."Drawing"
            WHERE "Part_No" = $1
            ORDER BY id ASC
        `;
         const drawingspecificsql = `
            SELECT DISTINCT "Compact_No_Modify" AS "Compact_No_Modify_Drawing" FROM public."Material"
            WHERE "Type_Drawing" = 'Specific-Requirement'
            AND "Num" = $1
        `;
         const shimsql = `
            SELECT "Compact_No_Modify" 
            FROM public."Shim"
            WHERE "Part_No" = $1
            ORDER BY id ASC
        `;
         const foamsql = `
           SELECT "Additional_Package_Id"
            FROM public."Additional_Package"
            WHERE "Additional_Package_Id" = $1
            OR "Additional_Package_Id"::text LIKE '%PK%'
            OR "Additional_Package_Id"::text LIKE '%A%'
            OR "Additional_Package_Id"::text LIKE '%B%'
            ORDER BY id ASC;
        `;
         const innerboxsql = `
            SELECT 
                partbox.partno AS "Part_No",
                partbox.code_size AS "Rm_Pk_Id"
            FROM public."Package"
            LEFT JOIN (
                SELECT 
                    partno,
                    CONCAT(code, '-', size) AS code_size
                FROM public.std_box_code
            ) AS partbox
                ON public."Package"."Rm_Pk_Id" LIKE '%' || partbox.code_size || '%'
            WHERE partbox.partno LIKE $1
        `;
        //  const innerboxsql = `
        //     SELECT DISTINCT
        //         "Drawing"."Part_No",
        //   	    bom."Display_Box_Id" AS "Rm_Pk_Id"
        //     FROM public.bom
        //     LEFT JOIN "Drawing"
        //         ON "Drawing"."Compact_No_Modify_Drawing" = bom."Drawing_No"
        //     LEFT JOIN "Outer"
        //         ON bom."Outer_Id" = "Outer"."Outer_Id"
        //     WHERE "Drawing"."Part_No" IS NOT NULL 
        //     AND "Drawing"."Part_No" = $1
        //     AND bom."Display_Box_Id" IS NOT NULL
        //     ORDER BY "Drawing"."Part_No" ASC 
        // `;
         const outerboxsql = `
            WITH outer_extracted AS (
                SELECT 
                    id,
                    "Outer_Id",
                    SUBSTRING("Name_Erp_Inner" FROM POSITION(' ' IN "Name_Erp_Inner") + 1) AS box_code
                FROM public."Outer"
            )
            SELECT 
                o."Outer_Id",
                o.box_code,
                partbox.partno AS "Part_No",
                partbox.code_size
            FROM outer_extracted AS o
            LEFT JOIN (
                SELECT 
                    partno,
                    CONCAT(code, '-', size) AS code_size
                FROM public.std_box_code
                WHERE code IS NOT NULL AND size IS NOT NULL
            ) AS partbox
                ON o.box_code LIKE '%' || partbox.code_size || '%'
            WHERE partbox.partno = $1
        `;
        //  const outerboxsql = `
        //     SELECT DISTINCT
        //         "Drawing"."Part_No",
        //         bom."Outer_Id" 
        //     FROM public.bom
        //     LEFT JOIN "Drawing"
        //         ON "Drawing"."Compact_No_Modify_Drawing" = bom."Drawing_No"
        //     LEFT JOIN "Outer"
        //         ON bom."Outer_Id" = "Outer"."Outer_Id"
        //     WHERE "Drawing"."Part_No" IS NOT NULL
        //     AND "bom"."Outer_Id"::text NOT LIKE '% -%'
        //     AND "bom"."Outer_Id"::text NOT LIKE '%No%'
        //     AND "Drawing"."Part_No"= $1
        //     AND bom."Display_Box_Id" IS NOT NULL
        //     ORDER BY "Drawing"."Part_No" ASC;
        // `;
         const emarksql = `
            WITH emark_data AS (
                SELECT
                    "Emark_Id" AS "Emark_Id",
                    SPLIT_PART("Emark_Id", '-', 2) AS second_term,
                    REGEXP_REPLACE(
                        SPLIT_PART("Emark_Id", '-', 2),
                        '[^0-9]',
                        '',
                        'g'
                    ) AS partno
                FROM public."Emark"
                WHERE "Part_No" = 'Disc'
            )
            SELECT  *
            FROM emark_data
            WHERE partno = $1;
        `;

         const datasheetsql = `
            SELECT 

            CONCAT('D', m.partno, '-', f.formulation, '-(', m.thickness, ')') AS "Data_Sheet_No",

            -- D-1
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.formulation END) AS "formulation D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN o.quantity END) AS "quantity D-1",

            -- D-2
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.formulation END) AS "formulation D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN o.quantity END) AS "quantity D-2",

            -- D-3
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.formulation END) AS "formulation D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN o.quantity END) AS "quantity D-3",
            -- D-4
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.formulation END) AS "formulation D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-4",
        MAX(CASE WHEN o.piece_order = 'D-4' THEN o.quantity END) AS "quantity D-4"
        FROM public.datasheet_partno_grade_thickness_order o

        LEFT JOIN datasheet_partno_mold_thickness_fomulation f
            ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation

        LEFT JOIN datasheet_partno_mold_thickness m
            ON f.partno_mold_thickness = m.partno_mold_thickness
		WHERE m.partno = $1
        GROUP BY 
            m.partno,
            m.thickness,
            f.formulation
        ORDER BY MAX(o.created_at) DESC;
        `;
         const weightsql = `
         SELECT * FROM public.std_box
         WHERE partno = $1
         
        `;

        const drawingResult = await dbconnect.query(drawingsql, [payload]);
        const drawingspecifiResult = await dbconnect.query(drawingspecificsql, [payload]);
        const shimnoResult = await dbconnect.query(shimsql, [payload]);
        const datasheetResult = await dbconnect.query(datasheetsql, [payload]);
        const innerboxResult = await dbconnect.query(innerboxsql, [payload]);
        const foamResult = await dbconnect.query(foamsql, [payload]);
        const outerResult = await dbconnect.query(outerboxsql, [payload]);
        const emarksqlResult = await dbconnect.query(emarksql, [payload]);
        const weightsqlResult = await dbconnect.query(weightsql, [payload]);
        res.status(200).json({
            data: {
                drawingno: drawingResult.rows,
                drawingspecificno: drawingspecifiResult.rows,
                // prospec: prospecResult.rows,
                shimno: shimnoResult.rows,
                datasheet: datasheetResult.rows,
                innerbox: innerboxResult.rows,
                foam: foamResult.rows,
                outer: outerResult.rows,
                emark: emarksqlResult.rows,
                weight: weightsqlResult.rows
                
            },
            success: true,
            msg: `ถูกลบออกจากฐานข้อมูลแล้ว` 
        }); 
    } catch (error) {
        console.log('error', error)
        res.status(400).json({
            success: false,
            msg: `There Problem Accur while Delete Bom `,
            data: error
        })
    }
   
};
module.exports ={
    getValuebypartno,
    getDropdownBom
}