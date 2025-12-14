//code2
import nodemailer from "nodemailer";

export const sendWelcomeEmail = async (user) => {
  const transporter = nodemailer.createTransport({
    service: process.env.S_S,
    auth: {
      user: process.env.S_S_M,
      pass: process.env.STORFLEET_SMPT_MAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.S_S_M,
    to: user.email,
    subject: "Welcome to Storefleet!",
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
              body {
                  font-family: Arial, sans-serif;
              }
              .container {
                  max-width: 600px;
                  margin: 0 auto;
                  padding: 20px;
              }
              .header {
                  text-align: center;
              }
              .logo {
                  max-width: 150px;
              }
              .content {
                  margin-top: 20px;
              }
              @media only screen and (max-width: 600px) {
                  .container {
                      padding: 10px;
                  }
                  .logo {
                      max-width: 100px;
                  }
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <img class="logo" src="https://files.codingninjas.in/logo1-32230.png" alt="Storefleet Logo">
                  <h1>Welcome to Storefleet!</h1>
              </div>
              <div class="content">
                  <p>Hello, ${user.name}</p>
                  <p>Thank you for registering.</p>
                  <p>You can explore wide range of products.</p>
                  <p>If you have any questions, Kindly reach out to contact team.</p>   
                  <p>Happy to see you!</p>
                  <p>The Storefleet Team</p>
              </div>
          </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};
