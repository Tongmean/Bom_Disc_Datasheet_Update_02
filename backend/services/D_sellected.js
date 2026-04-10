const dbconnect = require('../middleware/Dbconnect');
///Grade + MOLD+Weight+thickness
const getAreaandThickness = async (payload) =>{
    const mysql =`
        WITH bp_data AS (
            SELECT "Num", "Type2", "Type3", "ID",
                REPLACE("Thick", ',', '')::double precision AS Thick,
                REPLACE("Area", ',', '')::double precision AS Area
            FROM public."Material"
            WHERE "Type2" = 'BP' AND "Num" = $1
            ORDER BY "Type3"
            LIMIT 4
        ),
        f_data AS (
            SELECT "Num", "Type2", "Type3", "ID",
                REPLACE("Thick", ',', '')::double precision AS Thick,
                REPLACE("Area", ',', '')::double precision AS Area
            FROM public."Material"
            WHERE "Type2" = 'F' AND "Num" = $1
            ORDER BY "Type3"
            LIMIT 2
        )
        SELECT
            ROUND(MAX(bp_data.Thick)::numeric, 2) AS Max_Thick_Bp,
            ROUND(MAX(bp_data.Area)::numeric, 2) AS Max_Area_Bp,
            ROUND(MAX(f_data.Thick)::numeric, 2) AS Max_Thick_F,
            ROUND(MAX(f_data.Area)::numeric, 2) AS Max_Area_F,

            ROUND((MAX(bp_data.Thick) + MAX(f_data.Thick))::numeric, 2) AS "Sum_Max_Thick",

            ROUND((MAX(f_data.Area) / 100)::numeric, 2) AS "Max_Area_F_div_100",
            ROUND((MAX(f_data.Thick) / 10)::numeric, 2) AS "Max_Area_F_div_10",

            ROUND(((MAX(f_data.Area) / 100) * (MAX(f_data.Thick) / 10))::numeric, 2) AS Volume
        FROM bp_data, f_data;

    `
    const values = [payload.partno]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}

