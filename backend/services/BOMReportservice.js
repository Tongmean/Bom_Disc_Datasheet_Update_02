const dbconnect = require('../middleware/Dbconnect');
const getBPbyBOMid = async (id) => {
        const mysql =`
       SELECT
            bom.id,
            bom."Production_Code",
            bom."Code_Fg",
            'BP' || ROW_NUMBER() OVER (
                PARTITION BY bom.id, bom."Code_Fg"
                ORDER BY MIN(bp.component) ASC
            ) AS "componentId",
            TRIM(bp.erp_id) AS "erpCode",
            MAX(bp.name) AS description,
            SUM(NULLIF(TRIM(bp.quantity), '')::numeric) AS quantity
        FROM "bom" bom
        LEFT JOIN "Drawing" d
            ON bom."Drawing_No" = d."Compact_No_Modify_Drawing"
        CROSS JOIN LATERAL (
            VALUES
                ('BP1', d."Erp_Id_BP1", d."Name_BP1", d."Id_BP1", d."Quantity_BP1"),
                ('BP2', d."Erp_Id_BP2", d."Name_BP2", d."Id_BP2", d."Quantity_BP2"),
                ('BP3', d."Erp_Id_BP3", d."Name_BP3", d."Id_BP3", d."Quantity_BP3"),
                ('BP4', d."Erp_Id_BP4", d."Name_BP4", d."Id_BP4", d."Quantity_BP4")
        ) AS bp(component, erp_id, name, id_bp, quantity)
        WHERE bp.erp_id IS NOT NULL
            AND bom.id = $1
            AND TRIM(bp.erp_id) <> ''
            AND bp.quantity NOT LIKE '%-%'
        GROUP BY
            bom.id,
            bom."Production_Code",
            bom."Code_Fg",
            TRIM(bp.erp_id)
        ORDER BY
            bom."Code_Fg",
            MIN(bp.component) ASC;

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}
//
const getWDbyBOMid = async (id) => {
        const mysql =`
        SELECT
            bom.id,
            "bom"."Production_Code",
            bom."Code_Fg",
            wd.component AS "componentId",
            wd.erp_id AS "erpCode",
            wd.name AS description,
            wd.quantity
        FROM "bom" bom
        LEFT JOIN "Drawing" d
            ON bom."Drawing_No" = d."Compact_No_Modify_Drawing"

        CROSS JOIN LATERAL (
            VALUES
                ('WD1', d."Erp_Id_WD1", d."Name_WD1", d."Quantity_WD1"),
                ('WD2', d."Erp_Id_WD2", d."Name_WD2", d."Quantity_WD2"),
                ('WD3', d."Erp_Id_WD3", d."Name_WD3", d."Quantity_WD3")
        ) AS wd(component, erp_id, name, quantity)

        WHERE wd.quantity IS NOT NULL AND bom.id = $1
        AND TRIM(wd.quantity) <> ''
        AND wd.quantity NOT LIKE '%-%'
        ORDER BY bom."Code_Fg" DESC;

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}
//
const getShimbyBOMid = async (id) => {
        const mysql =`
       SELECT DISTINCT
            b.id,
                b."Production_Code",
                b."Code_Fg",
                sp.component AS "componentId",
                sp.erp_id AS "erpCode",
                sp.name AS description,
                sp.quantity
            FROM "bom" b
            LEFT JOIN "Shim" s
                ON s."Compact_No_Modify" = b."Shim_No"

            CROSS JOIN LATERAL (
                VALUES
                    ('SP1', s."Erp_Id_SP1", s."Name_SP1", s."Quantity_SP1"),
                    ('SP2', s."Erp_Id_SP2", s."Name_SP2", s."Quantity_SP2"),
                    ('SP3', s."Erp_Id_SP3", s."Name_SP3", s."Quantity_SP3")
            ) AS sp(component, erp_id, name, quantity)

            WHERE sp.quantity IS NOT NULL 
            AND sp.quantity <> ''
            AND TRIM(quantity) <> ''
            AND quantity NOT LIKE '%-%'
            AND b.id = $1

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}

//
const getSDouterByBOMid = async (id) => {
        const mysql =`
            SELECT DISTINCT
            b.id,
            b."Production_Code",
            b."Code_Fg",
            x.component AS "componentId",
            x.erp_id AS "erpCode",
            x.name AS description,
            x.quantity
        FROM "bom" b
        INNER JOIN "Outer" o
            ON o."Outer_Id" = b."Outer_Id"
        CROSS JOIN LATERAL (
            VALUES
            (
                'OUTER1',
                o."Erp_Id_Outer",
                o."Name_Erp_Outer",
                CASE
                    WHEN TRIM(COALESCE(o."Set_Per_Outer", '')) ~ '^([0-9]+(\.[0-9]+)?|\.[0-9]+)$'
                    THEN TRIM(o."Set_Per_Outer")::numeric
                END
            ),
            (
                'Corner_Paper1',
                o."Corner_Paper_Erp_Id_1",
                o."Corner_Paper_Erp_Name_1",
                CASE
                    WHEN TRIM(COALESCE(o."Corner_Num_1", '')) ~ '^([0-9]+(\.[0-9]+)?|\.[0-9]+)$'
                    THEN TRIM(o."Corner_Num_1")::numeric
                END
            ),
            (
                'Corner_Paper2',
                o."Corner_Paper_Erp_Id_2",
                o."Corner_Paper_Erp_Name_2",
                CASE
                    WHEN TRIM(COALESCE(o."Corner_Num_2", '')) ~ '^([0-9]+(\.[0-9]+)?|\.[0-9]+)$'
                    THEN TRIM(o."Corner_Num_2")::numeric
                END
            ),
            (
                'Plywood1',
                o."Plywood_Erp_Id",
                o."Plywood_Erp_Name",
                CASE
                    WHEN TRIM(COALESCE(o."Plywood_Num", '')) ~ '^([0-9]+(\.[0-9]+)?|\.[0-9]+)$'
                    THEN TRIM(o."Plywood_Num")::numeric
                END
            ),
            (
                'Palete1',
                o."Palete_Erp_Id",
                o."Palete_Erp_Name",
                CASE
                    WHEN TRIM(COALESCE(o."Palete_Num", '')) ~ '^([0-9]+(\.[0-9]+)?|\.[0-9]+)$'
                    THEN TRIM(o."Palete_Num")::numeric
                END
            ),
            (
                'Corrugate_Paper1',
                o."Corrugate_paper_Erp_Id",
                o."Corrugate_paper_Erp_Name",
                CASE
                    WHEN TRIM(COALESCE(o."Corrugate_paper_Num", '')) ~ '^([0-9]+(\.[0-9]+)?|\.[0-9]+)$'
                    THEN TRIM(o."Corrugate_paper_Num")::numeric
                END
            )
        ) AS x (
            component,
            erp_id,
            name,
            quantity
        )
        WHERE b.id = $1
            AND x.erp_id IS NOT NULL
            AND TRIM(x.erp_id) <> ''
            AND x.quantity IS NOT NULL
            AND x.quantity > 0
        ORDER BY
            b."Code_Fg",
            x.component;

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}
const getDatasheetBYBOMid= async (id) => {
        const mysql =`
        SELECT DISTINCT
            bom.id,
            bom."Production_Code",
            bom."Code_Fg",
            pd.component AS "componentId",
            pd.erp_id AS "erpCode",
            pd.name AS description,
            pd.quantity

        FROM "bom" bom

        LEFT JOIN (
            SELECT
                CONCAT('D', m.partno, '-', f.formulation, '-(', m.thickness, ')') AS partno_formulation_thickness,
                o.piece_order AS component,
                f.formulation AS erp_id,
                CONCAT('จำนวน X:', o.quantity ,'--Weight X:', f.weight_f) AS name,
                o.quantity * f.weight_f AS quantity
            FROM public.datasheet_partno_grade_thickness_order o
            LEFT JOIN datasheet_partno_mold_thickness_fomulation f
                ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation
            LEFT JOIN datasheet_partno_mold_thickness m
                ON f.partno_mold_thickness = m.partno_mold_thickness
        ) pd
            ON bom."Data_Sheet_No" = pd.partno_formulation_thickness
        LEFT JOIN "costEstimate".disc_formulation_price dfp
            ON pd.erp_id = dfp.formulation
        WHERE bom.id = $1
	

        `
        const result = await dbconnect.query(mysql,[id]);
        return result.rows
}

