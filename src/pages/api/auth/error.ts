import { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { error } = req.query;
  const errorMessage = "Invalid credentials. Please try again.";
  const status = 400;
  // Redirect to login page with error message
  res.redirect(`/login?error=${error}&message=${errorMessage}&status=${status}`);
}