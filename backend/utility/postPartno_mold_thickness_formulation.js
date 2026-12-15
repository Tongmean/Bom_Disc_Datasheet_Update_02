const { transporter, baseUrl, datasheetResponsorEmail } = require('./emailConfig');
const postPartno_mold_thickness_formulation_notify = async (payload, postTitle ,user) => {
    // console.log('Preparing to send email to requester:', requesterEmail);
    // console.log('postTitle', postTitle);
    // console.log('payload', payload);
    // const {user_id, email, username, position} = user;
    // const requestDateitems = payload.requestDateitems;
    // const toReciver = [email];
    const toReciver = ["pmo-cpi03@compact-brake.com"];
    // const toReciver = [email, "Kritsana@asiacompact.com", responsorEmail];

    // Reponser Worawan
    // toReciver.push(responsorEmail)
    const mailOptions = {
      from: `"Bill of Materail Management System Notification (DISC BRAKE) ${postTitle}" <noreply@yourdomain.com>`,
      to: [toReciver],
      subject: `Notification: Datasheet Record Submitted ${payload.partno_mold_thickness_fomulation} น้ำหนัก ${payload.weight_f}`,
      
        text: `
        Dear Concerned,

        The datasheet record for "${postTitle}"Reference No: ${payload.partno_mold_thickness_fomulation} น้ำหนัก ${payload.weight_f}
        has been successfully submitted to the system.

        Please review the details at your convenience.

        Best regards,
        System Notification
            `,

      html: `
            <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
            
            <!-- Header -->
            <div style="background-color: #004a99; padding: 20px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 22px;">
                Datasheet Management System
                </h1>
            </div>
            
            <!-- Content -->
            <div style="padding: 30px; background-color: #f9f9f9;">
                
                <p>Dear Concerned Person,</p>
                
                <p>
                The datasheet information has been successfully recorded in the system. 
                Kindly review the details below for your reference.
                </p>

                <!-- Details -->
                <div style="background-color: #ffffff; border-left: 4px solid #004a99; padding: 15px; margin: 20px 0;">
                
                <p><strong>PartNo-mold-Thickness:</strong> ${payload.partno_mold_thickness}</p>
                <p><strong>Formulation:</strong> ${payload.formulation}</p>

                <hr/>

                <p><strong>Grade (F):</strong> ${payload.grade_f}</p>
                <p><strong>Weight (F):</strong> ${payload.weight_f} กรัม</p>

                <p><strong>Grade (U):</strong> ${payload.grade_u}</p>
                <p><strong>Weight (U):</strong> ${payload.weight_u} กรัม</p>

                <hr/>

                <p><strong>Created By:</strong> ${user}</p>
                // <p><strong>Status:</strong> <span style="color:#28a745;">Successfully Submitted</span></p>
                <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>

                </div>

                <p>
                If any correction is required, please proceed with the necessary update in the system.
                </p>

                <!-- Button -->
                <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}${encodeURI(payload.partno)}/${encodeURI(payload.press_mold)}/${encodeURI(payload.hotpress_mold)}/${encodeURI(payload.thickness)}"
                    style="background-color: #004a99; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 4px;">
                    View Record
                </a>
                </div>

                <p style="font-size: 12px; color: #666;">
                <strong>Note:</strong> This is a system-generated notification for record confirmation.
                </p>

            </div>

            <!-- Footer -->
            <div style="background-color: #333; padding: 20px; text-align: center;">
                <p style="color: #999; font-size: 11px;">
                This is an automated message. Please do not reply.
                </p>
                <p style="color: #999; font-size: 11px;">
                Reference ID: ${payload.partno_mold_thickness_fomulation}
                </p>
                <p style="color: #999; font-size: 11px;">
                © ${new Date().getFullYear()} Datasheet System
                </p>
            </div>

            </div>
            `,
      
      headers: {
        'X-Priority': '3',
        'X-Mailer': 'Nodemailer'
      }
    };

    return transporter.sendMail(mailOptions);
};