const getSticker_attachpaper_innerboxByBOMid = async (id) => {
        const mysql =`
             SELECT
                b.id,
                b."Production_Code",
                b."Code_Fg",
               x.component AS "componentId",
                x.erp_id AS "erpCode",
                x.name AS description,
                x.quantity
            FROM "bom" b

            LEFT JOIN "Package" p
                ON b."Display_Box_Id" = p."Rm_Pk_Id"

            LEFT JOIN "Product_Spec" ps
                ON ps."Product_Spec_Id" = b."Product_Spec_No"

            CROSS JOIN LATERAL (
                VALUES
                    -- Attach Paper
                    ('Attach_Paper1', ps."Attach_Paper_Erp_Id_1", ps."Name_Attach_Paper_1", ps."Num_Attach_1"),
                    ('Attach_Paper2', ps."Attach_Paper_Erp_Id_2", ps."Name_Attach_Paper_2", ps."Num_Attach_2"),
                    ('Attach_Paper3', ps."Attach_Paper_Erp_Id_3", ps."Name_Attach_Paper_3", ps."Num_Attach_3"),
                    ('Attach_Paper4', ps."Attach_Paper_Erp_Id_4", ps."Name_Attach_Paper_4", ps."Num_Attach_4"),

                    -- Sticker
                    ('Sticker1', ps."Sticker_Erp_Id_1", ps."Sticker_Name_1", ps."Num_Sticker_1"),
                    ('Sticker2', ps."Sticker_Erp_Id_2", ps."Sticker_Name_2", ps."Num_Sticker_2"),
                    ('Sticker3', ps."Sticker_Erp_Id_3", ps."Sticker_Name_3", ps."Num_Sticker_3"),

                    --additional
                    ('Other-1', ps."Additional_Tool_Erp_Id_1",ps."Name_Erp_Additional_Tool_1", ps."Num_Additional_Tool_1"),
                    ('Other-2', ps."Additional_Tool_Erp_Id_2",ps."Name_Erp_Additional_Tool_2", ps."Num_Additional_Tool_2"),
                    ('Other-3', ps."Additional_Tool_Erp_Id_3",ps."Name_Erp_Additional_Tool_3", ps."Num_Additional_Tool_3"),
                    -- Display Box
                    ('Display_Box1', p."Erp_Id", p."Name_Erp", b."Quantity_Display_Box")
                    
            ) AS x (
                component,
                erp_id,
                name,
                quantity
            )
            WHERE
                COALESCE(TRIM(x.quantity::text), '') <> ''
                AND x.quantity::text NOT LIKE '%-%'
                AND COALESCE(TRIM(x.erp_id::text), '') <> ''
                AND b.id= $1

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}
const getAddONByBOMid = async (id) => {
        const mysql =`
              SELECT
                b.id,
                b."Production_Code",
                b."Code_Fg",
                x.component AS "componentId",
                x.erp_id AS "erpCode",
                x.name AS description,
                x.quantity
            FROM "bom" b

            LEFT JOIN "Additional_Package" p
                ON b."Additional_Package_Id" = p."Additional_Package_Id"



            CROSS JOIN LATERAL (
                VALUES
                
                    -- Display Box
                    ('ADD-ON-1', p."Additional_Tool_Erp_Id_1", p."Name_Additional_Tool_1", p."Quantity_Additional_Tool_1"),
                    ('ADD-ON-2', p."Additional_Tool_Erp_Id_2", p."Name_Additional_Tool_2", p."Quantity_Additional_Tool_2")
                    ---


            ) AS x (
                component,
                erp_id,
                name,
                quantity
            )

            WHERE
                COALESCE(TRIM(x.quantity::text), '') <> ''
                AND x.quantity::text NOT LIKE '%-%'
                AND COALESCE(TRIM(x.erp_id::text), '') <> ''
                AND b.id= $1

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}


