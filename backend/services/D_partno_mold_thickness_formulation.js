const dbconnect = require('../middleware/Dbconnect');
///Grade + MOLD+Weight+thickness
const getPartnomoldWeightthicknessFormulation = async (payload) =>{
    const mysql =`
        SELECT 
            datasheet_partno_mold_thickness.partno,
            datasheet_partno_mold_thickness.thickness,
            datasheet_partno_mold_thickness.press_mold,
            datasheet_partno_mold_thickness.hotpress_mold,
            datasheet_partno_mold_thickness_fomulation.formulation,
            CONCAT(
                COALESCE(datasheet_partno_mold_thickness_fomulation.grade_f, ''),
                CASE 
                    WHEN datasheet_partno_mold_thickness_fomulation.grade_f IS NOT NULL 
                    AND datasheet_partno_mold_thickness_fomulation.grade_u IS NOT NULL 
                    THEN ', '
                    ELSE ''
                END,
                COALESCE(datasheet_partno_mold_thickness_fomulation.grade_u, '')
            ) AS grade,
            CASE
                WHEN datasheet_partno_mold_thickness_fomulation.weight_u = 0 
                OR datasheet_partno_mold_thickness_fomulation.weight_u IS NULL
                THEN datasheet_partno_mold_thickness_fomulation.weight_f::TEXT
                ELSE CONCAT(
                    datasheet_partno_mold_thickness_fomulation.weight_f::TEXT,
                    ', ',
                    datasheet_partno_mold_thickness_fomulation.weight_u::TEXT
                )
            END AS weight
            FROM public.datasheet_partno_mold_thickness_fomulation
            LEFT JOIN datasheet_partno_mold_thickness
            ON datasheet_partno_mold_thickness_fomulation.partno_mold_thickness = datasheet_partno_mold_thickness.partno_mold_thickness
            WHERE partno = $1 
                AND press_mold = $2
                AND hotpress_mold = $3
                AND thickness = $4
            ORDER BY partno ASC

    `
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold, payload.thickness]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
///Grade + MOLD+Weight+thickness
const getPartnomoldWeightthicknessFormulationtoemail = async (payload) =>{
    const mysql = `
        SELECT *
        FROM public.datasheet_partno_mold_thickness_fomulation f
        LEFT JOIN public.datasheet_partno_mold_thickness t
            ON f.partno_mold_thickness = t.partno_mold_thickness
        WHERE f.partno_mold_thickness = $1
        AND f.formulation = $2
    `;
    const values = [payload.partno_mold_thickness,payload.formulation]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
const getPartnomoldWeightthicknessFormulationtemp = async (payload) =>{
    const mysql =`
        SELECT DISTINCT 
            partno, 
            press_mold, 
            hotpress_mold, 
            thickness,
            partno_mold_thickness_fomulation,
            -- Concat grade_f and grade_u (skip grade_u if null or '-')
            CASE 
                WHEN grade_u."Chem_Grade_Code" IS NULL OR grade_u."Chem_Grade_Code" = '-'
                    THEN grade_f."Chem_Grade_Code"
                ELSE CONCAT(grade_f."Chem_Grade_Code", ', ', grade_u."Chem_Grade_Code")
            END AS grade,

            -- Concat temp_above_f and temp_above_u (null if grade_u is null or '-')
            CASE 
                WHEN grade_u."Chem_Grade_Code" IS NULL OR grade_u."Chem_Grade_Code" = '-'
                    THEN grade_f."Temp_Above"::TEXT
                ELSE CONCAT(grade_f."Temp_Above", ', ', grade_u."Temp_Above")
            END AS temp_above,

            -- Concat temp_bellow_f and temp_bellow_u (null if grade_u is null or '-')
            CASE 
                WHEN grade_u."Chem_Grade_Code" IS NULL OR grade_u."Chem_Grade_Code" = '-'
                    THEN grade_f."Temp_Bellow"::TEXT
                ELSE CONCAT(grade_f."Temp_Bellow", ', ', grade_u."Temp_Bellow")
            END AS temp_bellow

        FROM public.datasheet_partno_mold_thickness_fomulation
        LEFT JOIN "Chem_Grade" AS grade_f
            ON datasheet_partno_mold_thickness_fomulation.grade_f = grade_f."Chem_Grade_Code"
        LEFT JOIN "Chem_Grade" AS grade_u
            ON datasheet_partno_mold_thickness_fomulation.grade_u = grade_u."Chem_Grade_Code"
        LEFT JOIN datasheet_partno_mold_thickness
            ON datasheet_partno_mold_thickness.partno_mold_thickness = datasheet_partno_mold_thickness_fomulation.partno_mold_thickness
        WHERE partno = $1
            AND press_mold = $2
            AND hotpress_mold = $3
            AND thickness = $4

    `
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold, payload.thickness]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}

