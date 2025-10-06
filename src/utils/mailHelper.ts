import nodemailer from "nodemailer";
import Mailgen from "mailgen";
import env from "../../env.ts";

const mailGenerator = new Mailgen({
  theme: "default",
  product: {
    name: "project-camp",
    link: "https://project-camp.dev", //fake link
  },
});

const transport = nodemailer.createTransport({
  host: env.MAILTRAP_SMTP_HOST,
  port: env.MAILTRAP_SMTP_PORT,
  auth: {
    user: env.MAILTRAP_SMTP_USER,
    pass: env.MAILTRAP_SMTP_PASSWORD,
  },
});

export { mailGenerator, transport };
