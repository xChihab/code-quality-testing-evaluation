describe('config', () => {
  const originalSecret = process.env.JWT_SECRET;

  afterEach(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  test('exports JWT_SECRET from the environment', () => {
    jest.isolateModules(() => {
      expect(require('../config').JWT_SECRET).toBe(originalSecret);
    });
  });

  test('throws if JWT_SECRET is not set', () => {
    delete process.env.JWT_SECRET;

    jest.isolateModules(() => {
      expect(() => require('../config')).toThrow('JWT_SECRET is not set');
    });
  });
});
