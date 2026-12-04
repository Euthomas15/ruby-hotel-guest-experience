import "dotenv/config";
import transporter from "./src/config/mailer.js";

const sendTestEmail = async () => {
    try {
        const info = await transporter.sendMail({
            from: `"Ruby Hotel" <${process.env.EMAIL_USER}>`,
            to: process.env.SMTP_USER,
            subject: "Ruby Hotel Email Test",
            text: "Your Ruby Hotel email service is working successfully!",
            html: `
                <h2>Ruby Hotel</h2>
                <p>Your email service is working successfully.</p>
            `,
        });

        console.log("Email sent successfully!");
        console.log("Message ID:", info.messageId);

    } catch (error) {
        console.error("Email sending failed:", error);
    }
};

sendTestEmail();