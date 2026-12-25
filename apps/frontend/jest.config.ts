import type { Config } from "jest"
import nextJest from "next/jest.js"

const createJestConfig = nextJest({
  dir: "./",
})

const config: Config = {
  clearMocks: true,
  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // next/jest maps .svg to an image stub; the app imports them as components.
  moduleNameMapper: {
    "^.+\\.(svg)$": "<rootDir>/__mocks__/svgComponent.tsx",
  },
}

// Portable Text only ships ES modules, which Jest can't load as they are. Set on
// the finished config, as next/jest adds its own patterns to any above.
const getConfig = async () => {
  // @ts-ignore
  const nextConfig = await createJestConfig(config)()
  return {
    ...nextConfig,
    transformIgnorePatterns: nextConfig.transformIgnorePatterns?.map(
      (pattern: string) =>
        pattern.startsWith("/node_modules")
          ? `^(?!.*/node_modules/@portabletext/).*${pattern}`
          : pattern,
    ),
  }
}

export default getConfig