// const bomList = [
//     ...getBPbyBOMid,
//     ...getWDbyBOMid,
//     ...getShimbyBOMid,
//     ...getSDouterByBOMid,
//     ...getDatasheetBYBOMid,
//     ...getSticker_attachpaper_innerboxByBOMid,
//     ...getAddONByBOMid
// ]
//
const getPSByBOMid = async (id) => {
        const mysql =`
            SELECT
                b.id,
                b."Production_Code",
                b."Code_Fg",
                ps."Coating" AS coating,
                ps."Slot" AS slot,
                ps."Chamfer" AS chamfer,
                ps."Color" AS "colorSpray",
                ps."Scoarching" AS scorching
            FROM "bom" b
            LEFT JOIN "Product_Spec" ps
                ON ps."Product_Spec_Id" = b."Product_Spec_No"
            WHERE b.id = $1

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}
const getHeaderByBOMid = async (id) => {
        const mysql =`
            SELECT 
                 "bom"."id" AS "docNo",
                "bom"."Production_Code" AS "productionCode",
                "bom"."Code_Fg" AS "erpCode",
                "bom"."Customer_Name" AS "customerName",
                "bom"."Sale_Code_Bom" AS "salesCode",
                "Drawing"."Part_No" AS "partNo",
                "bom"."Part_No" AS "compactNo",
                "bom"."Pcs_Per_Set" AS "pcsPerSet",
                "bom"."Status" AS "productStatus",
                "bom"."Shim_No" AS "shimNo",
                "bom"."Drawing_No" AS "drawingNo",
                "bom"."Weight" AS "totalWeight",
                "bom"."Emark_Id" AS certificate,
                "bom"."Check_Status" AS status,
                "bom"."Remark" AS remark,
                ("bom"."Check_At" AT TIME ZONE 'Asia/Bangkok')::date AS "createdAt",
                "bom"."CreateBy" AS "createdBy",
                "bom"."Data_Sheet_No" AS "datasheetNo",
                "bom"."Product_Spec_No" AS "productSpecNo"
            FROM public.bom
            LEFT JOIN public."Drawing"
                ON "bom"."Drawing_No" = "Drawing"."Compact_No_Modify_Drawing"
            WHERE "bom"."id" = $1

        `
        const result = await dbconnect.query(mysql, [id]);
        return result.rows
}

///

const getAllcomponentid = async (id) => {
    const mysql =`
    SELECT DISTINCT 
        "bom"."id" AS bom_id,
        "Drawing".id AS drawing_id,
        "Shim".id AS shim_id,
        "Product_Spec".id AS ps_id,
        "Additional_Package".id AS add_on_id,
        "Package".id AS package_id,
        "Outer".id AS outer_id,
        pd.partno_formulation_thickness,
        "Emark".id AS emark_id
    
    FROM 
        "bom"
    
    LEFT JOIN 
        "Package" 
    ON 
        "bom"."Display_Box_Id" = "Package"."Rm_Pk_Id"
    
    LEFT JOIN 
        "Outer" 
    ON 
        "Outer"."Outer_Id" = "bom"."Outer_Id"
    
    LEFT JOIN 
        "Data_Sheet_Weight" 
    ON 
        "Data_Sheet_Weight"."Data_Sheet_No" = "bom"."Data_Sheet_No"
    
    LEFT JOIN 
        "Product_Spec" 
    ON 
        "Product_Spec"."Product_Spec_Id" = "bom"."Product_Spec_No"
    
    LEFT JOIN 
        "Additional_Package" 
    ON 
        "Additional_Package"."Additional_Package_Id" = "bom"."Additional_Package_Id"
    
    LEFT JOIN 
        "Shim" 
    ON 
        "Shim"."Compact_No_Modify" = "bom"."Shim_No"
    
    LEFT JOIN
        "Drawing" 
    ON 
        "bom"."Drawing_No" = "Drawing"."Compact_No_Modify_Drawing"
    
    -- ✅ ADD THIS BLOCK ONLY
    LEFT JOIN (
        SELECT 
            CONCAT('D', m.partno, '-', f.formulation, '-(', m.thickness, ')') AS partno_formulation_thickness,
    
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.formulation END) AS "formulation D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.grade_f END)     AS "grade_f D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.weight_f END)    AS "weight_f D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.grade_u END)     AS "grade_u D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.weight_u END)    AS "weight_u D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN o.quantity END)    AS "quantity D-1",
    
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.formulation END) AS "formulation D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.grade_f END)     AS "grade_f D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.weight_f END)    AS "weight_f D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.grade_u END)     AS "grade_u D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.weight_u END)    AS "weight_u D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN o.quantity END)    AS "quantity D-2",
    
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.formulation END) AS "formulation D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.grade_f END)     AS "grade_f D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.weight_f END)    AS "weight_f D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.grade_u END)     AS "grade_u D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.weight_u END)    AS "weight_u D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN o.quantity END)    AS "quantity D-3",
    
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.formulation END) AS "formulation D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.grade_f END)     AS "grade_f D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.weight_f END)    AS "weight_f D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.grade_u END)     AS "grade_u D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.weight_u END)    AS "weight_u D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN o.quantity END)    AS "quantity D-4"
        FROM public.datasheet_partno_grade_thickness_order o
        LEFT JOIN datasheet_partno_mold_thickness_fomulation f
            ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation
        LEFT JOIN datasheet_partno_mold_thickness m
            ON f.partno_mold_thickness = m.partno_mold_thickness
    
        GROUP BY 
            m.partno,
            m.thickness,
            f.formulation
    ) pd
    ON 
        "bom"."Data_Sheet_No" = pd.partno_formulation_thickness
    LEFT JOIN 
        "Emark" 
    ON 
        "bom"."Emark_Id" = "Emark"."Emark_Id"
    WHERE "bom"."id" = $1
    ORDER BY 
        "bom"."id" DESC

    `
    const result = await dbconnect.query(mysql, [id]);
    return result.rows
}
// const getHistorylogbyBOMid = async (payload) => {
//     const bomLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'bom'`, [payload.bom_id]);
//     const packageLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Package'`, [payload.package_id]);
//     const outerLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Outer'`, [payload.outer_id]);
//     const AddonLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Additional_Package'`, [payload.add_on_id]);
//     const shimLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Shim'`, [payload.shim_id]);
//     const drawingLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Drawing'`, [payload.drawing_id]);
//     const psLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Product_Spec'`, [payload.ps_id]);
//     const emarkLog = await dbconnect.query(`SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'Emark' AND column_name != 'path' `, [emark_id]);