const getSG = async () =>{
    const mysql = `
        SELECT Distinct "Chem_Grade_Code", "SG_Value" FROM "Chem_Grade"
    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getPartnoformDrawing = async () =>{
     const mysql = `
        SELECT DISTINCT "Num" AS partno FROM "Material" ORDER BY "Num" ASC;
    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getPressmoldCode = async () =>{
     const mysql = `
        SELECT DISTINCT "Mold_Code" AS "press_mold_code", "Status", "Hole_Active_Quantity" AS "press_active_cavity" FROM public."Mold"
        WHERE "Type_Mold" = 'แม่พิมพ์เย็นดิสเบรก'

    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getHotpressmoldCode = async () =>{
     const mysql = `
        SELECT DISTINCT "Mold_Code" AS "hotpress_mold_code", "Status", "Hole_Active_Quantity" AS "hotpress_active_cavity" FROM public."Mold"
        WHERE "Type_Mold" = 'แม่พิมพ์ร้อนดิสเบรก'


    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getHotpressmachineCode = async () =>{
     const mysql = `
        SELECT DISTINCT "Group" AS "hotpress_machine_group", "Diameter" AS "hotpress_machine_diameter", "Status" , "Type_Machine"
        FROM public."Machine"
        WHERE "Type_Machine" = 'เครื่องอัดขึ้นรูปพิมพ์ร้อน'


    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getPressmachineCode = async () =>{
     const mysql = `
        SELECT DISTINCT "Group" AS "press_machine_group", "Diameter" AS "press_machine_diameter", "Status" , "Type_Machine"
    FROM public."Machine"
    WHERE "Type_Machine" = 'เครื่องอัดขึ้นรูปพิมพ์เย็น'


    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getAreadrawing = async () =>{
    const mysql = `
        SELECT 
            "Num" AS partno,
            ROUND(area_val / 100.0, 2) AS max_area_f
        FROM (
            SELECT DISTINCT
            "Num",
            CASE 
                WHEN REPLACE(TRIM("Area"), ',', '') ~ '^-?\\d+(\\.\\d+)?$'
                THEN REPLACE(TRIM("Area"), ',', '')::numeric
            END AS area_val
            FROM public."Material"
            WHERE "Type2" = 'F'
        ) t;
    `;
    //  const mysql = `     
    //     SELECT 
    //         "Num" AS partno,
    //         ROUND(area_val / 100, 2) AS max_area_f
    //     FROM (
    //         SELECT DISTINCT
    //             "Num",
    //             CASE 
    //                 WHEN REPLACE("Area", ',', '') ~ '^-?\d+(\.\d+)?$'
    //                 THEN REPLACE("Area", ',', '')::numeric
    //             END AS area_val
    //         FROM public."Material"
    //         WHERE "Type2" = 'F'
    //     ) t;

    // `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getThicknessdrawing = async () =>{
     const mysql = `
        SELECT 
            "Num" AS partno,
            SUM(max_thick) AS max_thick_bp_f
        FROM (
            SELECT 
                "Num",
                "Type2",
                MAX(
                    CASE 
                        WHEN REPLACE("Thick", ',', '') SIMILAR TO '-?[0-9]+(\\.[0-9]+)?'
                        THEN REPLACE("Thick", ',', '')::double precision 
                    END
                ) AS max_thick
            FROM public."Material"
            WHERE "Type2" IN ('BP', 'F')
            GROUP BY "Num", "Type2"
        ) t
        GROUP BY "Num";
    `;
    
    //  const mysql = `     
    //     SELECT 
    //         "Num" AS partno,
    //         SUM(max_thick) AS max_thick_bp_f
    //     FROM (
    //         SELECT 
    //             "Num",
    //             "Type2",
    //             MAX(
    //                 CASE 
    //                     WHEN REPLACE("Thick", ',', '') ~ '^-?\d+(\.\d+)?$'
    //                     THEN REPLACE("Thick", ',', '')::double precision 
    //                 END
    //             ) AS max_thick
    //         FROM public."Material"
    //         WHERE "Type2" IN ('BP', 'F')
    //         GROUP BY "Num", "Type2"
    //     ) t
    //     GROUP BY "Num";

    // `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getThicknessliningdrawing = async () =>{
     const mysql = `
        SELECT 
            "Num" AS partno,
            SUM(max_thick) AS max_thick_f
        FROM (
            SELECT 
                "Num",
                "Type2",
                MAX(
                    CASE 
                        WHEN REPLACE("Thick", ',', '') SIMILAR TO '-?[0-9]+(\\.[0-9]+)?'
                        THEN REPLACE("Thick", ',', '')::double precision 
                    END
                ) AS max_thick
            FROM public."Material"
            WHERE "Type2" IN ('F')
            GROUP BY "Num", "Type2"
        ) t
        GROUP BY "Num";
    `;
    
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getpartno_mold_thickness = async () =>{
     const mysql = `
        SELECT partno_mold_thickness, area, thickness_lining AS "thickness" FROM public.datasheet_partno_mold_thickness
        ORDER BY partno_mold_thickness ASC 
    `;
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getMachineCode = async () =>{
     const mysql = `
        SELECT DISTINCT "Group" AS "machine_group_code", "Diameter" AS "machine_diameter", "Status" , "Type_Machine"
    FROM public."Machine"

    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getPartnomold = async () =>{
     const mysql = `
            SELECT 
                partno_mold_thickness AS "partno_mold", area,
                press_mold, press."Hole_Active_Quantity" AS "press_actice_cavity",
                hotpress_mold, hotpress."Hole_Active_Quantity" AS "hotpress_actice_cavity"
            FROM public.datasheet_partno_mold AS dpm
            LEFT JOIN "Mold" AS press
                ON press."Mold_Code" = dpm.press_mold
            LEFT JOIN "Mold" AS hotpress
                ON hotpress."Mold_Code" = dpm.hotpress_mold
            ORDER BY partno_mold_thickness ASC 

    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
const getPartnoformulartionThciknessbyPartnoformulartionThciknessb = async (payload) =>{
     const mysql = `
            SELECT 
                
                CONCAT('D', m.partno, '-', f.formulation, '-(', m.thickness, ')') AS partno_formulation_thickness,
                o.piece_order,
                o.partno_mold_thickness_grade,
                o.quantity

            FROM public.datasheet_partno_grade_thickness_order o

            LEFT JOIN datasheet_partno_mold_thickness_fomulation f
                ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation

            LEFT JOIN datasheet_partno_mold_thickness m
                ON f.partno_mold_thickness = m.partno_mold_thickness

            WHERE f.partno_mold_thickness_fomulation IS NOT NULL
            AND m.partno = $1
            AND f.formulation = $2
            AND m.thickness = $3

            ORDER BY m.partno ASC;

    `
    const values = [payload.partno, payload.formulation, payload.thickness]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}



module.exports = {
    getAreaandThickness,
    getSG,
    getpartno_mold_thickness,
    getPartnoformDrawing,
    getPressmoldCode,
    getHotpressmoldCode,
    getHotpressmachineCode,
    getPressmachineCode,
    getThicknessliningdrawing,

    getAreadrawing,
    getThicknessdrawing,

    getMachineCode,
    getPartnomold,
    getPartnoformulartionThciknessbyPartnoformulartionThciknessb
}