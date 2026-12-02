const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set (see packages/backend/.env.example)');
}

export const JWT_SECRET = jwtSecret;