//     const result = [
//         ...bomLog.rows,
//         ...packageLog.rows,
//         ...outerLog.rows,
//         ...AddonLog.rows,
//         ...shimLog.rows,
//         ...drawingLog.rows,
//         ...psLog.rows,
//         ...emarkLog.rows
//     ];

    
//     return result
// }

// const getHistorylogformulationbyBOMid = async (payload) => {
//     const mysql = `
//         SELECT
//             o.partno_grade_thickness_picece_order,
//             o.partno_mold_thickness_grade,
//             f.partno_mold_thickness_fomulation,
//             m.partno_mold_thickness
//             -- Add only the specific columns your application needs
//         FROM public.datasheet_partno_grade_thickness_order AS o
//         LEFT JOIN public.datasheet_partno_mold_thickness_fomulation AS f
//             ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation -- Confirm key match
//         LEFT JOIN public.datasheet_partno_mold_thickness AS m
//             ON f.partno_mold_thickness = m.partno_mold_thickness
//         WHERE o.partno_grade_thickness_picece_order ILIKE $1
//         ORDER BY o.partno_grade_thickness_picece_order
//     `
//     console.log("payload", payload)
//     const Dresult = await dbconnect.query(mysql, [payload.partno_formulation_thickness]).rows;


//     const result = [];
//     for (const item of Dresult) {
//         const formulationLog = await dbconnect.query(
//             `SELECT * FROM update_log WHERE record_id = $1 AND table_name = 'partno_mold_thickness_formulation'`,
//             [item.partno_mold_thickness_fomulation]
//         );
//         const rows = formulationLog.rows ?? formulationLog;
//         result.push(...rows);
//     }

