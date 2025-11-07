import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': 'babel-jest'
  },
  setupFilesAfterEnv: ['./jest.setup.ts'], // Arquivo de configuração extra
  moduleFileExtensions: ['ts', 'tsx', 'js'],
};

export default config;
