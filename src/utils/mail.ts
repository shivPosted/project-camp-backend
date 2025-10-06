import Mailgen from "mailgen";

function emailVerificationMailgenContent(
  userName: string,
  verificationURL: string
): Mailgen.Content {
  return {
    body: {
      name: userName,
      intro: "Welcome to our App, We're happy to have you on board",
      action: {
        instructions: "To get Started, please click here",
        button: {
          text: "Confirm your Accout",
          color: "#abe9b3",
          link: verificationURL,
        },
      },
      outro: "If you have any questions, Reply to this mail",
    },
  };
}

function forgotPasswordMailgenContent(resetURL: string): Mailgen.Content {
  return {
    body: {
      intro: "We got a request to Change the password of the account",
      action: {
        instructions: "Click below to change password",
        button: {
          text: "Reset Password",
          color: "#9d7cd8",
          link: resetURL,
        },
      },
      outro: "If you have any questions, Reply to this mail",
    },
  };
}
export { forgotPasswordMailgenContent, emailVerificationMailgenContent };