//     return result
// }


const getHistorylogformulationbyBOMid = async (payload) => {
    const mysql = `
        SELECT
            o.partno_grade_thickness_picece_order,
            o.partno_mold_thickness_grade,
            f.partno_mold_thickness_fomulation,
            m.partno_mold_thickness
        FROM public.datasheet_partno_grade_thickness_order AS o
        LEFT JOIN public.datasheet_partno_mold_thickness_fomulation AS f
            ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation
        LEFT JOIN public.datasheet_partno_mold_thickness AS m
            ON f.partno_mold_thickness = m.partno_mold_thickness
        WHERE o.partno_grade_thickness_picece_order ILIKE $1
        ORDER BY o.partno_grade_thickness_picece_order
    `;

    const Dresult = await dbconnect.query(mysql, [payload.partno_formulation_thickness]);
    const dRows = Dresult.rows ?? Dresult;

    // Deduplicate non-null formulation IDs to avoid redundant queries
    const formulationIds = [
        ...new Set(
            dRows
                .map((item) => item.partno_mold_thickness_fomulation)
                .filter(Boolean)
        ),
    ];

    if (formulationIds.length === 0) return [];

    // Fetch all matching logs in one query instead of querying inside a loop
    const formulationLog = await dbconnect.query(
        `SELECT * FROM update_log WHERE record_id = ANY($1) AND table_name = 'partno_mold_thickness_formulation'`,
        [formulationIds]
    );

    return formulationLog.rows ?? formulationLog;
};


