import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

// OneDrive can interfere with Next's generated files on Windows.
// Keep the local workaround out of hosted builds, which use .next.
if (process.platform === 'win32' && !process.env.VERCEL) {
  const projectRoot = process.cwd();
  const temporaryRoot = path.join(os.tmpdir(), 'Studywise', 'AI-CHATBOT');
  const outputTarget = path.join(temporaryRoot, 'next-output');
  const outputLink = path.join(projectRoot, '.next-local');
  const modulesLink = path.join(temporaryRoot, 'node_modules');

  fs.mkdirSync(outputTarget, { recursive: true });

  function ensureJunction(linkPath, targetPath) {
    try {
      const existing = fs.lstatSync(linkPath);
      if (!existing.isSymbolicLink() || path.resolve(fs.realpathSync(linkPath)).toLowerCase() !== path.resolve(targetPath).toLowerCase()) {
        throw new Error(`Unexpected local build path: ${linkPath}`);
      }
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        fs.symlinkSync(targetPath, linkPath, 'junction');
      } else {
        throw error;
      }
    }
  }

  ensureJunction(outputLink, outputTarget);
  ensureJunction(modulesLink, path.join(projectRoot, 'node_modules'));
  nextConfig.distDir = '.next-local';
}

export default nextConfig;
