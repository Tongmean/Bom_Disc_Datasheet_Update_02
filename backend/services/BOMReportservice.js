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
    getAddONByBOMid

};
