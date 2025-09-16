import { auth } from "../../../../lib/auth";

// BetterAuth handler is a function that handles all HTTP methods
const handler = auth.handler;

export { handler as GET, handler as POST }; 