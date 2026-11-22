/** The pretend Captures Booth API checks the partner key like the real one would: Authorization: Bearer <BOOTH_CLOUD_KEY> (when one is set). */
export const keyOk = (req: Request) => {
  const key = process.env.BOOTH_CLOUD_KEY ?? '';
  return !key || req.headers.get('authorization') === `Bearer ${key}`;
};