const updatePartno_mold_thickness_formulation_notify = async (old_value, new_value, postTitle ,user) => {
    // console.log('Preparing to send email to requester:', requesterEmail);
    // console.log('postTitle', postTitle);
    // console.log('payload', payload);
    // const {user_id, email, username, position} = user;
    // const requestDateitems = payload.requestDateitems;
    // const toReciver = [email];
    const toReciver = ["pmo-cpi03@compact-brake.com"];
    // const toReciver = [email, "Kritsana@asiacompact.com", responsorEmail];

    // Reponser Worawan
    // toReciver.push(responsorEmail)
    const mailOptions = {
      from: `"Bill of Materail Management System Notification (DISC BRAKE) ${postTitle}" <noreply@yourdomain.com>`,
      to: [toReciver],
      subject: `Notification: Datasheet Record Update ${new_value.partno_mold_thickness-new_value.fomulation} น้ำหนัก ${new_value.weight_f}`,
      
        text: `
        Dear Concerned,

        The datasheet record for "${postTitle}"Reference No: ${new_value.partno_mold_thickness_fomulation} น้ำหนัก ${new_value.weight_f}
        has been successfully submitted to the system.

        Please review the details at your convenience.

        Best regards,
        System Notification
            `,

      html: `
        <div style="max-width: 700px; margin: 0 auto; font-family: Arial;">

        <h2 style="background:#004a99;color:#fff;padding:15px;text-align:center;">
            Datasheet Update Notification
        </h2>

        <div style="padding:20px;background:#f9f9f9;">
            <p>Dear Concerned Person,</p>

            <p>
            The datasheet has been <strong>updated</strong>. Please review the changes below:
            </p>

            <table style="width:100%; border-collapse: collapse; background:#fff;">
            <thead>
                <tr style="background:#004a99;color:#fff;">
                <th style="padding:10px;border:1px solid #ddd;">Field</th>
                <th style="padding:10px;border:1px solid #ddd;">Old Value</th>
                <th style="padding:10px;border:1px solid #ddd;">New Value</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                <td style="padding:8px;border:1px solid #ddd;">Partno</td>
                <td style="padding:8px;border:1px solid #ddd;">${old_value.partno_mold_thickness}</td>
                <td style="padding:8px;border:1px solid #ddd;">${new_value.partno_mold_thickness}</td>
                </tr>

                <tr>
                <td style="padding:8px;border:1px solid #ddd;">Formulation</td>
                <td style="padding:8px;border:1px solid #ddd;">${old_value.formulation}</td>
                <td style="padding:8px;border:1px solid #ddd;">${new_value.formulation}</td>
                </tr>

                <tr>
                <td style="padding:8px;border:1px solid #ddd;">Grade (F)</td>
                <td style="padding:8px;border:1px solid #ddd;">${old_value.grade_f}</td>
                <td style="padding:8px;border:1px solid #ddd;">${new_value.grade_f}</td>
                </tr>

                <tr>
                <td style="padding:8px;border:1px solid #ddd;">Weight (F)</td>
                <td style="padding:8px;border:1px solid #ddd;">${old_value.weight_f}</td>
                <td style="padding:8px;border:1px solid #ddd; color:red;">
                    ${new_value.weight_f}
                </td>
                </tr>

                <tr>
                <td style="padding:8px;border:1px solid #ddd;">Grade (U)</td>
                <td style="padding:8px;border:1px solid #ddd;">${old_value.grade_u}</td>
                <td style="padding:8px;border:1px solid #ddd;">${new_value.grade_u}</td>
                </tr>

                <tr>
                <td style="padding:8px;border:1px solid #ddd;">Weight (U)</td>
                <td style="padding:8px;border:1px solid #ddd;">${old_value.weight_u || 0}</td>
                <td style="padding:8px;border:1px solid #ddd; color:red;">
                    ${new_value.weight_u || 0}
                </td>
                </tr>
            </tbody>
            </table>

            <p style="margin-top:20px;">
            <strong>Updated By:</strong> ${user.username || user}
            </p>

            <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
        </div>
            <p>
                If any correction is required, please proceed with the necessary update in the system.
                </p>

                <!-- Button -->
                <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}${encodeURI(new_value.partno)}/${encodeURI(new_value.press_mold)}/${encodeURI(new_value.hotpress_mold)}/${encodeURI(new_value.thickness)}"
                    style="background-color: #004a99; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 4px;">
                    View Record
                </a>
                </div>

                <p style="font-size: 12px; color: #666;">
                <strong>Note:</strong> This is a system-generated notification for record confirmation.
            </p>
        </div>
        `,
      
      headers: {
        'X-Priority': '3',
        'X-Mailer': 'Nodemailer'
      }
    };

    return transporter.sendMail(mailOptions);
};
module.exports = {
    postPartno_mold_thickness_formulation_notify,
    updatePartno_mold_thickness_formulation_notify
}