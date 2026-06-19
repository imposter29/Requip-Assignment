/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  // Coverage is measured over the layers exercised by the unit tests
  // (business logic + validation). Repository (raw SQL), controller (HTTP) and
  // app/config wiring require a live MySQL/HTTP integration setup and are
  // verified end-to-end instead.
  collectCoverageFrom: ['src/services/**/*.ts', 'src/validators/**/*.ts'],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