const getPartnomoldThicknessformulation = async () =>{
    const mysql =`
        SELECT DISTINCT 
            datasheet_partno_mold_thickness.partno,
            datasheet_partno_mold_thickness.area,
            datasheet_partno_mold_thickness.thickness,
            datasheet_partno_mold_thickness.press_mold,
            datasheet_partno_mold_thickness.hotpress_mold,
            datasheet_partno_mold_thickness_fomulation.formulation,
            CONCAT(
                COALESCE(datasheet_partno_mold_thickness_fomulation.grade_f, ''),
                CASE 
                    WHEN datasheet_partno_mold_thickness_fomulation.grade_f IS NOT NULL 
                    AND datasheet_partno_mold_thickness_fomulation.grade_u IS NOT NULL 
                    THEN ', '
                    ELSE ''
                END,
                COALESCE(datasheet_partno_mold_thickness_fomulation.grade_u, '')
            ) AS grade,
            CASE
                WHEN datasheet_partno_mold_thickness_fomulation.weight_u = 0 
                OR datasheet_partno_mold_thickness_fomulation.weight_u IS NULL
                THEN datasheet_partno_mold_thickness_fomulation.weight_f::TEXT
                ELSE CONCAT(
                    datasheet_partno_mold_thickness_fomulation.weight_f::TEXT,
                    ', ',
                    datasheet_partno_mold_thickness_fomulation.weight_u::TEXT
                )
            END AS weight
            FROM public.datasheet_partno_mold_thickness_fomulation
            LEFT JOIN datasheet_partno_mold_thickness
            ON datasheet_partno_mold_thickness_fomulation.partno_mold_thickness = datasheet_partno_mold_thickness.partno_mold_thickness
            
            ORDER BY partno ASC
    `
    const result = await dbconnect.query(mysql);
    return result.rows
}

//
const getAllPartnomoldThicknessformulation = async () =>{
    const mysql =`
        SELECT * FROM public.datasheet_partno_mold_thickness_fomulation
        LEFT JOIN datasheet_partno_mold_thickness
        ON datasheet_partno_mold_thickness_fomulation.partno_mold_thickness = datasheet_partno_mold_thickness.partno_mold_thickness
        ORDER BY datasheet_partno_mold_thickness_fomulation.created_at DESC 
    `
    const result = await dbconnect.query(mysql);
    return result.rows
}
//
const checkDuplicatePartnomoldWeightthicknessFormulation = async (payload, userEmail) =>{
        const query = `
            SELECT * FROM public.datasheet_partno_mold_thickness_fomulation
            WHERE partno_mold_thickness = $1
            AND formulation = $2
    `;
    // const partno_mold_thickness_fomulation = `${payload.partno_mold_thickness}-${payload.formulation}`;
    const values = [
      payload.partno_mold_thickness,
      payload.formulation,
    ];
    const result = await dbconnect.query(query, values);
    return result.rows
}
const createPartnomoldWeightthicknessFormulation = async (payload, userEmail) =>{
        const query = `
            INSERT INTO public.datasheet_partno_mold_thickness_fomulation(
                partno_mold_thickness_fomulation,
                partno_mold_thickness,
                formulation,
                grade_f,
                weight_f,
                grade_u,
                weight_u,
                created_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
    `;
    const partno_mold_thickness_fomulation = `${payload.partno_mold_thickness}-${payload.formulation}`;
    const values = [
      partno_mold_thickness_fomulation,
      payload.partno_mold_thickness,
      payload.formulation,
      payload.grade_f,
      payload.weight_f,
      payload.grade_u,
      payload.weight_u,
      userEmail
    ];
    const result = await dbconnect.query(query, values);
    return result.rows
}
const updatePartnomoldWeightthicknessFormulationservice = async (old_value, new_value, userEmail) =>{
        const query = `
           UPDATE public.datasheet_partno_mold_thickness_fomulation
            SET 
                partno_mold_thickness_fomulation = $1,
                partno_mold_thickness = $2,
                formulation = $3,
                grade_f = $4,
                weight_f = $5,
                grade_u = $6,
                weight_u = $7
            WHERE partno_mold_thickness = $8
            AND formulation = $9
            RETURNING *;
    `;
    const partno_mold_thickness_fomulation_new_value = `${new_value.partno_mold_thickness}-${new_value.formulation}`;
    // console.log("old_value", old_value)
    // console.log("new_value", new_value)
    const values = [
        partno_mold_thickness_fomulation_new_value,
        new_value.partno_mold_thickness,
        new_value.formulation,
        new_value.grade_f,
        new_value.weight_f,
        new_value.grade_u || null,
        new_value.weight_u || null,

        // WHERE from old_value
        old_value.partno_mold_thickness,
        old_value.formulation
    ];
    const result = await dbconnect.query(query, values);
    return result.rows
}
const updatemulpliplePartnomoldWeightthicknessFormulationservice = async (payload) =>{
        const query = `
           UPDATE public.datasheet_partno_mold_thickness_fomulation
            SET 
                formulation = $1,
                grade_f = $2,
                weight_f = $3,
                grade_u = $4,
                weight_u = $5
            WHERE partno_mold_thickness_fomulation = $6
            RETURNING *;
    `;

    const values = [
        payload.formulation,
        payload.grade_f,
        payload.weight_f,
        payload.grade_u || null,
        payload.weight_u || 0,

        // WHERE from old_value
        payload.partno_mold_thickness_fomulation,
    ];
    const result = await dbconnect.query(query, values);
    return result.rows
}
module.exports = {
    getPartnomoldWeightthicknessFormulation,
    getPartnomoldWeightthicknessFormulationtemp,
    getPartnomoldThicknessformulation,
    getAllPartnomoldThicknessformulation,
    createPartnomoldWeightthicknessFormulation,
    checkDuplicatePartnomoldWeightthicknessFormulation,
    updatePartnomoldWeightthicknessFormulationservice,
    getPartnomoldWeightthicknessFormulationtoemail,
    updatemulpliplePartnomoldWeightthicknessFormulationservice
}