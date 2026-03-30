const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.sendMail = async (to, subject, html) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log("Email credentials not set. Skipping email.");
            return;
        }
        await transporter.sendMail({
            from: `"ENTC Smart Library" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html
        });
        console.log(`Email sent to ${to}`);
    } catch (error) {
        console.error("Email Error:", error);
    }
};

exports.templates = {
    requestUpdate: (name, bookTitle, status, remarks) => `
        <div style="font-family: 'Inter', sans-serif; padding: 20px; color: #1e293b;">
            <h2 style="color: #4f46e5;">Request ${status}</h2>
            <p>Hello ${name},</p>
            <p>Your request for the book <strong>"${bookTitle}"</strong> has been <strong>${status.toLowerCase()}</strong>.</p>
            ${remarks ? `<p><strong>Librarian Remarks:</strong> ${remarks}</p>` : ""}
            <p>Visit the library dashboard for more details.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
            <p style="font-size: 0.8rem; color: #64748b;">© 2026 ENTC Smart Library System</p>
        </div>
    `,
    dueReminder: (name, bookTitle, dueDate) => `
        <div style="font-family: 'Inter', sans-serif; padding: 20px; color: #1e293b;">
            <h2 style="color: #f59e0b;">Due Date Reminder</h2>
            <p>Hello ${name},</p>
            <p>This is a reminder that the book <strong>"${bookTitle}"</strong> is due for return tomorrow, <strong>${new Date(dueDate).toLocaleDateString()}</strong>.</p>
            <p>Please return it on time to avoid fines (₹1/day).</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
            <p style="font-size: 0.8rem; color: #64748b;">© 2026 ENTC Smart Library System</p>
        </div>
    `
};
