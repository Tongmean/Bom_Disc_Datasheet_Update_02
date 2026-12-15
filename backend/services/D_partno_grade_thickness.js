const dbconnect = require('../middleware/Dbconnect');
///Grade + MOLD+Weight+thickness
const getPartnogradeThickness = async () =>{
    const mysql =`
        SELECT 

            CONCAT('D', m.partno, '-', f.formulation, '-(', m.thickness, ')') AS partno_formulation_thickness,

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

        GROUP BY 
            m.partno,
            m.thickness,
            f.formulation
        ORDER BY MAX(o.created_at) DESC;
    `
    // WHERE f.partno_mold_thickness_fomulation IS NOT NULL
                // m.area,

    // const values = [payload.partno,payload.press_mold, payload.hotpress_mold]
    const result = await dbconnect.query(mysql);
    return result.rows
}

const getSellectedpartnoGradethickness = async () =>{
    const mysql =`
        SELECT DISTINCT 
		partno_mold_thickness_fomulation,
	  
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
		
		ORDER BY partno_mold_thickness_fomulation ASC
    `
    // const values = [payload.partno,payload.press_mold, payload.hotpress_mold]
    const result = await dbconnect.query(mysql);
    return result.rows
}

const checkDupliactePartnoGradethickness = async (payload, userEmail) => {
    const query = `
        SELECT * FROM public.datasheet_partno_grade_thickness_order
        WHERE partno_grade_thickness_picece_order = $1
        ORDER BY partno_grade_thickness_picece_order ASC 
    `;

    // 🔹 Split string
    const parts = payload.partno_mold_thickness_grade.split('-');

    const partno = parts[0];                  // D9988
    const thickness = parts[parts.length - 2]; // (29)
    const formulation = parts[parts.length - 1]; // 295

    // 🔹 Build new format
    const partno_grade_thickness_picece = `${partno}-${formulation}-${thickness}-${payload.piece_order}`;

    const values = [
        partno_grade_thickness_picece,
    ];

    const result = await dbconnect.query(query, values);
    return result.rows;
};
const createPartnoGradethickness = async (payload, userEmail) => {
    const query = `
        INSERT INTO public.datasheet_partno_grade_thickness_order(
            partno_grade_thickness_picece_order, 
            piece_order, 
            partno_mold_thickness_grade, 
            quantity, 
            created_by
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
    `;

    // 🔹 Split string
    const parts = payload.partno_mold_thickness_grade.split('-');

    const partno = parts[0];                  // D9988
    const thickness = parts[parts.length - 2]; // (29)
    const formulation = parts[parts.length - 1]; // 295

    // 🔹 Build new format
    const partno_grade_thickness_picece = `${partno}-${formulation}-${thickness}-${payload.piece_order}`;

    const values = [
        partno_grade_thickness_picece,
        payload.piece_order,
        payload.partno_mold_thickness_grade,
        payload.quantity,
        userEmail
    ];

    const result = await dbconnect.query(query, values);
    return result.rows;
};
const updatePartnoGradethicknessService = async (old_value, new_value, userEmail) =>{
        const query = `
           UPDATE public.datasheet_partno_grade_thickness_order
            SET 
                partno_grade_thickness_picece_order = $1,
                piece_order = $2,
                partno_mold_thickness_grade = $3,
                quantity = $4
            WHERE partno_grade_thickness_picece_order = $5
            RETURNING *;
    `;
    
    // 🔹 Split string
    const parts_old_value = old_value.partno_mold_thickness_grade.split('-');

    const partno_old_value = parts_old_value[0];                  // D9988
    const thickness_old_value = parts_old_value[parts_old_value.length - 2]; // (29)
    const formulation_old_value = parts_old_value[parts_old_value.length - 1]; // 295

    // 🔹 Build new format
    const partno_grade_thickness_picece_old_value = `${partno_old_value}-${formulation_old_value}-${thickness_old_value}-${old_value.piece_order}`;
    //New
    // 🔹 Split string
    const parts_new_value = new_value.partno_mold_thickness_grade.split('-');

    const partno_new_value = parts_old_value[0];                  // D9988
    const thickness_new_value = parts_old_value[parts_old_value.length - 2]; // (29)
    const formulation_new_value = parts_old_value[parts_old_value.length - 1]; // 295

    // 🔹 Build new format
    const partno_grade_thickness_picece_new_value = `${partno_new_value}-${formulation_new_value}-${thickness_new_value}-${new_value.piece_order}`;

    const values = [
        partno_grade_thickness_picece_new_value,
        new_value.piece_order,
        new_value.partno_mold_thickness_grade,
        new_value.quantity,

        partno_grade_thickness_picece_old_value
    ];
    const result = await dbconnect.query(query, values);
    return result.rows
}
module.exports = {
    getPartnogradeThickness,
    getSellectedpartnoGradethickness,
    createPartnoGradethickness,
    checkDupliactePartnoGradethickness,
    updatePartnoGradethicknessService
}