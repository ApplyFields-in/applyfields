// Metro inside the pnpm workspace: watch the repo root so `@applyfields/types`
// (published as TypeScript source) is bundled, and look for modules in both
// the app's and the workspace's node_modules.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// @applyfields/types imports its own files as './x.js' (Node ESM style) while the files are .ts.
// Metro doesn't map that, so a relative .js import that fails is retried as .ts.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  try {
    return context.resolveRequest(context, moduleName, platform);
  } catch (err) {
    if (moduleName.startsWith('.') && moduleName.endsWith('.js')) {
      return context.resolveRequest(context, moduleName.replace(/\.js$/, '.ts'), platform);
    }
    throw err;
  }
};

module.exports = config;