const getHistorylogbyBOMid = async (payload = {}) => {
    const targets = [
      { id: payload.bom_id, table: 'bom' },
      { id: payload.package_id, table: 'Package' },
      { id: payload.outer_id, table: 'Outer' },
      { id: payload.add_on_id, table: 'Additional_Package' },
      { id: payload.shim_id, table: 'Shim' },
      { id: payload.drawing_id, table: 'Drawing' },
      { id: payload.ps_id, table: 'Product_Spec' },
      { id: payload.emark_id, table: 'Emark', extraCondition: "AND column_name != 'path'" },
    ];
  
    const queries = targets
      .filter(({ id }) => id != null)
      .map(({ id, table, extraCondition = '' }) =>
        dbconnect.query(
          `SELECT * FROM update_log WHERE record_id = $1 AND table_name = $2 ${extraCondition}`,
          [id, table]
        )
      );
  
    const results = await Promise.all(queries);
    return results.flatMap((res) => res.rows);
};



///WIP
const getWIPByBOMid = async (id) => {
    const mapToWIPs = (array) => {
        return array.map(item => {
            const pads = [
                { Id_BP: item.Id_BP1, Thickness: item.Thickness_Pad1, Quantity: item.Quantity_BP1 },
                { Id_BP: item.Id_BP2, Thickness: item.Thickness_Pad2, Quantity: item.Quantity_BP2 },
                { Id_BP: item.Id_BP3, Thickness: item.Thickness_Pad3, Quantity: item.Quantity_BP3 },
                { Id_BP: item.Id_BP4, Thickness: item.Thickness_Pad4, Quantity: item.Quantity_BP4 }
            ];
    
            const uniqueThicknesses = [...new Set(pads.filter(pad => pad.Thickness !== "-").map(pad => pad.Thickness))];
    
            // Extract text inside parentheses from Compact_No_Modify, default to 'N' if null or "-"
            let shimText = "N";
            if (item.Compact_No_Modify && item.Compact_No_Modify !== "-") {
                const shimTextMatch = item.Compact_No_Modify.match(/\(([^)]+)\)/);
                shimText = shimTextMatch ? shimTextMatch[1] : "N";
            }
    
            const result = pads.reduce((acc, pad, index) => {
                const padKey = `WIP${index + 1}`;
                const includeThickness = uniqueThicknesses.length > 1;
    
                if (!pad.Id_BP?.includes("BP")) {
                    acc[padKey] = "-";
                    acc[`WipHP${index + 1}`] = "-";
                    acc[`WipGRD${index + 1}`] = "-";
                    acc[`WipPow${index + 1}`] = "-";
                    acc[`WipTREAT${index + 1}`] = "-";
                    acc[`WipShim${index + 1}`] = "-";
                    acc[`WipWD${index + 1}`] = "-";
                } else {
                    const baseWip =
                        pad.Thickness === "-" && pad.Id_BP?.includes("BP")
                            ? `${pad.Id_BP}-${item.Formulation}`
                            : (pad.Thickness === "-" || !pad.Id_BP?.includes("BP"))
                                ? "-"
                                : includeThickness
                                    ? `${pad.Id_BP}(${pad.Thickness})-${item.Formulation}`
                                    : `${pad.Id_BP}-${item.Formulation}`;
    
                    const suffix = `${item.Slot}${item.Chamfer}-${item.Color_Id}-${item.Scoarching_Coating_Id}`;
                    const addWD = !item.Id_WD1 || item.Id_WD1 === "-" ? "N" : "WD";
    
                    acc[padKey] = baseWip;
                    acc[`WipHP${index + 1}`] = baseWip;
                    acc[`WipGRD${index + 1}`] = `${baseWip}-${item.Slot}${item.Chamfer}`;
                    acc[`WipPow${index + 1}`] = `${baseWip}-${item.Slot}${item.Chamfer}-${item.Color_Id}`;
                    acc[`WipTREAT${index + 1}`] = `${baseWip}-${suffix}`;
                    acc[`WipShim${index + 1}`] = `${baseWip}-${suffix}-${shimText}`;
                    acc[`WipWD${index + 1}`] = `${baseWip}-${suffix}-${shimText}-${addWD}`;
                }
    
                acc[`Quantity_BP${index + 1}`] = pad.Quantity || "-";
                return acc;
            }, {});
    
            return {
                id: item.id,
                Production_Code:item.Production_Code,
                Code_Fg: item.Code_Fg,
                Num: item.Num,
                Part_No: item.Part_No,
                ...result
            };
        });
    };
    function pivotWipResult(wipResult) {
        const stageOrder = ['WipHP', 'WipGRD', 'WipPow', 'WipTREAT', 'WipShim'];
        const grouped = new Map();
      
        for (const row of wipResult) {
          // Detect all Quantity_BP{n} slots dynamically (e.g., 1, 2, 3, 4...)
          const slotIndices = Object.keys(row)
            .filter((key) => /^Quantity_BP\d+$/.test(key))
            .map((key) => Number(key.replace('Quantity_BP', '')))
            .sort((a, b) => a - b);
      
          for (const idx of slotIndices) {
            const rawQty = row[`Quantity_BP${idx}`];
            if (!rawQty || rawQty === '-') continue;
      
            const qty = Number(rawQty);
            if (Number.isNaN(qty)) continue;
      
            for (const stage of stageOrder) {
              const erpCode = row[`${stage}${idx}`];
              if (!erpCode || erpCode === '-') continue;
      
              if (!grouped.has(erpCode)) {
                grouped.set(erpCode, { erpCode, stage, quantity: 0 });
              }
              grouped.get(erpCode).quantity += qty;
            }
          }
        }
      
        // Order by HP -> GRD -> Pow -> TREAT -> Shim, then erpCode ASC
        const sorted = Array.from(grouped.values()).sort((a, b) => {
          const stageDiff = stageOrder.indexOf(a.stage) - stageOrder.indexOf(b.stage);
          if (stageDiff !== 0) return stageDiff;
          return a.erpCode.localeCompare(b.erpCode);
        });
      
        // Running wipId ASC per stage and itemNo starting at 1
        const stageCounters = Object.fromEntries(stageOrder.map((s) => [s, 0]));
      
        return sorted.map((item, index) => {
          stageCounters[item.stage] += 1;
          return {
            itemNo: index + 1,
            erpCode: item.erpCode,
            wipId: `${item.stage}${stageCounters[item.stage]}`,
            description: `งานกึ่ง ${item.erpCode}`,
            quantity: item.quantity,
          };
        });
      }
    const sqlCommand = 
    `
    SELECT DISTINCT 
        "bom"."id",
        "bom"."Code_Fg", 
        "bom"."Production_Code",
        "bom"."Num",
        "bom"."Part_No",

        -- ✅ Extract formulation from Data_Sheet_No
        SPLIT_PART("bom"."Data_Sheet_No", '-', 2) AS "Formulation",

        "Drawing"."Id_BP1", "Drawing"."Quantity_BP1", "Drawing"."Thickness_Pad1",
        "Drawing"."Id_BP2", "Drawing"."Quantity_BP2", "Drawing"."Thickness_Pad2",
        "Drawing"."Id_BP3", "Drawing"."Quantity_BP3", "Drawing"."Thickness_Pad3",
        "Drawing"."Id_BP4", "Drawing"."Quantity_BP4", "Drawing"."Thickness_Pad4",

        "Product_Spec"."Slot", 
        "Product_Spec"."Chamfer", 
        "Product_Spec"."Color_Id", 
        "Product_Spec"."Coating", 
        "Product_Spec"."Scoarching", 
        "Product_Spec"."Scoarching_Coating_Id",

        "Shim"."Compact_No_Modify",
        "Drawing"."Id_WD1",
        "Drawing"."Id_WD2",
        "Drawing"."Id_WD3"

    FROM "bom"

    LEFT JOIN "Product_Spec" 
        ON "Product_Spec"."Product_Spec_Id" = "bom"."Product_Spec_No"

    LEFT JOIN "Drawing" 
        ON "bom"."Drawing_No" = "Drawing"."Compact_No_Modify_Drawing"

    LEFT JOIN "Shim" 
        ON "bom"."Shim_No" = "Shim"."Compact_No_Modify"
    WHERE "bom"."id" = $1
    ORDER BY "bom"."id" DESC;
    `


    const result = await dbconnect.query(sqlCommand, [id]);
    const WipmappedReult = mapToWIPs(result.rows)
    const output = pivotWipResult(WipmappedReult)
    return output
}


    


    
    

module.exports = {
    getHeaderByBOMid,
    getPSByBOMid,
    ///
    getBPbyBOMid,
    getWDbyBOMid,
    getShimbyBOMid,
    getSDouterByBOMid,
    getDatasheetBYBOMid,
    getSticker_attachpaper_innerboxByBOMid,
    getAddONByBOMid,
    //
    getAllcomponentid,
    getHistorylogformulationbyBOMid,
    getHistorylogbyBOMid,
    //
    getWIPByBOMid

};
